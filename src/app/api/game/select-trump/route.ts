import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getGameState, setGameState, acquireLock, releaseLock } from '@/lib/redis';
import { triggerEvent } from '@/lib/pusher-server';
import { deal8 } from '@/lib/game/dealer';
import { addLog } from '@/lib/state-helpers';
import type { Suit } from '@/types/game';

const Schema = z.object({
  roomId: z.string(),
  playerId: z.string(),
  suit: z.enum(['spades', 'hearts', 'diamonds', 'clubs']),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });

  const { roomId, playerId, suit } = parsed.data;

  const locked = await acquireLock(roomId);
  if (!locked) return NextResponse.json({ error: 'Retry' }, { status: 409 });

  try {
    let state = await getGameState(roomId);
    if (!state) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    if (state.phase !== 'selecting_trump') return NextResponse.json({ error: 'Wrong phase' }, { status: 400 });

    const player = state.players.find((p: { id: string }) => p.id === playerId);
    if (!player || player.seat !== state.round!.hakemSeat) {
      return NextResponse.json({ error: 'Only hakem can select trump' }, { status: 403 });
    }

    state = { ...state, round: { ...state.round!, trumpSuit: suit as Suit } };
    state = deal8(state);
    state = addLog(state, 'trump_selected', `${player.name} chose ${suit} as trump`);
    state.updatedAt = Date.now();

    await setGameState(roomId, state);

    await triggerEvent(`presence-room-${roomId}`, 'trump-selected', {
      suit,
      hakemSeat: state.round!.hakemSeat,
    });

    // Send updated full hands to each player
    for (const p of state.players) {
      await triggerEvent(`private-player-${p.id}`, 'full-hand-dealt', {
        hand: state.round!.hands[p.seat],
      });
    }

    return NextResponse.json({ ok: true });
  } finally {
    await releaseLock(roomId);
  }
}
