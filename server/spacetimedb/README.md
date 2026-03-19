# SpacetimeDB Module

This directory will contain the SpacetimeDB server module for Clocktower Auto.

## Schema Overview

### Tables
- `rooms` — room state, code, host
- `games` — game state, script, phase, round
- `seats` — player seats, alive/dead, vote token
- `character_assignments` — role assignments per seat
- `action_windows` — pending/submitted actions per phase
- `game_events` — append-only event log
- `info_packets` — private information for players
- `status_effects` — active modifiers (drunk, poisoned, etc.)
- `override_events` — host override audit trail

### Reducers (Endpoints)
- `create_room(host_id, script_id)`
- `join_room(room_code, nickname)`
- `start_game(room_id)`
- `submit_action(window_id, action_data)`
- `advance_phase(game_id)` — automatic/host-triggered
- `apply_override(game_id, override_data)`

### Subscriptions
- Player subscribes to their seat, visible events, info packets
- Host subscribes to full game state
