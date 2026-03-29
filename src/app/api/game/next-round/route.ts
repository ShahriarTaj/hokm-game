import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getGameState, setGameState, acquireLock, releaseLock } from '@/lib/redis';
import { triggerEvent } from '@/lib/pusher-server';
import { deal5 } from '@/lib/game/dealer';
import { getNextHakemSeat } from '@/lib/game/scoring';
import { seatToTeam } from '@/lib/game/trick';
import { addLog } from '@/lib/state-helpers';
import type { SeatIndex } from '@/types/game';

const Schema = z.object({ roomId: z.string(), playerId: z.string() });

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid' }, { status: 400 });

  const { roomId, playerId } = parsed.data;
  const locked = await acquireLock(roomId);
  if (!locked) return NextResponse.json({ error: 'Retry' }, { status: 409 });

  try {
    let state = await getGameState(roomId);
    if (!state || state.phase !== 'round_over') return NextResponse.json({ error: 'Wrong phase' }, { status: 400 });

    const lastResult = state.roundHistory.slice(-1)[0];
    const nextHakem = getNextHakemSeat(
      state.round!.hakemSeat,
      lastResult.winnerTeam,
      seatToTeam(state.round!.hakemSeat)
    ) as SeatIndex;

    const hakemName = state.players.find((p: { seat: SeatIndex }) => p.seat === nextHakem)?.name;
    state = {
      ...state,
      phase: 'selecting_trump',
      round: {
        roundNumber: (state.round?.roundNumber ?? 0) + 1,
        hakemSeat: nextHakem,
        trumpSuit: null,
        hands: { 0: [], 1: [], 2: [], 3: [] },
        remainingDeck: [],
        currentTrick: [],
        completedTricks: [],
        trickCountByTeam: { A: 0, B: 0 },
        currentTurnSeat: nextHakem,
      },
    };
    state = deal5(state);
    state = addLog(state, 'game_started', `Round ${state.round!.roundNumber} started. ${hakemName} is hakem.`);
    state.updatedAt = Date.now();

    await setGameState(roomId, state);

    await triggerEvent(`presence-room-${roomId}`, 'game-starting', {
      hakemSeat: nextHakem,
      roundNumber: state.round!.roundNumber,
    });

    for (const p of state.players) {
      await triggerEvent(`private-player-${p.id}`, 'hand-dealt', {
        hand: state.round!.hands[p.seat as SeatIndex],
        seat: p.seat,
        hakemSeat: nextHakem,
      });
    }

    return NextResponse.json({ ok: true });
  } finally {
    await releaseLock(roomId);
  }
}
