# New Year 2027 ASCII (v2)

Interactive Happy New Year 2027 ASCII greeting web application built with React and Vite, featuring a custom ASCII rendering engine, portrait background removal, fireworks, Web Audio sound effects, PNG export, and shareable links.

- **Live Demo:** https://new-year-2027-ascii-v2.vercel.app
- **Author:** Tonmoy Modak ([Tonmoy-Modak](https://github.com/Tonmoy-Modak))

## Features
- Custom ASCII portrait and typography rendering
- Fireworks animation and Web Audio SFX
- Control dock with `TM` logo, photo upload, share popover, credit popover, and toast notifications
- PNG export and shareable greeting flow

## Tech Stack
- React, Vite, JavaScript, CSS
- Custom engine modules (`src/engine/`)
- Vercel (Production Hosting)

## Project Structure
- `src/components/` — UI controls (`ControlDock.jsx`, `SharePopover.jsx`, `CreditPopover.jsx`, `TMLogo.jsx`, `ToastBanner.jsx`)
- `src/engine/` — Rendering, background removal, fireworks, portrait, typography, config, and audio modules
- `src/App.jsx` & `src/styles.css` — Main app shell and styling

## Local Development
```bash
npm install
npm run dev
npm run build
