# Realtime Engine: SpacetimeDB Integration

## Overview

SpacetimeDB serves as the authoritative multiplayer runtime for Clocktower Auto. All game state lives server-side in SpacetimeDB tables. Clients connect via WebSocket subscriptions and mutate state through reducers (server-side functions).

## Data Flow

```
Player App ──WebSocket──▶ SpacetimeDB Module
                              │
                    ┌─────────┼─────────┐
                    ▼         ▼         ▼
               Reducers    Tables    Subscriptions
               (write)    (state)    (read/push)
```

### Write Path
1. Player submits action → client calls `submit_action` reducer
2. Reducer validates action against current game state
3. Reducer writes to `action_windows` table
4. When all windows resolved → `advance_phase` reducer triggers resolution pipeline
5. Resolution writes events to `game_events` and info packets to `info_packets`

### Read Path
1. Client subscribes to filtered table views
2. SpacetimeDB pushes row updates as they occur
3. Client applies visibility filtering before rendering
4. Host/admin subscriptions see unfiltered state

## Tables

| Table | Description | Visibility |
|-------|-------------|------------|
| `rooms` | Room state, code, host | Public (code only) |
| `games` | Game phase, round, script | Per-room |
| `seats` | Player positions, alive/dead | Per-room |
| `character_assignments` | Role → seat mapping | Private (own seat or host) |
| `action_windows` | Pending/submitted actions | Private (own seat or host) |
| `game_events` | Append-only event log | Filtered by visibility rules |
| `info_packets` | Private info delivery | Private (recipient only) |
| `status_effects` | Active modifiers | Host only |
| `override_events` | Host override audit | Host only |

## Reducers

| Reducer | Access | Description |
|---------|--------|-------------|
| `create_room` | Any | Create a new room with host |
| `join_room` | Any | Join by room code + nickname |
| `start_game` | Host | Begin setup and role assignment |
| `submit_action` | Seat owner | Submit night action |
| `advance_phase` | System/Host | Progress to next phase |
| `apply_override` | Host | Manual correction with audit |

## Consistency Model

- All state transitions go through reducers (server-side validation)
- Events are append-only with monotonic sequence numbers
- Client state is eventually consistent via subscription updates
- Reconnection restores full current state from subscriptions
