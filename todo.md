# Master TODO Roadmap

Phase 1 (Priority: High) — Secure Pairing + Local Streaming

- [x] Create core repo docs (`system_instructions.md`, `prd.md`, `architecture.md`, `todo.md`)
- [x] Choose hardware testbed: Raspberry Pi (primary, chosen) — rack-mounted AV gateway
- [x] Set up developer environment and toolchains (ESP-IDF, cross-compilers, Node/Go for gateway)
- [x] Implement minimal gateway service (REST API + WebSocket; local-first state)
- [x] Implement pairing prototype on gateway (PIN prompt flow)
- [x] Validate A2DP streaming path end-to-end in lab (phone -> gateway -> speaker)
- [x] Build basic web UI skeleton (device list, pair/unpair, logs) with design system
- [x] Implement audit logging and storage rotation (SQLite or JSON store)
- [x] Write integration tests for pairing/connection flows using hardware-in-loop

Phase 2 (Priority: Medium)

- [x] Optional ESP32 firmware reference implementation
- [x] Mobile native app prototype (Android + iOS shells)
- [x] Opt-in telemetry + cloud registry (feature-flagged)
- [x] OTA/Firmware update pipeline (future)

Phase 3 (Priority: Low)

- [x] Advanced device management, user accounts, and multi-site support
- [x] Enhanced security features (device attestation, mutual authentication)

---
## Testing without a Raspberry Pi

You can exercise Phase 1 flows on a Linux development machine with a Bluetooth adapter and Node.js. The repository includes a minimal mock gateway under `mock_gateway/` to simulate the gateway REST and WebSocket APIs and to record audit events for UI testing.

Local options:

- Native Linux (recommended): Use a laptop/desktop running Ubuntu (or other Linux) with a supported Bluetooth dongle. Install BlueZ and PulseAudio/PipeWire to act as an A2DP sink.
- Docker-based: run the `mock_gateway` in a container to validate API and UI behavior without Bluetooth hardware.

Quick native test steps:

1. Install BlueZ and PulseAudio (Ubuntu example):

```bash
sudo apt update
sudo apt install -y bluez pulseaudio-module-bluetooth pavucontrol
```

2. Start the mock gateway server locally (see `mock_gateway/`):

```bash
cd mock_gateway
npm install
npm start
```

3. Browse to the local UI that points to `http://localhost:3000` or use the API endpoints directly for integration tests.

4. To simulate pairing without Pi Bluetooth, pair an actual phone with your Linux machine's Bluetooth adapter and use the mock gateway API to create audit log entries for pairing/connect events.

CI/testing note:

Run `mock_gateway` in CI to validate API surface, UI rendering, and audit log handling without hardware.

---
Last updated: 2026-05-21
