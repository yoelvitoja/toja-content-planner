# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-12-01

First public release.

### Added
- Interactive monthly editorial calendar with drag-and-drop rescheduling and an "ideas backlog" for undated items.
- Board view with the production pipeline: idea, pending, recording, editing, review, published.
- List view and filters by free text, platform, status and date range.
- Content editor with title, platform, format, status, date, tags, notes, script and copy.
- Import and export in JSON (full backup) and CSV (spreadsheets), with merge or replace on import.
- Local-only storage in the browser (`localStorage`). No servers, no accounts.
- English and Spanish interface; light, dark and system themes; responsive layout.
- Fictional demo data.
- Automated tests (Vitest + Testing Library), ESLint, TypeScript strict mode, GitHub Actions CI and GitHub Pages deployment.
