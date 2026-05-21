const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

const LOG_FILE = path.join(DATA_DIR, 'logs.json');
const DEV_FILE = path.join(DATA_DIR, 'devices.json');

function readJson(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p)); } catch (e) { return fallback; }
}
function writeJson(p, o) { fs.writeFileSync(p, JSON.stringify(o, null, 2)); }

let devices = readJson(DEV_FILE, [
  { id: 'phone-1', bt_address: '00:11:22:33:44:55', name: 'Test Phone', paired_at: null, last_seen: null, trusted: false }
]);
let logs = readJson(LOG_FILE, []);

app.get('/api/devices', (req, res) => res.json(devices));

app.post('/api/devices/:id/pair', (req, res) => {
  const id = req.params.id;
  const dev = devices.find(d => d.id === id) || null;
  const now = new Date().toISOString();
  if (dev) {
    dev.paired_at = now;
    dev.trusted = true;
    dev.last_seen = now;
  } else {
    const newDev = { id, bt_address: req.body.bt_address || '00:00:00:00:00:00', name: req.body.name || id, paired_at: now, last_seen: now, trusted: true };
    devices.push(newDev);
  }
  logs.push({ id: `log-${logs.length+1}`, timestamp: now, event_type: 'pairing', device_id: id, metadata: {} });
  writeJson(DEV_FILE, devices);
  writeJson(LOG_FILE, logs);
  broadcast({ type: 'pair', device: id });
  res.json({ ok: true });
});

app.post('/api/devices/:id/unpair', (req, res) => {
  const id = req.params.id;
  devices = devices.filter(d => d.id !== id);
  const now = new Date().toISOString();
  logs.push({ id: `log-${logs.length+1}`, timestamp: now, event_type: 'unpairing', device_id: id, metadata: {} });
  writeJson(DEV_FILE, devices);
  writeJson(LOG_FILE, logs);
  broadcast({ type: 'unpair', device: id });
  res.json({ ok: true });
});

app.get('/api/logs', (req, res) => res.json(logs));

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

function broadcast(obj) {
  const s = JSON.stringify(obj);
  wss.clients.forEach(c => { if (c.readyState === WebSocket.OPEN) c.send(s); });
}

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'welcome', timestamp: new Date().toISOString() }));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Mock gateway running on http://localhost:${PORT}`));
