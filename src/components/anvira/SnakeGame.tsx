import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

/**
 * The Snake game that the demo on /anvira "builds". It plays itself until someone presses
 * Play, runs only while it is on screen, and takes the arrow keys only while it has focus.
 */
const COLS = 22;
const ROWS = 16;
const TICK_MS = 105;
const BEST_KEY = 'anvira-demo-snake-best';

type Cell = { x: number; y: number };
type Mode = 'demo' | 'playing' | 'paused' | 'over';

const DIRS: Record<string, Cell> = {
  arrowup: { x: 0, y: -1 },
  w: { x: 0, y: -1 },
  arrowdown: { x: 0, y: 1 },
  s: { x: 0, y: 1 },
  arrowleft: { x: -1, y: 0 },
  a: { x: -1, y: 0 },
  arrowright: { x: 1, y: 0 },
  d: { x: 1, y: 0 },
};

const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const fresh = () => ({
  snake: [8, 7, 6, 5, 4].map((x) => ({ x, y: 8 })),
  dir: { x: 1, y: 0 },
  queue: [] as Cell[],
  food: { x: 15, y: 5 },
  score: 0,
});

const newFood = (snake: Cell[]) => {
  let food: Cell;
  do food = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
  while (snake.some((c) => same(c, food)));
  return food;
};

const crashes = (head: Cell, snake: Cell[]) =>
  head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS || snake.slice(0, -1).some((c) => same(c, head));

/** The self-playing snake: the safe move that ends up nearest the food. */
const steer = (g: ReturnType<typeof fresh>) => {
  const options = [g.dir, { x: g.dir.y, y: g.dir.x }, { x: -g.dir.y, y: -g.dir.x }]
    .map((dir) => ({ dir, head: { x: g.snake[0].x + dir.x, y: g.snake[0].y + dir.y } }))
    .filter((o) => !crashes(o.head, g.snake))
    .map((o) => {
      const exits = Object.values(DIRS).filter((d) => !crashes({ x: o.head.x + d.x, y: o.head.y + d.y }, g.snake)).length;
      return { dir: o.dir, cost: Math.abs(o.head.x - g.food.x) + Math.abs(o.head.y - g.food.y) + (exits ? 0 : 100) };
    })
    .sort((a, b) => a.cost - b.cost);
  return options[0]?.dir ?? g.dir;
};

const SnakeGame = ({ styled }: { /** False once style.css has been undone. */ styled: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const game = useRef(fresh());
  const [mode, setMode] = useState<Mode>('demo');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(BEST_KEY)) || 0);
    } catch {
      // Storage can be blocked; the high score then lasts for this visit.
    }
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const unit = canvas.width / COLS;
    const { snake, food } = game.current;
    ctx.shadowBlur = 0;
    ctx.fillStyle = styled ? '#0b0b0c' : '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const square = (c: Cell, color: string, inset: number, glow = 0) => {
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = glow;
      ctx.fillRect(c.x * unit + inset, c.y * unit + inset, unit - inset * 2, unit - inset * 2);
    };
    if (!styled) {
      snake.forEach((c) => square(c, '#000000', 0));
      square(food, '#ff0000', 0);
      return;
    }
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) square({ x, y }, '#1b1c1f', unit * 0.42);
    snake.forEach((c, i) => square(c, i === 0 ? '#d3ffe3' : `rgba(96, 230, 130, ${Math.max(0.35, 1 - i * 0.035)})`, unit * 0.09, unit * 0.7));
    square(food, '#ff5147', unit * 0.16, unit * 0.9);
  }, [styled]);

  const step = useCallback(() => {
    const g = game.current;
    const playing = modeRef.current === 'playing';
    if (playing) {
      const next = g.queue.shift();
      if (next && next.x !== -g.dir.x) g.dir = next;
    } else {
      g.dir = steer(g);
    }
    const head = { x: g.snake[0].x + g.dir.x, y: g.snake[0].y + g.dir.y };
    if (crashes(head, g.snake)) {
      if (!playing) {
        game.current = fresh();
        return;
      }
      setMode('over');
      setBest((b) => {
        const top = Math.max(b, g.score);
        try {
          localStorage.setItem(BEST_KEY, String(top));
        } catch {
          // see above
        }
        return top;
      });
      return;
    }
    g.snake.unshift(head);
    if (same(head, g.food)) {
      g.food = newFood(g.snake);
      if (playing) setScore((g.score += 1));
    } else {
      g.snake.pop();
    }
  }, []);

  // size the canvas to whole pixels per cell, and redraw when its size or styling changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const unit = Math.max(4, Math.round((canvas.clientWidth * dpr) / COLS));
      canvas.width = unit * COLS;
      canvas.height = unit * ROWS;
      draw();
    };
    const sized = new ResizeObserver(fit);
    sized.observe(canvas);
    return () => sized.disconnect();
  }, [draw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mode === 'paused' || mode === 'over') return;
    if (mode === 'demo' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    const seen = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (!entry.isIntersecting) return;
      timer = window.setInterval(() => {
        step();
        draw();
      }, TICK_MS);
    });
    seen.observe(canvas);
    return () => {
      window.clearInterval(timer);
      seen.disconnect();
    };
  }, [mode, step, draw]);

  const play = () => {
    if (mode !== 'paused') {
      game.current = fresh();
      setScore(0);
    }
    setMode('playing');
    padRef.current?.focus({ preventScroll: true });
  };

  const turn = (dir: Cell) => {
    const g = game.current;
    const last = g.queue[g.queue.length - 1] ?? g.dir;
    if (g.queue.length < 3 && last.x !== dir.x && last.y !== dir.y) g.queue.push(dir);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (mode !== 'playing') return;
    if (e.key === 'Escape') {
      padRef.current?.blur();
      return;
    }
    const dir = DIRS[e.key.toLowerCase()];
    if (!dir || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    turn(dir);
  };

  // swipe to steer; each 18px of travel can turn once
  const from = useRef<Cell | null>(null);
  const onPointerMove = (e: PointerEvent) => {
    if (mode !== 'playing' || !from.current) return;
    const dx = e.clientX - from.current.x;
    const dy = e.clientY - from.current.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    turn(Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) });
    from.current = { x: e.clientX, y: e.clientY };
  };

  return (
    <div className="ax-snake" data-styled={styled} data-mode={mode}>
      <p className="ax-snake__score">
        <span>Score {score}</span>
        <span>High score {best}</span>
      </p>
      <div
        ref={padRef}
        className="ax-snake__pad"
        role="application"
        aria-label="Snake game. Steer with the arrow keys or W A S D, press Escape to leave."
        tabIndex={mode === 'playing' ? 0 : -1}
        onKeyDown={onKeyDown}
        onBlur={() => mode === 'playing' && setMode('paused')}
        onPointerDown={(e) => {
          from.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={onPointerMove}
        onPointerUp={() => {
          from.current = null;
        }}
      >
        <canvas ref={canvasRef} width={COLS * 16} height={ROWS * 16} aria-hidden="true" />
      </div>
      {mode !== 'playing' && (
        <div className="ax-snake__over">
          {mode === 'over' && <p>Game over. You scored {score}.</p>}
          <button type="button" onClick={play}>
            {mode === 'demo' ? 'Play' : mode === 'paused' ? 'Resume' : 'Play again'}
          </button>
          <p className="ax-snake__keys">
            <span>Arrow keys or WASD</span>
            <span>Swipe to steer</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default SnakeGame;
