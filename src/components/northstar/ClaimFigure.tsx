/**
 * One drawing per kind of claim, all in the same terms: the frame is the model, a filled
 * cell is ability in use, a dim cell is ability that ordinary use leaves idle, and an
 * orange cell is what changed.
 */
import type { CSSProperties } from 'react';

export type ClaimKind = 'extraction' | 'augmentation' | 'development' | 'composition';

const SIZE = 9;
const STEP = 14;
const CELL = 10;

// cells in use before anything is done to the model (row, column)
const BASE = new Set(['3,3', '3,4', '3,5', '4,2', '4,3', '4,4', '4,5', '4,6', '5,3', '5,4', '5,5', '2,4', '6,4', '4,1', '5,2', '3,6']);
const WOKEN = new Set(['1,4', '2,3', '2,5', '2,6', '3,2', '3,7', '4,7', '5,6', '5,1', '6,3', '6,5', '7,4', '6,2', '2,2', '1,5', '6,6', '7,5', '4,0']);
const GROWN = new Set(['0,7', '0,8', '1,7', '1,8', '2,8', '7,0', '8,0', '8,1', '7,1', '8,2', '0,6', '6,0']);

type Fill = 'on' | 'idle' | 'new' | 'gap';
const COLORS: Record<Exclude<Fill, 'gap'>, string> = { on: '#f4f6fa', idle: 'rgba(206,222,245,.17)', new: '#ff6a3d' };

/** Changed cells appear one after another, spreading out from the middle of the model. */
const turn = (i: number) => ({ '--i': i }) as CSSProperties;

const Grid = ({ x, y, size = SIZE, fill }: { x: number; y: number; size?: number; fill: (r: number, c: number) => Fill }) => {
  const box = size * STEP - (STEP - CELL) + 16;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0.5" y="0.5" width={box - 1} height={box - 1} fill="#000" stroke="rgba(206,222,245,.45)" />
      {Array.from({ length: size * size }, (_, i) => {
        const r = Math.floor(i / size);
        const c = i % size;
        const f = fill(r, c);
        if (f === 'gap') return null;
        const mid = (size - 1) / 2;
        return (
          <rect
            key={i}
            x={8 + c * STEP}
            y={8 + r * STEP}
            width={CELL}
            height={CELL}
            fill={COLORS[f]}
            className={f === 'new' ? 'ns-cell' : undefined}
            style={f === 'new' ? turn(Math.round(Math.hypot(r - mid, c - mid) * 3)) : undefined}
          />
        );
      })}
    </g>
  );
};

const base = (r: number, c: number): Fill => (BASE.has(`${r},${c}`) ? 'on' : 'idle');

const LABELS: Record<ClaimKind, string> = {
  extraction: 'The same model with more of its idle cells in use.',
  augmentation: 'The same model, unchanged, with extra cells attached outside its frame.',
  development: 'A model with new cells where there were none.',
  composition: 'Three smaller models joined, with new cells where they meet.',
};

const ClaimFigure = ({ kind }: { kind: ClaimKind }) => (
  <svg viewBox="0 0 200 172" className="ns-claim__figure" role="img" aria-label={LABELS[kind]}>
    {kind === 'extraction' && (
      <Grid x={0} y={16} fill={(r, c) => (WOKEN.has(`${r},${c}`) ? 'new' : base(r, c))} />
    )}
    {kind === 'augmentation' && (
      <>
        <Grid x={0} y={16} fill={base} />
        {[30, 79, 128].map((y, i) => (
          <g key={y}>
            <path className="ns-wire" pathLength="1" d={`M138 ${y + 5}H158`} stroke="#ff6a3d" style={turn(i * 4)} />
            <rect className="ns-cell" x="158" y={y - 6} width="22" height="22" fill="#ff6a3d" style={turn(i * 4 + 3)} />
          </g>
        ))}
      </>
    )}
    {kind === 'development' && (
      <Grid
        x={0}
        y={16}
        fill={(r, c) => (GROWN.has(`${r},${c}`) ? 'new' : base(r, c))}
      />
    )}
    {kind === 'composition' && (
      <>
        <path className="ns-wire" pathLength="1" d="M82 41H102M66 82V90M118 82V90" stroke="#ff6a3d" />
        <Grid x={0} y={0} size={5} fill={(r, c) => (r + c >= 6 ? 'new' : r === 2 || c === 2 ? 'on' : 'idle')} />
        <Grid x={102} y={0} size={5} fill={(r, c) => (r - c >= 2 ? 'new' : r === c || r + c === 4 ? 'on' : 'idle')} />
        <Grid x={51} y={90} size={5} fill={(r, c) => (r <= 1 && c > 0 && c < 4 ? 'new' : r === 3 || c === 0 ? 'on' : 'idle')} />
      </>
    )}
  </svg>
);

export default ClaimFigure;
