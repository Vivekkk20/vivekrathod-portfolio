import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { useThemeIntro } from '../../context/ThemeIntroContext';
import { WaveCanvas } from './WaveCanvas';

const INTRO_LABELS = [
  '> Initializing system...',
  '> Loading security modules...',
  '> Establishing secure environment...',
  '> Preparing portfolio...',
  '> Access granted.',
];

const INTRO_STARTS = [0, 1400, 2810, 4650, 6120];
const TOTAL_INTRO_MS = 7150;
const FLIGHT_MS = 850;
const GUARD_MS = 8800;
const MINT = '#b9ffdb';
const LOGO_SVG_PATH =
  'M-83 -40L-43 43 2 -40H53C92 -40 92 6 54 6H14L-5 43M44 6L78 43';

// Document-lifetime guard: resets on fresh document loads/new tabs,
// persists across React StrictMode remounts and internal SPA navigation.
let introEvaluatedForDocument = false;

const pi = Math.PI;
const tau = 2 * pi;
const { sin, cos } = Math;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const c = clamp(v);
  return c * c * (3 - 2 * c);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function paint(g: CanvasRenderingContext2D, t: number, logoPath: Path2D) {
  g.setTransform(2, 0, 0, 2, 480, 380);
  g.clearRect(-240, -190, 480, 380);
  g.lineJoin = 'round';
  g.lineCap = 'round';

  const morph = smooth((t - 1430) / 1710);
  const seal = smooth((t - 2180) / 1120);
  const show = smooth((t - 2720) / 1050);
  const R = 131;

  const line = (w: number, a: number, col = MINT) => {
    g.lineWidth = w;
    g.strokeStyle = col;
    g.globalAlpha = a;
    g.stroke();
  };

  const dot = (x: number, y: number, r: number, o: number) => {
    g.globalAlpha = o;
    g.fillStyle = '#deffce';
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
  };

  const hex = (theta: number, r: number): [number, number] => {
    const d = theta + pi / 2;
    const q = d / (pi / 3);
    const i = Math.floor(q);
    const f = q - i;
    const u = (i * pi) / 3 - pi / 2;
    return [r * mix(cos(u), cos(u + pi / 3), f), r * mix(sin(u), sin(u + pi / 3), f)];
  };

  g.save();
  const scale = 0.76 + 0.24 * smooth(t / 850);
  g.scale(scale, scale);

  const light = g.createRadialGradient(0, 0, 4, 0, 0, 173);
  light.addColorStop(0, '#359f782b');
  light.addColorStop(1, '#359f7800');
  g.fillStyle = light;
  g.fillRect(-180, -180, 360, 360);

  const spin = t * 0.00115;

  if (morph < 1) {
    for (let j = 0; j < 39; j++) {
      let front: boolean | null = null;
      for (let k = 0; k <= 80; k++) {
        const f = k / 80;
        const u = j < 24 ? (j * pi) / 12 + spin : f * tau + spin;
        const v = j < 24 ? pi * (f - 0.5) : ((j - 31) * pi) / 16;
        const x = cos(u) * cos(v);
        const y = sin(v);
        const z = sin(u) * cos(v);
        let X = R * (x * 0.94 - y * 0.342);
        let Y = R * (x * 0.342 + y * 0.94);

        if (morph > 0) {
          const end = hex(((j % 6) * pi) / 3 + f * tau, 137 - (j % 2) * 16);
          X = mix(X, end[0], morph);
          Y = mix(Y, end[1], morph);
        }

        const side = z >= 0;
        if (front !== side) {
          if (front !== null) line(0.77, (front ? 0.67 : 0.17) * (1 - morph) * 0.95);
          g.beginPath();
          g.moveTo(X, Y);
          front = side;
        } else {
          g.lineTo(X, Y);
        }
      }
      line(0.77, (front ? 0.67 : 0.17) * (1 - morph) * 0.95);
    }

    for (let n = 0; n < 3; n++) {
      const pt = (f: number): [number, number] => {
        const a = f * tau - pi / 2;
        const x = n === 0 ? R * cos(a) : (192 + n * 9) * cos(a);
        const y = n === 0 ? R * sin(a) : (45 + n * 5) * sin(a);
        const h = hex(a, n === 2 ? 121 : 137);
        return [
          mix(n === 0 ? x : x * 0.94 + y * 0.342, h[0], morph),
          mix(n === 0 ? y : y * 0.94 - x * 0.342, h[1], morph),
        ];
      };
      g.beginPath();
      for (let k = 0; k <= 180; k++) {
        const [px, py] = pt(k / 180);
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      line(1.15, (n === 0 ? 0.85 : 0.55) * (1 - seal * 0.85));
      if (n === 1) {
        g.shadowBlur = 14;
        g.shadowColor = MINT;
        for (let k = 0; k < 3; k++) {
          const [dx, dy] = pt(t * 0.00037 + k / 3);
          dot(dx, dy, 3.1, 1 - morph);
        }
        g.shadowBlur = 0;
      }
    }
  }

  if (seal > 0) {
    g.save();
    g.rotate(((1 - seal) * pi) / 6);
    for (const r of [137, 121]) {
      g.beginPath();
      for (let j = 0; j <= 6; j++) {
        const [hx, hy] = hex((j * pi) / 3 - pi / 2, r);
        if (j === 0) g.moveTo(hx, hy);
        else g.lineTo(hx, hy);
      }
      line(r === 137 ? 4 : 1.6, seal);
    }
    for (let j = 0; j < 6; j++) {
      g.rotate(pi / 3);
      g.beginPath();
      g.moveTo(-22, -137);
      g.lineTo(0, -150);
      g.lineTo(22, -137);
      g.moveTo(0, -150);
      g.lineTo(0, -166);
      line(2, seal);
      dot(0, -167, 3.6, seal);
    }
    g.restore();
  }

  if (show > 0) {
    g.save();
    g.setLineDash([600 * show, 700]);
    g.globalAlpha = show;
    g.lineWidth = 22;
    g.strokeStyle = '#052b26';
    g.stroke(logoPath);
    g.lineWidth = 13;
    g.strokeStyle = MINT;
    g.shadowBlur = 10 + 12 * sin(pi * show);
    g.shadowColor = '#8bffba60';
    g.stroke(logoPath);
    g.restore();
  }

  g.restore();
}

export const IntroBoot: React.FC = () => {
  const { setIntroOpen } = useThemeIntro();
  const location = useLocation();

  const [visible, setVisible] = useState(false);
  const bootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const meterBarRef = useRef<HTMLSpanElement>(null);
  const meterOutRef = useRef<HTMLOutputElement>(null);
  const msgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const checkedRef = useRef(false);

  const setInert = useCallback((inert: boolean) => {
    const header = document.querySelector('header.st-bar') as (HTMLElement & { inert?: boolean }) | null;
    const main = document.querySelector('main') as (HTMLElement & { inert?: boolean }) | null;
    const footer = document.querySelector('footer') as (HTMLElement & { inert?: boolean }) | null;
    if (header) header.inert = inert;
    if (main) main.inert = inert;
    if (footer) footer.inert = inert;
  }, []);

  const dismiss = useCallback(() => {
    setVisible(false);
  }, []);

  // Effect 1: Decide once per document lifetime whether to play the intro (Option B)
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        introEvaluatedForDocument = true;
        setVisible(false);
      }
    };
    window.addEventListener('pageshow', onPageShow);

    if (checkedRef.current) {
      return () => window.removeEventListener('pageshow', onPageShow);
    }
    checkedRef.current = true;

    if (introEvaluatedForDocument) {
      return () => window.removeEventListener('pageshow', onPageShow);
    }
    introEvaluatedForDocument = true;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const navEntry = performance.getEntriesByType?.('navigation')?.[0] as
      | PerformanceNavigationTiming
      | undefined;
    const navType = navEntry?.type;
    const isReloadOrHistory =
      navType === 'reload' ||
      navType === 'back_forward' ||
      navType === 'prerender';

    if (reduced || location.pathname !== '/' || location.hash || isReloadOrHistory) {
      return () => window.removeEventListener('pageshow', onPageShow);
    }

    setVisible(true);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [location.pathname, location.hash]);

  // Effect 2: Run animation ONLY AFTER <div className="st-boot"> & <canvas> are committed in DOM
  useEffect(() => {
    if (!visible) return;

    const bootEl = bootRef.current;
    const badge = canvasRef.current;
    if (!bootEl || !badge) {
      setVisible(false);
      return;
    }

    let pen: CanvasRenderingContext2D | null = null;
    let logoPath: Path2D | null = null;
    try {
      pen = badge.getContext('2d');
      logoPath = new Path2D(LOGO_SVG_PATH);
    } catch {
      setVisible(false);
      return;
    }
    if (!pen || !logoPath) {
      setVisible(false);
      return;
    }

    let active = true;
    let frame = 0;
    let doneTimer: number | null = null;
    let fadeAnim: Animation | null = null;
    let flyEl: Element | null = null;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.documentElement.style.overflow = 'hidden';
    setInert(true);
    setIntroOpen(true);

    const finish = () => {
      if (!active) return;
      active = false;
      setVisible(false);
    };

    const land = () => {
      if (!active) return;
      if (reduced) {
        finish();
        return;
      }
      const mark = document.querySelector('[data-vr-logo]') as SVGElement | null;
      if (!mark) {
        finish();
        return;
      }
      const a = badge.getBoundingClientRect();
      const b = mark.getBoundingClientRect();
      const w = a.height;
      if (!w || !b.width) {
        finish();
        return;
      }

      const fly = mark.cloneNode(true) as SVGElement;
      fly.setAttribute('class', 'st-flight');
      Object.assign(fly.style, {
        left: `${a.left + (a.width - w) / 2}px`,
        top: `${a.top}px`,
        width: `${w}px`,
        height: `${w}px`,
      });
      document.body.appendChild(fly);
      flyEl = fly;

      badge.style.visibility = 'hidden';
      mark.style.visibility = 'hidden';

      const end = `translate(${b.left - a.left - (a.width - w) / 2}px,${b.top - a.top}px) scale(${
        b.width / w
      })`;
      fly.animate(
        [
          { transform: 'none', color: MINT },
          { transform: end, color: getComputedStyle(mark).color },
        ],
        { duration: FLIGHT_MS, easing: 'cubic-bezier(.62,0,.22,1)', fill: 'forwards' }
      );
      fadeAnim = bootEl.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 710,
        delay: 96,
        fill: 'forwards',
      });
      doneTimer = window.setTimeout(finish, FLIGHT_MS);
    };

    const startTime = performance.now();

    const tick = (now: number) => {
      if (!active) return;
      const t = reduced ? TOTAL_INTRO_MS : Math.max(0, Math.min(TOTAL_INTRO_MS, now - startTime));
      const v = t / TOTAL_INTRO_MS;

      paint(pen!, t * 0.665, logoPath!);

      if (titleRef.current) {
        if (t < 1800) {
          const word = 'Vivek Rathod';
          const coded = Array.from(word, (ch, i) =>
            i < (t - 200) / 80 || ch === ' '
              ? ch
              : '0123456789ABCDEF'[(i * 13 + Math.floor(t / 65)) % 16]
          ).join('');
          titleRef.current.innerHTML = `${coded.slice(0, 5)} <i>${coded.slice(6)}</i>`;
        } else if (titleRef.current.textContent !== 'Vivek Rathod') {
          titleRef.current.innerHTML = 'Vivek <i>Rathod</i>';
        }
      }

      if (t < 2700) {
        pen!.save();
        const phi = t * 0.000765;
        const spots: [number, number][] = [];
        for (let j = 0; j < 9; j++) {
          const angle = phi + j * 1.65;
          const h = 0.63 * Math.sin(j * 2.75);
          const x = Math.cos(angle) * Math.sqrt(1 - h * h);
          const z = Math.sin(angle);
          if (z < 0) continue;
          spots.push([(x * 0.94 - h * 0.342) * 131, (x * 0.342 + h * 0.94) * 131]);
        }
        pen!.globalAlpha = smooth(t / 890) * (1 - smooth((t - 1940) / 680));
        pen!.lineWidth = 1;
        pen!.fillStyle = '#ebffd0';
        pen!.strokeStyle = '#c1ffcf99';
        for (const [x, y] of spots) {
          pen!.beginPath();
          pen!.arc(x, y, 2.6, 0, tau);
          pen!.fill();
          for (const [u, w] of spots) {
            if (u > x && Math.hypot(x - u, y - w) < 140) {
              pen!.beginPath();
              pen!.moveTo(x, y);
              pen!.quadraticCurveTo((x + u) * 0.56, (y + w) * 0.56, u, w);
              pen!.stroke();
            }
          }
        }
        pen!.restore();
      }

      if (t > 4970 && t < 6150) {
        const h = -174 + (348 * (t - 4970)) / 1180;
        pen!.save();
        pen!.beginPath();
        pen!.rect(-116, h, 232, 1);
        pen!.shadowBlur = 17;
        pen!.shadowColor = MINT;
        pen!.globalAlpha = 0.63;
        pen!.fillStyle = MINT;
        pen!.fill();
        pen!.restore();
      }

      if (meterBarRef.current) {
        meterBarRef.current.style.transform = `scaleX(${v})`;
      }
      if (meterOutRef.current) {
        meterOutRef.current.textContent = `${Math.floor(100 * v)}%`;
      }

      INTRO_LABELS.forEach((label, i) => {
        const row = msgRefs.current[i];
        if (!row) return;
        const n = Math.max(0, Math.floor((t - INTRO_STARTS[i]) / 37) + 1);
        row.textContent = label.slice(0, n);
        row.className = n > 0 && n < label.length ? 'st-typing' : '';
      });

      if (t < TOTAL_INTRO_MS) {
        frame = requestAnimationFrame(tick);
      } else if (reduced) {
        doneTimer = window.setTimeout(finish, 1650);
      } else {
        land();
      }
    };

    const guardTimer = window.setTimeout(finish, GUARD_MS);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKeyDown);

    tick(startTime);

    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(guardTimer);
      if (doneTimer !== null) window.clearTimeout(doneTimer);
      fadeAnim?.cancel();
      flyEl?.remove();
      window.removeEventListener('keydown', onKeyDown);

      if (badge) badge.style.visibility = '';
      const mark = document.querySelector('[data-vr-logo]') as HTMLElement | null;
      if (mark) mark.style.visibility = '';

      document.documentElement.style.overflow = '';
      setInert(false);
      setIntroOpen(false);
    };
  }, [visible, setInert, setIntroOpen]);

  if (!visible) return null;

  return (
    <div
      ref={bootRef}
      className="st-boot"
      role="dialog"
      aria-modal="true"
      aria-label="Vivek Rathod intro"
    >
      <WaveCanvas />
      <div className="st-stage">
        <div className="st-seal">
          <canvas ref={canvasRef} width={960} height={760} />
        </div>
        <h2 ref={titleRef}>
          Vivek <i>Rathod</i>
        </h2>
        <small>Cybersecurity &amp; IT Operations</small>
        <div className="st-meter">
          <div>
            <span ref={meterBarRef} />
          </div>
          <output ref={meterOutRef}>0%</output>
        </div>
        <div className="st-messages">
          {INTRO_LABELS.map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                msgRefs.current[i] = el;
              }}
            />
          ))}
        </div>
      </div>
      <button type="button" className="st-boot-skip" onClick={dismiss}>
        Skip ↗
      </button>
    </div>
  );
};
