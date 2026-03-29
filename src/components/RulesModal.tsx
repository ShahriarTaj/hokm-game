'use client';
import { useState } from 'react';

export function RulesButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={className ?? 'text-green-500 hover:text-green-300 text-sm underline underline-offset-2 transition-colors'}
      >
        Rules of the Game
      </button>
      {open && <RulesModal onClose={() => setOpen(false)} />}
    </>
  );
}

function RulesModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-gray-900 border border-green-700/50 rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-green-800/40 sticky top-0 bg-gray-900 rounded-t-2xl">
          <h2 className="text-yellow-400 font-bold text-xl" style={{ fontFamily: 'Georgia, serif' }}>
            ♠ Rules of Hokm ♥
          </h2>
          <button onClick={onClose} className="text-green-600 hover:text-white text-2xl leading-none">×</button>
        </div>

        <div className="px-6 py-5 space-y-5 text-sm text-green-200">

          {/* Setup */}
          <section>
            <h3 className="text-yellow-300 font-bold text-base mb-2">Setup</h3>
            <ul className="space-y-1 text-green-300/90 list-disc list-inside">
              <li>4 players split into 2 teams — seats 1 &amp; 3 vs seats 2 &amp; 4</li>
              <li>Partners sit across from each other</li>
              <li>One player is the <strong className="text-yellow-400">Hakem</strong> (marked <span className="bg-yellow-600 text-black text-xs px-1 rounded font-bold">H</span>) — the trump caller</li>
            </ul>
          </section>

          {/* Dealing */}
          <section>
            <h3 className="text-yellow-300 font-bold text-base mb-2">Dealing &amp; Trump</h3>
            <ol className="space-y-1 text-green-300/90 list-decimal list-inside">
              <li>Hakem is dealt <strong>5 cards</strong> first</li>
              <li>Hakem picks the <strong className="text-yellow-400">trump suit</strong> (hokm) after seeing those 5 cards — other players cannot look at their cards yet</li>
              <li>All players receive their remaining <strong>8 cards</strong> (13 total each)</li>
              <li>Hakem leads the first trick</li>
            </ol>
          </section>

          {/* Card rank */}
          <section>
            <h3 className="text-yellow-300 font-bold text-base mb-2">Card Rank</h3>
            <p className="text-green-300/90">High → Low:</p>
            <p className="font-mono text-green-400 mt-1 tracking-wide">A  K  Q  J  10  9  8  7  6  5  4  3  2</p>
          </section>

          {/* Trick play */}
          <section>
            <h3 className="text-yellow-300 font-bold text-base mb-2">Playing a Trick</h3>
            <ul className="space-y-1 text-green-300/90 list-disc list-inside">
              <li>You <strong>must follow suit</strong> if you have a card of the led suit</li>
              <li>If you cannot follow suit, you may play <em>any</em> card — including trump</li>
              <li>The highest <strong className="text-yellow-400">trump</strong> card wins the trick</li>
              <li>If no trump was played, the highest card of the <strong>led suit</strong> wins</li>
              <li>The trick winner leads the next trick</li>
            </ul>
          </section>

          {/* Scoring */}
          <section>
            <h3 className="text-yellow-300 font-bold text-base mb-2">Scoring</h3>
            <p className="text-green-300/90 mb-2">First team to <strong className="text-yellow-400">7 tricks</strong> wins the round. Points awarded:</p>
            <div className="rounded-xl overflow-hidden border border-green-800/40">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-green-900/40 text-green-400">
                    <th className="text-left px-3 py-2">Result</th>
                    <th className="text-right px-3 py-2">Points</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-green-800/20">
                    <td className="px-3 py-2 text-green-300">Normal win (opponent took at least 1 trick)</td>
                    <td className="px-3 py-2 text-right font-bold text-white">1</td>
                  </tr>
                  <tr className="border-t border-green-800/20 bg-yellow-900/10">
                    <td className="px-3 py-2">
                      <span className="text-yellow-400 font-bold">Kot</span>
                      <span className="text-green-300"> — winner swept all 7, opponent got none</span>
                    </td>
                    <td className="px-3 py-2 text-right font-bold text-yellow-400">2</td>
                  </tr>
                  <tr className="border-t border-green-800/20 bg-red-900/10">
                    <td className="px-3 py-2">
                      <span className="text-red-400 font-bold">Hakem Koti</span>
                      <span className="text-green-300"> — Hakem's opponents swept all 7 tricks</span>
                    </td>
                    <td className="px-3 py-2 text-right font-bold text-red-400">3</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-green-400 mt-2">First team to <strong className="text-yellow-400">7 points</strong> wins the game.</p>
          </section>

          {/* Hakem rotation */}
          <section>
            <h3 className="text-yellow-300 font-bold text-base mb-2">Hakem Rotation</h3>
            <ul className="space-y-1 text-green-300/90 list-disc list-inside">
              <li>If Hakem's team wins the round — Hakem stays</li>
              <li>If Hakem's team loses — the Hakem role passes to the next player</li>
            </ul>
          </section>

        </div>

        <div className="px-6 pb-5">
          <button
            onClick={onClose}
            className="w-full bg-green-700 hover:bg-green-600 text-white font-bold py-2.5 rounded-xl transition-colors"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
}
