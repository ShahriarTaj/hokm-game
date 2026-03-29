'use client';
import { useState } from 'react';

interface Props { roomId: string; }

export default function JoinRoomClient({ roomId }: Props) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function join() {
    if (!name.trim()) return setError('Enter your name');
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/rooms/${roomId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: name.trim() }),
      });
      if (res.status === 404) throw new Error('Room not found — check the link');
      if (res.status === 409) throw new Error('Room is full');
      if (!res.ok) throw new Error('Failed to join');
      // Hard reload so the server re-renders with the newly set cookie
      window.location.reload();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to join');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="text-center mb-10">
        <h1 className="text-5xl font-bold text-yellow-400 mb-2" style={{ fontFamily: 'Georgia, serif' }}>
          ♠ HOKM ♥
        </h1>
        <p className="text-green-400">You've been invited to a game!</p>
      </div>

      <div className="bg-black/40 backdrop-blur rounded-2xl p-8 w-full max-w-sm border border-green-800/50 shadow-2xl">
        <p className="text-green-300 text-sm mb-4 text-center">
          Room <span className="font-mono text-yellow-400">{roomId}</span>
        </p>

        <div className="mb-5">
          <label className="text-green-300 text-sm font-medium mb-2 block">Your Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && join()}
            placeholder="Enter your name..."
            maxLength={20}
            autoFocus
            className="w-full bg-black/50 border border-green-700/50 rounded-lg px-4 py-3 text-white placeholder-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <button
          onClick={join}
          disabled={loading}
          className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition-colors text-lg"
        >
          {loading ? 'Joining...' : 'Join Game'}
        </button>

        {error && <p className="mt-4 text-red-400 text-sm text-center">{error}</p>}
      </div>
    </div>
  );
}
