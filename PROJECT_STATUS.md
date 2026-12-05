# Project status

_Last updated: 2026-12-06. Registry v0.3.0: 17 free components, 4 blocks._

## Completed (implemented and tested)

| Module | Notes | Verified by |
| --- | --- | --- |
| Monorepo | pnpm workspaces, Turborepo, shared TS config, ESLint (typescript-eslint, react-hooks) | `pnpm typecheck`, `pnpm lint` |
| Registry schema | shadcn-compatible item/index schemas; Crista `meta` (version, access, license, integrity); path-traversal and npm-spec validation | 6 unit tests |
| Free components (17) | button (loading, icons, 6 sizes), input (+ InputGroup/addons), card (4 variants), badge (semantic tones, dot), alert (tones, dismissible), dialog, tabs (segmented/underline), tooltip (shortcut slot), switch, skeleton (shimmer), kbd, select, dropdown-menu (submenus, checkbox/radio items, shortcuts), popover, sheet (4 sides), accordion, avatar (+ group). Linear-style dark-first tokens, enter/exit motion, reduced-motion support | registry typecheck, E2E builds, Playwright interaction checks |
| Registry build | Inlines source, SHA-256 per file, immutable version lockfile, versioned copies, pro items kept out of public output, generates site tokens | `registry:validate` |
| Database | 20 tables (users, accounts, sessions, verification_tokens, organizations, memberships, plans, subscriptions, payments, resources, resource_versions, resource_files, dependencies, licenses, api_keys, projects, installations, usage_events, webhook_events, audit_logs); UUID PKs, FKs, indexes, unique constraints; immutability triggers; seeded configurable plans | Migrations applied to Postgres 16; 3 integration tests |
| CLI `cristaui` | `init`, `add`, `list`, `search`, `info`, `doctor`, `--help`, `--version`. Detects Next (App/Pages), Vite, TS, tsconfig aliases (incl. project references), Tailwind v4, CSS file, package manager. Checksum verification, safe paths (symlink-aware), skip/overwrite/diff conflicts (never silent), dependency resolution with cycle detection, npm installs without a shell, token block updated in place between markers (consent required to change it), v0.1 blocks migrated; Windows installs run without shell: true | 11 unit tests + E2E |
| E2E install | Packed tarball → `init` + `add button card` into fresh Vite and Next.js apps → both build; SSR and prerendered HTML contain the components; local edits and user CSS preserved | `tests/e2e/cli-install.sh` |
| Blocks (4) | hero-01, pricing-01 (plans passed as data), login-01 (states, OAuth slots), dashboard-01 (5 files: shell, mobile sheet nav, KPI sparklines, filterable table). Multi-file blocks install to `components/blocks/<name>/` | E2E: installed and built in Vite + Next.js, mobile overflow checks |
| Website (foundation) | Home (hero, install command, live previews, workflow), `/components`, `/components/[slug]` (preview, install, deps, version, license, source + checksum), `/blocks`, `/blocks/[slug]` (iframe preview with desktop/tablet/mobile widths), `/docs/installation`, `/docs/cli`, `/api/health`, light/dark, security headers, CORS + cache on `/r/*` | Production build; Playwright screenshot run (no console errors, no mobile overflow, input demo works) |
| CI | GitHub Actions: validate, migrate, typecheck, lint, test, web build, E2E | Written, **not yet run on GitHub** |

## In progress

- Website: pricing, changelog, blocks/templates pages, responsive preview and per-preview theme switcher.

## Pending

- Phase 5: Auth.js (email, verification, reset, MFA), CLI device auth (`login`/`logout`), Pro registry API with server-side entitlement checks, R2 private storage with signed URLs.
- Phase 6: billing provider abstraction, webhooks (idempotency table already exists), dashboard, licenses, API keys UI.
- Phase 7: remaining ~23 components, 16 blocks, templates, themes, search.
- Phase 8: Playwright suite in CI, accessibility audit, Docker images, deployment, rate limiting, backups, monitoring.
- CLI: `update`, `remove`, `license`; JavaScript (non-TS) output.

## Known issues

- The npm package and CLI are named `cristaui`; the GitHub repo stays `crista-ui`.
- The `crista.json` `$schema` URL is not served yet.
- `https://ui.cristaenterprises.com/r` is not deployed, so the CLI's default registry is unreachable until then (use `--registry`).
- Projects that already define shadcn-style variables keep theirs alongside ours; ours win by source order.
- Not published to npm (requires explicit approval).

## Test status

| Suite | Result |
| --- | --- |
| registry-schema (vitest) | 6/6 pass |
| cli (vitest) | 13/13 pass |
| database (vitest, real Postgres) | 3/3 pass |
| E2E CLI install (Vite + Next.js) | pass |
| typecheck / lint | pass |

## Next tasks

1. Get repo access and merge this tree into the repo on a branch.
2. Deploy `apps/web` so `/r/*` is live, then publish `cristaui@0.1.0` (name was free on 2026-12-06; re-check before publishing) to npm (after approval).
3. Phase 4 completion, then Phase 5 (auth + Pro registry).
