interface PlayerGameViewProps {
  phase: string;
  status: string;
  role?: string;
  notifications?: string[];
}

export function PlayerGameView({ phase, status, role, notifications = [] }: PlayerGameViewProps) {
  return (
    <main className="flex min-h-screen flex-col items-center px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        {/* Phase indicator */}
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-6 text-center">
          <p className="text-sm uppercase tracking-wider text-gray-400">Current Phase</p>
          <p className="mt-1 text-2xl font-bold capitalize">{phase}</p>
        </div>

        {/* Status */}
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4 text-center">
          <p className="text-gray-300 capitalize">{status}</p>
        </div>

        {/* Role (private) */}
        {role && (
          <div className="rounded-xl border border-indigo-900 bg-indigo-950/50 p-4 text-center">
            <p className="text-sm text-gray-400">Your Role</p>
            <p className="mt-1 text-lg font-semibold text-indigo-300">{role}</p>
          </div>
        )}

        {/* Notifications */}
        {notifications.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-400">Notifications</p>
            {notifications.map((n, i) => (
              <div key={i} className="rounded-lg border border-gray-800 bg-gray-900 p-3 text-sm">
                {n}
              </div>
            ))}
          </div>
        )}

        {/* Action placeholder */}
        <div className="rounded-xl border border-dashed border-gray-700 p-6 text-center text-gray-500">
          Action area — prompts will appear here during your turn
        </div>
      </div>
    </main>
  );
}
