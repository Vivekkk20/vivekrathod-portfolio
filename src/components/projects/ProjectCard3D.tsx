import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProjectArtwork } from './ProjectArtwork';

interface ProjectCard3DProps {
  slug: string;
  title: string;
}

const MAX_TILT_DEG = 10;

export const ProjectCard3D: React.FC<ProjectCard3DProps> = ({ slug, title }) => {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const rafRef = useRef<number | null>(null);
  const [isInteracting, setIsInteracting] = useState(false);

  const resetTilt = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsInteracting(false);
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
    el.style.setProperty('--glare-x', '50%');
    el.style.setProperty('--glare-y', '50%');
    el.style.setProperty('--glare-opacity', '0');
    el.style.setProperty('--shadow-x', '0px');
    el.style.setProperty('--shadow-y', '20px');
  }, []);

  useEffect(() => {
    resetTilt();
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [slug, resetTilt]);

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = cardRef.current;
    if (!el) return;

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
      const py = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);

      const rotateY = (px - 0.5) * 2 * MAX_TILT_DEG;
      const rotateX = (0.5 - py) * 2 * MAX_TILT_DEG;
      const shadowX = -(px - 0.5) * 22;
      const shadowY = 18 - (py - 0.5) * 14;

      if (!isInteracting) setIsInteracting(true);
      el.style.setProperty('--tilt-x', `${rotateX.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${rotateY.toFixed(2)}deg`);
      el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
      el.style.setProperty('--glare-opacity', '0.26');
      el.style.setProperty('--shadow-x', `${shadowX.toFixed(1)}px`);
      el.style.setProperty('--shadow-y', `${shadowY.toFixed(1)}px`);
    });
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setIsInteracting(true);
  };

  const handlePointerLeave = () => {
    resetTilt();
  };

  return (
    <div className="st-project-stage">
      <Link
        ref={cardRef}
        className={`st-artwork st-artwork-3d st-enter${isInteracting ? ' is-tilting' : ''}`}
        to={`/projects/${slug}`}
        aria-label={`Open ${title} case study`}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onBlur={resetTilt}
      >
        <span className="st-artwork-bg" aria-hidden="true" />
        <span className="st-artwork-layer">
          <ProjectArtwork slug={slug} />
        </span>
        <span className="st-artwork-glare" aria-hidden="true" />
        <span className="st-artwork-corner-tl" aria-hidden="true">+</span>
        <span className="st-artwork-corner-br" aria-hidden="true">↗</span>
      </Link>
    </div>
  );
};
