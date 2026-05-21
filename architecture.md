# Architecture Overview

## High-level components
- Phone (iOS/Android): initiates discovery, pairing, and media streaming.
- Gateway (intermediary hardware — Raspberry Pi primary, ESP32 supported as a reference): handles Bluetooth roles, pairing logic, A2DP forwarding, local UI server, and audit logs. The Raspberry Pi is the intended AV rack-mounted gateway for Phase 1 and production deployments.
- Audio Output: physical speakers connected to gateway (analog/digital out) or attached audio HAT.
- Optional Cloud: device registry, OTA, telemetry (opt-in).

## Communication flows
1. Discovery: Phone scans and finds the Gateway over Bluetooth.
2. Pairing: Phone initiates pairing; Gateway displays/presents a PIN prompt; user confirms PIN to complete pairing.
3. Streaming: Phone connects over A2DP (Classic) for audio; Gateway forwards audio to local speaker output.
4. Management: Phone or browser connects to Gateway's local web UI for device management and audit log viewing.

## Data models (core)
- Device {
  - id: string (local UUID)
  - bt_address: string
  - name: string
  - paired_at: timestamp
  - last_seen: timestamp
  - trusted: bool
}
- Session {
  - id: string
  - device_id: string
  - started_at: timestamp
  - ended_at: timestamp
  - streaming: bool
}
- AuditLogEntry {
  - id: string
  - timestamp: timestamp
  - event_type: enum(pairing, unpairing, connect, disconnect, error)
  - device_id: string
  - metadata: object
}

## State management
- Local-first: gateway holds authoritative state (devices, sessions, logs) in a lightweight local DB (SQLite or a simple JSON store for Phase 1).
- Mobile/web UI syncs state from the gateway via a REST or WebSocket API for live updates.
- Optional cloud sync should be an opt-in feature guarded behind config flags and feature toggles.

## Critical API endpoints (gateway — example)
- `GET /api/devices` — list paired/discovered devices
- `POST /api/devices/:id/pair` — initiate pairing / provisioning flow
- `POST /api/devices/:id/unpair` — remove a device
- `GET /api/sessions` — current session list
- `GET /api/logs` — audit logs (paginated)
- WebSocket `/ws` — live updates for UI

## Hardware choices and guidance
- ESP32
  - Pros: low-cost, built-in BT stack, good for simple gateways.
  - Cons: limited CPU/memory; implementing a full web UI on-device is constrained.
- Raspberry Pi
  - Pros: full Linux environment, rich tooling, easy to run gateway + web UI, easier debugging.
  - Cons: higher power and cost.

Recommendation: Use Raspberry Pi as the primary AV rack-mounted gateway for Phase 1 and development. Implement a minimal ESP32 firmware prototype later as an embedded reference or satellite device.

## Security notes
- Use Bluetooth's built-in encryption for A2DP streams; require explicit PIN-based pairing for trust establishment.
- Store minimal audit logs locally and rotate/evict old logs per policy.

---
Last updated: 2026-05-21
