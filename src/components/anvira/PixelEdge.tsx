/**
 * Where one section gives way to the next: the next section's colour (the text colour of this
 * element) arrives as scattered squares that thicken row by row into a solid edge.
 */
const COLUMNS = 60;
const ROWS = 6;

const scatter = (x: number, y: number) => {
  const n = Math.sin(x * 91.7 + y * 47.3) * 9301.13;
  return n - Math.floor(n);
};

const SQUARES = Array.from({ length: ROWS * COLUMNS }, (_, i) => [i % COLUMNS, Math.floor(i / COLUMNS)])
  .filter(([x, y]) => scatter(x, y) < ((y + 0.6) / ROWS) ** 1.35)
  .map(([x, y]) => `M${x * 20 + 3} ${y * 20}h13q3 0 3 3v13q0 3-3 3h-13q-3 0-3-3v-13q0-3 3-3z`)
  .join('');

const PixelEdge = ({ className = '' }: { className?: string }) => (
  <svg viewBox={`0 0 ${COLUMNS * 20} ${ROWS * 20}`} preserveAspectRatio="xMidYMax slice" className={`ax-edge ${className}`} aria-hidden="true">
    <path d={SQUARES} fill="currentColor" />
  </svg>
);

export default PixelEdge;
