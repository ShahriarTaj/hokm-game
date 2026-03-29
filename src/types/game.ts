export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = 'A' | 'K' | 'Q' | 'J' | '10' | '9' | '8' | '7' | '6' | '5' | '4' | '3' | '2';
export type SeatIndex = 0 | 1 | 2 | 3;
export type TeamId = 'A' | 'B';
export type GamePhase = 'waiting' | 'selecting_trump' | 'playing' | 'round_over' | 'game_over';
export type ScoringType = 'normal' | 'kot' | 'hakem_koti';

export interface Card { suit: Suit; rank: Rank; rankValue: number; }
export interface Player { id: string; name: string; seat: SeatIndex; connected: boolean; }
export interface TrickCard { card: Card; seat: SeatIndex; }
export interface CompletedTrick { cards: TrickCard[]; winnerSeat: SeatIndex; winnerTeam: TeamId; ledSuit: Suit; }
export interface GameScore { teamA: number; teamB: number; }
export interface RoundResult { roundNumber: number; winnerTeam: TeamId; pointsAwarded: number; scoringType: ScoringType; tricksTeamA: number; tricksTeamB: number; newScore: GameScore; }
export interface GameLogEntry { id: string; type: string; message: string; timestamp: number; }

export interface RoundState {
  roundNumber: number;
  hakemSeat: SeatIndex;
  trumpSuit: Suit | null;
  hands: Record<SeatIndex, Card[]>;
  remainingDeck: Card[];
  currentTrick: TrickCard[];
  completedTricks: CompletedTrick[];
  trickCountByTeam: Record<TeamId, number>;
  currentTurnSeat: SeatIndex;
}

export interface GameState {
  roomId: string;
  phase: GamePhase;
  players: Player[];
  score: GameScore;
  round: RoundState | null;
  roundHistory: RoundResult[];
  gameLog: GameLogEntry[];
  createdAt: number;
  updatedAt: number;
}

export interface ClientGameState {
  roomId: string;
  phase: GamePhase;
  players: Player[];
  score: GameScore;
  myHand: Card[];
  myTeam: TeamId;
  mySeat: SeatIndex;
  opponentCardCounts: Record<SeatIndex, number>;
  round: ClientRoundState | null;
  roundHistory: RoundResult[];
  gameLog: GameLogEntry[];
}

export interface ClientRoundState {
  roundNumber: number;
  hakemSeat: SeatIndex;
  trumpSuit: Suit | null;
  currentTrick: TrickCard[];
  completedTricks: CompletedTrick[];
  trickCountByTeam: Record<TeamId, number>;
  currentTurnSeat: SeatIndex;
}
