import { useEffect, useRef } from 'react';

/** Top to bottom. The connections between the layers are AICL. */
const LAYERS = [
  { name: 'Your app', job: 'takes the request' },
  { name: 'ORCHA', job: 'plans the work' },
  { name: 'Nomi', job: 'remembers' },
  { name: 'The model', job: 'thinks' },
  { name: 'Anvira Runtime', job: 'runs it on your PC' },
];

const N = 19;
const MID = (N - 1) / 2;
const LOOP = 8.4;
const STEP = 0.62;
const LINKS = [
  [4, 4],
  [14, 4],
  [4, 14],
  [14, 14],
];

const noise = (a: number, b: number, c = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** How bright each cell of a layer is at rest: every layer gets the pattern of its job. */
const PATTERNS: ((i: number, j: number) => number)[] = [
  // a window with lines of text
  (i, j) => {
    if (i === 0 || j === 0 || i === N - 1 || j === N - 1) return 0.85;
    if (j === 3) return 0.6;
    return j > 4 && j % 3 === 0 && i > 2 && i < 8 + noise(j, 3) * 9 ? 0.75 : 0.07;
  },
  // one trunk that branches into steps
  (i, j) => {
    if (i === 3 && j > 1 && j < N - 2) return 0.85;
    if ((j - 2) % 4 === 0 && i > 3 && i < N - 2) return i > 12 ? 0.95 : 0.55;
    return 0.07;
  },
  // blocks of stored memory, some filled
  (i, j) => {
    if (i % 5 === 4 || j % 5 === 4) return 0.05;
    return noise(Math.floor(i / 5), Math.floor(j / 5), 9) > 0.42 ? 0.72 : 0.2;
  },
  // weights: dense, all different
  (i, j) => 0.12 + noise(i, j, 5) ** 2 * 0.85,
  // a chip: core, ring, pins
  (i, j) => {
    const d = Math.max(Math.abs(i - MID), Math.abs(j - MID));
    if (d <= 3) return 0.95;
    if (d === 6) return 0.6;
    if (d === 9) return (i + j) % 2 ? 0.8 : 0;
    return d > 6 && (i === MID || j === MID || Math.abs(i - j) === 0 || i + j === N - 1) ? 0.5 : 0.07;
  },
];
const REST = PATTERNS.map((f) => Array.from({ length: N * N }, (_, k) => f(k % N, Math.floor(k / N))));

const ICE = [130, 196, 255];
const EMBER = [255, 106, 61];
const BASE = [214, 226, 244];

/** The stack drawn in light. A request goes down through the layers in ember; the answer comes back up in ice. */
const StackField = () => {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = root.current;
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!box || !el || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const labels = [...box.querySelectorAll('li')];
    let w = 0;
    let h = 0;
    let frame = 0;
    let last = 0;
    let visible = false;

    const draw = (t: number) => {
      const half = w * 0.35;
      const cx = w * 0.375;
      const cell = half / N;
      const gap = (h - half - w * 0.05) / (LAYERS.length - 1);
      const top = (layer: number) => w * 0.025 + layer * gap;
      const at = (i: number, j: number, layer: number) => [cx + (i - j) * cell, top(layer) + (i + j + 1) * cell * 0.5];
      ctx.clearRect(0, 0, w, h);

      const lastLayer = LAYERS.length - 1;
      // when the request (down) and the answer (up) reach each layer
      const down = (l: number) => 0.5 + l * STEP;
      const up = (l: number) => down(lastLayer) + 1.1 + (lastLayer - l) * STEP;

      for (let l = lastLayer; l >= 0; l--) {
        // the plate hides what is behind it
        ctx.beginPath();
        ctx.moveTo(cx, top(l) - cell);
        ctx.lineTo(cx + half + cell, top(l) + half / 2);
        ctx.lineTo(cx, top(l) + half + cell);
        ctx.lineTo(cx - half - cell, top(l) + half / 2);
        ctx.closePath();
        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(206,222,245,0.2)';
        ctx.lineWidth = 1;
        ctx.stroke();

        const waves = [
          { age: t - down(l), color: EMBER },
          { age: t - up(l), color: ICE },
        ].filter((v) => v.age > 0 && v.age < 1.5);

        for (let j = 0; j < N; j++) {
          for (let i = 0; i < N; i++) {
            let a = REST[l][j * N + i] * 0.8;
            let color = BASE;
            for (const v of waves) {
              const d = Math.hypot(i - MID, j - MID) - v.age * 13;
              const lift = Math.exp(-(d * d) / 5) * (1.25 - v.age * 0.55);
              if (lift > 0.12) {
                a = Math.min(1, a * 0.6 + lift);
                color = v.color;
              }
            }
            if (a < 0.03) continue;
            const [x, y] = at(i, j, l);
            ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},${a.toFixed(3)})`;
            ctx.fillRect(x - cell * 0.6, y - cell * 0.3, cell * 1.2, cell * 0.6);
          }
        }

        // the links up to the layer above, with the message on its way
        if (l > 0) {
          LINKS.forEach(([i, j], k) => {
            const [x, y] = at(i, j, l);
            const y0 = y - gap;
            // drawn from the edge of the plate above, where the link comes into view
            const from = Math.max(y0, k === 0 ? top(l - 1) + half + cell : y0 + (half - (i + j + 1) * cell * 0.5) * (i === j ? 1 : 0.52));
            if (from >= y) return;
            ctx.fillStyle = 'rgba(206,222,245,0.28)';
            ctx.fillRect(x - 0.5, from, 1, y - from);
            const p = (t - down(l) + STEP) / STEP;
            const q = (t - up(l - 1) + STEP) / STEP;
            const spot = p > 0 && p < 1 ? { y: y0 + gap * p, c: EMBER } : q > 0 && q < 1 ? { y: y - gap * q, c: ICE } : null;
            if (spot && spot.y > from) {
              ctx.fillStyle = `rgb(${spot.c.join()})`;
              ctx.fillRect(x - 2.5, spot.y - 8, 5, 14);
            }
          });
        }
      }

      labels.forEach((li, l) => {
        const passing = (from: number) => !still && t > from && t < from + 0.75;
        li.dataset.on = passing(down(l)) ? 'down' : passing(up(l)) ? 'up' : '';
      });
    };

    const tick = (now: number) => {
      frame = visible ? requestAnimationFrame(tick) : 0;
      if (now - last < 30) return;
      last = now;
      draw((now / 1000) % LOOP);
    };

    const size = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box.clientWidth;
      h = box.clientHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(still ? 1.35 : 0);
    });
    size.observe(box);

    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !still && !frame) frame = requestAnimationFrame(tick);
    });
    sight.observe(box);

    return () => {
      cancelAnimationFrame(frame);
      visible = false;
      size.disconnect();
      sight.disconnect();
    };
  }, []);

  return (
    <div className="st-field" ref={root}>
      <canvas ref={canvas} aria-hidden="true" />
      <ol aria-label="The layers of the stack, top to bottom">
        {LAYERS.map((l) => (
          <li key={l.name}>
            <b>{l.name}</b> <span>{l.job}</span>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default StackField;
