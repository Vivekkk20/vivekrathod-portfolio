import React, { useMemo } from 'react';

interface ProjectArtworkProps {
  slug: string;
}

const SLUG_TO_ART_INDEX: Record<string, number> = {
  stegovault: 0,
  securevault: 1,
  'file-integrity-checker': 2,
  'netguard-vulnerability-scanner': 3,
  'smartpark-management-dashboard': 4,
  'ai-cybersecurity-learning-ctf-platform': 5,
  'windows-login-log-analyzer': 6,
};

function buildArtElements(n: number): React.ReactNode[] {
  const a = '#bdfcd8';
  const b = '#0e433e';
  const els: React.ReactNode[] = [];
  let key = 0;

  const p = (d: string, w = 1, f = 'none', o = 1) => {
    els.push(<path key={key++} d={d} strokeWidth={w} fill={f} opacity={o} />);
  };
  const ring = (x: number, y: number, r: number, f = 'none') => {
    els.push(<circle key={key++} cx={x} cy={y} r={r} fill={f} />);
  };

  if (n === 0) {
    for (let j = 4; j >= 0; j--) {
      const y = 140 + j * 23;
      p(`M65 ${y}l185 -100 185 100 -185 100Z`, 1.4, b);
      for (let i = 0; i < 15; i++) {
        const x = 65 + i * 12.33;
        p(`M${x} ${y - i * 6.66}l185 100M${435 - i * 12.33} ${y - i * 6.66}l-185 100`, 0.55, 'none', 0.4);
      }
    }
    for (let i = 0; i < 15; i++) {
      for (let j = 0; j < 15; j++) {
        if (Math.sin(i * 73 + j * 19) > 0.35) {
          p(`M${250 + (i - j) * 12.33} ${40 + (i + j) * 6.66}l12.33 6.66 -12.33 6.66 -12.33 -6.66Z`, 0.5, a, 0.82);
        }
      }
    }
  } else if (n === 1) {
    for (let i = 0; i < 7; i++) ring(250, 175, 66 + 11 * i);
    for (let j = 0; j < 60; j++) {
      const u = (j * Math.PI) / 30;
      p(`M${250 + 90 * Math.cos(u)} ${175 + 90 * Math.sin(u)}l${16 * Math.cos(u)} ${16 * Math.sin(u)}`, j % 5 ? 1 : 5);
    }
    p('M226 163v-18a24 24 0 0 1 48 0v18M210 163h80v54h-80Z', 5);
    ring(250, 187, 5, a);
  } else if (n === 2) {
    for (let i = 0; i < 4; i++) {
      const x = 135 + i * 18;
      const y = 96 - i * 16;
      p(`M${x} ${y}h119l52 50v160h-171Z`, 2, b);
      p(`M${x + 119} ${y}v50h52`, 2);
    }
    for (let i = 0; i < 5; i++) {
      p(`M218 ${126 + i * 17}h${80 + 26 * Math.sin(i)}`, 2);
    }
    ring(343, 234, 49, b);
    p('M319 234l17 17 30 -35', 5);
  } else if (n === 3 || n === 5) {
    for (let j = 0; j < 2; j++) {
      const N = n === 3 ? 10 : 16;
      const r = 88 + j * 52;
      for (let i = 0; i < N; i++) {
        const t = (i * 2 * Math.PI) / N + j * 0.3;
        const x = 250 + r * Math.cos(t);
        const y = 175 + r * Math.sin(t);
        const t2 = t + (2 * Math.PI * (n === 3 ? 1 : 5)) / N;
        p(`M250 175L${x} ${y}L${250 + r * Math.cos(t2)} ${175 + r * Math.sin(t2)}`, 1, 'none', 0.55);
        ring(x, y, n === 3 ? 9 : 4, j ? b : a);
      }
    }
    ring(250, 175, 32, b);
    ring(250, 175, 15, a);
  } else if (n === 4) {
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 4; j++) {
        p(`M${208 + i * 34 - j * 46} ${39 + i * 18 + j * 29}l30 16 -42 25 -30 -16Z`, 1.5, (i + j) % 3 ? b : a);
      }
    }
  } else {
    for (let j = 0; j < 6; j++) p(`M53 ${80 + j * 38}h390`, 1, 'none', 0.4);
    for (let j = 0; j < 33; j++) {
      const h = 55 + 135 * Math.pow(Math.sin(j * 3.54), 4);
      p(`M${58 + j * 12} 270v-${h}h6v${h}Z`, 0.5, j % 5 ? a : b, 0.75);
    }
    p('M50 183H120L145 142 177 198 210 48 245 250 270 156 305 190 340 115 374 183H452', 3);
  }

  return els;
}

export const ProjectArtwork: React.FC<ProjectArtworkProps> = ({ slug }) => {
  const artIndex = SLUG_TO_ART_INDEX[slug] ?? 3;
  const elements = useMemo(() => buildArtElements(artIndex), [artIndex]);

  return (
    <svg aria-hidden="true" viewBox="0 0 500 350" stroke="#bdfcd8" strokeLinejoin="round" fill="none">
      {elements}
    </svg>
  );
};
