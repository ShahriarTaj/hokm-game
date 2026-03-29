'use client';
import type { Card, ClientGameState, Suit, SeatIndex } from '@/types/game';
import PlayingCard from './PlayingCard';
import TrumpSelector from './TrumpSelector';
import { RulesButton } from './RulesModal';
import { getValidCards } from '@/lib/game/validators';

interface Props {
  state: ClientGameState;
  onPlayCard: (card: Card) => void;
  onSelectTrump: (suit: Suit) => void;
  onNextRound: () => void;
}

const SUIT_SYMBOLS: Record<string, string> = {
  spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣',
};

export default function GameView({ state, onPlayCard, onSelectTrump, onNextRound }: Props) {
  const round = state.round;
  const isMyTurn = round?.currentTurnSeat === state.mySeat;
  const isHakem = round?.hakemSeat === state.mySeat;
  const validCards = round && state.phase === 'playing'
    ? getValidCards(state.myHand, round.currentTrick, round.trumpSuit ?? 'spades')
    : [];

  // Map seats relative to current player: 0=bottom(me), 1=right, 2=top, 3=left
  function playerAtDisplay(displayPos: number) {
    const actualSeat = ((state.mySeat + displayPos) % 4) as SeatIndex;
    return state.players.find((p) => p.seat === actualSeat);
  }

  function trickCardForDisplay(displayPos: number) {
    const actualSeat = ((state.mySeat + displayPos) % 4) as SeatIndex;
    return round?.currentTrick.find((tc) => tc.seat === actualSeat);
  }

  const topPlayer = playerAtDisplay(2);
  const leftPlayer = playerAtDisplay(3);
  const rightPlayer = playerAtDisplay(1);
  const topCardCount = state.opponentCardCounts[((state.mySeat + 2) % 4) as SeatIndex] ?? 0;
  const leftCardCount = state.opponentCardCounts[((state.mySeat + 3) % 4) as SeatIndex] ?? 0;
  const rightCardCount = state.opponentCardCounts[((state.mySeat + 1) % 4) as SeatIndex] ?? 0;

  const topTrick = trickCardForDisplay(2);
  const leftTrick = trickCardForDisplay(3);
  const rightTrick = trickCardForDisplay(1);
  const myTrick = trickCardForDisplay(0);

  const myTeamLabel = state.myTeam === 'A' ? 'A' : 'B';
  const oppTeamLabel = state.myTeam === 'A' ? 'B' : 'A';
  const myScore = state.myTeam === 'A' ? state.score.teamA : state.score.teamB;
  const oppScore = state.myTeam === 'A' ? state.score.teamB : state.score.teamA;
  const myTricks = state.myTeam === 'A' ? round?.trickCountByTeam.A : round?.trickCountByTeam.B;
  const oppTricks = state.myTeam === 'A' ? round?.trickCountByTeam.B : round?.trickCountByTeam.A;

  return (
    <div className="min-h-screen flex flex-col" style={{ fontFamily: 'Georgia, serif' }}>
      {/* Header bar */}
      <div className="flex items-center justify-between px-6 py-3 bg-black/50 border-b border-green-900/50">
        <div className="flex items-center gap-3">
          <h1 className="text-yellow-400 font-bold text-xl">♠ HOKM ♥</h1>
          <RulesButton className="text-green-600 hover:text-green-400 text-xs underline underline-offset-2 transition-colors" />
        </div>
        <div className="flex items-center gap-6">
          {round?.trumpSuit && (
            <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-lg border border-yellow-600/40">
              <span className="text-yellow-400 text-xs">Trump</span>
              <span className={`text-xl font-bold ${round.trumpSuit === 'hearts' || round.trumpSuit === 'diamonds' ? 'text-red-400' : 'text-white'}`}>
                {SUIT_SYMBOLS[round.trumpSuit]}
              </span>
            </div>
          )}
          <div className="text-center">
            <div className="text-xs text-green-400 mb-0.5">Score (7 pts to win)</div>
            <div className="flex gap-4">
              <div className="text-center">
                <div className="text-xs text-blue-300">My Team {myTeamLabel}</div>
                <div className="text-2xl font-bold text-yellow-300">{myScore}</div>
              </div>
              <div className="text-green-600 self-center">–</div>
              <div className="text-center">
                <div className="text-xs text-red-300">Opp Team {oppTeamLabel}</div>
                <div className="text-2xl font-bold text-gray-300">{oppScore}</div>
              </div>
            </div>
          </div>
          {round && (
            <div className="text-center">
              <div className="text-xs text-green-400 mb-0.5">Tricks</div>
              <div className="text-lg font-bold">
                <span className="text-blue-300">{myTricks ?? 0}</span>
                <span className="text-green-600"> – </span>
                <span className="text-red-300">{oppTricks ?? 0}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main table area */}
      <div className="flex-1 flex gap-4 p-4">
        {/* Table */}
        <div className="flex-1 flex flex-col items-center justify-between">
          {/* Top opponent */}
          <div className="flex flex-col items-center gap-2">
            <PlayerLabel
              player={topPlayer}
              isHakem={round?.hakemSeat === ((state.mySeat + 2) % 4) as SeatIndex}
              isMyTurn={round?.currentTurnSeat === ((state.mySeat + 2) % 4) as SeatIndex}
            />
            <StackedHand count={topCardCount} direction="horizontal" />
          </div>

          {/* Middle row: left / trick center / right */}
          <div className="flex items-center justify-between w-full max-w-2xl">
            {/* Left opponent */}
            <div className="flex flex-col items-center gap-2">
              <PlayerLabel
                player={leftPlayer}
                isHakem={round?.hakemSeat === ((state.mySeat + 3) % 4) as SeatIndex}
                isMyTurn={round?.currentTurnSeat === ((state.mySeat + 3) % 4) as SeatIndex}
              />
              <StackedHand count={leftCardCount} direction="vertical" />
            </div>

            {/* Trick area */}
            <div className="relative" style={{ width: '14rem', height: '14rem' }}>
              {/* Felt circle */}
              <div className="absolute inset-0 rounded-full border-2 border-green-700/40 bg-green-800/20" />
              {/* Cards at positions */}
              <TrickSlot card={topTrick} position="top" />
              <TrickSlot card={leftTrick} position="left" />
              <TrickSlot card={rightTrick} position="right" />
              <TrickSlot card={myTrick} position="bottom" />
              {/* Center info */}
              {round && round.currentTrick.length === 0 && round.completedTricks.length > 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-green-600 text-xs text-center">
                  <div>
                    <div className="text-2xl">{round.completedTricks.length}</div>
                    <div>tricks played</div>
                  </div>
                </div>
              )}
            </div>

            {/* Right opponent */}
            <div className="flex flex-col items-center gap-2">
              <PlayerLabel
                player={rightPlayer}
                isHakem={round?.hakemSeat === ((state.mySeat + 1) % 4) as SeatIndex}
                isMyTurn={round?.currentTurnSeat === ((state.mySeat + 1) % 4) as SeatIndex}
              />
              <StackedHand count={rightCardCount} direction="vertical" />
            </div>
          </div>

          {/* My hand */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-2 mb-1">
              <PlayerLabel
                player={state.players.find(p => p.seat === state.mySeat)}
                isHakem={isHakem}
                isMyTurn={isMyTurn}
                isMe
              />
              {isMyTurn && state.phase === 'playing' && (
                <span className="text-yellow-400 text-sm animate-pulse">— Your turn!</span>
              )}
            </div>
            <div className="flex gap-1 flex-wrap justify-center max-w-2xl">
              {state.myHand.map((card) => {
                const isValid = validCards.some((c) => c.suit === card.suit && c.rank === card.rank);
                return (
                  <PlayingCard
                    key={`${card.suit}-${card.rank}`}
                    card={card}
                    isPlayable={isValid}
                    isInvalid={!isValid && state.phase === 'playing'}
                    isMyTurn={isMyTurn && state.phase === 'playing'}
                    onClick={() => onPlayCard(card)}
                  />
                );
              })}
              {state.myHand.length === 0 && state.phase === 'selecting_trump' && !isHakem && (
                <div className="text-green-600 text-sm py-8">Waiting for Hakem to select trump...</div>
              )}
            </div>
          </div>
        </div>

        {/* Game log sidebar */}
        <div className="w-56 flex-shrink-0">
          <div className="bg-black/40 rounded-xl border border-green-800/30 p-3 h-full flex flex-col">
            <h3 className="text-green-400 text-xs font-bold uppercase mb-2">Game Log</h3>
            <div className="flex-1 overflow-y-auto space-y-1" style={{ maxHeight: '60vh' }}>
              {[...state.gameLog].reverse().map((entry) => (
                <div key={entry.id} className="text-xs text-green-300/80 py-1 border-b border-green-900/20">
                  {entry.message}
                </div>
              ))}
            </div>
            {/* Round history */}
            {state.roundHistory.length > 0 && (
              <div className="mt-3 pt-3 border-t border-green-800/30">
                <h4 className="text-green-500 text-xs font-bold mb-2">Rounds</h4>
                {state.roundHistory.map((r) => (
                  <div key={r.roundNumber} className="text-xs text-green-400/60 mb-1">
                    R{r.roundNumber}: Team {r.winnerTeam} +{r.pointsAwarded}
                    {r.scoringType !== 'normal' && <span className="text-yellow-400 ml-1">({r.scoringType})</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Trump selector modal */}
      {state.phase === 'selecting_trump' && isHakem && (
        <TrumpSelector onSelect={onSelectTrump} />
      )}

      {/* Round over overlay */}
      {state.phase === 'round_over' && (
        <RoundOverOverlay state={state} onNextRound={onNextRound} />
      )}

      {/* Game over overlay */}
      {state.phase === 'game_over' && (
        <GameOverOverlay state={state} />
      )}
    </div>
  );
}

function StackedHand({ count, direction }: { count: number; direction: 'horizontal' | 'vertical' }) {
  if (count === 0) return <div className="text-green-800 text-xs">no cards</div>;
  const isH = direction === 'horizontal';
  // Each subsequent card is offset slightly; container clips the overlap
  const cardW = 38; const cardH = 57; const offset = 14;
  const totalW = isH ? cardW + offset * (count - 1) : cardW;
  const totalH = isH ? cardH : cardH + offset * (count - 1);

  return (
    <div style={{ position: 'relative', width: totalW, height: totalH, flexShrink: 0 }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: isH ? i * offset : 0,
            top: isH ? 0 : i * offset,
            width: cardW,
            height: cardH,
            background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 50%, #1d4ed8 100%)',
            borderRadius: 5,
            border: '1.5px solid #3b82f6',
            boxShadow: '1px 1px 3px rgba(0,0,0,0.5)',
          }}
        />
      ))}
      {/* Card count badge */}
      <div style={{
        position: 'absolute',
        right: isH ? -6 : '50%',
        bottom: isH ? '50%' : -6,
        transform: isH ? 'translateY(50%)' : 'translateX(50%)',
        background: '#1f2937',
        border: '1px solid #4b5563',
        borderRadius: 9999,
        padding: '1px 5px',
        fontSize: 10,
        color: '#d1d5db',
        fontWeight: 700,
        lineHeight: 1.4,
        whiteSpace: 'nowrap',
      }}>
        {count}
      </div>
    </div>
  );
}

function PlayerLabel({ player, isHakem, isMyTurn, isMe }: {
  player?: { name: string; seat: number } | undefined;
  isHakem?: boolean;
  isMyTurn?: boolean;
  isMe?: boolean;
}) {
  if (!player) return <div className="text-green-800 text-xs">Empty seat</div>;
  return (
    <div className="flex items-center gap-1">
      {isMyTurn && <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />}
      <span className={`text-sm font-medium ${isMe ? 'text-yellow-300' : 'text-green-300'}`}>
        {player.name}
      </span>
      {isHakem && <span className="text-xs bg-yellow-600 text-black px-1 rounded font-bold">H</span>}
    </div>
  );
}

function TrickSlot({ card, position }: { card?: { card: Card } | undefined; position: 'top' | 'left' | 'right' | 'bottom' }) {
  const posStyle: Record<string, React.CSSProperties> = {
    top: { position: 'absolute', top: '10px', left: '50%', transform: 'translateX(-50%)' },
    bottom: { position: 'absolute', bottom: '10px', left: '50%', transform: 'translateX(-50%)' },
    left: { position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' },
    right: { position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' },
  };
  if (!card) {
    return <div className="trick-card-slot card-played" style={posStyle[position]} />;
  }
  return (
    <div style={posStyle[position]}>
      <PlayingCard card={card.card} size="sm" />
    </div>
  );
}

function RoundOverOverlay({ state, onNextRound }: { state: ClientGameState; onNextRound: () => void }) {
  const last = state.roundHistory.slice(-1)[0];
  if (!last) return null;
  const weWon = last.winnerTeam === state.myTeam;
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-green-700 rounded-2xl p-8 text-center max-w-sm w-full mx-4 shadow-2xl">
        <div className="text-5xl mb-4">{weWon ? '🎉' : '😔'}</div>
        <h2 className="text-2xl font-bold text-white mb-2">
          {weWon ? 'Your team wins the round!' : 'Opponents win the round'}
        </h2>
        {last.scoringType === 'kot' && <p className="text-yellow-400 font-bold text-lg mb-2">KOT! +2 points!</p>}
        {last.scoringType === 'hakem_koti' && <p className="text-red-400 font-bold text-lg mb-2">HAKEM KOTI! +3 points!</p>}
        <p className="text-green-400 mb-4">+{last.pointsAwarded} point{last.pointsAwarded !== 1 ? 's' : ''}</p>
        <div className="bg-black/40 rounded-xl p-4 mb-6">
          <div className="flex justify-around">
            <div>
              <div className="text-xs text-green-400">Team A</div>
              <div className="text-3xl font-bold text-white">{state.score.teamA}</div>
            </div>
            <div className="text-green-600 self-center text-xl">–</div>
            <div>
              <div className="text-xs text-green-400">Team B</div>
              <div className="text-3xl font-bold text-white">{state.score.teamB}</div>
            </div>
          </div>
        </div>
        <button
          onClick={onNextRound}
          className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl transition-colors"
        >
          Next Round →
        </button>
      </div>
    </div>
  );
}

function GameOverOverlay({ state }: { state: ClientGameState }) {
  const weWon = state.roundHistory.slice(-1)[0]?.winnerTeam === state.myTeam;
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-yellow-600 rounded-2xl p-8 text-center max-w-sm w-full mx-4 shadow-2xl">
        <div className="text-6xl mb-4">{weWon ? '👑' : '🃏'}</div>
        <h2 className="text-3xl font-bold text-yellow-400 mb-2">{weWon ? 'You Win!' : 'Game Over'}</h2>
        <p className="text-green-300 mb-6">{weWon ? 'Your team wins the game!' : 'Better luck next time!'}</p>
        <div className="bg-black/40 rounded-xl p-4 mb-6">
          <div className="flex justify-around">
            <div>
              <div className="text-xs text-blue-300">Team A</div>
              <div className="text-4xl font-bold text-white">{state.score.teamA}</div>
            </div>
            <div className="text-green-600 self-center text-2xl">–</div>
            <div>
              <div className="text-xs text-red-300">Team B</div>
              <div className="text-4xl font-bold text-white">{state.score.teamB}</div>
            </div>
          </div>
        </div>
        <a href="/" className="block w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-3 rounded-xl transition-colors">
          Play Again
        </a>
      </div>
    </div>
  );
}
