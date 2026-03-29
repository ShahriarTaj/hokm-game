import type { Card } from '@/types/game';

const SUIT_SYMBOLS: Record<string, string> = {
  spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣',
};

interface Props {
  card: Card;
  isPlayable?: boolean;
  isInvalid?: boolean;
  isMyTurn?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export default function PlayingCard({ card, isPlayable, isInvalid, isMyTurn, onClick, size = 'md' }: Props) {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const symbol = SUIT_SYMBOLS[card.suit];
  const suitColor = isRed ? 'suit-red' : 'suit-black';

  let className = 'card-face ';
  if (isPlayable && isMyTurn && !isInvalid) className += 'playable ';
  else if (!isMyTurn) className += 'not-my-turn ';
  if (isInvalid) className += 'invalid ';

  const smStyle = size === 'sm' ? { width: '3rem', height: '4.5rem', fontSize: '0.65rem' } : {};

  return (
    <div className={className} style={smStyle} onClick={isPlayable && isMyTurn && !isInvalid ? onClick : undefined}>
      <div className={`font-bold ${suitColor}`} style={{ fontSize: size === 'sm' ? '0.65rem' : '0.85rem', lineHeight: 1 }}>
        <div>{card.rank}</div>
        <div style={{ fontSize: '0.7em' }}>{symbol}</div>
      </div>
      <div className={`text-center text-2xl ${suitColor}`} style={{ fontSize: size === 'sm' ? '1.2rem' : '1.6rem' }}>
        {symbol}
      </div>
      <div className={`font-bold ${suitColor} self-end rotate-180`} style={{ fontSize: size === 'sm' ? '0.65rem' : '0.85rem', lineHeight: 1 }}>
        <div>{card.rank}</div>
        <div style={{ fontSize: '0.7em' }}>{symbol}</div>
      </div>
    </div>
  );
}
