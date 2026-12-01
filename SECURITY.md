# Security Policy

## Supported versions

Only the latest released version receives security fixes.

| Version | Supported |
| ------- | --------- |
| 0.1.x   | ✅        |

## Threat model in short

Toja Content Planner is a static, client-side web app. It has no backend, no accounts and makes no network requests with your data. Content is stored in your browser's `localStorage`.
The areas that matter most are therefore:

- **Import of untrusted files** (JSON/CSV): input is validated and normalised before use; React escapes all rendered text.
- **CSV export**: cells beginning with `=`, `+`, `-` or `@` are prefixed with `'` to prevent spreadsheet formula injection.
- **Dependencies / supply chain**: kept minimal (React is the only runtime dependency).

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Use GitHub's private reporting: go to the repository's **Security** tab → **Report a vulnerability**
(<https://github.com/yoelvitoja/toja-content-planner/security/advisories/new>).

Include a description, steps to reproduce and the impact you foresee. You will get an acknowledgement as soon as the maintainer can review it; this is a volunteer-run project, so no response-time SLA is promised.
Please allow reasonable time for a fix before any public disclosure.

## Privacy note

Because data never leaves your device, clearing your browser's site data deletes your content. Export a JSON backup regularly.
