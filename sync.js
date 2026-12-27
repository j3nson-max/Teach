/* ==========================================================================
   Mathe-Trainer Klasse 3 — Live-Sync über MQTT 3.1.1 over WSS (+ optionales 443-Relay)
   Primär: wss://broker.emqx.io:8084/mqtt · Fallback: wss://broker.hivemq.com:8884/mqtt
   Optionaler Port-443-Fallback: Cloudflare Worker Relay (window.TEACH_LIVE_RELAY_URL
   oder localStorage 'teach_live_relay_url_v1').
   Features (v68):
   - Ende-zu-Ende-Verschlüsselung (AES-GCM-256 via WebCrypto, Schlüssel aus dem Code)
   - Retained-Nachricht wird beim Beenden auf dem Broker gelöscht
   - Schnelle Totverbindungserkennung (8s Pong-Timeout, 4s Fast-Probe bei Netzwechsel/Resume)
   - Diagnose-Telemetrie (onDiag) für Mobilfunk-Tests
   ========================================================================== */

(function (global) {
  'use strict';

  const DEFAULT_TRANSPORTS = [
    { url: 'wss://broker.emqx.io:8084/mqtt', kind: 'mqtt' },
    { url: 'wss://broker.hivemq.com:8884/mqtt', kind: 'mqtt' }
  ];
  const RELAY_URL_STORAGE_KEY = 'teach_live_relay_url_v1';
  const TOPIC_PREFIX = 'mathe-kl3-live-v3/';
  const KEEPALIVE_SEC = 25;
  const PING_INTERVAL_MS = 18000;
  const PONG_TIMEOUT_MS = 8000;
  const FAST_PONG_TIMEOUT_MS = 4000;
  const SYNC_REFRESH_MS = 35000;
  const HOST_STALE_MS = 42000;

  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8');

  function normalizeCode(raw) {
    return String(raw || '').replace(/[^0-9a-zA-Z]/g, '').toUpperCase().slice(0, 12);
  }

  function generateCode() {
    const a = Math.floor(100 + Math.random() * 900);
    const b = Math.floor(100 + Math.random() * 900);
    return `${a}${b}`;
  }

  function formatCode(code) {
    const clean = normalizeCode(code);
    if (clean.length === 6) return `${clean.slice(0, 3)}-${clean.slice(3)}`;
    return clean;
  }

  function getConfiguredTransports() {
    const list = DEFAULT_TRANSPORTS.slice();
    let relayUrl = '';
    try {
      if (typeof global.TEACH_LIVE_RELAY_URL === 'string' && global.TEACH_LIVE_RELAY_URL.trim()) {
        relayUrl = global.TEACH_LIVE_RELAY_URL.trim();
      } else if (typeof localStorage !== 'undefined') {
        relayUrl = String(localStorage.getItem(RELAY_URL_STORAGE_KEY) || '').trim();
      }
    } catch (_) {}
    if (relayUrl && /^wss?:\/\//i.test(relayUrl)) {
      list.push({ url: relayUrl, kind: 'relay' });
    }
    return list;
  }

  function isBlockNon443TestActive() {
    try {
      if (typeof location === 'undefined') return false;
      const p = new URLSearchParams(location.search);
      return p.get('liveTest') === 'block8084';
    } catch (_) {
      return false;
    }
  }

  function formatBrokerLabel(url) {
    try {
      const u = new URL(url);
      const port = u.port || (u.protocol === 'wss:' ? '443' : '80');
      return `${u.hostname}:${port}`;
    } catch (_) {
      return String(url || '');
    }
  }

  /* ---------- Ende-zu-Ende-Verschlüsselung (AES-GCM-256 via WebCrypto) ---------- */

  function bytesToBase64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function deriveRoomKey(code) {
    if (typeof crypto === 'undefined' || !crypto.subtle) return null;
    try {
      const baseKey = await crypto.subtle.importKey(
        'raw',
        encoder.encode(`teach-live-e2e:${code}`),
        { name: 'PBKDF2' },
        false,
        ['deriveKey']
      );
      return await crypto.subtle.deriveKey(
        {
          name: 'PBKDF2',
          salt: encoder.encode(`mathe-kl3-salt-v1:${code}`),
          iterations: 10000,
          hash: 'SHA-256'
        },
        baseKey,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );
    } catch (_) {
      return null;
    }
  }

  async function encryptObject(key, obj) {
    const plain = JSON.stringify(obj);
    if (!key || typeof crypto === 'undefined' || !crypto.subtle) return plain;
    try {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const cipherBuf = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        encoder.encode(plain)
      );
      return JSON.stringify({
        e2e: 1,
        iv: bytesToBase64(iv),
        ct: bytesToBase64(new Uint8Array(cipherBuf))
      });
    } catch (_) {
      return plain;
    }
  }

  async function decryptText(key, text) {
    if (!text) return null;
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch (_) {
      return null;
    }
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.e2e === 1 && parsed.iv && parsed.ct) {
      if (!key || typeof crypto === 'undefined' || !crypto.subtle) return null;
      try {
        const plainBuf = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: base64ToBytes(parsed.iv) },
          key,
          base64ToBytes(parsed.ct)
        );
        return JSON.parse(decoder.decode(new Uint8Array(plainBuf)));
      } catch (_) {
        return null;
      }
    }
    return parsed;
  }

  /* ---------- Minimaler MQTT 3.1.1 Paket-Encoder & -Decoder ---------- */

  function encodeRemainingLength(len) {
    const out = [];
    let x = len;
    do {
      let byte = x % 128;
      x = Math.floor(x / 128);
      if (x > 0) byte |= 0x80;
      out.push(byte);
    } while (x > 0);
    return out;
  }

  function encodeUtf8String(str) {
    const bytes = encoder.encode(str);
    const out = new Uint8Array(2 + bytes.length);
    out[0] = (bytes.length >> 8) & 0xff;
    out[1] = bytes.length & 0xff;
    out.set(bytes, 2);
    return out;
  }

  function concatBytes(chunks) {
    let total = 0;
    for (let i = 0; i < chunks.length; i++) total += chunks[i].length;
    const out = new Uint8Array(total);
    let offset = 0;
    for (let i = 0; i < chunks.length; i++) {
      out.set(chunks[i], offset);
      offset += chunks[i].length;
    }
    return out;
  }

  function buildPacket(headerByte, bodyChunks) {
    const body = concatBytes(bodyChunks);
    const remLen = new Uint8Array(encodeRemainingLength(body.length));
    const header = new Uint8Array([headerByte]);
    return concatBytes([header, remLen, body]);
  }

  function buildConnectPacket(clientId) {
    const protoName = encodeUtf8String('MQTT');
    const fixed = new Uint8Array([
      4, // MQTT 3.1.1
      0x02, // Clean Session
      (KEEPALIVE_SEC >> 8) & 0xff,
      KEEPALIVE_SEC & 0xff
    ]);
    const cid = encodeUtf8String(clientId);
    return buildPacket(0x10, [protoName, fixed, cid]);
  }

  function buildSubscribePacket(packetId, topic) {
    const pid = new Uint8Array([(packetId >> 8) & 0xff, packetId & 0xff]);
    const t = encodeUtf8String(topic);
    const qos = new Uint8Array([0]);
    return buildPacket(0x82, [pid, t, qos]);
  }

  function buildPublishPacket(topic, payloadStr, retain) {
    const t = encodeUtf8String(topic);
    const payload = payloadStr ? encoder.encode(payloadStr) : new Uint8Array(0);
    const header = 0x30 | (retain ? 0x01 : 0x00); // QoS 0, optional Retain
    return buildPacket(header, [t, payload]);
  }

  const PINGREQ_PACKET = new Uint8Array([0xc0, 0x00]);

  function parsePackets(buf, onPacket) {
    let offset = 0;
    while (offset < buf.length) {
      if (offset + 2 > buf.length) break;
      const header = buf[offset];
      const type = header >> 4;
      const flags = header & 0x0f;

      let multiplier = 1;
      let remLen = 0;
      let pos = offset + 1;
      let done = false;
      while (pos < buf.length) {
        const b = buf[pos++];
        remLen += (b & 0x7f) * multiplier;
        multiplier *= 128;
        if ((b & 0x80) === 0) {
          done = true;
          break;
        }
      }
      if (!done || pos + remLen > buf.length) break;

      const body = buf.subarray(pos, pos + remLen);
      onPacket(type, flags, body);
      offset = pos + remLen;
    }
    return buf.subarray(offset);
  }

  /* ---------- Live-Client (Host & Viewer) ---------- */

  function createLiveClient(opts) {
    const role = opts.role; // 'host' | 'viewer'
    const code = normalizeCode(opts.code);
    const topic = TOPIC_PREFIX + code;
    const reqTopic = topic + '/req';
    const onStatus = opts.onStatus || function () {};
    const onMessage = opts.onMessage || function () {};
    const onRequestState = opts.onRequestState || null;
    const onDiag = typeof opts.onDiag === 'function' ? opts.onDiag : null;

    const transports = getConfiguredTransports();
    const blockNon443 = isBlockNon443TestActive();

    let closedByUser = false;
    let ws = null;
    let isConnected = false;
    let brokerIdx = 0;
    let brokerFailures = 0;
    let consecutiveFailures = 0;
    let packetId = 1;
    let rxBuffer = new Uint8Array(0);

    let reconnectTimer = null;
    let connectTimeout = null;
    let pingTimer = null;
    let pongDeadlineTimer = null;
    let syncRefreshTimer = null;
    let hostWatchdogTimer = null;
    let wakeLock = null;

    let latestRetainedObj = null;
    let publishSeq = 0;
    let lastTs = 0;
    let lastMessageAt = 0;
    let lastReqHandledAt = 0;
    let hostOnline = false;
    let lastHostLiveAt = 0;
    let connectedAt = 0;

    // Diagnose-Zustand
    let connectStartedAt = 0;
    let pingSentAt = 0;
    const diag = {
      broker: formatBrokerLabel(transports[0].url),
      kind: transports[0].kind,
      status: 'connecting',
      e2e: false,
      connectMs: null,
      pingMs: null,
      reconnects: 0,
      lastError: '—'
    };

    function emitDiag() {
      if (!onDiag) return;
      try {
        onDiag(Object.assign({}, diag));
      } catch (_) {}
    }

    function setStatus(st) {
      diag.status = st;
      onStatus(st);
      emitDiag();
    }

    let cryptoKey = null;
    const keyPromise = deriveRoomKey(code).then((k) => {
      cryptoKey = k;
      diag.e2e = Boolean(k);
      emitDiag();
      return k;
    });

    function currentTransport() {
      return transports[brokerIdx] || transports[0];
    }

    async function acquireWakeLock() {
      if (role !== 'viewer' || closedByUser) return;
      try {
        if (typeof navigator !== 'undefined' && navigator.wakeLock && navigator.wakeLock.request) {
          if (wakeLock) return;
          wakeLock = await navigator.wakeLock.request('screen');
          wakeLock.addEventListener('release', () => {
            wakeLock = null;
          });
        }
      } catch (_) {
        wakeLock = null;
      }
    }

    function releaseWakeLock() {
      if (wakeLock) {
        try { wakeLock.release(); } catch (_) {}
        wakeLock = null;
      }
    }

    function clearTimers() {
      if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
      if (connectTimeout) { clearTimeout(connectTimeout); connectTimeout = null; }
      if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
      if (pongDeadlineTimer) { clearTimeout(pongDeadlineTimer); pongDeadlineTimer = null; }
      if (syncRefreshTimer) { clearInterval(syncRefreshTimer); syncRefreshTimer = null; }
      if (hostWatchdogTimer) { clearInterval(hostWatchdogTimer); hostWatchdogTimer = null; }
    }

    function sendRaw(data) {
      if (ws && ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(data);
          return true;
        } catch (_) {
          return false;
        }
      }
      return false;
    }

    function sendTransportPublish(targetTopic, payloadStr, retain) {
      const tr = currentTransport();
      if (tr.kind === 'relay') {
        return sendRaw(JSON.stringify({
          op: 'pub',
          topic: targetTopic,
          payload: payloadStr,
          retain: Boolean(retain)
        }));
      }
      return sendRaw(buildPublishPacket(targetTopic, payloadStr, retain));
    }

    function sendTransportPing(timeoutMs) {
      pingSentAt = Date.now();
      const tr = currentTransport();
      const ok = tr.kind === 'relay'
        ? sendRaw(JSON.stringify({ op: 'ping', ts: pingSentAt }))
        : sendRaw(PINGREQ_PACKET);
      if (!ok) return false;
      if (pongDeadlineTimer) clearTimeout(pongDeadlineTimer);
      pongDeadlineTimer = setTimeout(() => {
        if (!closedByUser) {
          diag.lastError = 'pong_timeout';
          forceReconnect('pong_timeout');
        }
      }, timeoutMs || PONG_TIMEOUT_MS);
      return true;
    }

    function sendStateRequest() {
      if (closedByUser || role !== 'viewer') return;
      if (!isConnected) {
        connect();
        return;
      }
      const reqPayload = JSON.stringify({ kind: 'request_state', ts: Date.now() });
      if (!sendTransportPublish(reqTopic, reqPayload, false)) {
        forceReconnect('send_failed');
      }
    }

    function sendHostPing() {
      if (closedByUser || role !== 'host' || !isConnected) return;
      sendTransportPublish(topic, JSON.stringify({ kind: 'ping', ts: Date.now() }), false);
    }

    function publishEncrypted(obj, retain) {
      const seq = ++publishSeq;
      keyPromise.then((key) => encryptObject(key, obj)).then((payloadStr) => {
        if (closedByUser || !isConnected) return;
        // Veraltetes asynchrones Paket verwerfen, falls inzwischen ein neueres kam
        if (retain && seq < publishSeq) return;
        if (!sendTransportPublish(topic, payloadStr, retain)) {
          forceReconnect('send_failed');
        }
      });
    }

    function startHeartbeat() {
      if (pingTimer) clearInterval(pingTimer);
      pingTimer = setInterval(() => {
        if (closedByUser || !isConnected) return;
        if (!sendTransportPing(PONG_TIMEOUT_MS)) {
          forceReconnect('ping_send_failed');
          return;
        }
        if (role === 'host') {
          sendHostPing();
        }
      }, PING_INTERVAL_MS);

      if (role === 'viewer' && !hostWatchdogTimer) {
        hostWatchdogTimer = setInterval(() => {
          if (closedByUser || !isConnected) return;
          const now = Date.now();
          const silenceMs = lastHostLiveAt > 0 ? now - lastHostLiveAt : Infinity;
          if (hostOnline && silenceMs >= HOST_STALE_MS) {
            hostOnline = false;
            connectedAt = now;
            setStatus('host_offline');
            sendStateRequest();
          } else if (hostOnline && silenceMs >= 25000) {
            sendStateRequest();
          } else if (!hostOnline) {
            if (transports.length > 1 && connectedAt > 0 && now - connectedAt >= 12000) {
              diag.lastError = 'no_host';
              switchBrokerNow();
            } else {
              sendStateRequest();
            }
          }
        }, 6000);
      }

      if (role === 'viewer' && !syncRefreshTimer) {
        syncRefreshTimer = setInterval(() => {
          if (closedByUser || !isConnected) return;
          if (Date.now() - lastMessageAt >= SYNC_REFRESH_MS) {
            sendStateRequest();
          }
        }, SYNC_REFRESH_MS);
      }
    }

    function markAliveFromServer() {
      if (pongDeadlineTimer) {
        clearTimeout(pongDeadlineTimer);
        pongDeadlineTimer = null;
      }
      if (pingSentAt > 0) {
        diag.pingMs = Math.max(1, Date.now() - pingSentAt);
        pingSentAt = 0;
        emitDiag();
      }
    }

    function onTransportReady() {
      if (connectTimeout) { clearTimeout(connectTimeout); connectTimeout = null; }
      isConnected = true;
      connectedAt = Date.now();
      if (connectStartedAt > 0) {
        diag.connectMs = Math.max(1, connectedAt - connectStartedAt);
      }
      consecutiveFailures = 0;
      brokerFailures = 0;
      startHeartbeat();

      const tr = currentTransport();
      if (role === 'viewer') {
        hostOnline = false;
        setStatus('waiting_host');
        if (tr.kind === 'mqtt') {
          packetId = (packetId % 65535) + 1;
          sendRaw(buildSubscribePacket(packetId, topic));
        }
        setTimeout(() => {
          if (!closedByUser && isConnected && !hostOnline) sendStateRequest();
        }, 250);
        setTimeout(() => {
          if (!closedByUser && isConnected && !hostOnline) sendStateRequest();
        }, 4000);
      } else {
        setStatus('connected');
        if (tr.kind === 'mqtt') {
          packetId = (packetId % 65535) + 1;
          sendRaw(buildSubscribePacket(packetId, reqTopic));
        }
        if (latestRetainedObj) {
          publishEncrypted(latestRetainedObj, true);
        }
        sendHostPing();
      }
    }

    function handleIncomingPublish(msgTopic, text, isRetained) {
      if (role === 'host' && msgTopic === reqTopic) {
        const now = Date.now();
        if (now - lastReqHandledAt < 1000) return;
        lastReqHandledAt = now;
        sendHostPing();
        if (onRequestState) {
          onRequestState();
        } else if (latestRetainedObj) {
          publishEncrypted(latestRetainedObj, true);
        }
        return;
      }

      if (role === 'viewer' && msgTopic === topic) {
        if (!text) return; // Leeres Retained-Delete-Paket ignorieren
        lastMessageAt = Date.now();
        keyPromise.then((key) => decryptText(key, text)).then((data) => {
          if (closedByUser || !data) return;

          if (data.kind === 'host_offline') {
            hostOnline = false;
            connectedAt = Date.now();
            setStatus('host_offline');
            return;
          }

          if (!isRetained) {
            lastHostLiveAt = Date.now();
            if (!hostOnline) {
              hostOnline = true;
              setStatus('connected');
            }
          }

          if (data.kind === 'ping') return;

          if (typeof data.ts === 'number' && data.ts < lastTs) return;
          if (typeof data.ts === 'number') lastTs = data.ts;
          onMessage(data);
        });
      }
    }

    function handleMqttPacket(type, flags, body) {
      markAliveFromServer();

      if (type === 2) {
        // CONNACK
        if (body.length >= 2 && body[1] === 0) {
          onTransportReady();
        } else {
          forceReconnect('connack_rejected');
        }
        return;
      }

      if (type === 3) {
        // PUBLISH
        if (body.length < 2) return;
        const topicLen = (body[0] << 8) | body[1];
        if (2 + topicLen > body.length) return;
        const msgTopic = decoder.decode(body.subarray(2, 2 + topicLen));
        const qos = (flags >> 1) & 0x03;
        const isRetained = (flags & 0x01) === 1;
        let payloadStart = 2 + topicLen;
        if (qos > 0) payloadStart += 2;
        if (payloadStart > body.length) return;
        const text = decoder.decode(body.subarray(payloadStart));
        handleIncomingPublish(msgTopic, text, isRetained);
      }
    }

    function handleRelayMessage(rawText) {
      markAliveFromServer();
      let msg = null;
      try {
        msg = JSON.parse(rawText);
      } catch (_) {
        return;
      }
      if (!msg) return;
      if (msg.op === 'pong') return;
      if (msg.op === 'pub' && msg.topic) {
        handleIncomingPublish(msg.topic, msg.payload || '', Boolean(msg.retain));
      }
    }

    function scheduleReconnect(reason) {
      if (closedByUser) return;
      clearTimers();
      isConnected = false;
      hostOnline = false;
      if (reason) diag.lastError = reason;
      diag.reconnects += 1;
      setStatus('reconnecting');

      consecutiveFailures += 1;
      brokerFailures += 1;
      if (brokerFailures >= 2 && transports.length > 1) {
        brokerIdx = (brokerIdx + 1) % transports.length;
        brokerFailures = 0;
      }
      const delay = Math.min(5000, 1000 + consecutiveFailures * 700);
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        if (!closedByUser) connect();
      }, delay);
    }

    function switchBrokerNow() {
      if (closedByUser || transports.length < 2) return;
      clearTimers();
      isConnected = false;
      hostOnline = false;
      if (ws) {
        const old = ws;
        ws = null;
        try { old.onclose = null; old.onerror = null; old.onmessage = null; old.close(); } catch (_) {}
      }
      brokerIdx = (brokerIdx + 1) % transports.length;
      brokerFailures = 0;
      connect();
    }

    function forceReconnect(reason) {
      if (ws) {
        const old = ws;
        ws = null;
        try { old.onclose = null; old.onerror = null; old.onmessage = null; old.close(); } catch (_) {}
      }
      scheduleReconnect(reason);
    }

    function connect() {
      if (closedByUser) return;
      clearTimers();
      isConnected = false;
      rxBuffer = new Uint8Array(0);

      const tr = currentTransport();
      diag.broker = formatBrokerLabel(tr.url);
      diag.kind = tr.kind;
      connectStartedAt = Date.now();
      setStatus(consecutiveFailures > 0 ? 'reconnecting' : 'connecting');

      // Test-Modus (?liveTest=block8084): simuliert gesperrte Nicht-443-Ports
      if (blockNon443 && tr.kind === 'mqtt' && /:8084|:8884/.test(tr.url)) {
        brokerFailures = 2; // direkt weiter zum nächsten Transport
        scheduleReconnect('blocked_test');
        return;
      }

      const roleTag = role === 'host' ? 'h' : 'v';
      const cid = `m3_${roleTag}_${code}_${Math.random().toString(36).slice(2, 6)}`;

      try {
        if (tr.kind === 'relay') {
          const sep = tr.url.includes('?') ? '&' : '?';
          ws = new WebSocket(`${tr.url}${sep}room=${encodeURIComponent(code)}&role=${role}`);
        } else {
          ws = new WebSocket(tr.url, 'mqtt');
          ws.binaryType = 'arraybuffer';
        }
      } catch (_) {
        scheduleReconnect('ws_init_error');
        return;
      }

      connectTimeout = setTimeout(() => {
        if (!isConnected && !closedByUser) {
          forceReconnect('timeout');
        }
      }, 9500);

      ws.onopen = () => {
        if (closedByUser) return;
        if (tr.kind === 'relay') {
          onTransportReady();
        } else {
          sendRaw(buildConnectPacket(cid));
        }
      };

      ws.onmessage = (ev) => {
        if (closedByUser) return;
        if (tr.kind === 'relay') {
          if (typeof ev.data === 'string') handleRelayMessage(ev.data);
          return;
        }
        if (!(ev.data instanceof ArrayBuffer)) return;
        const incoming = new Uint8Array(ev.data);
        rxBuffer = rxBuffer.length > 0 ? concatBytes([rxBuffer, incoming]) : incoming;
        rxBuffer = parsePackets(rxBuffer, handleMqttPacket);
      };

      ws.onerror = () => {
        if (!closedByUser) forceReconnect('ws_error');
      };

      ws.onclose = () => {
        if (!closedByUser) {
          ws = null;
          scheduleReconnect('ws_close');
        }
      };
    }

    function publish(obj, publishOpts) {
      if (closedByUser) return;
      const retain = !publishOpts || publishOpts.retain !== false;
      if (retain) {
        latestRetainedObj = obj;
      }
      if (isConnected) {
        publishEncrypted(obj, retain);
      }
    }

    function probeConnectionFast() {
      if (closedByUser) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (role === 'viewer') acquireWakeLock();
      if (!isConnected) {
        connect();
        return;
      }
      if (!sendTransportPing(FAST_PONG_TIMEOUT_MS)) {
        forceReconnect('probe_failed');
        return;
      }
      if (role === 'viewer') {
        sendStateRequest();
      } else {
        sendHostPing();
      }
    }

    connect();
    if (role === 'viewer') acquireWakeLock();

    if (typeof window !== 'undefined') {
      window.addEventListener('online', probeConnectionFast);
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', probeConnectionFast);
    }
    const netConn = typeof navigator !== 'undefined' && (navigator.connection || navigator.mozConnection || navigator.webkitConnection);
    if (netConn && typeof netConn.addEventListener === 'function') {
      netConn.addEventListener('change', probeConnectionFast);
    }

    function stop() {
      const closingWs = ws;
      if (role === 'host' && isConnected && closingWs) {
        // 1) Zuschauer sofort informieren, 2) Retained-Nachricht auf dem Broker löschen (Datenschutz)
        sendTransportPublish(topic, JSON.stringify({ kind: 'host_offline', ts: Date.now() }), false);
        sendTransportPublish(topic, '', true);
      }
      closedByUser = true;
      clearTimers();
      releaseWakeLock();
      isConnected = false;
      hostOnline = false;
      ws = null;
      if (closingWs) {
        try { closingWs.onclose = null; closingWs.onerror = null; closingWs.onmessage = null; } catch (_) {}
        setTimeout(() => {
          try { closingWs.close(); } catch (_) {}
        }, 80);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', probeConnectionFast);
      }
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', probeConnectionFast);
      }
      if (netConn && typeof netConn.removeEventListener === 'function') {
        netConn.removeEventListener('change', probeConnectionFast);
      }
      setStatus('offline');
    }

    return {
      code,
      publish,
      requestState: sendStateRequest,
      getDiag: () => Object.assign({}, diag),
      stop
    };
  }

  global.MatheSync = {
    normalizeCode,
    generateCode,
    formatCode,
    createLiveClient
  };
})(window);
