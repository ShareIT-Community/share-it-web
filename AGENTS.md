# AGENTS.md

Instructions for coding agents working on the Share IT frontend (Astro 5 + React 19 islands + Tailwind CSS 4). The README describes the product and the data flow.

## Commands

- Install and run: `pnpm install`, `pnpm dev` (needs `PUBLIC_API_URL` pointing at a running `share-it-web-backend`).
- Type check: `npx tsc --noEmit -p .` (`astro check` can wait on an interactive prompt).
- Build: `pnpm build`.
- Panel end to end: `docs/dashboard-e2e.md`.

## Structure

- `src/pages/`: routes. `src/modules/<feature>/`: components, constants and `services/` (API clients) per feature.
- `src/modules/dashboard/`: the admin panel (React). Reuse its shared fields in `fields.tsx` (`inputClass`, `selectClass`, ...) instead of new styles.
- Public pages fall back to local constants when the API fails, is slow or returns nothing; keep that behavior.

## UI conventions

- The site is dark. A native `<select>` on a dark background must add `scheme-dark [&_option]:bg-gray-900`, or the browser draws its options white and unreadable. The dashboard's `selectClass` already does it; on Astro pages add the classes to the `<select>`.
- UI copy is in Spanish; code, identifiers and comments in English.

## Git

- Branch and commit rules: `rules/branchs.md`, `rules/commits.md`, `rules/CONTRIBUTING.md`. Conventional commits.
