<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/banners/banner-pump-phm-simulator-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/banners/banner-pump-phm-simulator-light.png" />
    <img alt="pump-phm-simulator-demo · 航道 Tao.S" src="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/banners/banner-pump-phm-simulator-light.png" width="100%" />
  </picture>
</p>

# pump-phm-simulator-demo

**A self-contained, pure-static WebGL2 interactive 3D teaching simulator for axial piston pump wear, cavitation coupling, and PHM.**

Explore four synthetic degradation scenarios, live KPIs, wear coloration, waveform phase control, and time-filtered alarms directly in your browser — **[Launch Live Demo on GitHub Pages](https://tao-of-sailing.github.io/pump-phm-simulator-demo/)** *(zero install, pure client-side execution)*.

[![航道 Tao.S](https://img.shields.io/badge/%E8%88%AA%E9%81%93-Tao.S-C88A3B?style=flat-square&labelColor=1D2F38)](https://github.com/Tao-of-Sailing)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-586B72?style=flat-square&labelColor=1D2F38)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-5C95A8?style=flat-square&labelColor=1D2F38)](https://tao-of-sailing.github.io/pump-phm-simulator-demo/)
[![Static WebGL2](https://img.shields.io/badge/Runtime-Pure_Static_WebGL2-5C95A8?style=flat-square&labelColor=1D2F38)](#local-quickstart)

**English** | [简体中文](README.zh-CN.md)

---

![Axial Piston Pump PHM Interactive Simulator Desktop View](docs/demo-desktop.png)

*Desktop view (1920×1080, standard font size) showing the concurrent piston & slipper wear scenario at 420 h. All telemetry curves, wear indices, health scores, and RUL estimates shown above are synthetic teaching simulations.*

> **Teaching Simulation Scope Notice**  
> **All signals, wear indices, Health Index (HI), and Remaining Useful Life (RUL) estimates in this project are synthetic teaching simulations.** They do not represent enterprise bench measurements, validated diagnostic algorithms, or verified life-prediction accuracy. The application runs strictly in simulation mode with zero real-data replay, file upload, or remote telemetry push.

---

## What It Is & What You Need

| What This Repository Provides | What You Provide |
| --- | --- |
| Pure-static web app (`index.html`, `src/`, `styles/`, `.nojekyll`) using relative paths for direct GitHub Pages subpath hosting | A modern browser supporting **WebGL 2** and **ES Modules** (verified on Chrome; see [Verification Matrix](#verification-matrix)) |
| Procedural 3D nine-piston swashplate pump (`Three.js r170` bundled locally in `vendor/`, zero CDN calls) | **Python 3** (standard library only) if running locally via `launch.py` or the macOS/Windows double-click launchers |
| Fixed-seed (`20261201`) deterministic PHM simulation engine across four degradation scenarios | Optional: a local HTTP server of your choice if you prefer not to use `launch.py` |

No `npm install`, no bundler, no external API keys, and no runtime network requests are required.

---

## Features & Four Simulation Scenarios

1. **Healthy Baseline** (`healthy`) — Nominal steady-state reference over 0–750 h.
2. **Valve-Plate Progressive Wear** (`valve`) — Gradual clearance growth on the port/valve plate pair.
3. **Concurrent Piston #3/#4 & Slipper Wear** (`compound`) — Coupled multi-component wear (default initial scene at 420 h).
4. **Inlet Low-Pressure & Wear Coupling** (`cavitation`) — Altered inlet condition elevating outlet pressure ripple and casing vibration.

**Interactive capabilities included:**

- **I2 Industrial DCS Dashboard:** Four live KPIs (`HI`, `RUL`, volumetric efficiency $\eta_v$, and alarm state `ALM`).
- **Interactive 3D Nine-Piston Assembly:** Rotate, zoom, pick individual pistons/subassemblies, switch camera presets (`Overview`, `Valve Plate`, `Piston & Bore`, `Slipper & Swashplate`, `Reset`), adjust casing opacity, toggle exploded view, toggle spatial labels, and locate alarmed components directly.
- **Wear-Driven Coloration & Critical Framing:** Components shift color with synthetic degradation severity; diagnostic banner highlights affected parts; critical states trigger red viewport edge glow.
- **Telemetry Waveforms & Trend Chart:** Four primary channels (`PT-01` outlet pressure, `FT-02` case drain flow, `FT-03` main flow, `ACC-04` casing vibration RMS), auxiliary channels in the drawer, SVG history + extrapolated trend with a 2.5%–97.5% hypothetical ensemble band.
- **Time-Filtered Alarm Log:** Advisory, warning, and critical events rebuilt deterministically from the current scenario and operating hour (`0–750 h`). Rewinding the timeline removes future events; repeated renders do not duplicate rows; there is no cross-session event database.
- **Accessibility & Display Controls:** Three reading font sizes (`standard`, `larger`, `large` stored under an isolated browser-local key), fullscreen toggle, and `prefers-reduced-motion` support.

---

## How to Operate

- **Initial State & Timeline:** Starts paused at `420 h`. Scrub the timeline across `0–750 h` or play at `1×`, `5×`, or `20×` (`1×` advances 1 demo operating hour per wall-clock second).
- **Pressure Waveform Playback Rule:** Outlet pressure remains static while paused (`压力待播`). Pressing main **Play** animates the single-revolution waveform at `1/500` viewing speed (`压力慢放`); pausing stops the waveform again. The telemetry freeze button (`压力定格`) lets you freeze waveform phase while playing, and never overrides a paused main timeline.
- **Independent Shaft Rotation:** The main shaft rotation switch inside **Parts & Display** (`部件与显示`) runs at a separate viewing speed and does not represent physical `3000 r/min` angular velocity.

---

## Local Quickstart

> **Important:** Do not open `index.html` directly via `file://` — browser ES Module security policies require serving over `http://`.

### Option 1: Online via GitHub Pages (Zero Setup)

Open **[https://tao-of-sailing.github.io/pump-phm-simulator-demo/](https://tao-of-sailing.github.io/pump-phm-simulator-demo/)** in a WebGL2-capable browser.

### Option 2: Run Locally (macOS / Linux — Bash / Zsh)

Double-click `start-macos.command` (run `chmod +x start-macos.command` once if macOS prompts for permission), or run from the repository root:

```bash
python3 launch.py
# Optional fixed port or headless launch:
python3 launch.py --port 8768 --no-browser
```

### Option 3: Run Locally (Windows — PowerShell / Double-Click)

Double-click `start-windows.bat` (which tries `py -3` then `python`), or run in PowerShell from the repository root:

```powershell
py -3 launch.py
# Or if Python is on PATH as python:
python launch.py --port 8768
```

`launch.py` uses Python 3's standard library only, binds strictly to `127.0.0.1` on an available port, and leaves other local services untouched. Press `Ctrl+C` in the terminal window to stop.

---

## Simulation Model Framing

| Parameter | Simulation Setting |
| --- | --- |
| Nominal Pressure / Speed / Swashplate Angle | `28 MPa` / `3000 r/min` / `14°` |
| Number of Pistons | `9` |
| Simulation Timeline | `0–750 h` |
| Equivalent Displacement | `~15.722 cm³/rev` |
| Demonstration Failure Criteria | Case drain flow $\ge 2.15\text{ L/min}$ OR volumetric efficiency $\le 85\%$ (whichever occurs first) |
| Dominant Pressure Component | `450 Hz` (visualized at `1/500` slow-motion speed during Play) |
| Pressure Window | `256` samples at `12800 Hz` simulation setting (one nominal revolution) |
| Fixed PRNG Seed | `20261201` |

[src/phm-engine.js](src/phm-engine.js) uses preset degradation curves, rule-based synthetic signals, and scenario templates so identical scenarios and timestamps always reproduce identical frames. The healthy baseline typically stays below thresholds across the horizon; RUL prediction is withheld when operating history is under `20 h`. Beyond `20 h`, RUL fits a local trend and positive degradation acceleration over up to the past `80 h` across `41` hypothetical ensemble members (`2.5%–97.5%` uncalibrated quantile band). Dimensions, clearances, and sensor tags are generic schematic representations rather than manufacturer CAD, CFD, test-bench calibration, or cavitation vapor-pressure standards.

---

## Verification Matrix

We explicitly separate historical local delivery checks from current-round verification and untested environments:

| Scope | Environment | Status & Notes |
| --- | --- | --- |
| **Historical Local Baseline** (pre-branding handoff, 2026-12-02) | Local macOS Chrome 158 + Python Playwright | **110 assertions, 15 viewport/font layouts passed** (0 console/HTTP errors, 0 external requests, subpath simulation). See [docs/VALIDATION.md](docs/VALIDATION.md). |
| **Current Round Local & Pre-Push Audit** (2026-12-02) | macOS static server + subpath simulation (`/pump-phm-simulator-demo/`) + `audit_repo.py` | **Passed** after brand UI & Apache-2.0 updates (0 console/HTTP/external errors; fixed mobile `large`-font header overlap; 31 files, 0 audit warnings/errors). See [docs/VALIDATION.md](docs/VALIDATION.md). |
| **Live GitHub Pages Subpath** (2026-12-02) | `https://tao-of-sailing.github.io/pump-phm-simulator-demo/` (webview browser) | **Passed**: 14 unique local subpath assets `200 OK`, 0 external requests, 0 console errors; desktop `1920×1080` & mobile `375×900` (`standard`/`larger`/`large`) 0 overflow; 4 scenarios, play/pause waveform rule, 3D controls, drawer links, and `600 h -> 200 h` alarm rewind verified. Fullscreen button clicked cleanly without error (embedded webview did not enter OS fullscreen). |
| **Windows Double-Click Launcher (`start-windows.bat`)** | Windows 10/11 hardware | **Script-compatible by static review (CRLF, ASCII); untested on real Windows hardware.** |
| **Other Browsers & Devices** | Safari, Firefox, physical mobile phones, conference screens, custom domains | **Untested.** |

---

## Repository Structure

```text
pump-phm-simulator-demo/
├── index.html                  # Standalone entry with relative importmap
├── launch.py                   # Python 3 stdlib local HTTP launcher (127.0.0.1)
├── start-macos.command         # macOS double-click launcher
├── start-windows.bat           # Windows double-click launcher (CRLF, ASCII)
├── .nojekyll                   # Bypass GitHub Pages Jekyll processing
├── LICENSE                     # Apache License 2.0
├── NOTICE                      # Copyright & bundled third-party notice
├── THIRD_PARTY_NOTICES.md      # Three.js MIT & Kaiyuan Small Seal SIL OFL 1.1 details
├── ASSET_PROVENANCE.md         # Origin & license record for backdrop, brand marks, and 3D assets
├── src/
│   ├── main.js                 # Entry lifecycle & isolated font-size key
│   ├── phm-showroom.js         # UI controller, playback rules & About/License drawer
│   ├── phm-showroom-scene.js   # Three.js 3D pump scene & interaction
│   ├── valve-geometry.js       # Procedural valve-plate geometry
│   ├── phm-engine.js           # Deterministic teaching simulation engine
│   └── phm-showroom-charts.js  # SVG waveform & RUL trend renderer
├── styles/
│   ├── base.css                # Base reset & three reading font sizes
│   └── showroom.css            # I2 dark-blue DCS layout & responsive rules
├── assets/
│   ├── brand/                  # Local Tao.S L1 vector marks (zero external runtime requests)
│   └── studio-background.png   # Original AI-generated empty-showroom backdrop
├── vendor/                     # Local Three.js r170, OrbitControls, Reflector & THREE-LICENSE.txt
└── docs/                       # Validation record & demo screenshots
```

---

## License & Third-Party Notices

- **Project License:** **Apache License 2.0** ([LICENSE](LICENSE), [NOTICE](NOTICE)) — `Copyright 2026 Tao-of-Sailing (航道 Tao.S)`. Apache-2.0 applies only to original code, procedural 3D geometry, simulation logic, documentation, and original artwork authored for this repository, and grants no additional rights in third-party components.
- **Bundled 3D Dependencies:** `Three.js r170`, `OrbitControls`, and `Reflector` under `vendor/` remain licensed under the **MIT License** (`Copyright © 2010-2024 three.js authors`; see [vendor/THREE-LICENSE.txt](vendor/THREE-LICENSE.txt) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).
- **Showroom Backdrop:** [assets/studio-background.png](assets/studio-background.png) is an original AI-generated empty-showroom backdrop created for this project and released under Apache-2.0 (see [ASSET_PROVENANCE.md](ASSET_PROVENANCE.md)).
- **README Footer Seal Glyphs:** The `Tao.S + Z1` signature footer references `Kaiyuan Small Seal Font` (`U+3E897`, `U+3D55D`) under **SIL OFL 1.1** (see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).

---

## Updating & Redeploying

This repository deploys directly from the `main` branch root `/` on GitHub Pages with zero build step:

1. Edit files locally and test with `python3 launch.py`.
2. Run the pre-push check (BOM, broken relative links, path leaks) and verify `git status`.
3. Commit and run `git push origin main` — GitHub Pages rebuilds and publishes automatically within ~1 minute.

---

<table width="100%">
  <tr>
    <td align="left" valign="middle">
      <a href="https://github.com/Tao-of-Sailing">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/logo/logo-icon-inverse.svg" />
          <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/logo/logo-icon.svg" />
          <img alt="航道 Tao.S" src="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/logo/logo-icon.svg" width="26" align="absmiddle" />
        </picture>
      </a>
      &nbsp;<strong>航道 Tao.S</strong> · 顺风轻舵，自然而为。 · <em>Light on the helm, moving with the wind.</em>
    </td>
    <td align="right" valign="middle" width="210">
      <a href="https://github.com/Tao-of-Sailing">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/signature/signature-inverse.svg" />
          <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/signature/signature-primary.svg" />
          <img alt="Tao.S 航道签名" src="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/signature/signature-primary.svg" width="184" />
        </picture>
      </a>
    </td>
  </tr>
</table>
