'use client';
import type { Suit } from '@/types/game';

const SUITS: { suit: Suit; symbol: string; label: string; color: string }[] = [
  { suit: 'spades', symbol: '♠', label: 'Spades', color: 'text-white' },
  { suit: 'hearts', symbol: '♥', label: 'Hearts', color: 'text-red-400' },
  { suit: 'diamonds', symbol: '♦', label: 'Diamonds', color: 'text-red-400' },
  { suit: 'clubs', symbol: '♣', label: 'Clubs', color: 'text-white' },
];

interface Props { onSelect: (suit: Suit) => void; }

export default function TrumpSelector({ onSelect }: Props) {
  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-yellow-600/50 rounded-2xl p-8 text-center max-w-sm w-full mx-4 shadow-2xl">
        <div className="text-4xl mb-3">👑</div>
        <h2 className="text-2xl font-bold text-yellow-400 mb-2">You are Hakem!</h2>
        <p className="text-green-300 text-sm mb-6">Choose the trump suit (hokm)</p>
        <div className="grid grid-cols-2 gap-3">
          {SUITS.map(({ suit, symbol, label, color }) => (
            <button
              key={suit}
              onClick={() => onSelect(suit)}
              className="bg-black/50 hover:bg-green-900/50 border border-green-700/50 hover:border-yellow-500/50 rounded-xl p-5 transition-all hover:scale-105 flex flex-col items-center gap-2"
            >
              <span className={`text-5xl ${color}`}>{symbol}</span>
              <span className="text-white text-sm font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
