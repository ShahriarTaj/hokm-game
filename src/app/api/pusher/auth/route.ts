import { NextRequest, NextResponse } from 'next/server';
import { authorizeChannel } from '@/lib/pusher-server';

export async function POST(req: NextRequest) {
  const playerId = req.cookies.get('hokm_player_id')?.value;
  if (!playerId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.text();
  const params = new URLSearchParams(body);
  const socketId = params.get('socket_id')!;
  const channel = params.get('channel_name')!;

  // Only allow auth for the player's own private channel
  if (channel.startsWith('private-player-') && !channel.endsWith(playerId)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const authResponse = await authorizeChannel(socketId, channel, {
    user_id: playerId,
    user_info: { playerId },
  });

  return NextResponse.json(authResponse);
}
