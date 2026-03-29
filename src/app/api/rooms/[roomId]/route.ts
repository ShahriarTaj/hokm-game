import { NextRequest, NextResponse } from 'next/server';
import { getGameState } from '@/lib/redis';
import { toClientState } from '@/lib/state-helpers';

export async function GET(req: NextRequest, { params }: { params: { roomId: string } }) {
  const playerId = req.cookies.get('hokm_player_id')?.value;
  if (!playerId) return NextResponse.json({ error: 'No session' }, { status: 401 });

  const state = await getGameState(params.roomId);
  if (!state) return NextResponse.json({ error: 'Room not found' }, { status: 404 });

  const player = state.players.find((p: { id: string }) => p.id === playerId);
  if (!player) return NextResponse.json({ error: 'Not in this room' }, { status: 403 });

  return NextResponse.json(toClientState(state, playerId));
}
