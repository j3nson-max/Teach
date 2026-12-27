# Optionaler Port-443-Fallback (Cloudflare Worker)

Falls im deutschen Mobilfunk (z. B. Kinder-Tarif / Netzfilter) oder in öffentlichen WLANs (Zug, Hotel, Schule) die MQTT-Ports **8084** und **8884** blockiert sind, kann dieser kleine Cloudflare Worker kostenlos als Ausweich-Server auf **Port 443 (`wss://`)** genutzt werden.

Alle Aufgaben-Daten sind bereits im Browser Ende-zu-Ende (**AES-GCM-256**) verschlüsselt – der Worker sieht niemals Klartext.

## Einrichtung (ca. 5 Minuten)

1. Kostenloses Konto bei [Cloudflare](https://dash.cloudflare.com) anlegen.
2. In diesem Ordner ausführen:
   ```bash
   npx wrangler login
   npx wrangler deploy
   ```
3. Die ausgegebene Worker-URL (z. B. `wss://lern-trainer-live-relay.<name>.workers.dev`) in der App aktivieren:
   - Entweder in `index.html` vor `sync.js` setzen:
     ```html
     <script>window.TEACH_LIVE_RELAY_URL = 'wss://lern-trainer-live-relay.<name>.workers.dev';</script>
     ```
   - Oder zum Testen direkt im Browser über `localStorage.setItem('teach_live_relay_url_v1', 'wss://...')`.

## Port-Sperre testen

Hänge `?liveTest=block8084` an die App-URL an, um gesperrte Ports 8084/8884 zu simulieren und den automatischen Wechsel auf das Port-443-Relay zu prüfen.
