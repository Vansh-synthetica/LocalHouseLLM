import { type CSSProperties, useState } from 'react';

/**
 * A plug to pull. The connection drawn in squares goes dark, along with everything that needs
 * it, while the list of what runs on the PC stays exactly as it was.
 */
const SIGNAL = ['..#######..', '.#.......#.', '#..#####..#', '..#.....#..', '....###....', '...#...#...', '...........', '.....#.....'];

const STILL_WORKS = [
  'Chat and Agent',
  'Your project folders',
  'Reading and undoing changes',
  'Searching old conversations',
  'Rules, skills and memory',
  'Scheduled tasks',
];
const WAITS = [
  'Downloading another model',
  'Updates, which wait for your click anyway',
  'Signing in, if you want an account',
  'A cloud provider, if you connect one',
];

const PullThePlug = () => {
  const [unplugged, setUnplugged] = useState(false);
  return (
    <div className="ax-net" data-unplugged={unplugged}>
      <div className="ax-net__switch">
        <svg viewBox="0 0 219 159" aria-hidden="true">
          {SIGNAL.flatMap((line, y) =>
            [...line].map(
              (cell, x) =>
                cell === '#' && (
                  <rect key={`${x}-${y}`} x={x * 20} y={y * 20} width="19" height="19" rx="3.6" style={{ '--i': y } as CSSProperties} />
                ),
            ),
          )}
        </svg>
        <button type="button" onClick={() => setUnplugged((u) => !u)} aria-pressed={unplugged}>
          {unplugged ? 'Plug it back in' : 'Pull the plug'}
        </button>
      </div>
      <div className="ax-net__here">
        <h3>Runs on your PC</h3>
        <ul>
          {STILL_WORKS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="ax-net__there">
        <h3>Needs a connection</h3>
        <ul>
          {WAITS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <p className="ax-net__status" aria-live="polite">
        {unplugged ? 'You’re offline, and everything that runs on your PC still works.' : ''}
      </p>
    </div>
  );
};

export default PullThePlug;
