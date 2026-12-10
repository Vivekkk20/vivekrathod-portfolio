import React, { useEffect, useRef, useState, useCallback } from 'react';

export const HeroPortrait3D: React.FC = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 32 });
  const [isHovered, setIsHovered] = useState(false);
  const [enableParallax, setEnableParallax] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const wideViewport = window.matchMedia('(min-width: 1024px)').matches;

    setEnableParallax(!reducedMotion && finePointer && wideViewport);
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!enableParallax || !stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

      setTilt({
        rotateX: -ny * 3,
        rotateY: nx * 3,
        glowX: 50 + nx * 16,
        glowY: 32 + ny * 16,
      });
    },
    [enableParallax]
  );

  const handleMouseEnter = () => {
    if (enableParallax) setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 32 });
  };

  return (
    <div className="relative w-full max-w-[290px] sm:max-w-[340px] lg:max-w-[385px] mx-auto my-2">
      {/* Soft Subtle Blue Ambient Glow Behind Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 sm:-inset-8 rounded-2xl blur-2xl"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(0, 102, 255, 0.11) 0%, rgba(0, 210, 255, 0.05) 45%, transparent 74%)',
        }}
      />

      {/* 3D Perspective Editorial Portrait Stage */}
      <div
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{ perspective: '1200px' }}
        className="relative"
      >
        <div
          style={{
            transformStyle: 'preserve-3d',
            scale: isHovered && enableParallax ? '1.01' : '1',
            transform: enableParallax
              ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`
              : 'translateZ(0)',
            transition: isHovered
              ? 'transform 0.16s ease-out, scale 0.25s ease-out'
              : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), scale 0.4s ease-out',
          }}
          className="relative"
        >
          {/* Back Layered Offset Frame for Subtle 3D Depth */}
          <div
            aria-hidden="true"
            style={{ transform: 'translateZ(-18px) translate3d(10px, 10px, 0)' }}
            className="hidden sm:block absolute inset-0 rounded-[4px] bg-[#EFF4FB] border border-navy/25 shadow-sm"
          >
            <div className="absolute inset-x-0 top-0 h-[2px] bg-blue-electric/35" />
          </div>

          {/* Primary Off-White Editorial Portrait Frame with Thin Dark Border */}
          <div
            style={{ transform: 'translateZ(8px)' }}
            className="relative rounded-[3px] bg-[#F8FAFD] border border-navy/85 p-3.5 sm:p-4 shadow-[0_24px_48px_-14px_rgba(11,25,44,0.18),0_6px_16px_-4px_rgba(0,102,255,0.08)]"
          >
            {/* Four Precise Technical Corner Brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[5px] -left-[5px] w-3.5 h-3.5 border-t-2 border-l-2 border-navy"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[5px] -right-[5px] w-3.5 h-3.5 border-t-2 border-r-2 border-blue-electric"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[5px] -left-[5px] w-3.5 h-3.5 border-b-2 border-l-2 border-blue-electric"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[5px] -right-[5px] w-3.5 h-3.5 border-b-2 border-r-2 border-navy"
            />

            {/* Top Editorial Frame Header */}
            <div className="pb-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 bg-blue-electric shrink-0"
                />
                <span className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-navy truncate">
                  VIVEK RATHOD / CYBERSECURITY
                </span>
              </div>
              <span
                aria-hidden="true"
                className="w-5 h-[1.5px] bg-blue-electric/65 shrink-0"
              />
            </div>

            {/* Sharp Rectangular Photograph Window */}
            <div className="relative border border-navy/25 bg-surface-100 overflow-hidden aspect-[5/6]">
              <picture>
                <source
                  srcSet="/images/vivek-portrait-480.webp 400w, /images/vivek-portrait.webp 800w"
                  sizes="(max-width: 640px) 290px, (max-width: 1024px) 340px, 385px"
                  type="image/webp"
                />
                <img
                  src="/images/vivek-portrait.jpg"
                  alt="Vivek Rathod — Cybersecurity Student and B.Sc. (Cyber and Digital Science) Undergraduate"
                  width={800}
                  height={800}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover object-top select-none"
                />
              </picture>

              {/* Restrained Specular Edge Highlight on Desktop Hover */}
              {enableParallax && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: isHovered ? 0.32 : 0,
                    background: `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(255, 255, 255, 0.22) 0%, transparent 55%)`,
                  }}
                />
              )}
            </div>

            {/* Bottom Editorial Frame Footer */}
            <div className="pt-2.5 flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-navy/85">
                NASHIK, INDIA
              </span>
              <div aria-hidden="true" className="flex items-center gap-1.5 shrink-0">
                <span className="w-6 h-[1.5px] bg-navy/25" />
                <span className="w-1.5 h-1.5 border border-blue-electric bg-blue-electric/15" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
