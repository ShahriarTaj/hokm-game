import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getGameState, setGameState, setPlayerRoom } from '@/lib/redis';
import { triggerEvent } from '@/lib/pusher-server';
import { mintPlayerId, setPlayerIdCookie } from '@/lib/session';
import { deal5 } from '@/lib/game/dealer';
import { toClientState, addLog } from '@/lib/state-helpers';
import type { GameState, SeatIndex } from '@/types/game';

const Schema = z.object({ playerName: z.string().min(1).max(20) });

export async function POST(req: NextRequest, { params }: { params: { roomId: string } }) {
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid name' }, { status: 400 });

  const { playerName } = parsed.data;
  let state: GameState = await getGameState(params.roomId);
  if (!state) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  if (state.players.length >= 4) return NextResponse.json({ error: 'Room full' }, { status: 409 });
  if (state.phase !== 'waiting') return NextResponse.json({ error: 'Game in progress' }, { status: 409 });

  const playerId = mintPlayerId();
  const seat = state.players.length as SeatIndex;
  state = { ...state, players: [...state.players, { id: playerId, name: playerName, seat, connected: true }] };
  state = addLog(state, 'player_joined', `${playerName} joined (seat ${seat + 1})`);

  // Start game when 4 players join
  if (state.players.length === 4) {
    state = {
      ...state,
      round: {
        roundNumber: 1,
        hakemSeat: 0,
        trumpSuit: null,
        hands: { 0: [], 1: [], 2: [], 3: [] },
        remainingDeck: [],
        currentTrick: [],
        completedTricks: [],
        trickCountByTeam: { A: 0, B: 0 },
        currentTurnSeat: 0,
      },
    };
    state = deal5(state);
    state = addLog(state, 'game_started', 'Game started! Hakem is selecting trump...');
  }

  state.updatedAt = Date.now();
  await setGameState(params.roomId, state);
  await setPlayerRoom(playerId, params.roomId);

  await triggerEvent(`presence-room-${params.roomId}`, 'player-joined', {
    player: { id: playerId, name: playerName, seat },
    totalPlayers: state.players.length,
    phase: state.phase,
  });

  if (state.players.length === 4) {
    await triggerEvent(`presence-room-${params.roomId}`, 'game-starting', {
      hakemSeat: state.round!.hakemSeat,
    });
    for (const p of state.players) {
      await triggerEvent(`private-player-${p.id}`, 'hand-dealt', {
        hand: state.round!.hands[p.seat as SeatIndex],
        seat: p.seat,
        hakemSeat: state.round!.hakemSeat,
      });
    }
  }

  const res = NextResponse.json({ playerId, seat, gameState: toClientState(state, playerId) });
  return setPlayerIdCookie(res, playerId);
}
