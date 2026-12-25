import { useEffect, useRef } from 'react';
import { clamp, finePointer, reducedMotion } from '@/lib/motion';

const COLS = 74;

interface Props {
  src: string;
  label: string;
}

/**
 * Портрет из точек. Курсор над ним — маленькая чёрная дыра: точки закручиваются и стягиваются к нему.
 * Две очень разные фотографии становятся одной серией, а весят они по несколько килобайт.
 */
export function DotPortrait({ src, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let raf = 0;
    let dead = false;
    let dots = new Float32Array();
    let w = 0;
    let h = 0;
    let cell = 1;
    const calm = reducedMotion();
    const s = { grow: calm ? 1 : 0, seen: calm, pull: 0, goal: 0, x: 0, y: 0, tx: 0, ty: 0 };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = getComputedStyle(canvas).color;
      ctx.beginPath();
      const reach = w * 0.46;
      for (let i = 0; i < dots.length; i += 3) {
        let x = dots[i];
        let y = dots[i + 1];
        const late = Math.hypot(x / w - 0.5, y / h - 0.42);
        let r = dots[i + 2] * clamp(s.grow * 2.1 - late * 1.5);
        if (s.pull > 0.002) {
          const dx = s.x - x;
          const dy = s.y - y;
          const d = Math.hypot(dx, dy);
          if (d < reach) {
            const k = (1 - d / reach) ** 2 * s.pull;
            const a = k * 2.1;
            const keep = 1 - Math.min(0.97, k * 1.15);
            x = s.x - (dx * Math.cos(a) - dy * Math.sin(a)) * keep;
            y = s.y - (dx * Math.sin(a) + dy * Math.cos(a)) * keep;
            r *= 1 - k * 0.35;
          }
        }
        if (r < 0.12) continue;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, 6.2832);
      }
      ctx.fill();
    };

    const frame = () => {
      raf = 0;
      if (s.seen && s.grow < 1) s.grow = Math.min(1, s.grow + 0.013);
      s.pull += (s.goal - s.pull) * 0.09;
      s.x += (s.tx - s.x) * 0.16;
      s.y += (s.ty - s.y) * 0.16;
      draw();
      if (s.grow < 1 || Math.abs(s.goal - s.pull) > 0.002 || s.goal > 0) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf && !dead) raf = requestAnimationFrame(frame);
    };

    const img = new Image();
    const build = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !img.naturalWidth) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = w / COLS;
      const rowH = cell * 0.866;
      const rows = Math.ceil(h / rowH);
      const probe = document.createElement('canvas');
      probe.width = COLS;
      probe.height = rows;
      const px = probe.getContext('2d', { willReadFrequently: true })!;
      px.drawImage(img, 0, 0, COLS, rows);
      const { data } = px.getImageData(0, 0, COLS, rows);
      const out: number[] = [];
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < COLS; x++) {
          const ink = 1 - data[(y * COLS + x) * 4] / 255;
          if (ink < 0.05) continue;
          out.push((x + (y % 2 ? 1 : 0.5)) * cell, (y + 0.5) * rowH, Math.sqrt(ink) * cell * 0.6);
        }
      dots = Float32Array.from(out);
      wake();
    };
    img.onload = build;
    img.src = src;

    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      s.seen = true;
      io.disconnect();
      wake();
    }, { rootMargin: '0px 0px -18% 0px' });
    io.observe(canvas);
    const ro = new ResizeObserver(build);
    ro.observe(canvas);

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      s.tx = e.clientX - r.left;
      s.ty = e.clientY - r.top;
      if (!s.goal && s.pull < 0.05) {
        s.x = s.tx;
        s.y = s.ty;
      }
      s.goal = 1;
      wake();
    };
    const leave = () => {
      s.goal = 0;
      wake();
    };
    if (finePointer() && !calm) {
      canvas.addEventListener('pointermove', move);
      canvas.addEventListener('pointerleave', leave);
    }
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
    };
  }, [src]);

  return <canvas ref={ref} className="dots" role="img" aria-label={label} />;
}
