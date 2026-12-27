import { useEffect, useRef } from 'react';

/**
 * The scattered squares around the Anvira mark. They sit on the mark's own grid (read from
 * the element matching `alignTo`), drift slowly, and light up where the pointer has been.
 * Decorative: it pauses off screen and holds still for people who prefer reduced motion.
 */
const FRAME_MS = 1000 / 24;
/** The mark is 209 units wide on a 20-unit grid. */
const COLUMNS_IN_MARK = 209 / 20;

const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

const PixelField = ({ alignTo, className }: { alignTo: string; className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let pitch = 40;
    let origin = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;
    const heat = new Map<string, number>();

    const draw = (now: number) => {
      const t = now / 1000;
      ctx.clearRect(0, 0, width, height);
      const size = pitch * 0.95;
      const left = -Math.ceil(origin.x / pitch);
      const top = -Math.ceil(origin.y / pitch);
      for (let row = top; origin.y + row * pitch < height; row++) {
        for (let col = left; origin.x + col * pitch < width; col++) {
          const x = origin.x + col * pitch;
          const y = origin.y + row * pitch;
          const key = `${col},${row}`;
          const warm = heat.get(key) ?? 0;
          const drift =
            Math.sin(col * 0.55 + t * 0.22) + Math.sin(row * 0.7 - t * 0.17) + Math.sin((col + row) * 0.38 + t * 0.12);
          const lit = Math.max(0, drift * 0.2 + hash(col, row) - 0.62);
          // quieter on the left, where the headline is
          const place = 0.25 + 0.75 * Math.min(1, Math.max(0, x / width - 0.25) * 1.6);
          // and nearly empty around the mark, so its outline stays clear
          const clear = col >= -1 && col <= 10 && row >= -1 && row <= 6 ? 0.12 : 1;
          const alpha = Math.min(0.62, lit * 0.42 * place * clear + warm * 0.5);
          if (alpha < 0.012) continue;
          ctx.fillStyle = hash(row, col) > 0.72 && !warm ? `rgba(16, 24, 118, ${alpha * 1.5})` : `rgba(214, 220, 255, ${alpha})`;
          ctx.beginPath();
          ctx.roundRect(x, y, size, size, pitch * 0.18);
          ctx.fill();
          if (warm > 0.02) heat.set(key, warm * 0.9);
          else heat.delete(key);
        }
      }
    };

    const fit = () => {
      const box = host.getBoundingClientRect();
      const mark = host.querySelector(alignTo)?.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (mark?.width) {
        pitch = mark.width / COLUMNS_IN_MARK;
        origin = { x: mark.left - box.left, y: mark.top - box.top };
      }
      draw(performance.now());
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      last = now;
      draw(now);
    };

    const onMove = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      const col = Math.floor((e.clientX - box.left - origin.x) / pitch);
      const row = Math.floor((e.clientY - box.top - origin.y) / pitch);
      heat.set(`${col},${row}`, 1);
    };

    const sized = new ResizeObserver(fit);
    sized.observe(host);
    if (still) return () => sized.disconnect();

    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    });
    seen.observe(canvas);
    host.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      host.removeEventListener('pointermove', onMove);
    };
  }, [alignTo]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
};

export default PixelField;
