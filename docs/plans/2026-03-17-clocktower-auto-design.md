# Clocktower Auto Design

**Date:** 2026-03-17

## Summary
Clocktower Auto is a remote-first multiplayer social deduction platform inspired by Blood on the Clocktower, beginning with Bad Moon Rising and designed to expand to additional scripts over time. The core product replaces the traditional storyteller with an automated game engine that privately prompts players, resolves role actions, advances phases, and delivers morning information.

## Product scope
### MVP goal
Build a remote-first multiplayer platform where the app acts as the automatic storyteller:
- creates and runs games
- privately prompts players during the night
- resolves actions
- distributes morning information
- manages day/night flow
- allows host/admin override for exceptional cases

### MVP boundaries
Included in v1:
- one playable script: Bad Moon Rising
- browser-based mobile web app first
- guest-based room join with nickname
- one host/admin per room
- private night prompts and morning summaries
- voting, nominations, executions, deaths, role state, reminders
- rules engine designed to support future scripts

Excluded from v1:
- matchmaking or public lobbies
- full native mobile apps
- all BOTC scripts at launch
- integrated voice/video social features
- deep account/profile systems

### Key product principle
The app should feel like a trustworthy, fast, neutral storyteller with a safety net. Automation is primary, but host override exists to keep real games moving.

## Architecture
### Recommended architecture
Use a monorepo with three major parts:

1. `apps/web`
   - mobile-first web client for players and host/admin
   - join room, receive role, submit actions, view day/night state, receive information, handle voting

2. `apps/ops` or a host/admin area within `apps/web`
   - room creation
   - script setup
   - player management
   - override and correction tools
   - audit log of automatic resolutions
   - force-advance, rollback, revive, kill, state edits

3. `packages/game-engine`
   - shared game logic layer
   - script definitions
   - role definitions
   - phase machine
   - action validation
   - resolution pipeline
   - information delivery rules
   - override hooks

SpacetimeDB acts as the authoritative multiplayer runtime:
- room and game state
- player presence
- action submission
- phase progression
- event broadcasting
- persistent game records

### Why this architecture
This separates UI concerns, game rules, and realtime runtime/storage. The difficult part of this product is deterministic and extensible resolution of BOTC-like role interactions, so the design keeps the engine modular and reusable.

### Technical principle
The system should be event-driven, not just mutable-state-driven. It should record:
- who acted
- what action they attempted
- whether it was legal
- how it resolved
- what information was shown
- whether host override changed the result

This enables replay, debugging, dispute resolution, host correction, and future complexity.

### Client platform recommendation
Start with a mobile-first web app, not native apps. This speeds MVP development, supports shareable room links, and allows realtime in-app prompts before investing in native push infrastructure.

## Game model and rules engine
### Core model
Each game contains:
- Room
- Game
- Player seat
- Character assignment
- Game phase
- Action window
- Resolution event
- Information packet
- Status effects
- Override event

### Rules engine style
Use a data-driven rules engine with escape hatches.

Script definition includes:
- script id
- supported player counts
- role pool
- setup constraints

Role definition includes:
- alignment/team
- timing windows
- action schema
- passive effects
- info generation logic
- conflict priority/resolution hooks

Night/day pipeline:
- produce windows in order
- notify eligible players
- collect responses or timeout/default
- resolve actions in deterministic order
- generate state changes
- generate private/public information
- advance to next phase

### Reason for modular role definitions
BMR has complex interactions. Hardcoding all logic into app code would make future scripts painful. Each role module should expose:
- eligibility check
- prompt generator
- legal target validator
- resolution function
- visibility/info output
- priority/order metadata

### Escape hatch
Support custom logic where necessary, host override when needed, and full audit trails explaining why the engine chose a result.

### Hidden information model
Separate authoritative truth from player-visible truth. Players may receive modified information due to poisoning, drunkenness, or misinformation while the system maintains the real state.

### Information as a first-class subsystem
Information delivery should be deliberate and modeled, not incidental. Morning/private notifications should be generated from hidden truth, active modifiers, and role-specific perception rules.

## Player experience and host/admin override
### Player experience
The mobile web app should present a simple personal flow:
- current phase
- alive/dead state
- whether action is required
- private notifications/messages
- public game events
- nominations/voting when relevant

Night UX should provide:
- wake-up style prompt
- concise action UI
- confirmation of submitted choice
- waiting/sleep state afterwards

Morning UX should provide:
- public summary of deaths/events
- private role-specific information
- updated day controls

The UX should feel ceremonial and clear, not like a debug console.

### Host/admin experience
Host/admin tools should allow:
- start/pause game
- seat assignment and reassignment
- inspection of hidden truth state
- view pending actions/timeouts
- override action results
- change alive/dead state
- apply/remove status effects
- resend private information
- force phase advance
- audit log inspection

The host/admin is not the storyteller during normal play, but the safety operator.

### Override model
Manual corrections should record:
- original automatic result
- manual correction
- operator identity
- timestamp
- reason note

### Secrecy principle
Players must only see data they are entitled to. Host/admin visibility is broader, but normal players must never receive leaked hidden game state.

### Notification strategy
For v1:
- in-app realtime prompts first
- browser notifications where available
- SMS/email/push later

## Error handling, testing, and delivery
### Error handling
Player disconnects or missed prompts:
- reconnect restores current state immediately
- unresolved action windows remain pending until timeout or host action
- host/admin can reopen or force-resolve

Engine failures:
- halt phase advancement
- record the error in audit log
- expose issue to host/admin only
- allow retry, override, or rollback

Consistency requirements:
- SpacetimeDB state remains authoritative
- transitions are deterministic, validated, logged, and recoverable

### Testing strategy
1. Rules unit tests
   - validation and resolution logic per role
   - poisoning/drunk/protection/death edge cases
   - info-generation correctness

2. Scenario/integration tests
   - full night/day sequences
   - interacting role behavior
   - host override behavior
   - reconnect and timeout cases

3. UI flow tests
   - join room
   - receive role
   - submit night action
   - receive morning info
   - nominate/vote
   - host correction flow

Highest-value tests are scripted scenario tests that replay known game states.

### Delivery milestones
#### Milestone 1 — Playable engine skeleton
- monorepo scaffold
- SpacetimeDB integration skeleton
- room/game/player models
- basic mobile web client
- host/admin shell
- generic phase/action/event infrastructure

#### Milestone 2 — First playable script slice
- one narrow vertical slice of gameplay
- setup, role assignment, first-night/day/night loop
- limited subset of roles proving engine design
- audit log and host override basics

#### Milestone 3 — BMR MVP
- full BMR support for agreed scope
- voting/execution/end conditions
- reconnect/timeouts
- stronger tests
- deployable hosted version
