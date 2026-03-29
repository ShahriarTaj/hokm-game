'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RulesButton } from './RulesModal';

export default function HomeClient() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function createRoom() {
    if (!name.trim()) return setError('Enter your name');
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: name.trim() }),
      });
      if (!res.ok) throw new Error('Failed to create room');
      const data = await res.json();
      router.push(`/room/${data.roomId}`);
    } catch {
      setError('Failed to create room. Try again.');
      setLoading(false);
    }
  }

  async function joinRoom() {
    if (!name.trim()) return setError('Enter your name');
    if (!roomId.trim()) return setError('Enter a room code');
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/rooms/${roomId.trim()}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: name.trim() }),
      });
      if (res.status === 404) throw new Error('Room not found');
      if (res.status === 409) throw new Error('Room is full');
      if (!res.ok) throw new Error('Failed to join room');
      router.push(`/room/${roomId.trim()}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to join');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="text-center mb-10">
        <h1 className="text-6xl font-bold text-yellow-400 mb-3" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.8)', fontFamily: 'Georgia, serif' }}>
          ♠ HOKM ♥
        </h1>
        <p className="text-green-300 text-lg">Persian Court Piece Card Game</p>
        <p className="text-green-400 text-sm mt-1">4 players • 2 teams • First to 7 points wins</p>
      </div>

      <div className="bg-black/40 backdrop-blur rounded-2xl p-8 w-full max-w-md border border-green-800/50 shadow-2xl">
        <div className="mb-6">
          <label className="text-green-300 text-sm font-medium mb-2 block">Your Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && createRoom()}
            placeholder="Enter your name..."
            maxLength={20}
            className="w-full bg-black/50 border border-green-700/50 rounded-lg px-4 py-3 text-white placeholder-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <button
          onClick={createRoom}
          disabled={loading}
          className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-3 px-6 rounded-lg transition-colors mb-4 text-lg"
        >
          {loading ? 'Creating...' : 'Create New Game'}
        </button>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-green-800/50" /></div>
          <div className="relative flex justify-center text-sm"><span className="bg-transparent px-3 text-green-600">or join existing</span></div>
        </div>

        <div className="flex gap-2">
          <input
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && joinRoom()}
            placeholder="Room code..."
            maxLength={10}
            className="flex-1 bg-black/50 border border-green-700/50 rounded-lg px-4 py-3 text-white placeholder-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 font-mono"
          />
          <button
            onClick={joinRoom}
            disabled={loading}
            className="bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white font-bold py-3 px-5 rounded-lg transition-colors"
          >
            Join
          </button>
        </div>

        {error && <p className="mt-4 text-red-400 text-sm text-center">{error}</p>}
      </div>

      <div className="mt-6 flex flex-col items-center gap-3 text-center max-w-sm">
        <RulesButton />
        <p className="text-green-700 text-xs">Create a game and share the room code with 3 friends. The game starts automatically when all 4 players join.</p>
      </div>
    </div>
  );
}
