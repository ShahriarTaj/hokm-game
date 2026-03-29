import type { CompletedTrick, SeatIndex, Suit, TeamId, TrickCard } from '@/types/game';

export function seatToTeam(seat: SeatIndex): TeamId {
  return seat === 0 || seat === 2 ? 'A' : 'B';
}

export function evaluateTrick(trick: TrickCard[], trumpSuit: Suit): CompletedTrick {
  const ledSuit = trick[0].card.suit;
  const trumpCards = trick.filter((tc) => tc.card.suit === trumpSuit);
  let winner: TrickCard;
  if (trumpCards.length > 0) {
    winner = trumpCards.reduce((best, tc) =>
      tc.card.rankValue < best.card.rankValue ? tc : best
    );
  } else {
    const ledCards = trick.filter((tc) => tc.card.suit === ledSuit);
    winner = ledCards.reduce((best, tc) =>
      tc.card.rankValue < best.card.rankValue ? tc : best
    );
  }
  return {
    cards: trick,
    winnerSeat: winner.seat,
    winnerTeam: seatToTeam(winner.seat),
    ledSuit,
  };
}
