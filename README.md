# Toja Content Planner

**English** · [Español](README.es.md)

A free, open-source, **local-first** content planner for creators, freelancers, agencies, small businesses and developers. Plan your editorial calendar, organise ideas, and keep scripts and captions in one place — **no account, no server, no cost**. Your data stays in your browser.

[![CI](https://github.com/yoelvitoja/toja-content-planner/actions/workflows/ci.yml/badge.svg)](https://github.com/yoelvitoja/toja-content-planner/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**Live demo:** <https://yoelvitoja.github.io/toja-content-planner/> (loads with fictional sample data)

![Calendar view](docs/screenshots/calendar-light.png)

| Board (production pipeline) | Dark mode · Spanish | Mobile |
| --- | --- | --- |
| ![Board](docs/screenshots/board-light.png) | ![Dark mode in Spanish](docs/screenshots/calendar-dark-es.png) | ![Mobile](docs/screenshots/mobile.png) |

## Features (v0.1.0)

- 📅 **Interactive editorial calendar** — monthly grid, click a day to add content, drag items between days to reschedule, day detail panel (works on touch devices too).
- 💡 **Ideas backlog** — items without a date live in a side list; drag them onto a day to schedule.
- 🧭 **Production pipeline** — *idea → pending → recording → editing → review → published*, with a drag-and-drop Kanban board and a one-click "move to next status".
- ✍️ **Scripts & copy** — each item has idea notes, a script, a caption/copy field (with character count), tags, platform and format.
- 🏷️ **Platforms** — Instagram, TikTok, YouTube, Facebook, LinkedIn, X, Threads, Pinterest, Blog, Newsletter, Other.
- 🔎 **Filters** — free-text search, platform, status and date range, combined.
- 📤📥 **Import / export** — JSON (full backup) and CSV (spreadsheets; `;`-separated Excel files and BOM are handled). Merge or replace on import, with validation and clear error messages.
- 💾 **Local storage** — saved in your browser's `localStorage`; works offline once loaded.
- 🌍 **English / Español** interface and 🌗 **light / dark / system** theme, both remembered.
- 📱 **Responsive** for phone and desktop; keyboard accessible.

## Quick start

Requirements: Node.js ≥ 22.12 and npm.

```bash
git clone https://github.com/yoelvitoja/toja-content-planner.git
cd toja-content-planner
npm install
npm run dev          # development server at http://localhost:5173
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Type-check and create the production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the automated tests once |
| `npm run test:watch` | Tests in watch mode |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (strict) |
| `npm run check` | Everything CI runs |

The build uses relative asset paths (`base: './'`), so the contents of `dist/` can be hosted on **any static host** (GitHub Pages, Netlify, an S3 bucket, a USB stick…).

## Your data

- Everything is stored under the `tcp:*` keys of your browser's `localStorage`. Nothing is sent anywhere.
- Clearing site data, using another browser/device or a private window means **different (or no) data** — export a **JSON backup** regularly (*Import & export → Export JSON*) and import it on any device.
- **CSV columns:** `id,title,platform,status,format,date,tags,notes,script,copy,createdAt,updatedAt`. Only `title` is required when importing. `platform` ∈ instagram, tiktok, youtube, facebook, linkedin, x, threads, pinterest, blog, newsletter, other; `status` ∈ idea, pending, recording, editing, review, published; `date` is `YYYY-MM-DD`; `tags` are comma-separated. Unknown values fall back to safe defaults.
- Exported CSV prefixes cells starting with `= + - @` with `'` to prevent spreadsheet formula injection; the importer removes it again.

## Deploying your own copy to GitHub Pages

1. Fork the repository.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main`; the *Deploy demo to GitHub Pages* workflow builds and publishes the site.

## Tech

React 19 · TypeScript (strict) · Vite · Vitest + Testing Library · ESLint. The only runtime dependencies are `react` and `react-dom`. Internationalisation, date handling, CSV and storage are implemented in small, tested modules in [`src/core`](src/core) and [`src/i18n`](src/i18n).

## Limitations (v0.1.0)

- Data lives in one browser; there is no sync between devices or real-time collaboration.
- Drag-and-drop uses the HTML5 API (mouse); on touch screens use the editor's date/status fields or the day panel.
- The calendar is a monthly view, weeks start on Monday.
- Dates are plain calendar days (no time of day or time zones).

Ideas for next versions are welcome as issues.

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Security issues: [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 yoelvitoja. This project is independent and not affiliated with any company or client; all demo content is fictional.
