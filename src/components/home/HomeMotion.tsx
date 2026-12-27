import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform, type MotionValue } from 'framer-motion';

/* ------------------------------------------------------------------ */
/* Mission statement that brightens word by word as it scrolls past.   */
/* ------------------------------------------------------------------ */

const Word = ({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) => {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <span className="lh-sw__word">
      <motion.span style={{ opacity }}>{children}</motion.span>{' '}
    </span>
  );
};

export const ScrollWords = ({ text, className }: { text: string; className?: string }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(' ');
  return (
    <h2 ref={ref} className={`${className ?? ''} lh-sw`} aria-label={text}>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {w}
          </Word>
        ))}
      </span>
    </h2>
  );
};

/* ------------------------------------------------------------------ */
/* "What happens when you ask": the steps are plain text beside a      */
/* diagram. It walks through them once when scrolled into view, then   */
/* follows the pointer.                                                */
/* ------------------------------------------------------------------ */

const STEP_MS = 2600;

type NodeId = 'app' | 'runtime' | 'orcha' | 'nomi' | 'tools' | 'model';

const NODES: Record<NodeId, { x: number; y: number; w: number; label: string; sub: string }> = {
  app: { x: 260, y: 48, w: 220, label: 'Anvira · Anvira Notes', sub: 'Application' },
  runtime: { x: 260, y: 150, w: 200, label: 'Anvira Runtime', sub: 'Local API · permissions' },
  orcha: { x: 260, y: 262, w: 180, label: 'ORCHA', sub: 'Plans · routes · verifies' },
  nomi: { x: 96, y: 366, w: 150, label: 'Nomi', sub: 'Memory' },
  tools: { x: 424, y: 366, w: 150, label: 'Tools', sub: 'Files · terminal · search' },
  model: { x: 260, y: 470, w: 210, label: 'Local model', sub: 'GGUF via llama.cpp' },
};

const STEPS: { title: string; body: string; nodes: NodeId[]; at: NodeId }[] = [
  {
    title: 'You ask',
    body: 'Your question goes from the app to Anvira Runtime, a background service on your own PC. The app sees only the files and tools you allow.',
    nodes: ['app', 'runtime'],
    at: 'runtime',
  },
  {
    title: 'ORCHA plans the work',
    body: 'It decides what to do next and which tools to use, such as reading files, running commands or searching.',
    nodes: ['orcha', 'tools'],
    at: 'tools',
  },
  {
    title: 'Nomi remembers',
    body: 'It brings back what matters from earlier work. Memory stays private to each app unless you share it.',
    nodes: ['nomi'],
    at: 'nomi',
  },
  {
    title: 'A model on your PC answers',
    body: 'It runs on your graphics card or processor. A cloud model is used only if you add one yourself.',
    nodes: ['model'],
    at: 'model',
  },
  {
    title: 'You check the result',
    body: 'In Anvira, every file change comes back as a diff you can review and undo.',
    nodes: ['app'],
    at: 'app',
  },
];

const EDGES: [NodeId, NodeId][] = [
  ['app', 'runtime'],
  ['runtime', 'orcha'],
  ['orcha', 'nomi'],
  ['orcha', 'tools'],
  ['orcha', 'model'],
];

const edgePath = (a: NodeId, b: NodeId) => {
  const A = NODES[a];
  const B = NODES[b];
  const y1 = A.y + 22;
  const y2 = B.y - 22;
  const my = (y1 + y2) / 2;
  return `M${A.x} ${y1} C ${A.x} ${my}, ${B.x} ${my}, ${B.x} ${y2}`;
};

const Diagram = ({ step }: { step: number }) => {
  const s = STEPS[step];
  const at = NODES[s.at];
  const lit = new Set(STEPS.slice(0, step + 1).flatMap((x) => x.nodes));
  return (
    <svg className="lh-flow__svg" viewBox="0 0 520 520" role="img" aria-label="Diagram of a request moving from the application through Anvira Runtime, ORCHA, Nomi memory, tools and a local model">
      <defs>
        <pattern id="lh-flow-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" className="lh-flow__dot" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="520" height="520" fill="url(#lh-flow-dots)" />
      <text x="16" y="508" className="lh-flow__bus-label">
        AICL carries the messages between every part
      </text>
      {EDGES.map(([a, b]) => {
        const on = lit.has(a) && lit.has(b);
        return (
          <g key={`${a}-${b}`}>
            <path d={edgePath(a, b)} className="lh-flow__edge" />
            <path d={edgePath(a, b)} className={`lh-flow__edge lh-flow__edge--on ${on ? 'is-on' : ''}`} />
          </g>
        );
      })}
      {(Object.keys(NODES) as NodeId[]).map((id) => {
        const n = NODES[id];
        const active = s.nodes.includes(id);
        return (
          <g key={id} className={`lh-flow__node ${active ? 'is-active' : ''} ${lit.has(id) ? 'is-lit' : ''}`}>
            <rect x={n.x - n.w / 2} y={n.y - 22} width={n.w} height={44} rx={10} />
            <text x={n.x} y={n.y - 2} textAnchor="middle" className="lh-flow__label">
              {n.label}
            </text>
            <text x={n.x} y={n.y + 13} textAnchor="middle" className="lh-flow__sub">
              {n.sub}
            </text>
          </g>
        );
      })}
      <motion.circle
        r={6}
        className="lh-flow__packet"
        initial={false}
        animate={{ cx: at.x - at.w / 2, cy: at.y }}
        transition={{ type: 'spring', stiffness: 90, damping: 16 }}
      />
    </svg>
  );
};

export const StackFlow = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const inView = useInView(ref, { once: true, amount: 0.45 });
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!inView || touched) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStep(STEPS.length - 1);
      return;
    }
    const timer = window.setInterval(() => setStep((s) => Math.min(STEPS.length - 1, s + 1)), STEP_MS);
    return () => window.clearInterval(timer);
  }, [inView, touched]);

  const show = (i: number) => {
    setTouched(true);
    setStep(i);
  };

  return (
    <div ref={ref} className="lh-flow">
      <ol className="lh-flow__steps">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            className={`lh-flow__step ${i === step ? 'is-active' : ''}`}
            onMouseEnter={() => show(i)}
            onClick={() => show(i)}
          >
            <span className="lh-flow__num">{i + 1}</span>
            <div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="lh-flow__stage">
        <Diagram step={step} />
      </div>
    </div>
  );
};
