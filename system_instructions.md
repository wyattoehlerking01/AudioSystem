# System Instructions

IMPORTANT: Always read this file before writing or modifying application code.

## Purpose
This document records the project's tech stack, coding patterns, folder structure, UI/UX styling rules, and coding constraints. It is the authoritative source of engineering rules for the repository and must be consulted at the start of every implementation task.

- ## Tech Stack (recommended)
- Embedded firmware (intermediary hardware): primary target is Raspberry Pi (rack-mounted AV gateway) using native C/C++ or Go/Node.js for gateway services. ESP32 is supported as an optional low-cost reference or satellite device. Rust is an acceptable alternative for on-device logic when appropriate.
- Audio streaming: Classic Bluetooth A2DP for high-quality music streaming; use BLE only for control/pairing where applicable.
- Gateway/server (optional): Go or Node.js (TypeScript) for lightweight local services and optional cloud sync.
- Mobile UI: Native mobile apps (Kotlin for Android, Swift for iOS) or a responsive web UI served by the gateway. React + TypeScript is recommended for web/mobile hybrid.

## Coding Patterns & Conventions
- Prefer explicit, strongly-typed languages on-device; avoid Python for on-device runtime unless unavoidable.
- Keep hardware-specific code isolated behind clean interfaces (driver layer, hal/board layer).
- Use feature-flagged modules for optional cloud features vs local-first flow.
- Write unit tests for logic that can run off-device; use hardware-in-the-loop tests for device integration.
- Follow consistent formatting & linting: use clang-format for C/C++/Rustfmt for Rust; Prettier + ESLint for JS/TS.

## Folder Structure (recommended)
- `firmware/` — embedded firmware projects (ESP32, RPi native code)
- `gateway/` — optional gateway/service (Go/Node.js) that runs on the RPi or cloud
- `mobile/` — mobile app code (native or React Native/Expo)
- `web/` — web management UI (React + TypeScript)
- `docs/` — design docs, architecture, release notes
- `scripts/` — helper scripts, provisioning tools
- `tests/` — integration and simulation test harnesses

## UI / UX Styling Rules
- Provide a continuous, seamless UI across screens and prompts.
- Use a neutral, accessible color palette (high contrast) and consistent component styles (buttons, inputs, toasts).
- Use skeleton loaders for asynchronous states and rate-limit visible toasts/errors (no more than 3 concurrent toasts).
- Provide consistent button sizes/variants (primary, secondary, ghost) and spacing scale.
- Accessibility: aim for WCAG AA contrast and keyboard / screenreader compatibility for web/mobile.

## Security & Privacy Constraints
- Pairing must present a PIN prompt to users and require confirmation for first-time connections.
- Default to local-only operation; any telemetry or cloud sync must be opt-in.
- Do not log PII by default. Any data retention or telemetry must be documented and opt-in.

## Testing & CI
- Unit tests are required for platform-independent logic.
- Integration tests for Bluetooth flows should include a hardware-in-the-loop harness and a simulated stack where possible.

## Developer Rule (mandatory)
1. ALWAYS read `system_instructions.md` before writing code or changing architecture. This file is the single source of truth for project constraints and conventions.

---
Last updated: 2026-05-21
