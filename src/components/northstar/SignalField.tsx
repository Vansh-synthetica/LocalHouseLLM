import { useEffect, useRef } from 'react';

/**
 * Backdrop: light drawn in square pixels. Once scrolled into view it resolves out of
 * noise, then keeps flowing slowly and bends toward the pointer. It stops whenever it
 * is off screen. With reduced motion on, it is one still picture.
 */
const CELL = 6;
const DOT = 3;
const RESOLVE_MS = 1900;
const FRAME_MS = 1000 / 24;

const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];

// red, green, blue, alpha
const TONES = {
  /** Light on black, for North Star itself. */
  night: { core: [255, 255, 255, 242], rise: [130, 196, 255, 204], fall: [255, 112, 64, 199], dim: [206, 222, 245, 153] },
  /** The same light printed in ink on the homepage's paper. */
  day: { core: [34, 30, 28, 225], rise: [88, 112, 76, 215], fall: [196, 98, 62, 215], dim: [120, 108, 92, 135] },
};

const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Brightness 0–1 at a point; x and y run 0–1 across the field, t is seconds. Folded bands
 * of light, brightest top right. `pull` (0–1) is how close the pointer is.
 */
const light = (x: number, y: number, t: number, pull: number) => {
  const falloff = smooth(0.3, 0.92, x + (0.5 - y) * 0.42) * (1 - smooth(0.42, 0.86, y));
  if (falloff <= 0) return 0;
  const bend = 0.16 * Math.sin(y * 3.1 + 0.6 + 0.5 * Math.sin(t * 0.31)) + 0.06 * Math.sin(y * 8.3 + x * 2.2 + t * 0.5);
  const u = x + bend + pull * 0.045;
  const folds =
    Math.pow(0.5 + 0.5 * Math.sin(u * 13.5 + Math.sin(y * 2.4) * 1.3 + 0.8 * Math.sin(t * 0.23)), 2.6) * 0.75 +
    Math.pow(0.5 + 0.5 * Math.sin(u * 29 - y * 2.1 + t * 0.35), 5) * 0.4;
  return Math.min(1, (folds + pull * 0.4) * falloff * 1.15);
};

const SignalField = ({ className, tone = 'night' }: { className?: string; tone?: keyof typeof TONES }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const { core, rise, fall, dim } = TONES[tone];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // one pixel here per cell of light, scaled up and cut into dots when drawn
    const small = document.createElement('canvas');
    const sctx = small.getContext('2d')!;
    let image: ImageData | null = null;
    let values = new Float32Array(0);
    let dots: CanvasPattern | null = null;
    let cell = CELL;
    let cols = 0;
    let rows = 0;
    let from = 0;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, near: 0, target: 0 };
    let raf = 0;
    let visible = false;
    let clock = 0;
    let last = 0;

    const measure = () => {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
      cell = Math.round(CELL * dpr);
      cols = Math.ceil(canvas.width / cell);
      rows = Math.ceil(canvas.height / cell);
      // on narrow screens show the bright side of the field, not its dark left half
      from = box.width < 760 && window.innerWidth < 760 ? 0.38 : 0;
      small.width = cols;
      small.height = rows;
      image = sctx.createImageData(cols, rows);
      values = new Float32Array(cols * rows);

      const tile = document.createElement('canvas');
      tile.width = tile.height = cell;
      const dot = Math.round(DOT * dpr);
      tile.getContext('2d')!.fillRect(0, 0, dot, dot);
      dots = ctx.createPattern(tile, 'repeat');
      return true;
    };

    const paint = (clarity: number, t: number) => {
      if (!image && !measure()) return;
      const { data } = image!;
      const aspect = rows / cols;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let pull = 0;
          if (pointer.near > 0.01) {
            const dx = c / cols - pointer.x;
            const dy = (r / rows - pointer.y) * aspect;
            pull = pointer.near * Math.exp(-(dx * dx + dy * dy) * 70);
          }
          values[r * cols + c] = light(from + (c / cols) * (1 - from), r / rows, t, pull);
        }
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const v = values[i];
          const threshold = (BAYER[(r % 8) * 8 + (c % 8)] + 0.5) / 64;
          const lit =
            clarity === 1
              ? v > threshold
              : v * clarity + 0.1 * (1 - clarity) > threshold * clarity + Math.random() * (1 - clarity);
          if (!lit) {
            data[i * 4 + 3] = 0;
            continue;
          }
          // the brightest folds burn at full strength; their edges split into two colours
          const slope = values[c < cols - 2 ? i + 2 : i] - values[c > 1 ? i - 2 : i];
          const color = v > 0.62 ? core : slope > 0.045 ? rise : slope < -0.045 ? fall : dim;
          data[i * 4] = color[0];
          data[i * 4 + 1] = color[1];
          data[i * 4 + 2] = color[2];
          data[i * 4 + 3] = color[3];
        }
      }
      sctx.putImageData(image!, 0, 0);
      ctx.globalCompositeOperation = 'copy';
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(small, 0, 0, cols * cell, rows * cell);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = dots!;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const draw = () => {
      const resolved = Math.min(1, (clock * 1000) / RESOLVE_MS);
      paint(resolved === 1 ? 1 : resolved * resolved, Math.max(0, clock - RESOLVE_MS / 1000));
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < FRAME_MS - 2) return;
      clock += Math.min(0.1, (now - last) / 1000);
      last = now;
      pointer.x += (pointer.tx - pointer.x) * 0.16;
      pointer.y += (pointer.ty - pointer.y) * 0.16;
      pointer.near += (pointer.target - pointer.near) * 0.1;
      draw();
    };

    const onPointer = (e: PointerEvent) => {
      if (!visible || e.pointerType === 'touch') return;
      const box = canvas.getBoundingClientRect();
      pointer.tx = (e.clientX - box.left) / box.width;
      pointer.ty = (e.clientY - box.top) / box.height;
      const inside = pointer.tx > 0 && pointer.tx < 1 && pointer.ty > 0 && pointer.ty < 1;
      // arrive where the pointer is instead of sweeping in from the last spot
      if (inside && pointer.near < 0.02) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
      pointer.target = inside ? 1 : 0;
    };
    const onLeave = () => {
      pointer.target = 0;
    };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (!visible) return;
      if (still) {
        paint(1, 0);
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(frame);
    });
    seen.observe(canvas);

    const sized = new ResizeObserver(() => {
      if (!measure() || !visible) return;
      if (still) paint(1, 0);
      else draw();
    });
    sized.observe(canvas);

    if (!still) {
      window.addEventListener('pointermove', onPointer, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      sized.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [tone]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
};

export default SignalField;
