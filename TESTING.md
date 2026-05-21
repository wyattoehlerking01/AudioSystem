# Testing Guide — Local (no Raspberry Pi required)

This guide explains how to test Phase 1 functionality without a Raspberry Pi. It describes two main approaches: native Linux with a Bluetooth adapter and a mock gateway for API/UI testing.

## Option A — Native Linux with Bluetooth adapter

Prerequisites:
- A Linux machine (Ubuntu recommended) with a supported Bluetooth adapter.
- Node.js and npm for running the mock gateway (optional for API simulation).

Steps:

1. Install BlueZ and PulseAudio modules:

```bash
sudo apt update
sudo apt install -y bluez pulseaudio-module-bluetooth pavucontrol
```

2. Ensure the Bluetooth adapter is enabled. Use `bluetoothctl` to scan and pair devices.

3. Use your phone to discover and pair with the Linux machine. Play audio to verify A2DP sink behavior.

4. Run the mock gateway (optional) to simulate API endpoints and to inspect audit logs:

```bash
cd mock_gateway
npm install
npm start
```

5. Use the browser or API client to hit `http://localhost:3000/api/...` and verify log entries.

## Option B — Mock gateway (no Bluetooth hardware required)

The `mock_gateway/` directory contains a minimal Express-based server that implements the gateway API surface. It lets you validate the UI, pairing APIs, and audit log behavior in CI or locally without Bluetooth.

Run it:

```bash
cd mock_gateway
npm install
npm start
```

Endpoints:
- `GET /api/devices` — list devices
- `POST /api/devices/:id/pair` — simulate pairing
- `POST /api/devices/:id/unpair` — simulate unpairing
- `GET /api/logs` — get audit logs

CI recommendation:
- Start `mock_gateway` as a service in CI and run automated UI and API tests against it.

---
Last updated: 2026-05-21
