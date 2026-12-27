/**
 * Lern-Trainer Klasse 3 — Minimaler Port-443 WebSocket-Relay (Cloudflare Worker + Durable Object)
 * Dient als optionaler Port-443-Fallback für Live-View (sync.js), falls Mobilfunk-Netze oder
 * öffentliche WLANs die MQTT-Ports 8084/8884 sperren.
 *
 * Alle Aufgaben-Payloads werden vom Browser bereits Ende-zu-Ende (AES-GCM-256) verschlüsselt,
 * sodass dieser Worker niemals Klartext sieht.
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Lern-Trainer Live Relay OK', { status: 200 });
    }
    const room = (url.searchParams.get('room') || '').replace(/[^0-9A-Za-z]/g, '').toUpperCase().slice(0, 12);
    if (!room) {
      return new Response('Missing room', { status: 400 });
    }
    const id = env.LIVE_ROOM.idFromName(room);
    const stub = env.LIVE_ROOM.get(id);
    return stub.fetch(request);
  }
};

export class LiveRoom {
  constructor(state) {
    this.state = state;
    this.retained = new Map(); // topic -> payload string
  }

  async fetch(request) {
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const url = new URL(request.url);
    const role = url.searchParams.get('role') === 'host' ? 'host' : 'viewer';

    this.state.acceptWebSocket(server, [role]);

    // Neuer Viewer erhält ggf. die letzte gespeicherte (verschlüsselte) Nachricht
    if (role === 'viewer') {
      for (const [topic, payload] of this.retained.entries()) {
        if (payload) {
          try {
            server.send(JSON.stringify({ op: 'pub', topic, payload, retain: true }));
          } catch (_) {}
        }
      }
    }

    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, message) {
    if (typeof message !== 'string') return;
    let msg = null;
    try {
      msg = JSON.parse(message);
    } catch (_) {
      return;
    }
    if (!msg) return;

    if (msg.op === 'ping') {
      try {
        ws.send(JSON.stringify({ op: 'pong', ts: msg.ts || Date.now() }));
      } catch (_) {}
      return;
    }

    if (msg.op === 'pub' && typeof msg.topic === 'string') {
      const payload = typeof msg.payload === 'string' ? msg.payload : '';
      if (msg.retain) {
        if (payload) {
          this.retained.set(msg.topic, payload);
        } else {
          this.retained.delete(msg.topic);
        }
      }
      const out = JSON.stringify({
        op: 'pub',
        topic: msg.topic,
        payload,
        retain: false
      });
      for (const peer of this.state.getWebSockets()) {
        if (peer === ws) continue;
        try {
          peer.send(out);
        } catch (_) {}
      }
    }
  }

  webSocketClose() {
    if (this.state.getWebSockets().length === 0) {
      this.retained.clear();
    }
  }
}
