/**
 * The \ocalhousellm logo, drawn on its own pixel grid: one unit is one CSS pixel, so every
 * square lands on whole pixels and stays sharp. Leave it at its natural size (or a whole
 * multiple of it), and colour it with the text colour.
 */
const HOUSE =
  'M12 0h2v2h-2zM9 3h2v2h-2zM12 3h2v2h-2zM15 3h2v2h-2zM6 6h2v2h-2zM9 6h2v2h-2zM12 6h2v2h-2zM15 6h2v2h-2z' +
  'M18 6h2v2h-2zM3 9h2v2h-2zM6 9h2v2h-2zM9 9h2v2h-2zM12 9h2v2h-2zM15 9h2v2h-2zM18 9h2v2h-2zM21 9h2v2h-2z' +
  'M0 12h2v2h-2zM3 12h2v2h-2zM6 12h2v2h-2zM9 12h2v2h-2zM12 12h2v2h-2zM15 12h2v2h-2zM18 12h2v2h-2zM21 12h2v2h-2z' +
  'M24 12h2v2h-2zM3 15h2v2h-2zM6 15h2v2h-2zM9 15h2v2h-2zM12 15h2v2h-2zM15 15h2v2h-2zM18 15h2v2h-2zM21 15h2v2h-2z' +
  'M3 18h2v2h-2zM6 18h2v2h-2zM9 18h2v2h-2zM15 18h2v2h-2zM18 18h2v2h-2zM21 18h2v2h-2zM3 21h2v2h-2zM6 21h2v2h-2z' +
  'M9 21h2v2h-2zM15 21h2v2h-2zM18 21h2v2h-2zM21 21h2v2h-2zM3 24h2v2h-2zM6 24h2v2h-2zM9 24h2v2h-2zM15 24h2v2h-2z' +
  'M18 24h2v2h-2zM21 24h2v2h-2z';

const LETTERS =
  'M36 4h3v1h-3zM37 5h2v2h-2zM37 7h3v2h-3zM38 9h2v2h-2zM38 11h3v2h-3zM39 13h2v2h-2zM39 15h3v1h-3zM40 16h2v2h-2z' +
  'M40 18h3v2h-3zM41 20h2v2h-2zM41 22h3v2h-3zM42 24h2v1h-2zM45 12h4v1h-4zM45 13h3v5h-3zM45 18h4v1h-4z' +
  'M46 11h4v1h-4zM46 19h4v1h-4zM47 10h8v1h-8zM47 20h8v1h-8zM49 9h4v1h-4zM49 21h4v1h-4zM51 11h5v1h-5z' +
  'M51 19h5v1h-5zM53 12h3v1h-3zM53 18h3v1h-3zM54 13h3v5h-3zM59 12h4v1h-4zM59 13h3v5h-3zM59 18h4v1h-4z' +
  'M60 11h4v1h-4zM60 19h4v1h-4zM61 10h8v1h-8zM61 20h8v1h-8zM63 9h4v1h-4zM63 21h4v1h-4zM66 11h3v1h-3z' +
  'M66 19h3v1h-3zM67 12h3v1h-3zM67 18h3v1h-3zM68 13h2v1h-2zM68 17h2v1h-2zM72 12h3v1h-3zM72 16h5v1h-5z' +
  'M72 17h3v3h-3zM73 10h8v1h-8zM73 11h3v1h-3zM73 15h10v1h-10zM73 20h6v1h-6zM74 21h4v1h-4zM75 9h5v1h-5z' +
  'M77 14h6v1h-6zM78 19h5v1h-5zM79 11h3v1h-3zM79 18h4v1h-4zM80 12h2v1h-2zM80 13h3v1h-3zM80 16h3v2h-3z' +
  'M80 20h3v2h-3zM85 4h3v18h-3zM90 4h3v7h-3zM90 11h11v1h-11zM90 12h4v1h-4zM90 13h3v9h-3zM94 10h6v1h-6z' +
  'M95 9h4v1h-4zM98 12h3v2h-3zM99 14h2v8h-2zM104 12h4v1h-4zM104 13h3v5h-3zM104 18h4v1h-4zM105 11h4v1h-4z' +
  'M105 19h4v1h-4zM106 10h8v1h-8zM106 20h8v1h-8zM108 9h4v1h-4zM108 21h4v1h-4zM110 11h5v1h-5zM110 19h5v1h-5z' +
  'M112 12h3v1h-3zM112 18h3v1h-3zM113 13h3v5h-3zM118 9h3v9h-3zM119 18h3v1h-3zM119 19h10v1h-10zM120 20h9v1h-9z' +
  'M121 21h4v1h-4zM126 17h3v2h-3zM127 9h2v8h-2zM127 21h2v1h-2zM132 11h4v1h-4zM132 12h3v2h-3zM132 18h3v2h-3z' +
  'M133 10h8v1h-8zM133 14h4v1h-4zM133 15h8v1h-8zM133 20h8v1h-8zM134 21h6v1h-6zM135 9h4v1h-4zM136 16h6v1h-6z' +
  'M138 11h4v1h-4zM139 12h3v1h-3zM139 17h3v3h-3zM144 12h3v2h-3zM144 14h11v2h-11zM144 16h3v2h-3zM145 11h4v1h-4z' +
  'M145 18h2v1h-2zM145 19h4v1h-4zM146 10h7v1h-7zM146 20h8v1h-8zM148 9h4v1h-4zM148 21h4v1h-4zM151 11h3v1h-3z' +
  'M151 19h4v1h-4zM152 12h3v1h-3zM152 18h3v1h-3zM153 13h2v1h-2zM157 4h3v18h-3zM163 4h3v18h-3zM168 9h3v2h-3z' +
  'M168 11h5v1h-5zM168 12h4v1h-4zM168 13h3v9h-3zM172 10h6v1h-6zM173 9h4v1h-4zM174 11h7v1h-7zM176 12h3v10h-3z' +
  'M179 10h6v1h-6zM181 9h3v1h-3zM182 11h4v1h-4zM183 12h3v1h-3zM184 13h2v9h-2z';

const BrandMark = ({ className = '' }: { className?: string }) => (
  <svg
    width="186"
    height="26"
    viewBox="0 0 186 26"
    overflow="visible"
    fill="currentColor"
    role="img"
    aria-label="\ocalhousellm"
    className={`block shrink-0 ${className}`}
  >
    {/* on dense screens the squares can grow half a pixel, so the house weighs the same as the letters */}
    <path d={HOUSE} stroke="currentColor" className="[stroke-width:0] [@media(min-resolution:1.5dppx)]:[stroke-width:0.5]" />
    <path d={LETTERS} />
  </svg>
);

export default BrandMark;
