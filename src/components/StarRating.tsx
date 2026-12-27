interface StarIconProps {
  filled: boolean;
  size?: number;
  className?: string;
  accent?: 'amber' | 'white';
}

export function StarIcon({
  filled,
  size = 16,
  className = '',
  accent = 'amber',
}: StarIconProps) {
  const fill = filled ? (accent === 'amber' ? '#FFBA3B' : '#F4F7FB') : 'rgba(20, 26, 38, 0.7)';
  const stroke = filled ? (accent === 'amber' ? '#FFE299' : '#FFFFFF') : '#38445C';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke={stroke}
      strokeWidth={filled ? 1.1 : 1.5}
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={
        filled && accent === 'amber'
          ? { filter: 'drop-shadow(0 0 6px rgba(255, 174, 43, 0.55))' }
          : undefined
      }
    >
      <path d="M12 2.6l2.82 5.72 6.31.92-4.56 4.45 1.08 6.28L12 17l-5.65 2.97 1.08-6.28L2.87 9.24l6.31-.92L12 2.6z" />
    </svg>
  );
}

interface StarRowProps {
  count: number;
  size?: number;
  gap?: string;
  animated?: boolean;
  accent?: 'amber' | 'white';
}

export function StarRow({
  count,
  size = 16,
  gap = 'gap-1',
  animated = false,
  accent = 'amber',
}: StarRowProps) {
  return (
    <div className={`inline-flex items-center ${gap}`} aria-label={`${count} of 3 stars`}>
      {[1, 2, 3].map((idx) => (
        <StarIcon
          key={idx}
          filled={idx <= count}
          size={size}
          accent={accent}
          className={animated ? 'animate-star-pop' : ''}
        />
      ))}
    </div>
  );
}
