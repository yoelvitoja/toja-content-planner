# Toja Content Planner

[English](README.md) · **Español**

Planificador de contenidos **gratuito, de código abierto y 100 % local** para creadores, autónomos, agencias, pequeñas empresas y desarrolladores. Organiza tu calendario editorial, tus ideas, guiones y copies en un solo sitio: **sin cuenta, sin servidor y sin coste**. Tus datos no salen de tu navegador.

[![CI](https://github.com/yoelvitoja/toja-content-planner/actions/workflows/ci.yml/badge.svg)](https://github.com/yoelvitoja/toja-content-planner/actions/workflows/ci.yml)
[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-green.svg)](LICENSE)

**Demo en línea:** <https://yoelvitoja.github.io/toja-content-planner/> (se abre con datos de ejemplo ficticios)

![Vista de calendario](docs/screenshots/calendar-dark-es.png)

| Tablero (flujo de producción) | Modo claro | Móvil |
| --- | --- | --- |
| ![Tablero](docs/screenshots/board-light.png) | ![Calendario en modo claro](docs/screenshots/calendar-light.png) | ![Móvil](docs/screenshots/mobile.png) |

## Funcionalidades (v0.1.0)

- 📅 **Calendario editorial interactivo** — cuadrícula mensual, clic en un día para añadir contenido, arrastra piezas entre días para reprogramarlas y panel de detalle del día (también en pantallas táctiles).
- 💡 **Banco de ideas** — las piezas sin fecha viven en una lista lateral; arrástralas a un día para programarlas.
- 🧭 **Flujo de producción** — *idea → pendiente → grabación → edición → revisión → publicado*, con tablero Kanban con arrastrar y soltar y botón para pasar al siguiente estado.
- ✍️ **Guiones y copies** — cada pieza tiene notas de la idea, guion, copy/texto de la publicación (con contador de caracteres), etiquetas, plataforma y formato.
- 🏷️ **Plataformas** — Instagram, TikTok, YouTube, Facebook, LinkedIn, X, Threads, Pinterest, Blog, Newsletter y Otra.
- 🔎 **Filtros** — búsqueda de texto, plataforma, estado y rango de fechas, combinables.
- 📤📥 **Importar / exportar** — JSON (copia de seguridad completa) y CSV (hojas de cálculo; admite CSV de Excel separado por `;` y BOM). Combinar o reemplazar al importar, con validación y mensajes de error claros.
- 💾 **Almacenamiento local** — se guarda en el `localStorage` del navegador; funciona sin conexión una vez cargada.
- 🌍 Interfaz en **español / English** y 🌗 tema **claro / oscuro / sistema**, ambos recordados.
- 📱 **Responsive** para móvil y ordenador; accesible con teclado.

## Instalación rápida

Requisitos: Node.js ≥ 22.12 y npm.

```bash
git clone https://github.com/yoelvitoja/toja-content-planner.git
cd toja-content-planner
npm install
npm run dev          # servidor de desarrollo en http://localhost:5173
```

Otros comandos:

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Comprueba tipos y genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente la versión de producción |
| `npm test` | Ejecuta las pruebas automáticas |
| `npm run test:watch` | Pruebas en modo observación |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (estricto) |
| `npm run check` | Todo lo que ejecuta la integración continua |

La compilación usa rutas relativas (`base: './'`), así que el contenido de `dist/` puede alojarse en **cualquier hosting estático** (GitHub Pages, Netlify, un bucket S3…).

## Tus datos

- Todo se guarda en las claves `tcp:*` del `localStorage` de tu navegador. No se envía a ningún sitio.
- Borrar los datos del sitio, usar otro navegador/dispositivo o una ventana privada implica **datos distintos (o ninguno)**: exporta una **copia JSON** con regularidad (*Importar y exportar → Exportar JSON*) e impórtala en cualquier dispositivo.
- **Columnas CSV:** `id,title,platform,status,format,date,tags,notes,script,copy,createdAt,updatedAt`. Al importar solo es obligatoria `title`. `platform` ∈ instagram, tiktok, youtube, facebook, linkedin, x, threads, pinterest, blog, newsletter, other; `status` ∈ idea, pending, recording, editing, review, published; `date` con formato `YYYY-MM-DD`; `tags` separadas por comas. Los valores desconocidos se sustituyen por valores seguros por defecto.
- El CSV exportado antepone `'` a las celdas que empiezan por `= + - @` para evitar la inyección de fórmulas en hojas de cálculo; el importador lo retira al leer.

## Publicar tu propia copia en GitHub Pages

1. Haz un fork del repositorio.
2. En **Settings → Pages**, elige **Source: GitHub Actions**.
3. Haz push a `main`; el workflow *Deploy demo to GitHub Pages* compila y publica el sitio.

## Tecnología

React 19 · TypeScript (estricto) · Vite · Vitest + Testing Library · ESLint. Las únicas dependencias en producción son `react` y `react-dom`. La internacionalización, el manejo de fechas, el CSV y el almacenamiento son módulos pequeños y probados en [`src/core`](src/core) y [`src/i18n`](src/i18n).

## Limitaciones (v0.1.0)

- Los datos viven en un único navegador; no hay sincronización entre dispositivos ni colaboración en tiempo real.
- Arrastrar y soltar usa la API HTML5 (ratón); en pantallas táctiles usa los campos de fecha/estado del editor o el panel del día.
- El calendario es mensual y las semanas empiezan en lunes.
- Las fechas son días de calendario (sin hora ni zonas horarias).

Las ideas para próximas versiones son bienvenidas como *issues*.

## Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md) y el [Código de conducta](CODE_OF_CONDUCT.md) (en inglés). Problemas de seguridad: [SECURITY.md](SECURITY.md).

## Licencia

[MIT](LICENSE) © 2026 yoelvitoja. Proyecto independiente, sin relación con ninguna empresa o cliente; todo el contenido de demostración es ficticio.
