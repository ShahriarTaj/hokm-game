import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getGameState, setGameState, acquireLock, releaseLock } from '@/lib/redis';
import { triggerEvent } from '@/lib/pusher-server';
import { validatePlay } from '@/lib/game/validators';
import { evaluateTrick, seatToTeam } from '@/lib/game/trick';
import { calculateRoundScore, getNextHakemSeat, checkGameOver } from '@/lib/game/scoring';
import { deal5 } from '@/lib/game/dealer';
import { addLog } from '@/lib/state-helpers';
import type { Card, GameState, SeatIndex, Suit } from '@/types/game';

const CardSchema = z.object({ suit: z.enum(['spades', 'hearts', 'diamonds', 'clubs']), rank: z.string(), rankValue: z.number() });
const Schema = z.object({ roomId: z.string(), playerId: z.string(), card: CardSchema });

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });

  const { roomId, playerId, card } = parsed.data;

  const locked = await acquireLock(roomId);
  if (!locked) return NextResponse.json({ error: 'Retry' }, { status: 409 });

  try {
    let state: GameState = await getGameState(roomId);
    if (!state) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    if (state.phase !== 'playing') return NextResponse.json({ error: 'Wrong phase' }, { status: 400 });

    const player = state.players.find((p) => p.id === playerId);
    if (!player) return NextResponse.json({ error: 'Not in room' }, { status: 403 });
    if (player.seat !== state.round!.currentTurnSeat) {
      return NextResponse.json({ error: 'Not your turn' }, { status: 403 });
    }

    const round = state.round!;
    const hand = round.hands[player.seat];
    const trumpSuit = round.trumpSuit as Suit;

    const validation = validatePlay(card as Card, hand, round.currentTrick, trumpSuit);
    if (!validation.valid) return NextResponse.json({ error: validation.reason }, { status: 400 });

    // Remove card from hand
    const newHand = hand.filter((c) => !(c.suit === card.suit && c.rank === card.rank));
    const newTrick = [...round.currentTrick, { card: card as Card, seat: player.seat }];

    let newState: GameState = {
      ...state,
      round: {
        ...round,
        hands: { ...round.hands, [player.seat]: newHand },
        currentTrick: newTrick,
      },
    };

    newState = addLog(newState, 'card_played', `${player.name} played ${card.rank}${suitSymbol(card.suit as Suit)}`);

    let trickCompleted = false;
    let roundCompleted = false;

    if (newTrick.length === 4) {
      // Evaluate trick
      const completed = evaluateTrick(newTrick, trumpSuit);
      const newTrickCount = {
        ...round.trickCountByTeam,
        [completed.winnerTeam]: round.trickCountByTeam[completed.winnerTeam] + 1,
      };

      newState = {
        ...newState,
        round: {
          ...newState.round!,
          currentTrick: [],
          completedTricks: [...round.completedTricks, completed],
          trickCountByTeam: newTrickCount,
          currentTurnSeat: completed.winnerSeat,
        },
      };

      const winnerName = state.players.find((p) => p.seat === completed.winnerSeat)?.name ?? 'Someone';
      newState = addLog(newState, 'trick_won', `${winnerName}'s team wins the trick (${newTrickCount.A}-${newTrickCount.B})`);
      trickCompleted = true;

      // Check if round is over (7 tricks)
      if (newTrickCount.A >= 7 || newTrickCount.B >= 7) {
        const result = calculateRoundScore(newTrickCount, round.hakemSeat, state.score, round.roundNumber);
        const gameWinner = checkGameOver(result.newScore);
        const nextPhase = gameWinner ? 'game_over' : 'round_over';

        let logMsg = `Round over! Team ${result.winnerTeam} wins`;
        if (result.scoringType === 'kot') logMsg += ' (KOT! +2 points)';
        else if (result.scoringType === 'hakem_koti') logMsg += ' (HAKEM KOTI! +3 points!)';
        else logMsg += ` (+${result.pointsAwarded} point)`;

        newState = {
          ...newState,
          phase: nextPhase,
          score: result.newScore,
          roundHistory: [...state.roundHistory, result],
        };
        newState = addLog(newState, 'round_over', logMsg);
        roundCompleted = true;
      }
    } else {
      // Advance turn clockwise
      newState = {
        ...newState,
        round: {
          ...newState.round!,
          currentTurnSeat: ((player.seat + 1) % 4) as SeatIndex,
        },
      };
    }

    newState.updatedAt = Date.now();
    await setGameState(roomId, newState);

    await triggerEvent(`presence-room-${roomId}`, 'card-played', {
      seat: player.seat,
      card,
      currentTrick: newState.round!.currentTrick,
      nextTurnSeat: newState.round?.currentTurnSeat,
    });

    if (trickCompleted) {
      const lastCompleted = newState.round?.completedTricks.slice(-1)[0];
      await triggerEvent(`presence-room-${roomId}`, 'trick-complete', {
        winnerSeat: lastCompleted?.winnerSeat,
        winnerTeam: lastCompleted?.winnerTeam,
        trickCountByTeam: newState.round?.trickCountByTeam,
        nextTurnSeat: newState.round?.currentTurnSeat,
      });
    }

    if (roundCompleted) {
      const result = newState.roundHistory.slice(-1)[0];
      await triggerEvent(`presence-room-${roomId}`, 'round-over', {
        result,
        newScore: newState.score,
        phase: newState.phase,
      });
    }

    return NextResponse.json({ ok: true });
  } finally {
    await releaseLock(roomId);
  }
}

function suitSymbol(suit: Suit): string {
  return { spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣' }[suit];
}
