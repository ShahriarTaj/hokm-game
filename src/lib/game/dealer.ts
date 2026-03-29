import type { Card, GameState, SeatIndex } from '@/types/game';
import { createDeck, shuffleDeck } from './deck';

// Deal 5 cards to each player; hakem gets last (dealing starts from hakem's right = (hakem+1)%4)
export function deal5(state: GameState): GameState {
  const deck = shuffleDeck(createDeck());
  const hakemSeat = state.round!.hakemSeat;
  const hands: Record<SeatIndex, Card[]> = { 0: [], 1: [], 2: [], 3: [] };
  const dealOrder: SeatIndex[] = [
    ((hakemSeat + 1) % 4) as SeatIndex,
    ((hakemSeat + 2) % 4) as SeatIndex,
    ((hakemSeat + 3) % 4) as SeatIndex,
    hakemSeat,
  ];
  let cardIndex = 0;
  for (const seat of dealOrder) {
    hands[seat] = deck.slice(cardIndex, cardIndex + 5);
    cardIndex += 5;
  }
  const remainingDeck = deck.slice(20);
  return {
    ...state,
    phase: 'selecting_trump',
    round: { ...state.round!, hands, remainingDeck },
  };
}

// Deal remaining 8 cards to each player in same order
export function deal8(state: GameState): GameState {
  const hakemSeat = state.round!.hakemSeat;
  const hands = { ...state.round!.hands };
  const remainingDeck = [...state.round!.remainingDeck];
  const dealOrder: SeatIndex[] = [
    ((hakemSeat + 1) % 4) as SeatIndex,
    ((hakemSeat + 2) % 4) as SeatIndex,
    ((hakemSeat + 3) % 4) as SeatIndex,
    hakemSeat,
  ];
  let cardIndex = 0;
  for (const seat of dealOrder) {
    hands[seat] = [...hands[seat], ...remainingDeck.slice(cardIndex, cardIndex + 8)];
    cardIndex += 8;
  }
  return {
    ...state,
    phase: 'playing',
    round: { ...state.round!, hands, remainingDeck: [], currentTurnSeat: hakemSeat },
  };
}
