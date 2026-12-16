import { useEffect, useRef, useState } from 'react';

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

/**
 * Experience 09 — The Liquid Cursor:
 * Desktop-only subtle molten chocolate & blush ribbon trail with interactive hover halo.
 * Preserves native accessible cursor behavior and auto-disables on touch / reduced-motion.
 */
export function LiquidCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!finePointer || reduced) {
      setEnabled(false);
      return;
    }
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const points: TrailPoint[] = [];
    const maxPoints = 18;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let pointerX = -200;
    let pointerY = -200;
    let smoothX = -200;
    let smoothY = -200;
    let isInteractive = false;
    let isProduct = false;
    let isVisible = false;
    let idleFrames = 0;
    let rafId = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      rafId = 0;
      if (document.hidden) return;

      ctx.clearRect(0, 0, width, height);

      if (!isVisible && points.length === 0) return;

      smoothX += (pointerX - smoothX) * 0.24;
      smoothY += (pointerY - smoothY) * 0.24;

      const dist = Math.hypot(pointerX - smoothX, pointerY - smoothY);
      if (isVisible && dist > 0.6) {
        points.push({ x: smoothX, y: smoothY, age: 0 });
        if (points.length > maxPoints) points.shift();
        idleFrames = 0;
      } else {
        idleFrames += 1;
      }

      for (let i = points.length - 1; i >= 0; i--) {
        points[i].age += 0.065;
        if (points[i].age >= 1) {
          points.splice(i, 1);
        }
      }

      // Draw glossy molten chocolate + blush silk trail
      if (points.length >= 2) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < points.length; i++) {
          const p0 = points[i - 1];
          const p1 = points[i];
          const life = Math.max(0, 1 - p1.age);
          const progress = i / points.length;
          const strokeWidth = (isProduct ? 11 : isInteractive ? 8 : 5.5) * progress * life;
          if (strokeWidth < 0.4) continue;

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = isProduct
            ? `rgba(110, 41, 56, ${0.28 * life})`
            : `rgba(244, 218, 219, ${0.38 * life})`;
          ctx.lineWidth = strokeWidth + 2.2;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(92, 42, 34, ${0.34 * life})`;
          ctx.lineWidth = strokeWidth;
          ctx.stroke();
        }
      }

      // Subtle interactive focus ring around pointer
      if (isVisible && smoothX > -100) {
        const radius = isProduct ? 24 : isInteractive ? 17 : 9;
        ctx.beginPath();
        ctx.arc(smoothX, smoothY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = isProduct
          ? 'rgba(110, 41, 56, 0.52)'
          : isInteractive
            ? 'rgba(244, 218, 219, 0.72)'
            : 'rgba(110, 41, 56, 0.28)';
        ctx.lineWidth = isProduct ? 1.5 : 1.1;
        ctx.stroke();
      }

      if (points.length > 0 || idleFrames < 14) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!isVisible) {
        smoothX = pointerX;
        smoothY = pointerY;
        isVisible = true;
      }

      const target = e.target as HTMLElement | null;
      const productEl = target?.closest?.('[data-cursor="product"]');
      const interactiveEl = target?.closest?.('a, button, input, select, textarea');
      isProduct = Boolean(productEl);
      isInteractive = Boolean(interactiveEl);
      idleFrames = 0;
      schedule();
    };

    const onPointerLeave = () => {
      isVisible = false;
      schedule();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70]"
    />
  );
}
