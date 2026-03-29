'use client';
import { useEffect, useState, useCallback } from 'react';
import { getPusherClient } from '@/lib/pusher-client';
import type { ClientGameState, Card, Suit } from '@/types/game';
import LobbyView from './LobbyView';
import GameView from './GameView';

interface Props {
  initialState: ClientGameState;
  playerId: string;
}

export default function RoomShell({ initialState, playerId }: Props) {
  const [state, setState] = useState<ClientGameState>(initialState);

  const refreshState = useCallback(async () => {
    try {
      const res = await fetch(`/api/rooms/${initialState.roomId}`);
      if (res.ok) setState(await res.json());
    } catch {}
  }, [initialState.roomId]);

  useEffect(() => {
    const pusher = getPusherClient();

    if (pusher) {
      // Real-time via Pusher when credentials are configured
      const ch = pusher.subscribe(`presence-room-${initialState.roomId}`);
      const priv = pusher.subscribe(`private-player-${playerId}`);

      const events = ['player-joined', 'game-starting', 'trump-selected', 'card-played', 'trick-complete', 'round-over'];
      events.forEach((e) => ch.bind(e, refreshState));
      priv.bind('hand-dealt', refreshState);
      priv.bind('full-hand-dealt', refreshState);

      return () => {
        ch.unbind_all();
        priv.unbind_all();
        pusher.unsubscribe(`presence-room-${initialState.roomId}`);
        pusher.unsubscribe(`private-player-${playerId}`);
      };
    } else {
      // Fallback: poll every 2 seconds when Pusher is not configured
      const interval = setInterval(refreshState, 2000);
      return () => clearInterval(interval);
    }
  }, [initialState.roomId, playerId, refreshState]);

  async function handlePlayCard(card: Card) {
    await fetch('/api/game/play-card', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId: state.roomId, playerId, card }),
    });
    await refreshState();
  }

  async function handleSelectTrump(suit: Suit) {
    await fetch('/api/game/select-trump', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId: state.roomId, playerId, suit }),
    });
    await refreshState();
  }

  async function handleNextRound() {
    await fetch('/api/game/next-round', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId: state.roomId, playerId }),
    });
    await refreshState();
  }

  if (state.phase === 'waiting') {
    return <LobbyView state={state} />;
  }

  return (
    <GameView
      state={state}
      onPlayCard={handlePlayCard}
      onSelectTrump={handleSelectTrump}
      onNextRound={handleNextRound}
    />
  );
}
