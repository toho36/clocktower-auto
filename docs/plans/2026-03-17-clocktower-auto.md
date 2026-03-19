# Clocktower Auto Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a new monorepo for a remote-first, storytellerless Blood on the Clocktower-inspired platform using SpacetimeDB, with a reusable rules engine and a first vertical slice for future Bad Moon Rising support.

**Architecture:** Create a monorepo with a mobile-first web app, a shared game-engine package, and a SpacetimeDB-backed authoritative multiplayer runtime. Build the engine around event logging, deterministic phase progression, and visibility filtering so later scripts can extend the same model.

**Tech Stack:** TypeScript, pnpm workspaces, Turbo, Next.js, React, Tailwind CSS, SpacetimeDB, Vitest, Playwright, ESLint, Prettier

---

### Task 1: Scaffold the monorepo

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `turbo.json`
- Create: `.gitignore`
- Create: `README.md`
- Create: `apps/web/package.json`
- Create: `packages/game-engine/package.json`
- Create: `packages/config/package.json`

**Step 1: Write the failing test**

Create `package.json` scripts referencing workspace tasks that do not exist yet.

```json
{
  "scripts": {
    "build": "turbo run build",
    "dev": "turbo run dev",
    "test": "turbo run test",
    "lint": "turbo run lint"
  }
}
```

**Step 2: Run test to verify it fails**

Run: `pnpm test`
Expected: FAIL because workspace packages and test scripts are not yet defined.

**Step 3: Write minimal implementation**

Add the root workspace files and minimal package manifests for `apps/web`, `packages/game-engine`, and `packages/config`.

**Step 4: Run test to verify it passes**

Run: `pnpm install && pnpm test`
Expected: PASS or a clean no-op test result from all workspaces.

**Step 5: Commit**

```bash
git add package.json pnpm-workspace.yaml turbo.json .gitignore README.md apps/web/package.json packages/game-engine/package.json packages/config/package.json
git commit -m "chore: scaffold monorepo"
```

### Task 2: Create shared TypeScript and linting config

**Files:**
- Create: `tsconfig.base.json`
- Create: `packages/config/eslint/base.js`
- Create: `packages/config/prettier/index.json`
- Modify: `apps/web/package.json`
- Modify: `packages/game-engine/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `packages/game-engine/tsconfig.json`

**Step 1: Write the failing test**

Create a sample TypeScript file in `packages/game-engine/src/index.ts` that uses a typed export, without TS config.

```ts
export const version: string = '0.1.0';
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/game-engine exec tsc --noEmit`
Expected: FAIL because TypeScript config is missing.

**Step 3: Write minimal implementation**

Add base TypeScript configuration and package-level `tsconfig.json` files that extend it. Add shared lint/prettier config package stubs.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/game-engine exec tsc --noEmit`
Expected: PASS.

**Step 5: Commit**

```bash
git add tsconfig.base.json packages/config apps/web/tsconfig.json packages/game-engine/tsconfig.json packages/game-engine/src/index.ts apps/web/package.json packages/game-engine/package.json
git commit -m "chore: add shared typescript and lint config"
```

### Task 3: Bootstrap the Next.js mobile-first web app

**Files:**
- Create: `apps/web/app/layout.tsx`
- Create: `apps/web/app/page.tsx`
- Create: `apps/web/app/globals.css`
- Create: `apps/web/next.config.ts`
- Create: `apps/web/postcss.config.js`
- Create: `apps/web/tailwind.config.ts`
- Create: `apps/web/src/components/home/landing-page.tsx`
- Test: `apps/web/src/components/home/landing-page.test.tsx`

**Step 1: Write the failing test**

```tsx
import { render, screen } from '@testing-library/react';
import { LandingPage } from './landing-page';

it('shows the product promise', () => {
  render(<LandingPage />);
  expect(screen.getByText(/automatic storyteller/i)).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/web test -- landing-page.test.tsx`
Expected: FAIL because component and test setup do not exist.

**Step 3: Write minimal implementation**

Create the Next.js app shell, Tailwind setup, and a landing page component rendering a clear product headline and CTA placeholders.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/web test -- landing-page.test.tsx`
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/web
git commit -m "feat: bootstrap web app shell"
```

### Task 4: Define the core game domain types

**Files:**
- Create: `packages/game-engine/src/domain/types.ts`
- Create: `packages/game-engine/src/domain/types.test.ts`
- Modify: `packages/game-engine/src/index.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { GamePhase } from './types';

describe('GamePhase', () => {
  it('includes setup and first night phases', () => {
    expect(GamePhase.SETUP).toBe('setup');
    expect(GamePhase.FIRST_NIGHT).toBe('first_night');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/game-engine test -- types.test.ts`
Expected: FAIL because domain types do not exist.

**Step 3: Write minimal implementation**

Define enums/types for room, game, seat, role assignment, action window, event, info packet, status effect, and override event.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/game-engine test -- types.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/game-engine/src/domain packages/game-engine/src/index.ts
git commit -m "feat: add core game domain types"
```

### Task 5: Implement visibility filtering primitives

**Files:**
- Create: `packages/game-engine/src/visibility/filter.ts`
- Create: `packages/game-engine/src/visibility/filter.test.ts`
- Modify: `packages/game-engine/src/index.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { filterEventForPlayer } from './filter';

describe('filterEventForPlayer', () => {
  it('hides secret role data from unrelated players', () => {
    const visible = filterEventForPlayer(
      { type: 'role_assigned', seatId: 's1', roleId: 'shabaloth' },
      's2',
      false,
    );

    expect(visible).toEqual({ type: 'role_assigned' });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/game-engine test -- filter.test.ts`
Expected: FAIL because filter does not exist.

**Step 3: Write minimal implementation**

Implement primitives that take authoritative events/state and return a player-safe projection, with separate host/admin visibility.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/game-engine test -- filter.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/game-engine/src/visibility packages/game-engine/src/index.ts
git commit -m "feat: add visibility filtering primitives"
```

### Task 6: Build an append-only event log model

**Files:**
- Create: `packages/game-engine/src/events/event-log.ts`
- Create: `packages/game-engine/src/events/event-log.test.ts`
- Modify: `packages/game-engine/src/index.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { appendEvent } from './event-log';

describe('appendEvent', () => {
  it('adds a monotonically ordered event entry', () => {
    const log = appendEvent([], { type: 'phase_changed', phase: 'night' });
    expect(log[0].sequence).toBe(1);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/game-engine test -- event-log.test.ts`
Expected: FAIL.

**Step 3: Write minimal implementation**

Create event log entry types and append helpers that stamp sequence numbers, timestamps, actor ids, and event payloads.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/game-engine test -- event-log.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/game-engine/src/events packages/game-engine/src/index.ts
git commit -m "feat: add event log primitives"
```

### Task 7: Create the phase machine skeleton

**Files:**
- Create: `packages/game-engine/src/phases/phase-machine.ts`
- Create: `packages/game-engine/src/phases/phase-machine.test.ts`
- Modify: `packages/game-engine/src/index.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { nextPhase } from './phase-machine';

describe('nextPhase', () => {
  it('advances from setup to first night', () => {
    expect(nextPhase('setup')).toBe('first_night');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/game-engine test -- phase-machine.test.ts`
Expected: FAIL.

**Step 3: Write minimal implementation**

Implement a deterministic phase transition helper for setup, first night, day, night, voting, and ended.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/game-engine test -- phase-machine.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/game-engine/src/phases packages/game-engine/src/index.ts
git commit -m "feat: add phase machine skeleton"
```

### Task 8: Define role and script contracts

**Files:**
- Create: `packages/game-engine/src/scripts/contracts.ts`
- Create: `packages/game-engine/src/scripts/contracts.test.ts`
- Modify: `packages/game-engine/src/index.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { createScriptDefinition } from './contracts';

describe('createScriptDefinition', () => {
  it('requires roles and player counts', () => {
    const script = createScriptDefinition({
      id: 'bmr',
      name: 'Bad Moon Rising',
      roles: ['shabaloth'],
      supportedPlayerCounts: [7, 8, 9],
    });

    expect(script.id).toBe('bmr');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/game-engine test -- contracts.test.ts`
Expected: FAIL.

**Step 3: Write minimal implementation**

Define the TypeScript contracts for script definitions, role definitions, action schemas, timing windows, and resolution handlers.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/game-engine test -- contracts.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/game-engine/src/scripts packages/game-engine/src/index.ts
git commit -m "feat: add script and role contracts"
```

### Task 9: Add a sample script slice and starter roles

**Files:**
- Create: `packages/game-engine/src/scripts/bmr/starter-script.ts`
- Create: `packages/game-engine/src/scripts/bmr/starter-script.test.ts`
- Create: `packages/game-engine/src/scripts/bmr/roles/washerwoman.ts`
- Create: `packages/game-engine/src/scripts/bmr/roles/generic-demon.ts`
- Modify: `packages/game-engine/src/index.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { starterBmrScript } from './starter-script';

describe('starterBmrScript', () => {
  it('contains at least one good and one evil role', () => {
    expect(starterBmrScript.roles.length).toBeGreaterThan(1);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/game-engine test -- starter-script.test.ts`
Expected: FAIL.

**Step 3: Write minimal implementation**

Create a narrow vertical slice script with a tiny starter set of roles purely to validate the engine shape. Keep it intentionally small and mark it as non-final BMR coverage.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/game-engine test -- starter-script.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/game-engine/src/scripts packages/game-engine/src/index.ts
git commit -m "feat: add starter script slice"
```

### Task 10: Model action windows and submissions

**Files:**
- Create: `packages/game-engine/src/actions/action-window.ts`
- Create: `packages/game-engine/src/actions/action-window.test.ts`
- Modify: `packages/game-engine/src/index.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { openActionWindow } from './action-window';

describe('openActionWindow', () => {
  it('creates a pending action window for a seat', () => {
    const window = openActionWindow({ seatId: 's1', roleId: 'generic-demon' });
    expect(window.status).toBe('pending');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/game-engine test -- action-window.test.ts`
Expected: FAIL.

**Step 3: Write minimal implementation**

Implement action window creation, action submission typing, timeout/default hooks, and status tracking.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/game-engine test -- action-window.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/game-engine/src/actions packages/game-engine/src/index.ts
git commit -m "feat: add action window model"
```

### Task 11: Implement the resolution pipeline skeleton

**Files:**
- Create: `packages/game-engine/src/resolution/resolve-night.ts`
- Create: `packages/game-engine/src/resolution/resolve-night.test.ts`
- Modify: `packages/game-engine/src/index.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { resolveNight } from './resolve-night';

describe('resolveNight', () => {
  it('returns events and info packets in deterministic order', () => {
    const result = resolveNight({ windows: [], roles: [] });
    expect(result.events).toEqual([]);
    expect(result.infoPackets).toEqual([]);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/game-engine test -- resolve-night.test.ts`
Expected: FAIL.

**Step 3: Write minimal implementation**

Create the resolution pipeline skeleton that sorts windows by timing/priority, applies role handlers, emits events, and builds info packets.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/game-engine test -- resolve-night.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/game-engine/src/resolution packages/game-engine/src/index.ts
git commit -m "feat: add resolution pipeline skeleton"
```

### Task 12: Add override and audit models

**Files:**
- Create: `packages/game-engine/src/overrides/override-log.ts`
- Create: `packages/game-engine/src/overrides/override-log.test.ts`
- Modify: `packages/game-engine/src/index.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { recordOverride } from './override-log';

describe('recordOverride', () => {
  it('captures original result, correction, and reason', () => {
    const entry = recordOverride({
      eventSequence: 4,
      operatorId: 'host-1',
      reason: 'player disconnected',
      correction: { type: 'mark_dead', seatId: 's2' },
    });

    expect(entry.reason).toBe('player disconnected');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/game-engine test -- override-log.test.ts`
Expected: FAIL.

**Step 3: Write minimal implementation**

Add override entry types and helpers for recording manual corrections against automatic engine output.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/game-engine test -- override-log.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/game-engine/src/overrides packages/game-engine/src/index.ts
git commit -m "feat: add override audit model"
```

### Task 13: Stub the SpacetimeDB module and client contract

**Files:**
- Create: `server/spacetimedb/README.md`
- Create: `server/spacetimedb/module-schema.md`
- Create: `apps/web/src/lib/realtime/client.ts`
- Create: `apps/web/src/lib/realtime/client.test.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { createRealtimeClient } from './client';

describe('createRealtimeClient', () => {
  it('exposes connect and subscribe methods', () => {
    const client = createRealtimeClient();
    expect(typeof client.connect).toBe('function');
    expect(typeof client.subscribe).toBe('function');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/web test -- client.test.ts`
Expected: FAIL.

**Step 3: Write minimal implementation**

Write the initial client contract and a server-facing schema document describing rooms, seats, phases, events, and action submission endpoints/tables.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/web test -- client.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add server/spacetimedb apps/web/src/lib/realtime
git commit -m "feat: stub realtime module contracts"
```

### Task 14: Build the room join flow UI

**Files:**
- Create: `apps/web/app/join/page.tsx`
- Create: `apps/web/src/features/join/join-form.tsx`
- Create: `apps/web/src/features/join/join-form.test.tsx`

**Step 1: Write the failing test**

```tsx
import { render, screen } from '@testing-library/react';
import { JoinForm } from './join-form';

it('asks for room code and nickname', () => {
  render(<JoinForm />);
  expect(screen.getByLabelText(/room code/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/nickname/i)).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/web test -- join-form.test.tsx`
Expected: FAIL.

**Step 3: Write minimal implementation**

Create a guest-first room join form with room code, nickname, and placeholder submit behavior.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/web test -- join-form.test.tsx`
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/web/app/join apps/web/src/features/join
git commit -m "feat: add room join flow"
```

### Task 15: Build the player game view shell

**Files:**
- Create: `apps/web/app/room/[roomCode]/page.tsx`
- Create: `apps/web/src/features/game/player-game-view.tsx`
- Create: `apps/web/src/features/game/player-game-view.test.tsx`

**Step 1: Write the failing test**

```tsx
import { render, screen } from '@testing-library/react';
import { PlayerGameView } from './player-game-view';

it('shows current phase and waiting state', () => {
  render(<PlayerGameView phase="night" status="waiting" />);
  expect(screen.getByText(/night/i)).toBeInTheDocument();
  expect(screen.getByText(/waiting/i)).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/web test -- player-game-view.test.tsx`
Expected: FAIL.

**Step 3: Write minimal implementation**

Add the shell for the player’s single-threaded view showing phase, status, notifications area, and placeholder action card.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/web test -- player-game-view.test.tsx`
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/web/app/room apps/web/src/features/game
git commit -m "feat: add player game view shell"
```

### Task 16: Build the host/admin control shell

**Files:**
- Create: `apps/web/app/host/[roomCode]/page.tsx`
- Create: `apps/web/src/features/host/host-dashboard.tsx`
- Create: `apps/web/src/features/host/host-dashboard.test.tsx`

**Step 1: Write the failing test**

```tsx
import { render, screen } from '@testing-library/react';
import { HostDashboard } from './host-dashboard';

it('shows override and audit controls', () => {
  render(<HostDashboard />);
  expect(screen.getByText(/override/i)).toBeInTheDocument();
  expect(screen.getByText(/audit log/i)).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/web test -- host-dashboard.test.tsx`
Expected: FAIL.

**Step 3: Write minimal implementation**

Create the host/admin shell with sections for room control, pending actions, override tools, and audit log placeholders.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/web test -- host-dashboard.test.tsx`
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/web/app/host apps/web/src/features/host
git commit -m "feat: add host dashboard shell"
```

### Task 17: Add scenario tests for a full mini loop

**Files:**
- Create: `packages/game-engine/src/scenarios/night-day-loop.test.ts`
- Modify: `packages/game-engine/src/phases/phase-machine.ts`
- Modify: `packages/game-engine/src/resolution/resolve-night.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { runScenario } from '../test-utils/run-scenario';

describe('night/day loop', () => {
  it('opens windows, resolves actions, and advances to day', () => {
    const result = runScenario('starter-night-loop');
    expect(result.finalPhase).toBe('day');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/game-engine test -- night-day-loop.test.ts`
Expected: FAIL because scenario harness is incomplete.

**Step 3: Write minimal implementation**

Add a basic scenario harness and minimal code changes needed to drive one end-to-end setup → first night → day loop.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/game-engine test -- night-day-loop.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add packages/game-engine/src/scenarios packages/game-engine/src/phases/phase-machine.ts packages/game-engine/src/resolution/resolve-night.ts
git commit -m "test: add starter night day scenario"
```

### Task 18: Add Playwright smoke tests for core web flow

**Files:**
- Create: `apps/web/playwright.config.ts`
- Create: `apps/web/tests/smoke.spec.ts`
- Modify: `apps/web/package.json`

**Step 1: Write the failing test**

```ts
import { test, expect } from '@playwright/test';

test('landing page links to join flow', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(/automatic storyteller/i)).toBeVisible();
  await expect(page.getByRole('link', { name: /join a room/i })).toBeVisible();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @clocktower-auto/web exec playwright test tests/smoke.spec.ts`
Expected: FAIL until Playwright config and route shell exist.

**Step 3: Write minimal implementation**

Add Playwright configuration and a smoke test covering landing page and join entry point.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @clocktower-auto/web exec playwright test tests/smoke.spec.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add apps/web/playwright.config.ts apps/web/tests/smoke.spec.ts apps/web/package.json
git commit -m "test: add web smoke tests"
```

### Task 19: Document the SpacetimeDB integration and engine boundaries

**Files:**
- Create: `docs/architecture/realtime-engine.md`
- Create: `docs/architecture/game-engine-boundaries.md`
- Modify: `README.md`

**Step 1: Write the failing test**

Define a README checklist item that references architecture docs that do not yet exist.

```md
- [ ] Read `docs/architecture/realtime-engine.md`
- [ ] Read `docs/architecture/game-engine-boundaries.md`
```

**Step 2: Run test to verify it fails**

Run: `rg "realtime-engine.md|game-engine-boundaries.md" README.md docs/architecture`
Expected: FAIL because files do not exist yet.

**Step 3: Write minimal implementation**

Document the authoritative runtime contract, event flow, visibility filtering model, and where to put future role logic.

**Step 4: Run test to verify it passes**

Run: `rg "realtime-engine.md|game-engine-boundaries.md" README.md docs/architecture`
Expected: PASS.

**Step 5: Commit**

```bash
git add docs/architecture README.md
git commit -m "docs: document engine and realtime boundaries"
```

### Task 20: Final verification and baseline repo health

**Files:**
- Modify: `README.md`
- Modify: `.gitignore`
- Test: workspace-wide

**Step 1: Write the failing test**

Run the full repo checks before final cleanup.

**Step 2: Run test to verify it fails**

Run: `pnpm lint && pnpm test && pnpm --filter @clocktower-auto/web build`
Expected: FAIL until all wiring and scripts are complete.

**Step 3: Write minimal implementation**

Fix remaining script wiring, README setup instructions, ignored files, and package task definitions.

**Step 4: Run test to verify it passes**

Run: `pnpm lint && pnpm test && pnpm --filter @clocktower-auto/web build`
Expected: PASS.

**Step 5: Commit**

```bash
git add README.md .gitignore package.json pnpm-workspace.yaml turbo.json apps/web packages/game-engine packages/config docs server
git commit -m "chore: finalize initial project baseline"
```
