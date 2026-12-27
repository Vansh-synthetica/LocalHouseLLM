import type { CSSProperties } from 'react';

/** The Anvira mark: squares climbing to a peak and down again, with one on its way to join them. */
const CELLS: [column: number, row: number, color: string][] = [
  [0, 5, '#cfd2fb'],
  [1, 5, '#919dfa'],
  [1, 4, '#c0c3fb'],
  [2, 4, '#728afb'],
  [2, 3, '#c1c3fa'],
  [3, 3, '#5573f8'],
  [3, 2, '#b6bafa'],
  [4, 2, '#5372f7'],
  [4, 1, '#b4b8fb'],
  [5, 1, '#5572f8'],
  [5, 0, '#b5b8fb'],
  [6, 0, '#808afb'],
  [6, 1, '#3948ef'],
  [7, 1, '#828bfa'],
  [6, 2, '#2437b3'],
  [7, 2, '#3949f0'],
  [7, 3, '#2437b3'],
  [8, 3, '#3646ee'],
  [8, 4, '#2336b1'],
  [9, 4, '#394af0'],
  [9.5, 2, '#4e5ffb'],
];

/** The same squares relit for the brand cobalt, where the originals would sink into the ground. */
const ON_COBALT: Record<string, string> = {
  '#cfd2fb': '#aeb8ff',
  '#919dfa': '#7f8fff',
  '#728afb': '#7f8fff',
  '#5573f8': '#8fa0ff',
  '#5372f7': '#8fa0ff',
  '#5572f8': '#a3b1ff',
  '#808afb': '#eef0ff',
  '#828bfa': '#eef0ff',
  '#3948ef': '#ffffff',
  '#3949f0': '#ffffff',
  '#3646ee': '#ffffff',
  '#394af0': '#ffffff',
  '#4e5ffb': '#ffffff',
  '#2437b3': '#1b2899',
  '#2336b1': '#1b2899',
};

/** Each square carries its place in the climb as --i, so a page can build the mark square by square. */
const AnviraMark = ({ className = '', onCobalt = false }: { className?: string; onCobalt?: boolean }) => (
  <svg viewBox="0 0 209 119" className={className} aria-hidden="true">
    {CELLS.map(([column, row, color], i) => (
      <rect
        key={`${column}-${row}`}
        x={column * 20}
        y={row * 20}
        width="19"
        height="19"
        rx="3.6"
        fill={(onCobalt && ON_COBALT[color]) || color}
        style={{ '--i': i } as CSSProperties}
      />
    ))}
  </svg>
);

export default AnviraMark;
