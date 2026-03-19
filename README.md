# clocktower-auto

Remote-first multiplayer social deduction platform with an automatic storyteller, starting with Bad Moon Rising and designed to expand to additional scripts.

## Quick Start

```bash
pnpm install
pnpm test        # run all tests
pnpm dev         # start dev servers
pnpm build       # production build
pnpm lint        # lint all packages
```

## Project Structure

```
├── apps/
│   └── web/                    # Next.js mobile-first web app
│       ├── app/                # App router pages
│       ├── src/
│       │   ├── components/     # Shared UI components
│       │   ├── features/       # Feature modules (join, game, host)
│       │   └── lib/            # Utilities, realtime client
│       └── tests/              # Playwright e2e tests
├── packages/
│   ├── game-engine/            # Pure game logic (no I/O)
│   │   └── src/
│   │       ├── domain/         # Core types
│   │       ├── phases/         # Phase machine
│   │       ├── events/         # Event log
│   │       ├── visibility/     # Information filtering
│   │       ├── actions/        # Action windows
│   │       ├── resolution/     # Night resolution pipeline
│   │       ├── scripts/        # Script/role definitions
│   │       ├── overrides/      # Host override audit
│   │       ├── scenarios/      # Scenario tests
│   │       └── test-utils/     # Test harness
│   └── config/                 # Shared config (TS, lint, prettier)
├── server/
│   └── spacetimedb/            # SpacetimeDB module (planned)
└── docs/
    ├── plans/                  # Design + implementation plan
    └── architecture/           # Architecture docs
        ├── realtime-engine.md
        └── game-engine-boundaries.md
```

## Architecture

- **Game engine** — Pure TypeScript logic layer with no I/O dependencies. See [`docs/architecture/game-engine-boundaries.md`](docs/architecture/game-engine-boundaries.md)
- **SpacetimeDB** — Authoritative multiplayer runtime. See [`docs/architecture/realtime-engine.md`](docs/architecture/realtime-engine.md)
- **Web app** — Mobile-first Next.js client with React + Tailwind

## Docs

- Design: [`docs/plans/2026-03-17-clocktower-auto-design.md`](docs/plans/2026-03-17-clocktower-auto-design.md)
- Implementation plan: [`docs/plans/2026-03-17-clocktower-auto.md`](docs/plans/2026-03-17-clocktower-auto.md)
- Architecture: [`docs/architecture/`](docs/architecture/)

## Tech Stack

- TypeScript, pnpm workspaces, Turbo
- Next.js 15, React 19, Tailwind CSS 4
- SpacetimeDB (realtime runtime)
- Vitest (unit/integration tests), Playwright (e2e)
