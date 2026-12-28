/**
 * The North Star logo: four beams of light around an open middle.
 * `small` is a bolder cut with a wider gap, for menu-bar sizes where the thin beams would fade.
 * The full drawing is also published as /north-star-mark.svg; keep the two identical.
 */
const NorthStarMark = ({ className, small = false }: { className?: string; small?: boolean }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true" focusable="false">
    <g fill="currentColor" stroke="currentColor" strokeWidth={small ? 2 : 1.2} strokeLinejoin="round">
      {[0, 90, 180, 270].map((turn) => (
        <g key={turn} transform={`rotate(${turn} 32 32)`}>
          <path
            className="ns-mark__beam"
            d={
              small
                ? 'M32 1Q34.4 13 39.6 19.4L32 27L24.4 19.4Q29.6 13 32 1Z'
                : 'M32 1Q33.4 17 36.6 22.4L32 27L27.4 22.4Q30.6 17 32 1Z'
            }
          />
        </g>
      ))}
    </g>
  </svg>
);

export default NorthStarMark;
