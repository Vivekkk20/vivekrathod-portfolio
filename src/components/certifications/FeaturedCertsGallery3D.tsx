import React, { useState, useRef, useCallback } from 'react';
import { Certificate } from '../../types';

interface FeaturedCertsGallery3DProps {
  certificates: Certificate[];
  thumbnails: Record<string, string>;
  onSelectCertificate: (cert: Certificate) => void;
}

const CERT_DIMENSIONS: Record<string, { width: number; height: number }> = {
  'cwl-csf': { width: 1600, height: 1131 },
  'cuh-ai-cyber-conclave': { width: 1280, height: 905 },
  'mastercard-cyber': { width: 1600, height: 1131 },
  'thm-aoc-2023': { width: 1600, height: 973 },
  'cyber-ninja-bootcamp': { width: 2000, height: 1414 },
};

function getCircularOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export const FeaturedCertsGallery3D: React.FC<FeaturedCertsGallery3DProps> = ({
  certificates,
  thumbnails,
  onSelectCertificate,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragDelta, setDragDelta] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const pointerStartRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const didSwipeRef = useRef(false);
  const total = certificates.length;

  const goTo = useCallback(
    (idx: number) => {
      if (!total) return;
      setActiveIndex(((idx % total) + total) % total);
    },
    [total]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(activeIndex + 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(total - 1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    didSwipeRef.current = false;
    pointerStartRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    setIsDragging(true);
    setDragDelta(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      setDragDelta(Math.max(-140, Math.min(140, dx)));
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    pointerStartRef.current = null;
    setIsDragging(false);
    setDragDelta(0);

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      goTo(activeIndex + (dx < 0 ? 1 : -1));
    }
  };

  const activeCert = certificates[activeIndex];
  if (!activeCert) return null;

  return (
    <div
      className="st-cert-gallery-3d"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured Certificates 3D Gallery"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div
        className={`st-cert-stage${isDragging ? ' is-dragging' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        style={
          {
            '--drag-x': `${dragDelta}px`,
          } as React.CSSProperties
        }
      >
        {certificates.map((cert, idx) => {
          const offset = getCircularOffset(idx, activeIndex, total);
          const absOffset = Math.abs(offset);
          const isCenter = offset === 0;
          const dims = CERT_DIMENSIONS[cert.id] || { width: 1600, height: 1131 };
          const thumb = thumbnails[cert.id] || cert.originalFile || '';

          return (
            <button
              key={cert.id}
              type="button"
              className={`st-cert-card-3d${isCenter ? ' is-center' : ''}`}
              data-offset={offset}
              aria-current={isCenter ? 'true' : undefined}
              aria-label={
                isCenter
                  ? `View full certificate: ${cert.title}`
                  : `Focus certificate: ${cert.title}`
              }
              style={{ zIndex: 10 - absOffset }}
              onClick={() => {
                if (didSwipeRef.current) {
                  didSwipeRef.current = false;
                  return;
                }
                if (isCenter) {
                  onSelectCertificate(cert);
                } else {
                  goTo(idx);
                }
              }}
            >
              <span className="st-cert-glass-frame">
                <img
                  src={thumb}
                  alt={cert.title}
                  width={dims.width}
                  height={dims.height}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable={false}
                />
                {isCenter && (
                  <span className="st-cert-inspect-badge" aria-hidden="true">
                    ⤢
                  </span>
                )}
              </span>
              <span className="st-cert-reflection" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <div className="st-cert-active-meta" aria-live="polite">
        <small className="st-mono">
          {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} ·{' '}
          {activeCert.issueDate}
        </small>
        <h3 className="st-serif">{activeCert.title}</h3>
        <p className="st-cert-issuer">{activeCert.issuer}</p>
        <div className="st-cert-meta-actions">
          <button
            type="button"
            className="st-btn st-solid"
            onClick={() => onSelectCertificate(activeCert)}
          >
            View Certificate <span>⤢</span>
          </button>
        </div>
      </div>

      <div className="st-cert-controls">
        <button
          type="button"
          className="st-round"
          onClick={() => goTo(activeIndex - 1)}
          aria-label="Previous certificate"
        >
          ←
        </button>

        <div className="st-cert-dots" role="tablist" aria-label="Choose featured certificate">
          {certificates.map((cert, idx) => (
            <button
              key={cert.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Certificate ${idx + 1}: ${cert.title}`}
              className={`st-cert-dot${idx === activeIndex ? ' is-active' : ''}`}
              onClick={() => goTo(idx)}
            />
          ))}
        </div>

        <button
          type="button"
          className="st-round"
          onClick={() => goTo(activeIndex + 1)}
          aria-label="Next certificate"
        >
          →
        </button>
      </div>
    </div>
  );
};
