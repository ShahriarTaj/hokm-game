import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { setGameState, setPlayerRoom } from '@/lib/redis';
import { triggerEvent } from '@/lib/pusher-server';
import { mintPlayerId, setPlayerIdCookie } from '@/lib/session';
import type { GameState } from '@/types/game';
import { addLog } from '@/lib/state-helpers';

const Schema = z.object({ playerName: z.string().min(1).max(20) });

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid name' }, { status: 400 });

  const { playerName } = parsed.data;
  const roomId = nanoid(8);
  const playerId = mintPlayerId();

  let state: GameState = {
    roomId,
    phase: 'waiting',
    players: [{ id: playerId, name: playerName, seat: 0, connected: true }],
    score: { teamA: 0, teamB: 0 },
    round: null,
    roundHistory: [],
    gameLog: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  state = addLog(state, 'player_joined', `${playerName} created the room`);

  await setGameState(roomId, state);
  await setPlayerRoom(playerId, roomId);

  const res = NextResponse.json({ roomId, playerId, seat: 0 }, { status: 201 });
  return setPlayerIdCookie(res, playerId);
}
