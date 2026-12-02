<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/banners/banner-pump-phm-simulator-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/banners/banner-pump-phm-simulator-light.png" />
    <img alt="pump-phm-simulator-demo · 航道 Tao.S" src="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/banners/banner-pump-phm-simulator-light.png" width="100%" />
  </picture>
</p>

# pump-phm-simulator-demo

**A zero-build, pure-static WebGL2 interactive 3D teaching simulator for axial piston pump wear, cavitation coupling, and PHM.**

Built with six native ES Modules and a bundled local copy of `Three.js r170`—no `npm install`, no bundler, and no external API or CDN dependencies. Explore four synthetic degradation scenarios, live waveforms, wear coloration, and time-filtered alarms directly in your browser:

- **Launch English UI:** **[https://tao-of-sailing.github.io/pump-phm-simulator-demo/en.html](https://tao-of-sailing.github.io/pump-phm-simulator-demo/en.html)**
- **Launch Chinese UI (`中文界面`):** **[https://tao-of-sailing.github.io/pump-phm-simulator-demo/zh.html](https://tao-of-sailing.github.io/pump-phm-simulator-demo/zh.html)**
- **Auto-detect Language Entry:** **[https://tao-of-sailing.github.io/pump-phm-simulator-demo/](https://tao-of-sailing.github.io/pump-phm-simulator-demo/)** *(Example deep link: [`?scenario=cavitation&t=560`](https://tao-of-sailing.github.io/pump-phm-simulator-demo/en.html?scenario=cavitation&t=560))*

[![航道 Tao.S](https://img.shields.io/badge/%E8%88%AA%E9%81%93-Tao.S-C88A3B?style=flat-square&labelColor=1D2F38)](https://github.com/Tao-of-Sailing)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-586B72?style=flat-square&labelColor=1D2F38)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-5C95A8?style=flat-square&labelColor=1D2F38)](https://tao-of-sailing.github.io/pump-phm-simulator-demo/en.html)
[![Static WebGL2](https://img.shields.io/badge/Runtime-Pure_Static_WebGL2-5C95A8?style=flat-square&labelColor=1D2F38)](#local-quickstart)

**English** | [简体中文](README.zh-CN.md)

---

![Animated walkthrough of the Axial Piston Pump PHM Simulator in English](docs/demo-hero-en.gif)

*4.2 s walkthrough showing live degradation playback, cavitation scenario switching, critical alarm framing, and 3D part focus. See also static high-res views: [Desktop (1920×1080)](docs/demo-desktop-en.png) · [Critical State](docs/demo-critical-en.png) · [Mobile Large Font](docs/demo-mobile-en.png). All telemetry curves, wear indices, health scores, and RUL estimates are synthetic teaching simulations.*

> **Teaching Simulation Scope Notice**  
> **All signals, wear indices, Health Index (HI), and Remaining Useful Life (RUL) estimates in this project are synthetic teaching simulations.** They do not represent enterprise bench measurements, validated diagnostic algorithms, or verified life-prediction accuracy. The application runs strictly in simulation mode with zero real-data replay, file upload, or remote telemetry push.

---

## What It Is & What You Need

| What This Repository Provides | What You Provide |
| --- | --- |
| Pure-static bilingual web app (`index.html`, `en.html`, `zh.html`, `src/`, `styles/`, `.nojekyll`) using relative paths for direct GitHub Pages subpath hosting | A modern browser supporting **WebGL 2** and **ES Modules** (verified on Chrome; see [Verification Matrix](#verification-matrix)) |
| Procedural 3D nine-piston swashplate pump (`Three.js r170` bundled locally in `vendor/`, zero CDN calls) | **Python 3** (standard library only) if running locally via `launch.py` or the macOS/Windows double-click launchers |
| Fixed-seed (`20261201`) deterministic PHM simulation engine across four degradation scenarios + shareable URL parameters | Optional: any static HTTP server of your choice if you prefer not to use `launch.py` |

No `npm install`, no bundler, no external API keys, and no external API or CDN dependencies (all static assets load from the same origin).

---

## Features & Four Simulation Scenarios

1. **Healthy Baseline** (`healthy`) — Nominal steady-state reference over 0–750 h.
2. **Valve-Plate Progressive Wear** (`valve`) — Gradual clearance growth on the port/valve plate pair.
3. **Concurrent Piston #3/#4 & Slipper Wear** (`compound`) — Coupled multi-component wear (default initial scene at 420 h).
4. **Inlet Low-Pressure & Wear Coupling** (`cavitation`) — Altered inlet condition elevating outlet pressure ripple and casing vibration.

**Interactive capabilities included:**

- **Instant Bilingual UI (`EN` / `中文`):** Dedicated entry pages (`en.html`, `zh.html`), automatic browser language detection on `index.html`, and an in-app header switch that preserves your active scenario, timestamp, camera angle, and font size.
- **Non-Intrusive First-Visit Micro-Guide & Deep Links:** A dismissible 3-step bottom hint guides new visitors without blocking the 3D viewport (`?guide=0` hides it; `?tour=1` forces it). Copy any scenario/timestamp/metric state directly from **Parts & Display -> Copy Scene Link** (`?scenario=cavitation&t=560&metric=flow&lang=en`).
- **I2 Industrial DCS Dashboard & 3D Assembly:** Four KPIs (`HI`, `RUL`, $\eta_v$, `ALM`), rotatable/zoomable nine-piston assembly, camera presets, opacity slider, exploded view, spatial labels, wear coloration, critical red edge glow, 4 primary + 4 auxiliary synthetic sensors, RUL trend + 2.5%–97.5% hypothetical band, and time-filtered alarm rewind.
- **Accessibility & Display Controls:** Three reading font sizes (`Std` / `Lg` / `XL`), fullscreen toggle, and `prefers-reduced-motion` support.

---

## How to Operate (Three Independent Time Scales)

- **1. Degradation Timeline (`0–750 h`):** Starts paused at `420 h`. Playing at `1×`, `5×`, or `20×` advances 1, 5, or 20 *demo operating hours* per wall-clock second (not physical pump runtime). Rewinding the timeline removes future alarm events deterministically with no cross-session database.
- **2. Outlet Pressure Waveform (`1/500×` Viewing Speed):** Outlet pressure stays static while paused (`Pressure Idle`). Pressing main **Play** animates the 256-sample single-revolution waveform at `1/500` viewing speed (`Pressure 1/500×`); pausing stops it again. The **Pressure Held** toggle lets you freeze waveform phase during playback and never overrides a paused timeline.
- **3. Independent Shaft Rotation:** **Shaft Visual Rotation** inside **Parts & Display** uses a separate cosmetic viewing rate and does not depict physical `3000 r/min` angular velocity.

---

## Local Quickstart

> **Important:** Do not open `index.html` or `en.html` directly via `file://` — browser ES Module security policies require serving over `http://`.

### Option 1: Online via GitHub Pages (Zero Setup)

Open **[https://tao-of-sailing.github.io/pump-phm-simulator-demo/en.html](https://tao-of-sailing.github.io/pump-phm-simulator-demo/en.html)** in a WebGL2-capable browser.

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

<details>
<summary><strong>Simulation Model Framing & Reusing / Customizing Parameters</strong></summary>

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

[src/phm-engine.js](src/phm-engine.js) uses preset degradation curves, rule-based synthetic signals, and scenario templates so identical scenarios and timestamps always reproduce identical frames. Dimensions, clearances, and sensor tags are generic schematic representations rather than manufacturer CAD, CFD, test-bench calibration, or cavitation vapor-pressure standards.

- **Changing Title, Branding, or Copy:** Edit `src/i18n.js`, `index.html`, `en.html`, `zh.html`, and `styles/showroom.css`.
- **Changing Pump Geometry or Thresholds:** Update `CONFIG`, `wearAt()`, and `quantities()` in `src/phm-engine.js`, keeping `src/phm-showroom-charts.js`, `src/phm-showroom-scene.js`, and documentation model tables synchronized.

</details>

---

## Verification Matrix

We explicitly separate historical local delivery checks from current-round verification and untested environments:

| Scope | Environment | Status & Notes |
| --- | --- | --- |
| **Historical Local Baseline** (pre-branding handoff, 2026-12-02) | Local macOS Chrome 158 + Python Playwright | **110 assertions, 15 viewport/font layouts passed** (0 console/HTTP errors, 0 external requests, subpath simulation). See [docs/VALIDATION.md](docs/VALIDATION.md). |
| **Portable In-Repo Check (`scripts/verify.py`)** | Python 3 stdlib (runnable from clean clone) | **Passed**: checks 27 required files, UTF-8 without BOM, relative links, Open Graph tags, and zero leaked local paths (`python3 scripts/verify.py`). |
| **Bilingual Layout & Media Capture** (2026-12-02) | Local Chrome headless CDP (`en.html`, `zh.html`) | **Passed**: `1920×1080` desktop & `375×900` mobile (`Std`/`Lg`/`XL`) 0 overflow and 0 header overlap in both EN & ZH; generated pure EN/ZH PNGs & `< 2 MB` hero GIFs. |
| **Live GitHub Pages Subpath** (2026-12-02) | `https://tao-of-sailing.github.io/pump-phm-simulator-demo/` (`en.html`, `zh.html`, deep links) | **Verified** in [docs/VALIDATION.md](docs/VALIDATION.md) (0 console/404/external errors). |
| **Windows Double-Click Launcher (`start-windows.bat`)** | Windows 10/11 hardware | **Script-compatible by static review (CRLF, ASCII); untested on real Windows hardware.** |
| **Other Browsers & Devices** | Safari, Firefox, physical mobile phones, conference screens, custom domains | **Untested.** |

---

## Repository Structure

```text
pump-phm-simulator-demo/
├── index.html                  # Auto-language entry + Open Graph metadata
├── en.html / zh.html           # Direct English & Chinese entries + localized OG cards
├── launch.py                   # Python 3 stdlib local HTTP launcher (127.0.0.1)
├── start-macos.command         # macOS double-click launcher
├── start-windows.bat           # Windows double-click launcher (CRLF, ASCII)
├── scripts/verify.py           # Portable zero-dependency repository self-check
├── .nojekyll                   # Bypass GitHub Pages Jekyll processing
├── LICENSE / NOTICE            # Apache License 2.0 & third-party copyright notice
├── THIRD_PARTY_NOTICES.md      # Three.js MIT & SIL OFL 1.1 font attributions
├── ASSET_PROVENANCE.md         # Origin & license record for backdrop, brand marks, and 3D assets
├── src/
│   ├── main.js                 # Entry lifecycle & isolated font-size key
│   ├── i18n.js                 # Zero-dependency EN/ZH dictionary & URL locale resolver
│   ├── phm-showroom.js         # UI controller, playback rules, micro-guide & deep links
│   ├── phm-showroom-scene.js   # Three.js 3D pump scene & interaction
│   ├── valve-geometry.js       # Procedural valve-plate geometry
│   ├── phm-engine.js           # Deterministic teaching simulation engine
│   └── phm-showroom-charts.js  # SVG waveform & RUL trend renderer
├── styles/                     # Base reset, I2 dark-blue DCS layout & responsive rules
├── assets/                     # Local Tao.S L1 marks & AI-generated showroom backdrop
├── vendor/                     # Local Three.js r170, OrbitControls, Reflector & THREE-LICENSE.txt
└── docs/                       # Validation record, EN/ZH hero GIFs & static screenshots
```

---

## License & Third-Party Notices

- **Project License:** **Apache License 2.0** ([LICENSE](LICENSE), [NOTICE](NOTICE)) — `Copyright 2026 Tao-of-Sailing (航道 Tao.S)`. Apache-2.0 applies only to original code, procedural 3D geometry, simulation logic, documentation, and original artwork authored for this repository, and grants no additional rights in third-party components.
- **Bundled 3D Dependencies:** `Three.js r170`, `OrbitControls`, and `Reflector` under `vendor/` remain licensed under the **MIT License** (`Copyright © 2010-2024 three.js authors`; see [vendor/THREE-LICENSE.txt](vendor/THREE-LICENSE.txt) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).
- **Showroom Backdrop & Brand Assets:** [assets/studio-background.png](assets/studio-background.png) is an original AI-generated empty-showroom backdrop released under Apache-2.0 (see [ASSET_PROVENANCE.md](ASSET_PROVENANCE.md)). Open-source typefaces rendered in the header banner and README signature footer are credited under SIL OFL 1.1 in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

## Updating & Redeploying

This repository deploys directly from the `main` branch root `/` on GitHub Pages with zero build step:

1. Edit files locally and test with `python3 launch.py` (or `py -3 launch.py` on Windows).
2. Run the portable verification script from the repository root:
   ```bash
   python3 scripts/verify.py
   ```
3. Commit and run `git push origin main`, then check the repository's **Actions / Pages** deployment status on GitHub for completion.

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
