# casparrubin.ch

Personal website of Caspar Camille Rubin.

[![Next.js](https://img.shields.io/badge/Next.js_16-000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-58c4dc?logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-0f172a?logo=tailwindcss&logoColor=38bdf8)](https://tailwindcss.com/)
[![Playwright](https://img.shields.io/badge/Playwright-2ead33?logo=playwright&logoColor=white)](https://playwright.dev/)
[![Prettier](https://img.shields.io/badge/Prettier-1a2c34?logo=prettier&logoColor=white)](https://prettier.io/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000?logo=shadcnui&logoColor=white)](https://ui.shadcn.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript_6-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

---

## Prerequisites

- **Node.js** 24.x (`engines.node` in `package.json`). The Vercel project is set
  to **Node 24.x** so production builds match local.
- **[Bun](https://bun.sh/)** for installs and npm scripts (`bun.lock`); you can
  substitute `npm`/`pnpm` if you prefer.

## Scripts

| Command                           | Purpose                                                              |
| --------------------------------- | -------------------------------------------------------------------- |
| `bun run dev`                     | Next.js dev server (Turbopack).                                      |
| `bun run build` / `bun run start` | Production build and server.                                         |
| `bun run lint`                    | ESLint, **no warnings** (`--max-warnings 0`).                        |
| `bun run lint:fix`                | ESLint with `--fix`.                                                 |
| `bun run format`                  | Apply **Prettier** across the repo (`prettier.config.mjs`).          |
| `bun run format:check`            | Verify formatting (CI-style).                                        |
| `bun run predeploy`               | `lint` → `format:check` → unit tests → E2E → `build`.                |
| `bun run test`                    | Bun unit tests (`lib/`) plus Playwright E2E tests in `e2e/`.         |
| `bun run test:unit`               | Bun unit tests for pure logic in `lib/`.                             |
| `bun run test:e2e`                | Playwright E2E tests only.                                           |
| `bun run test:ci`                 | Unit tests + E2E with `CI=1` (production server, retries).           |
| `bun run test:install`            | Download Chromium for Playwright (run once per machine or CI image). |

## Link preview image

`app/opengraph-image.png` is a picture of the page's own first screen. After
changing the design, the first photo, or the job title, regenerate it with the
dev server running: `node scripts/link-preview.mjs`.

## Testing

Locally, `bun run test` tries to **reuse** a dev server already listening at
`127.0.0.1` on **`PORT`** (see `playwright.config.ts`; unset → **3000**).
**`bun run test:ci`** is meant for automation: it runs unit tests, then E2E
against a production build (`next build && next start`). Do not keep `next dev`
open in parallel when using `test:ci`.

## Stack notes

UI is scaffolded with the **shadcn/ui** CLI and **style `base-lyra`**
(`components.json`); primitives come from **`@base-ui/react`**. Deployed with
**Vercel** (`@vercel/analytics`).

The app runs **Next.js 16.5** with **Cache Components** and **Partial
Prefetching** (`cacheComponents` / `partialPrefetching` in `next.config.ts`).
The root layout sets `ensureStatic = "navigation"` so the site stays fully
static at build time. The **React Compiler** (Rust Turbopack path) is enabled
for automatic memoization.

Dependencies track the latest stable releases. **TypeScript stays on 6.x**
because `typescript-eslint` (used by `eslint-config-next`) does not support the
TypeScript 7.0 API yet; bump it once TS ≥ 7.1 lint support lands.

Public copy, keywords, JSON-LD, and the metadata brand color live in
`lib/site.ts`. Home-page ages are calculated in the browser after hydration so
they stay current between deploys without making the route dynamic.
