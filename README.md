<div align="center">

<img src="assets/icon.svg" width="96" height="96" alt="RVNX Logo" />

# RVNX

**RVNX lets you control your PC with free AI. Use natural-language commands to open apps, manage files, run system actions, and automate workflows — locally or with free AI models.**

<br />

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-22d3ee?style=for-the-badge&logo=githubpages&logoColor=0c0a1d)](https://rishabhvaibhav.github.io/RVNX/)
[![License: MIT](https://img.shields.io/badge/License-MIT-7c3aed?style=for-the-badge)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-22d3ee?style=for-the-badge)](#platform-support)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A5%2022.13-4f46e5?style=for-the-badge&logo=node.js&logoColor=white)](#quick-start)
[![Electron](https://img.shields.io/badge/Electron-Desktop%20OS-141229?style=for-the-badge&logo=electron&logoColor=22d3ee)](#architecture)
[![Author](https://img.shields.io/badge/By-Rishabh%20Vaibhav-8b5cf6?style=for-the-badge)](https://github.com/Rishabhvaibhav/RVNX)

<br />

[Live Site](https://rishabhvaibhav.github.io/RVNX/) &nbsp;·&nbsp; [Quick Start](#quick-start) &nbsp;·&nbsp; [Features](#features) &nbsp;·&nbsp; [Design System](#rvnx-design-system) &nbsp;·&nbsp; [Architecture](#architecture) &nbsp;·&nbsp; [AI Providers](#ai-connections) &nbsp;·&nbsp; [Knowledge Graph](#knowledge-graph) &nbsp;·&nbsp; [Security](#security--control)

</div>

---

## Overview

**RVNX** is an open-source, voice- and text-first AI desktop control assistant designed by **Rishabh Vaibhav**. It floats unobtrusively over your workspace inside an obsidian-glass command bar, listens locally or responds to natural-language prompts, sees your screen when asked, and executes real desktop actions while keeping you firmly in control.

> **You stay in command.** Sensitive actions require explicit approval, built-in local commands work offline with zero API keys, and pressing `Stop` or `Esc` halts execution immediately.

<div align="center">

### [Explore the Interactive RVNX Showcase &rarr;](https://rishabhvaibhav.github.io/RVNX/docs)

<sub>Try the live drag-anywhere command bar, interactive Settings walkthrough, brand assets, design tokens, and full screen gallery.</sub>

[![Open RVNX Interactive Showcase](https://img.shields.io/badge/Open%20Interactive%20Homepage-rishabhvaibhav.github.io%2FRVNX-7c3aed?style=for-the-badge&logo=googlechrome&logoColor=white)](https://rishabhvaibhav.github.io/RVNX/)

<sub>Source: [`docs/index.html`](docs/index.html)</sub>

</div>

---

## Features

| Capability | Description |
| :--- | :--- |
| **Voice & Text Command Bar** | Invoke RVNX with `Ctrl + Space` (`⌃ Space` on macOS), speak naturally with built-in local speech-to-text, or type directly. |
| **Drag-Anywhere Bar & Settings** | Grab the floating bar anywhere on its chrome—or grab the Settings page header—and move it freely anywhere on screen so it never blocks the tab or window behind it. |
| **Local-First & Free AI** | Run fully on-device models, connect Ollama / LM Studio / vLLM, use your own API key, or sign in with supported AI plans. |
| **Desktop Automation** | Open apps, manage files, scroll, click, type, label elements, capture screenshots, and automate multi-step workflows across windows. |
| **74+ Languages** | Multilingual UI, voice wake phrase recognition (`Hey RVNX` / `R V N X`), and localized command shortcuts. |
| **Built-In Safety Guard** | Mandatory user review before risky actions, context-isolated Electron renderer, narrow IPC channels, and secrets kept exclusively in the main process. |
| **Knowledge Graph Included** | Ships with a full `graphify-out/` codebase graph (`graph.json`, `graph.html`, `GRAPH_REPORT.md`) for instant architecture exploration. |

---

## RVNX Design System

RVNX features a custom **Neural Command OS** interface powered by a single source of truth in [`design/tokens.json`](design/tokens.json), compiled directly into [`app/tokens.css`](app/tokens.css):

| Layer | Design Tokens & Visual Language |
| :--- | :--- |
| **Surfaces** | Dark obsidian glass (`#191632f7` → `#0c0b1cfa`), solid high-contrast fallback (`#141229`), recessed input wells (`#06051299`). |
| **Brand Accents** | Electric violet (`#7c3aed` / `#8b5cf6`), electric cyan (`#22d3ee`), deep neural indigo (`#4f46e5`), lavender-ice daylight (`#f0eeff`). |
| **Status Indicators** | Emerald (`#34d399`), amber (`#fbbf24`), and coral-rose (`#fb7185`) — always paired with distinct shapes for accessibility. |
| **Setup & Voice Visuals** | Perspective neural grid, drifting synaptic constellation nodes, layered signal ribbons ([`app/sky.js`](app/sky.js)), and a dual-harmonic cyan/white voice pulse ([`app/wave.js`](app/wave.js)). |
| **Brand Mark** | Geometric `R` monogram with an electric cyan-to-violet faceted leg ([`assets/icon.svg`](assets/icon.svg), [`assets/icon.png`](assets/icon.png), [`assets/tray.png`](assets/tray.png)). |
| **Screen Gallery** | All **114** UI states documented and rendered in [`design/screens/`](design/screens/) and [`design/SCREENS.md`](design/SCREENS.md). |

---

## AI Connections

Choose how RVNX thinks — switch anytime in **Settings**:

| Option | Privacy | Cost | Notes |
| :--- | :---: | :---: | :--- |
| **Local On-Device AI** | 100% private | Free | Nothing leaves your computer. |
| **Custom Server (Ollama, LM Studio, vLLM)** | Local / self-hosted | Free | Any OpenAI-compatible endpoint. |
| **Your Own API Key** | Direct to provider | Pay-as-you-go | OpenAI, Google Gemini, OpenRouter, DeepSeek, Vercel, and more. |
| **Account Sign-In** | Provider account | Existing plan | Connect your existing ChatGPT plan. |

---

## Architecture

```mermaid
flowchart LR
    U["User (Voice / Text)"] --> B["Floating Bar<br/>(app/bar.html + bar.js + bar.css)"]
    B --> S["Settings & Setup<br/>(app/settings.js + setup.js)"]
    B --> IPC["Preload IPC Bridge<br/>(contextIsolation + sandbox)"]
    IPC --> M["Main Process<br/>(app/main.js)"]
    M --> L["Language & Wake Parser<br/>(app/languages.js)"]
    M --> AI["AI Providers / Local Servers<br/>(app/local-services.js, openai.js)"]
    M --> G["Safety Guard & Review<br/>(app/controls/guard.js, review.js)"]
    G --> OS["Desktop Drivers<br/>(Windows / macOS / Linux)"]
```

---

## Quick Start

### Prerequisites

- **Node.js** `>= 22.13.0` (Node 24 recommended)
- **npm**
- **Python 3** (optional, for audio/demo scripts & `graphify` — see [`requirements.txt`](requirements.txt))

### Run From Source

```bash
# 1. Clone the repository
git clone https://github.com/Rishabhvaibhav/RVNX.git
cd RVNX

# 2. Verify lockfile & install Node dependencies
node scripts/check-lockfile.js
npm ci --ignore-scripts

# 3. Start RVNX
npm start
```

### Python Tooling (Optional)

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Useful Scripts

| Command | Purpose |
| :--- | :--- |
| `npm start` | Launch the RVNX desktop application |
| `npm run cli` | Run the headless CLI ([`bin/rvnx-cli.js`](bin/rvnx-cli.js)) |
| `npm run check` | Format check (Prettier) and run the full `node --test` suite |
| `npm run smoke` | Run the desktop smoke test |
| `npm run design` | Rebuild `app/tokens.css`, prototype tokens, and screen catalog |
| `npm run pack` | Build an unpackaged local dev bundle |
| `npm run dist` | Build distributable installers for the current platform |

---

## Platform Support

| Platform | Windowing & Controls | Notes |
| :--- | :--- | :--- |
| **Windows 11 / 10** | Native helper (`rvnx-controls.exe`) + acrylic taskbar theme | Default design environment; full drag-anywhere bar & Settings. |
| **macOS** | Accessibility & Screen Recording permissions | Apple Silicon & Intel support; signed/hardened runtime config included. |
| **Linux** | X11 (`xdotool`), GNOME Wayland portal, Hyprland/Omarchy, niri/Sway | See [`docs/linux.md`](docs/linux.md) and [`packaging/omarchy/rvnx.lua`](packaging/omarchy/rvnx.lua). |

---

## Knowledge Graph

RVNX ships with a pre-built **Graphify** knowledge graph inside [`graphify-out/`](graphify-out/):

- [`graphify-out/graph.json`](graphify-out/graph.json) — Structured graph of **6,213 nodes** and **13,248 edges** across **328 communities**
- [`graphify-out/graph.html`](graphify-out/graph.html) — Interactive visual explorer
- [`graphify-out/GRAPH_REPORT.md`](graphify-out/GRAPH_REPORT.md) — Generated structural report

Keep it up to date after code changes:

```bash
graphify update .
```

---

## Project Structure

```text
RVNX/
├── app/                # Electron main process, bar, setup, settings, UI tokens, OS adapters
├── assets/             # RVNX R-monogram vector & raster icons (icon.svg, icon.png, tray.png)
├── bin/                # CLI entry point (rvnx-cli.js)
├── design/             # Design tokens, interactive prototype, docs & 114 screen captures
├── docs/               # Guides, benchmarks, demos, and 74+ language docs
├── graphify-out/       # Codebase knowledge graph (graph.json, graph.html, GRAPH_REPORT.md)
├── packaging/          # Platform packaging configs (macOS entitlements, Omarchy Lua, servers)
├── scripts/            # Build, verification, design, and benchmark scripts
├── test/               # Node test suite & platform verification scripts
├── requirements.txt    # Optional Python dependencies
└── package.json        # Electron app manifest & npm scripts
```

---

## Security & Control

- Sandboxed renderers with strict `contextIsolation` and explicit Content Security Policies.
- API keys and tokens are kept strictly in the main process and never committed (`.env` files are excluded via [`.gitignore`](.gitignore)).
- Every sensitive desktop action goes through explicit validation and user review before execution.
- Read [`SECURITY.md`](SECURITY.md) for the full threat model and data-flow documentation.

---

## License

Licensed under the [MIT License](LICENSE) &copy; 2026 **Rishabh Vaibhav**.

<div align="center">
  <sub>Built with focus by <a href="https://github.com/Rishabhvaibhav">Rishabh Vaibhav</a> &amp; RVNX contributors</sub>
</div>
