interface HostDashboardProps {
  phase?: string;
  playerCount?: number;
}

export function HostDashboard({ phase = 'setup', playerCount = 0 }: HostDashboardProps) {
  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="text-2xl font-bold">Host Dashboard</h1>

        {/* Game status */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
            <p className="text-sm text-gray-400">Phase</p>
            <p className="mt-1 text-lg font-semibold capitalize">{phase}</p>
          </div>
          <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
            <p className="text-sm text-gray-400">Players</p>
            <p className="mt-1 text-lg font-semibold">{playerCount}</p>
          </div>
        </div>

        {/* Override controls */}
        <section className="rounded-xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="text-lg font-semibold">Override Controls</h2>
          <p className="mt-2 text-sm text-gray-400">
            Manual override tools for correcting game state when needed.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="rounded-lg bg-amber-700 px-4 py-2 text-sm font-medium hover:bg-amber-600 transition-colors">
              Force Advance Phase
            </button>
            <button className="rounded-lg bg-red-800 px-4 py-2 text-sm font-medium hover:bg-red-700 transition-colors">
              Kill/Revive Player
            </button>
            <button className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium hover:bg-gray-600 transition-colors">
              Edit Status Effects
            </button>
          </div>
        </section>

        {/* Audit log */}
        <section className="rounded-xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="text-lg font-semibold">Audit Log</h2>
          <p className="mt-2 text-sm text-gray-400">
            All engine decisions and manual overrides are recorded here.
          </p>
          <div className="mt-4 rounded-lg border border-gray-800 bg-gray-950 p-4 text-sm text-gray-500">
            No events yet — start a game to see the audit trail.
          </div>
        </section>

        {/* Pending actions */}
        <section className="rounded-xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="text-lg font-semibold">Pending Actions</h2>
          <p className="mt-2 text-sm text-gray-400">
            Action windows awaiting player response or timeout.
          </p>
        </section>
      </div>
    </main>
  );
}
