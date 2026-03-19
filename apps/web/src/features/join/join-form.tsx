'use client';

import { useState } from 'react';

export function JoinForm() {
  const [roomCode, setRoomCode] = useState('');
  const [nickname, setNickname] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Connect to room via SpacetimeDB
    if (roomCode && nickname) {
      window.location.href = `/room/${roomCode}`;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex max-w-sm flex-col gap-4">
      <div>
        <label htmlFor="room-code" className="block text-sm font-medium text-gray-300">
          Room Code
        </label>
        <input
          id="room-code"
          type="text"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
          placeholder="ABCD"
          className="mt-1 w-full rounded-lg border border-gray-700 bg-gray-900 px-4 py-2 text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none"
          maxLength={6}
          required
        />
      </div>
      <div>
        <label htmlFor="nickname" className="block text-sm font-medium text-gray-300">
          Nickname
        </label>
        <input
          id="nickname"
          type="text"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="Your name"
          className="mt-1 w-full rounded-lg border border-gray-700 bg-gray-900 px-4 py-2 text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none"
          maxLength={20}
          required
        />
      </div>
      <button
        type="submit"
        className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-500 transition-colors"
      >
        Join Game
      </button>
    </form>
  );
}
