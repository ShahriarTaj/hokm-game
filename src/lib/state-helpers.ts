import type { ClientGameState, GameState, SeatIndex, TeamId } from '@/types/game';
import { seatToTeam } from './game/trick';

export function toClientState(state: GameState, playerId: string): ClientGameState {
  const player = state.players.find((p) => p.id === playerId);
  const mySeat: SeatIndex = player?.seat ?? 0;
  const myTeam: TeamId = seatToTeam(mySeat);

  const opponentCardCounts: Record<SeatIndex, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
  if (state.round) {
    ([0, 1, 2, 3] as SeatIndex[]).forEach((s) => {
      opponentCardCounts[s] = state.round!.hands[s]?.length ?? 0;
    });
  }

  return {
    roomId: state.roomId,
    phase: state.phase,
    players: state.players,
    score: state.score,
    myHand: state.round?.hands[mySeat] ?? [],
    myTeam,
    mySeat,
    opponentCardCounts,
    round: state.round
      ? {
          roundNumber: state.round.roundNumber,
          hakemSeat: state.round.hakemSeat,
          trumpSuit: state.round.trumpSuit,
          currentTrick: state.round.currentTrick,
          completedTricks: state.round.completedTricks,
          trickCountByTeam: state.round.trickCountByTeam,
          currentTurnSeat: state.round.currentTurnSeat,
        }
      : null,
    roundHistory: state.roundHistory,
    gameLog: state.gameLog,
  };
}

export function addLog(state: GameState, type: string, message: string): GameState {
  return {
    ...state,
    gameLog: [
      ...state.gameLog.slice(-50),
      { id: Math.random().toString(36).slice(2), type, message, timestamp: Date.now() },
    ],
  };
}
