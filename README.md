# casparrubin.ch

Personal website of Caspar Camille Rubin.

[![Next.js](https://img.shields.io/badge/Next.js_16-000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-58c4dc?logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-0f172a?logo=tailwindcss&logoColor=38bdf8)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000?logo=shadcnui&logoColor=white)](https://ui.shadcn.com/)
[![Playwright](https://img.shields.io/badge/Playwright-2ead33?logo=playwright&logoColor=white)](https://playwright.dev/)
[![Prettier](https://img.shields.io/badge/Prettier-1a2c34?logo=prettier&logoColor=white)](https://prettier.io/)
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
| `bun run predeploy`               | `lint` → `format:check` → E2E → `build`.                             |
| `bun run test`                    | Playwright E2E tests in `e2e/`.                                      |
| `bun run test:ci`                 | E2E with `CI=1` (production server, retries).                        |
| `bun run test:install`            | Download Chromium for Playwright (run once per machine or CI image). |

## Testing

Locally, `bun run test` tries to **reuse** a dev server already listening at
`127.0.0.1` on **`PORT`** (see `playwright.config.ts`; unset → **3000**).
**`bun run test:ci`** is meant for automation: it runs E2E against a production
build (`next build && next start`). Do not keep `next dev` open in parallel when
using `test:ci`.

## Stack notes

One static page in `app/page.tsx`: a work experience timeline and the open
source projects of Helvety. Built with **[shadcn/ui](https://ui.shadcn.com/)**
(Base UI, Nova style, neutral colours) on **Tailwind CSS**, set in Geist
(`next/font`), with light and dark themes (`next-themes`) that follow the system
and fall back to dark. Deployed with **Vercel** (`@vercel/analytics`).

- `components/ui/`: shadcn components. Add more with
  `bunx --bun shadcn@latest add <name>`.
- `components/timeline.tsx`: the timeline. shadcn has no timeline component, so
  this one is built from its tokens.
- `components/logo-carousel.tsx`: an endless strip of company logos, animated in
  CSS only. The files are in `public/logos/`, their sizes in `lib/site.ts`. The
  logos belong to their owners.
- `lib/downloads.ts`: looks up the installers of the newest Screen Tools release
  on GitHub, refreshed hourly.
- `lib/site.ts`: all page content, metadata and JSON-LD. `llms.txt`, the sitemap
  and the manifest are generated from it. Update `SITE_LAST_MODIFIED` when the
  content changes.

The canonical host is `www.casparrubin.ch`, because the Vercel project redirects
the bare domain there. Change `SITE_URL` if that redirect ever changes.

Dependencies track the latest stable releases. **TypeScript stays on 6.x**
because `typescript-eslint` (used by `eslint-config-next`) does not support
TypeScript 7 yet.
