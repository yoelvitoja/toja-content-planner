# Contributing

Thanks for your interest in Toja Content Planner! Contributions of all sizes are welcome: bug reports, translations, docs, tests and features.
*(Español: ver la sección al final.)*

By participating you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Getting started

Requirements: Node.js ≥ 22.12 and npm.

```bash
git clone https://github.com/yoelvitoja/toja-content-planner.git
cd toja-content-planner
npm install
npm run dev        # http://localhost:5173
```

## Before opening a pull request

```bash
npm run check      # typecheck + lint + tests + build
```

CI runs the same commands on Node 22 and 24.

## Project layout

```
src/core        Pure TypeScript logic (no React): types, dates, filters, CSV/JSON, storage, demo data
src/i18n        Dictionaries (en.ts, es.ts) and the I18nProvider
src/state       React hooks: app state/persistence, theme
src/components  UI components
src/styles      Plain CSS with theme tokens
src/test        Integration tests of the whole app
```

Guidelines:

- Keep business logic in `src/core` (easy to unit test) and keep components thin.
- **Every user-facing string goes through `t()`** and must exist in both `en.ts` and `es.ts` — a test fails otherwise. To add another language, add a dictionary typed as `Dictionary` and register it in `i18n/index.tsx`.
- Add or update tests for any behaviour change. Prefer testing what a user does (Testing Library) over implementation details.
- Accessibility matters: use real buttons/labels, keep keyboard access and visible focus.
- No tracking, no analytics, no network calls with user data, no paid services. The app must keep working offline from static files.
- Use only fictional data in examples, demo data and screenshots. Never commit real customer data or credentials.
- Keep dependencies minimal; justify any new runtime dependency in the PR.

## Commit & PR style

Small, focused PRs with a clear description. Conventional-style messages are appreciated (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).

## Reporting bugs and ideas

Use the issue templates. For security problems follow [SECURITY.md](SECURITY.md) — do not open a public issue.

---

## Contribuir (resumen en español)

¡Gracias por querer contribuir! Instala con `npm install`, arranca con `npm run dev` y antes de abrir un PR ejecuta `npm run check`.
Reglas clave: la lógica va en `src/core`, todo texto visible usa `t()` y debe existir en `en.ts` y `es.ts`, añade pruebas, cuida la accesibilidad y no uses datos reales de clientes ni servicios de pago.
Los problemas de seguridad se reportan según [SECURITY.md](SECURITY.md).
