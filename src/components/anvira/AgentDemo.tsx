import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Folder, GitBranch, Globe, RotateCcw, Zap } from 'lucide-react';
import SnakeGame from './SnakeGame';

/**
 * Anvira's window, rebuilt in HTML: a task is typed, the agent works through it, each file
 * arrives as a diff, and the result can be played and undone. The same run is in the
 * screenshots in src/assets/anvira. It is rendered finished, and replays once when it
 * scrolls into view, so it is complete without JavaScript.
 */
const PROMPT =
  'Build a fully functional, polished, modern classic Snake game. Clean dark-mode look, neon-green snake, glowing red food. Arrow keys and WASD. Track score and high score.';

const STEPS = ['Read the project folder', 'Wrote index.html', 'Wrote game.js', 'Wrote style.css', 'Verified it runs'];

type FileName = 'index.html' | 'game.js' | 'style.css';
const FILES: { name: FileName; state: 'Edited' | 'New'; added: number; removed: number; ready: number; lines: string[] }[] = [
  {
    name: 'index.html',
    state: 'Edited',
    added: 42,
    removed: 3,
    ready: 2,
    lines: [
      ' <canvas id="game" width="480"></canvas>',
      '+<script src="game.js"></script>',
      '+function loop() { update(); draw(); }',
      '-console.log("todo")',
    ],
  },
  {
    name: 'game.js',
    state: 'New',
    added: 96,
    removed: 0,
    ready: 3,
    lines: ['+const snake = [{ x: 10, y: 10 }]', '+function update() { /* move, eat */ }', '+function draw() { /* neon green */ }'],
  },
  {
    name: 'style.css',
    state: 'New',
    added: 28,
    removed: 0,
    ready: 4,
    lines: ['+body { background: #0b0b0c }', '+#game { box-shadow: 0 0 40px }'],
  },
];

const AgentDemo = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState(PROMPT.length);
  const [step, setStep] = useState(STEPS.length);
  const [undone, setUndone] = useState<FileName[]>([]);
  const timers = useRef<number[]>([]);

  const stop = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };

  const run = useCallback(() => {
    stop();
    setUndone([]);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setTyped(0);
    setStep(0);
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    const chunk = 3;
    const ticks = Math.ceil(PROMPT.length / chunk);
    for (let i = 1; i <= ticks; i++) at(250 + i * 28, () => setTyped(i * chunk));
    const sent = 250 + ticks * 28 + 500;
    [700, 1700, 2900, 3900, 4900].forEach((ms, i) => at(sent + ms, () => setStep(i + 1)));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        run();
      },
      { threshold: 0.3 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      stop();
    };
  }, [run]);

  const sent = typed >= PROMPT.length;
  const done = step === STEPS.length;
  const arrived = FILES.filter((f) => step >= f.ready);
  const kept = arrived.filter((f) => !undone.includes(f.name));
  const has = (name: FileName) => kept.some((f) => f.name === name);
  const total = (key: 'added' | 'removed') => kept.reduce((n, f) => n + f[key], 0);

  const hint = !done
    ? 'Anvira is on it. This is a replay, but the game at the end is real.'
    : undone.length === 0
      ? 'Now play it. Or undo style.css and watch what happens.'
      : undone.length === FILES.length
        ? 'All gone. Your folder is exactly as you left it.'
        : `${undone.join(' and ')} ${undone.length > 1 ? 'are' : 'is'} back the way ${undone.length > 1 ? 'they were' : 'it was'}. The rest is still there.`;

  return (
    <div className="ax-demo" ref={ref}>
      <div className="ax-win">
        <div className="ax-win__bar" aria-hidden="true">
          <b>Anvira</b>
          <span>File</span>
          <span>Edit</span>
          <span>View</span>
          <span>Window</span>
          <span>Help</span>
        </div>

        <div className="ax-thread">
          <p className="ax-thread__title">Build a Snake game</p>
          <div className="ax-thread__log">
            {sent && <p className="ax-thread__ask">{PROMPT}</p>}
            {sent && (
              <div className="ax-thread__run">
                <p className="ax-thread__who">
                  <i data-busy={!done} /> Anvira <span>Agent</span>
                </p>
                <ol>
                  {STEPS.map((s, i) => (
                    <li key={s} data-state={step > i ? 'done' : step === i ? 'now' : 'next'}>
                      <Check aria-hidden="true" /> {s}
                    </li>
                  ))}
                </ol>
                {done && (
                  <p className="ax-thread__answer">
                    Done. Arrow keys or WASD move the snake, and it keeps your high score.
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="ax-composer" aria-hidden="true">
            <p>
              {sent ? <em>Reply to Anvira…</em> : PROMPT.slice(0, typed)}
              {!sent && <i className="ax-composer__caret" />}
            </p>
            <div>
              <span>
                <Folder /> snake-game
              </span>
              <span className="ax-composer__mode">
                <Zap /> Agent
              </span>
              <span className="ax-composer__send" data-on={!sent}>
                <ArrowUp />
              </span>
            </div>
          </div>
        </div>

        <div className="ax-preview">
          <p className="ax-pane">
            <Globe aria-hidden="true" /> index.html
          </p>
          {has('index.html') && has('game.js') ? (
            <SnakeGame styled={has('style.css')} />
          ) : (
            <p className="ax-preview__empty">
              {!done
                ? 'The game will open here.'
                : has('index.html')
                  ? 'No game.js, no snake.'
                  : 'index.html is back to how you had it, so there’s no game to load.'}
            </p>
          )}
        </div>

        <div className="ax-changes">
          <p className="ax-pane">
            <GitBranch aria-hidden="true" /> Changes
          </p>
          <div className="ax-changes__sum">
            <p>
              <b>
                {kept.length} {kept.length === 1 ? 'file' : 'files'} changed
              </b>{' '}
              <ins>+{total('added')}</ins> <del>−{total('removed')}</del>
            </p>
            <button type="button" disabled={!done || kept.length === 0} onClick={() => setUndone(FILES.map((f) => f.name))}>
              Undo all
            </button>
          </div>
          <ul>
            {arrived.map((f) => {
              const gone = undone.includes(f.name);
              return (
                <li key={f.name} data-gone={gone}>
                  <p>
                    <span data-state={f.state}>{f.state}</span> <b>{f.name}</b> <ins>+{f.added}</ins>{' '}
                    {f.removed > 0 && <del>−{f.removed}</del>}
                    <button
                      type="button"
                      disabled={!done || gone}
                      aria-label={gone ? `${f.name} undone` : `Undo ${f.name}`}
                      onClick={() => setUndone((u) => [...u, f.name])}
                    >
                      {gone ? 'Undone' : 'Undo'}
                    </button>
                  </p>
                  <pre>
                    {f.lines.map((line) => (
                      <code key={line} data-kind={line[0]}>
                        {line}
                        {'\n'}
                      </code>
                    ))}
                  </pre>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="ax-demo__foot">
        <p aria-live="polite">{hint}</p>
        <button type="button" onClick={run} className="ax-link">
          <RotateCcw aria-hidden="true" /> Run it again
        </button>
      </div>
    </div>
  );
};

export default AgentDemo;
