/**
 * The North Star emblem: a four-pointed star whose diagonals are dendrites.
 * `star` drops the dendrites for very small sizes, such as the navigation bar.
 * The same drawing is published as /north-star-mark.svg.
 */
const NorthStarMark = ({ className, variant = 'full' }: { className?: string; variant?: 'full' | 'star' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true" focusable="false">
    <path
      className="ns-mark__star"
      d={
        variant === 'star'
          ? 'M32 2Q34.4 29.6 60 32Q34.4 34.4 32 62Q29.6 34.4 4 32Q29.6 29.6 32 2Z'
          : 'M32 1Q33.8 30.2 56 32Q33.8 33.8 32 59Q30.2 33.8 8 32Q30.2 30.2 32 1Z'
      }
      fill="currentColor"
      stroke={variant === 'star' ? 'currentColor' : undefined}
      strokeWidth={variant === 'star' ? 2 : undefined}
      strokeLinejoin="round"
    />
    {variant === 'full' && (
      <>
        <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <path className="ns-mark__branch" pathLength="1" d="M32 32L41 23.4L44 15.5M41 23.4L50.5 20" />
          <path className="ns-mark__branch" pathLength="1" d="M32 32L23 23.4L20 15.5M23 23.4L13.5 20" />
          <path className="ns-mark__branch" pathLength="1" d="M32 32L41 40.6L44 48.5M41 40.6L50.5 44" />
          <path className="ns-mark__branch" pathLength="1" d="M32 32L23 40.6L20 48.5M23 40.6L13.5 44" />
        </g>
        <g fill="currentColor">
          <circle className="ns-mark__node" cx="44" cy="15.5" r="2" />
          <circle className="ns-mark__node" cx="50.5" cy="20" r="2" />
          <circle className="ns-mark__node" cx="20" cy="15.5" r="2" />
          <circle className="ns-mark__node" cx="13.5" cy="20" r="2" />
          <circle className="ns-mark__node" cx="44" cy="48.5" r="2" />
          <circle className="ns-mark__node" cx="50.5" cy="44" r="2" />
          <circle className="ns-mark__node" cx="20" cy="48.5" r="2" />
          <circle className="ns-mark__node" cx="13.5" cy="44" r="2" />
        </g>
      </>
    )}
  </svg>
);

export default NorthStarMark;
