import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getGameState } from '@/lib/redis';
import { toClientState } from '@/lib/state-helpers';
import RoomShell from '@/components/RoomShell';
import JoinRoomClient from '@/components/JoinRoomClient';

export default async function RoomPage({ params }: { params: { roomId: string } }) {
  const cookieStore = cookies();
  const playerId = cookieStore.get('hokm_player_id')?.value;

  // No session — show inline join form for this specific room
  if (!playerId) {
    return <JoinRoomClient roomId={params.roomId} />;
  }

  const state = await getGameState(params.roomId);
  if (!state) redirect('/');

  const player = state.players.find((p: { id: string }) => p.id === playerId);

  // Has a session but not in this room — show join form
  if (!player) {
    return <JoinRoomClient roomId={params.roomId} />;
  }

  const clientState = toClientState(state, playerId);
  return <RoomShell initialState={clientState} playerId={playerId} />;
}
