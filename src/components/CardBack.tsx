interface Props { size?: 'sm' | 'md'; rotated?: boolean; }

export default function CardBack({ size = 'md', rotated }: Props) {
  const smStyle = size === 'sm' ? { width: '2.5rem', height: '3.8rem' } : {};
  return (
    <div
      className="card-back"
      style={{ ...smStyle, transform: rotated ? 'rotate(90deg)' : undefined }}
    />
  );
}
