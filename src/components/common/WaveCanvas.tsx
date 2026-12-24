import React, { useEffect, useRef } from 'react';

interface WaveCanvasProps {
  className?: string;
}

export const WaveCanvas: React.FC<WaveCanvasProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let phase = 0;
    let shiftX = 0;
    let shiftY = 0;
    let active = true;

    const drawFrame = (t: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (!w || !h || rect.top > window.innerHeight || rect.bottom < 0) return;

      const g = canvas.getContext('2d');
      if (!g) return;

      const targetW = Math.round(w * 1.5);
      const targetH = Math.round(h * 1.5);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      g.setTransform(1.5, 0, 0, 1.5, 0, 0);
      g.clearRect(0, 0, w, h);

      const s = t * 0.00045;
      g.fillStyle = '#b4fde6';
      const particleCount = h > 420 ? 72 : 24;
      for (let i = 0; i < particleCount; i++) {
        const x = (i * 177.371 + 10 * Math.sin(s + i) + shiftX * (i % 5) * 5 + w) % w;
        const y = (i * 93.11 + 13 * Math.cos(s + i) + shiftY * (i % 5) * 4 + h) % h;
        g.globalAlpha = 0.18 + 0.13 * Math.sin(i + s * 2);
        g.beginPath();
        g.arc(x, y, 0.5 + (i % 3) * 0.38, 0, Math.PI * 2);
        g.fill();
      }

      g.globalAlpha = 1;
      for (let j = 0; j < 34; j++) {
        g.beginPath();
        g.strokeStyle = `rgba(130,245,197,${0.17 + j * 0.009})`;
        g.lineWidth = 0.75;
        for (let x = 0; x <= w + 5; x += 5) {
          const u = x / w;
          const y =
            h -
            (h < 370 ? 31 : 62) +
            Math.sin(u * 9 + s + j * 0.065) * (h < 370 ? 18 : 35) +
            Math.cos(17 * u - s + j * 0.02) * 9 +
            (j - 15) * (h < 370 ? 1.1 : 2.3);
          if (x === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      shiftX = e.clientX / window.innerWidth - 0.5;
      shiftY = e.clientY / window.innerHeight - 0.5;
    };

    const loop = (t: number) => {
      if (!active) return;
      if (t - phase > 48 || !phase) {
        phase = t;
        drawFrame(t);
      }
      rafId = requestAnimationFrame(loop);
    };

    drawFrame(1);

    if (!reduced) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      rafId = requestAnimationFrame(loop);
    }

    const onResize = () => {
      phase = 0;
      drawFrame(reduced ? 1 : performance.now());
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className={`st-wave ${className}`.trim()} aria-hidden="true" />;
};
