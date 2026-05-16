# DevWidget 🚀

A modern floating developer productivity widget built with **Tauri + React + TypeScript + TailwindCSS**.

![DevWidget Preview](./preview.png)

## Features

- 🪟 **Floating window** — always on top, frameless, transparent background
- 🌊 **Glassmorphism UI** — dark translucent panels with blur effects
- 🔥 **LeetCode Tracker** — solved count, difficulty breakdown, circular progress
- 🐙 **GitHub Tracker** — daily/weekly/monthly commits, contribution heatmap
- ⏱️ **Pomodoro Timer** — focus/break modes, session tracking, animated ring
- 🔥 **Streak Counter** — daily coding streak with dot calendar visualization
- 💾 **Local persistence** — all data saved via Zustand + localStorage
- 🎨 **Accent colors** — Green / Blue / Purple / Amber themes
- 🔲 **Compact mode** — collapse to just the title bar

---

## Prerequisites

### 1. Install Rust
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source ~/.cargo/env
```

### 2. Install Node.js (v18+)
```bash
# Using nvm (recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

### 3. Install Tauri system dependencies

**macOS:**
```bash
xcode-select --install
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install -y libwebkit2gtk-4.0-dev build-essential curl wget file libssl-dev \
  libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev
```

**Windows:**
- Install [Microsoft Visual Studio C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)
- Install [WebView2](https://developer.microsoft.com/en-us/microsoft-edge/webview2/)

---

## Getting Started

### Install dependencies
```bash
cd devwidget
npm install
```

### Run in development mode
```bash
npm run tauri dev
```
This starts the Vite dev server and the Tauri window simultaneously.

### Build for production
```bash
npm run tauri build
```
Outputs a native binary in `src-tauri/target/release/` and an installer in `src-tauri/target/release/bundle/`.

---

## Development (browser only, no Tauri)
```bash
npm run dev
```
Opens at `http://localhost:1420` — all UI works, but native Tauri APIs (always-on-top, minimize, etc.) are gracefully disabled.

---

## Project Structure

```
devwidget/
├── src/
│   ├── main.tsx              # React entry point
│   ├── App.tsx               # Root widget shell, title bar, nav
│   ├── index.css             # TailwindCSS + glass utilities
│   ├── store/
│   │   └── index.ts          # Zustand store (LeetCode, GitHub, Pomodoro, Settings)
│   └── components/
│       ├── Dashboard.tsx     # Tab content router
│       ├── ProgressCard.tsx  # LeetCode + GitHub cards
│       ├── TimerCard.tsx     # Pomodoro timer with animated ring
│       ├── StreakCard.tsx     # Daily streak with dot calendar
│       └── SettingsModal.tsx # Bottom-sheet settings panel
├── src-tauri/
│   ├── src/main.rs           # Rust Tauri entry point
│   ├── Cargo.toml            # Rust dependencies
│   ├── build.rs              # Tauri build script
│   └── tauri.conf.json       # Window config (size, transparency, always-on-top)
├── tailwind.config.js
├── vite.config.ts
└── package.json
```

---

## Customization

### Change accent color
Open **Settings** (gear icon) → **Accent** → pick a color dot.

### Update your usernames
Settings → **Accounts** → enter your GitHub / LeetCode usernames.

### Add real data fetching
The mock data in `src/store/index.ts` can be replaced with real API calls:
- **GitHub**: Use the [GitHub REST API](https://docs.github.com/en/rest) — `/users/{username}/events`
- **LeetCode**: Use an unofficial API like `https://leetcode-stats-api.herokuapp.com/{username}`

Example in a React hook:
```ts
useEffect(() => {
  fetch(`https://leetcode-stats-api.herokuapp.com/${settings.leetcodeUsername}`)
    .then(r => r.json())
    .then(data => updateLeetCode({
      solved: data.totalSolved,
      easy: data.easySolved,
      medium: data.mediumSolved,
      hard: data.hardSolved,
    }));
}, [settings.leetcodeUsername]);
```

---

## Window Behavior

The widget is configured in `src-tauri/tauri.conf.json`:
- **340×640px** default, resizable
- **Transparent + no decorations** — relies on CSS rounded corners
- **Always on top** by default (toggle in Settings)
- Drag the title bar to reposition

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop shell | Tauri 1.x (Rust) |
| UI framework | React 18 + TypeScript |
| Styling | TailwindCSS 3 |
| Animation | Framer Motion 10 |
| State | Zustand 4 (persist middleware) |
| Build tool | Vite 5 |

---

## License

MIT
