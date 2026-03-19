# Game Engine Boundaries

## Overview

The game engine (`packages/game-engine`) is a pure TypeScript logic layer with no I/O, no framework dependencies, and no database coupling. It defines the rules, validates actions, resolves game state, and produces events.

## What the Engine Owns

- **Domain types** — Room, Game, Seat, Phase, Role, Event, etc.
- **Phase machine** — Deterministic phase transitions
- **Action windows** — Open/submit/timeout lifecycle
- **Resolution pipeline** — Sort by priority, apply role handlers, emit events
- **Visibility filtering** — Strip hidden data from player-facing projections
- **Event log** — Append-only, sequenced, immutable
- **Override model** — Record manual corrections against automatic results
- **Script/role contracts** — Pluggable role definitions per script

## What the Engine Does NOT Own

- **Persistence** — SpacetimeDB owns state storage
- **Networking** — SpacetimeDB handles WebSocket transport
- **Authentication** — Room-level guest identity for MVP
- **UI rendering** — Web app owns all React/Next.js rendering
- **Timers/scheduling** — Runtime (SpacetimeDB or server) owns timeout triggers

## Integration Contract

```
SpacetimeDB Reducer
    │
    ▼
calls game-engine functions (pure)
    │
    ▼
receives events + state changes
    │
    ▼
writes to SpacetimeDB tables
    │
    ▼
clients receive subscription updates
```

The engine functions are pure: given input state, they return output state and events. The runtime is responsible for persisting results and broadcasting updates.

## Extending with New Scripts

1. Define roles in `src/scripts/{script-id}/roles/`
2. Each role implements the `RoleDefinition` contract
3. Register the script via `createScriptDefinition`
4. Resolution pipeline automatically picks up role handlers by timing/priority
5. Add scenario tests in `src/scenarios/`

## Testing Strategy

- **Unit tests** — Per module (types, phases, visibility, actions, resolution, overrides)
- **Scenario tests** — End-to-end game loops using `runScenario()` harness
- **No mocking of engine internals** — Test through public API only
