# Iyaad's Personal Portfolio Website

A Fallout-inspired CRT terminal portfolio website built with React.

## Features

- Synchronized CRT boot preloader (`background.webp` with PNG fallback + font readiness timeout).
- Responsive CRT display projection on desktop/landscape and dedicated mobile CRT bezel frame on narrow/portrait screens.
- Lightweight CSS CRT scanline & vignette overlay (no multi-megabyte scanline image).
- Interactive terminal shell with command history (`↑`/`↓`), `Tab` autocomplete, typewriter reveals, and easter-egg commands (`whoami`, `ls`, `skills`, `theme`, `sfx`, `scanlines`, `robco`, `sudo`, `help`, `clear`).
- Procedural Web Audio API mechanical typewriter and UI click sound effects with `[SFX: ON/OFF]`, `[SCANLINES: ON/OFF]`, and `[THEME: GREEN/AMBER]` controls.
- Full keyboard menu navigation (`↑`/`↓` + `Enter`, `Esc` to go back).
- Pages for Home (About), Education, Experience, Projects, and Contact.

## Tech Stack
- React.js (`react-router-dom` `HashRouter`)
- CSS3 (Custom Properties, Flexbox, CSS Scanlines)
- Web Audio API
- JavaScript

### Prerequisites
- npm
- Node.js

## Available Scripts

### `npm start`
Runs the app in development mode at [http://localhost:3000](http://localhost:3000).

### `npm run build`
Builds the app for production into the `build` folder.

### `npm test`
Launches the test runner in interactive watch mode.

### `npm run deploy`
Deploys the final build to GitHub Pages.
