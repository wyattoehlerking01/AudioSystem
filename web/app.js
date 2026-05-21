const API_BASE = window.__API_BASE__ || (location.hostname === 'localhost' ? 'http://localhost:3000' : `${location.protocol}//${location.host}`);

const elements = {
  devices: document.getElementById('devices'),
  logs: document.getElementById('logs'),
  toasts: document.getElementById('toasts')
};

let toastQueue = [];
let activeToasts = [];
const TOAST_LIMIT = 3;

function showToast(message, type = 'info', timeout = 5000) {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  const close = document.createElement('button');
  close.className = 'close';
  close.innerHTML = '✕';
  close.onclick = () => { el.remove(); activeToasts = activeToasts.filter(t => t !== el); drainToastQueue(); };
  el.appendChild(close);

  if (activeToasts.length < TOAST_LIMIT) {
    activeToasts.push(el);
    elements.toasts.appendChild(el);
    setTimeout(() => { el.remove(); activeToasts = activeToasts.filter(t => t !== el); drainToastQueue(); }, timeout);
  } else {
    toastQueue.push({ el, timeout });
  }
}

function drainToastQueue() {
  while (activeToasts.length < TOAST_LIMIT && toastQueue.length) {
    const { el, timeout } = toastQueue.shift();
    activeToasts.push(el);
    elements.toasts.appendChild(el);
    setTimeout(() => { el.remove(); activeToasts = activeToasts.filter(t => t !== el); drainToastQueue(); }, timeout);
  }
}

function renderSkeletons(container, count = 3) {
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const s = document.createElement('div');
    s.className = 'skeleton';
    container.appendChild(s);
  }
}

async function fetchDevices() {
  try {
    const res = await fetch(`${API_BASE}/api/devices`);
    return await res.json();
  } catch (e) { showToast('Failed to fetch devices', 'warn'); return []; }
}

async function fetchLogs() {
  try {
    const res = await fetch(`${API_BASE}/api/logs`);
    return await res.json();
  } catch (e) { return []; }
}

async function pairDevice(id) {
  try {
    showToast(`Pairing ${id}...`, 'info');
    await fetch(`${API_BASE}/api/devices/${id}/pair`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: id }) });
    load();
  } catch (e) { showToast('Pair failed', 'warn'); }
}

async function unpairDevice(id) {
  try {
    showToast(`Unpairing ${id}...`, 'info');
    await fetch(`${API_BASE}/api/devices/${id}/unpair`, { method: 'POST' });
    load();
  } catch (e) { showToast('Unpair failed', 'warn'); }
}

function renderDevices(devs) {
  elements.devices.innerHTML = '';
  if (!devs.length) {
    const p = document.createElement('div'); p.className = 'device'; p.textContent = 'No devices discovered'; elements.devices.appendChild(p); return;
  }
  devs.forEach(d => {
    const el = document.createElement('div'); el.className = 'device';
    const meta = document.createElement('div'); meta.className = 'meta';
    const name = document.createElement('div'); name.className = 'name'; name.textContent = d.name || d.id;
    const addr = document.createElement('div'); addr.className = 'addr'; addr.textContent = d.bt_address || '';
    meta.appendChild(name); meta.appendChild(addr);

    const actions = document.createElement('div');
    if (d.trusted) {
      const btn = document.createElement('button'); btn.className = 'btn btn-ghost'; btn.textContent = 'Paired'; btn.disabled = true; actions.appendChild(btn);
      const u = document.createElement('button'); u.className = 'btn btn-danger'; u.textContent = 'Unpair'; u.onclick = () => unpairDevice(d.id); actions.appendChild(u);
    } else {
      const pbtn = document.createElement('button'); pbtn.className = 'btn btn-primary'; pbtn.textContent = 'Pair'; pbtn.onclick = () => pairDevice(d.id); actions.appendChild(pbtn);
    }

    el.appendChild(meta); el.appendChild(actions); elements.devices.appendChild(el);
  });
}

function renderLogs(logs) {
  elements.logs.innerHTML = '';
  if (!logs.length) { elements.logs.textContent = 'No logs yet'; return; }
  logs.slice().reverse().forEach(l => {
    const el = document.createElement('div'); el.className = 'log'; el.textContent = `[${new Date(l.timestamp).toLocaleString()}] ${l.event_type} — ${l.device_id}`; elements.logs.appendChild(el);
  });
}

let ws;
function connectWS() {
  try {
    ws = new WebSocket((API_BASE.replace(/^http/, 'ws')) + '/ws');
    ws.onopen = () => showToast('Connected to gateway (ws)', 'info', 3000);
    ws.onmessage = (ev) => {
      try { const msg = JSON.parse(ev.data); if (msg.type === 'pair') { showToast(`Device paired: ${msg.device}`, 'info'); load(); } }
      catch (e){}
    };
    ws.onclose = () => { showToast('Gateway websocket closed', 'warn', 3000); setTimeout(connectWS, 3000); };
  } catch (e) { setTimeout(connectWS, 3000); }
}

async function load() {
  renderSkeletons(elements.devices, 3);
  elements.logs.innerHTML = '';
  const [devs, logs] = await Promise.all([fetchDevices(), fetchLogs()]);
  renderDevices(devs);
  renderLogs(logs);
}

window.addEventListener('load', () => { load(); connectWS(); });
