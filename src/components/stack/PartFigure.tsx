import type { CSSProperties } from 'react';

export type PartId = 'orcha' | 'memory' | 'modules' | 'aicl' | 'runtime';

/** One character per cell: "." idle, "o" in use, "x" the part doing its job. */
const CELLS: Record<PartId, string[]> = {
  orcha: ['....o....', '....o....', '.ooooooo.', '.o..o..o.', '.o..o..o.', 'xxx.o.xxx', 'xxx.o.xxx', '...xxx...', '...xxx...'],
  memory: ['ooo.ooo..', 'ooo.ooo..', 'ooo.ooo..', '.........', 'ooo.xxx..', 'ooo.xxx..', 'ooo.xxx..', '.........', 'ooo.ooo..'],
  modules: ['o.oo.o.oo', '.oxo.oo.o', 'oo.xo.o.o', 'o.o.x.oo.', '.oo.xxo.o', 'o.o.o.x.o', 'oo.o.oxo.', '.o.oo.o.o', 'o.oo.o.oo'],
  aicl: ['..o...o..', '..o...o..', '..x...o..', '..o...o..', '..o...x..', '..x...o..', '..o...o..', '..o...x..', '..o...o..'],
  runtime: ['.o.o.o.o.', 'o.......o', '..ooooo..', 'o.oxxxo.o', '..oxxxo..', 'o.oxxxo.o', '..ooooo..', 'o.......o', '.o.o.o.o.'],
};

const FILL: Record<string, string> = { '.': 'rgba(206,222,245,0.13)', o: '#f4f6fa', x: '#ff6a3d' };

const PartFigure = ({ id }: { id: PartId }) => (
  <svg viewBox="0 0 124 124" className="st-figure" aria-hidden="true">
    {CELLS[id].flatMap((row, y) =>
      [...row].map((c, x) => (
        <rect
          key={`${x}-${y}`}
          x={x * 14}
          y={y * 14}
          width="12"
          height="12"
          fill={FILL[c]}
          className={c === 'x' ? 'ns-cell' : undefined}
          style={c === 'x' ? ({ '--i': (x + y) % 9 } as CSSProperties) : undefined}
        />
      )),
    )}
  </svg>
);

export default PartFigure;
