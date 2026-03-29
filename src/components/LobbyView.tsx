'use client';
import { useState } from 'react';
import type { ClientGameState } from '@/types/game';
import { RulesButton } from './RulesModal';

interface Props { state: ClientGameState; }

export default function LobbyView({ state }: Props) {
  const [copied, setCopied] = useState(false);
  const roomUrl = typeof window !== 'undefined' ? window.location.href : '';

  function copyLink() {
    navigator.clipboard.writeText(roomUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const seats = [0, 1, 2, 3] as const;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold text-yellow-400 mb-2" style={{ fontFamily: 'Georgia, serif' }}>♠ HOKM ♥</h1>
      <p className="text-green-400 mb-8">Waiting for players...</p>

      <div className="bg-black/40 rounded-2xl p-8 w-full max-w-lg border border-green-800/50 shadow-2xl">
        <div className="grid grid-cols-2 gap-3 mb-6">
          {seats.map((seat) => {
            const player = state.players.find((p) => p.seat === seat);
            const isMe = player?.seat === state.mySeat;
            const team = seat === 0 || seat === 2 ? 'A' : 'B';
            return (
              <div
                key={seat}
                className={`rounded-xl p-4 border ${
                  player
                    ? isMe
                      ? 'bg-yellow-500/20 border-yellow-500/50'
                      : 'bg-green-700/20 border-green-700/50'
                    : 'bg-black/20 border-green-900/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${team === 'A' ? 'bg-blue-600' : 'bg-red-600'}`}>
                    Team {team}
                  </span>
                  {isMe && <span className="text-xs text-yellow-400">(you)</span>}
                </div>
                <div className="mt-2">
                  {player ? (
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                      <span className="text-white font-medium">{player.name}</span>
                    </div>
                  ) : (
                    <span className="text-green-700">Waiting...</span>
                  )}
                </div>
                <div className="text-xs text-green-600 mt-1">Seat {seat + 1}</div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-green-800/30 pt-6">
          <p className="text-green-400 text-sm text-center mb-3">Share this link with friends:</p>
          <div className="flex gap-2">
            <input
              readOnly
              value={roomUrl}
              className="flex-1 bg-black/50 border border-green-700/30 rounded-lg px-3 py-2 text-green-300 text-sm font-mono"
            />
            <button
              onClick={copyLink}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                copied ? 'bg-green-600 text-white' : 'bg-green-800 hover:bg-green-700 text-white'
              }`}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        <p className="text-center text-green-600 text-sm mt-6">
          {4 - state.players.length} more player{4 - state.players.length !== 1 ? 's' : ''} needed
        </p>
        <div className="text-center mt-3">
          <RulesButton />
        </div>
      </div>
    </div>
  );
}
