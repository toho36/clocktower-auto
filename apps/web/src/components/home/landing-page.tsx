import Link from 'next/link';

export function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
        Clocktower Auto
      </h1>
      <p className="mt-4 max-w-md text-lg text-gray-400">
        Play Blood on the Clocktower remotely with an automatic storyteller.
        No narrator needed — the app runs the game for you.
      </p>
      <div className="mt-8 flex gap-4">
        <Link
          href="/join"
          className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-500 transition-colors"
        >
          Join a Room
        </Link>
      </div>
    </main>
  );
}
