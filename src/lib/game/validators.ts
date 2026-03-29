import type { Card, Suit, TrickCard } from '@/types/game';

export function validatePlay(
  card: Card,
  hand: Card[],
  currentTrick: TrickCard[],
  trumpSuit: Suit
): { valid: boolean; reason?: string } {
  const inHand = hand.some((c) => c.suit === card.suit && c.rank === card.rank);
  if (!inHand) return { valid: false, reason: 'Card not in hand' };
  if (currentTrick.length === 0) return { valid: true };
  const ledSuit = currentTrick[0].card.suit;
  const hasSuit = hand.some((c) => c.suit === ledSuit);
  if (hasSuit && card.suit !== ledSuit) return { valid: false, reason: 'Must follow suit' };
  return { valid: true };
}

export function getValidCards(hand: Card[], currentTrick: TrickCard[], trumpSuit: Suit): Card[] {
  return hand.filter((card) => validatePlay(card, hand, currentTrick, trumpSuit).valid);
}
