import { JoinForm } from '../../src/features/join/join-form';

export default function JoinPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <h1 className="mb-8 text-3xl font-bold">Join a Room</h1>
      <JoinForm />
    </main>
  );
}
