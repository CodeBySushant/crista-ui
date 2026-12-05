# Crista UI

Production-ready React components, blocks and templates, installed as source with one command.

```bash
npx cristaui@latest init
npx cristaui@latest add button card
npx cristaui@latest add dashboard-01
```

Crista UI follows the shadcn/ui distribution model: components are copied into your project, and you own the code. The registry format is shadcn-compatible.

## Repository layout

| Path | What it is |
| --- | --- |
| `apps/web` | Next.js 16 site: home, component catalog and docs. Also serves the static registry at `/r/*` |
| `packages/cli` | The `cristaui` npm package |
| `packages/registry-schema` | Zod schemas for `registry.json` / registry items, plus SHA-256 integrity helpers |
| `packages/database` | Drizzle schema and migrations (PostgreSQL) |
| `packages/config` | Shared TypeScript config |
| `registry/` | Component source (`default/`) and the source manifest `registry.json` |
| `scripts/` | Registry build and validation |
| `tests/e2e` | Installs the packed CLI into fresh Vite and Next.js projects |

## Development

Requires Node 20+, pnpm 9, and PostgreSQL 16 for the database package.

```bash
pnpm install
cp .env.example .env            # set DATABASE_URL
pnpm registry:build             # -> apps/web/public/r
pnpm db:migrate
pnpm --filter @crista/web dev   # http://localhost:3000
```

Checks:

```bash
pnpm typecheck
pnpm lint
pnpm test                                   # DB tests run when TEST_DATABASE_URL is set
tests/e2e/cli-install.sh /tmp/crista-e2e    # full CLI install test (needs npm network access)
```

## Adding a component

1. Add the source under `registry/default/ui/`. Import helpers via `@/lib/utils` and other components via `@/components/ui/*`; the CLI rewrites these to the user's aliases.
2. Add an entry to `registry/registry.json` with `meta: { version, access, license }`.
3. Add a preview in `apps/web/src/demos` (components) or `apps/web/src/demos/blocks.tsx` (blocks).

Blocks live in `registry/default/blocks/` with type `registry:block`. Their files keep their folder structure and install to `<components>/blocks/`.
4. Run `pnpm registry:build`.

Published versions are immutable. `registry/versions.lock.json` records a digest for each `name@version`, and the build fails if a published version changes. To change a component, bump its `meta.version`. In the database, triggers block updates to `resource_versions`, `resource_files` and `dependencies`.

## Using a different registry

The CLI reads the registry from `--registry <url>`, then `CRISTA_REGISTRY_URL`, then `crista.json` `registry`, then the default `https://ui.cristaenterprises.com/r`. `file://` URLs also work.

See [PROJECT_STATUS.md](./PROJECT_STATUS.md) for what is done and what is next.
