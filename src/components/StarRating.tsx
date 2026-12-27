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
  const fill = filled ? (accent === 'amber' ? '#FFB020' : '#F4F5F7') : 'none';
  const stroke = filled ? (accent === 'amber' ? '#FFB020' : '#F4F5F7') : '#464C58';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke={stroke}
      strokeWidth={filled ? 1.5 : 1.75}
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2.9l2.74 5.55 6.12.89-4.43 4.32 1.05 6.1L12 16.88 6.52 19.76l1.05-6.1-4.43-4.32 6.12-.89L12 2.9z" />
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
