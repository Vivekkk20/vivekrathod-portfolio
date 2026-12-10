import React, { useRef, useState, useCallback } from 'react';
import { cn } from '../../lib/utils';

export interface Card3DProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  tiltIntensity?: number;
  elevateOnHover?: boolean;
  glowEffect?: boolean;
  className?: string;
  badge?: string;
  badgeVariant?: 'primary' | 'cyan' | 'neutral' | 'success';
}

export const Card3D: React.FC<Card3DProps> = ({
  children,
  tiltIntensity = 8,
  elevateOnHover = true,
  glowEffect = true,
  className,
  badge,
  badgeVariant = 'primary',
  ...props
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Calculate tilt angles: rotateX is based on vertical offset, rotateY is based on horizontal offset
      const rotateX = ((centerY - y) / centerY) * tiltIntensity;
      const rotateY = ((x - centerX) / centerX) * tiltIntensity;

      setRotation({ x: rotateX, y: rotateY });
      setMousePos({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
    },
    [tiltIntensity]
  );

  const handleMouseEnter = () => setIsHovered(true);

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotation({ x: 0, y: 0 });
  };

  const badgeVariants = {
    primary: 'bg-blue-50 text-blue-electric border-blue-200',
    cyan: 'bg-cyan-50 text-[#0099b8] border-cyan-200',
    neutral: 'bg-surface-200 text-text-muted border-border',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  return (
    <div
      style={{ perspective: '1000px' }}
      className="h-full"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        style={{
          transform: isHovered
            ? `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) translateZ(10px)`
            : 'rotateX(0deg) rotateY(0deg) translateZ(0px)',
          transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.4s ease-out',
        }}
        className={cn(
          'relative rounded-2xl bg-white border border-border/80 shadow-[0_10px_30px_rgba(15,23,42,0.04)]',
          'transition-all duration-300 ease-out h-full overflow-hidden flex flex-col',
          elevateOnHover && 'hover:shadow-[0_22px_45px_-12px_rgba(0,102,255,0.12)] hover:border-blue-electric/40',
          className
        )}
        {...props}
      >
        {/* Subtle dynamic radial light on hover */}
        {glowEffect && isHovered && (
          <div
            className="pointer-events-none absolute inset-0 opacity-40 transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, rgba(0, 102, 255, 0.12) 0%, transparent 60%)`,
            }}
          />
        )}

        {/* Top subtle highlight line */}
        <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-blue-electric/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {badge && (
          <div className="absolute top-4 right-4 z-10">
            <span
              className={cn(
                'text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shadow-xs tracking-wider uppercase',
                badgeVariants[badgeVariant]
              )}
            >
              {badge}
            </span>
          </div>
        )}

        {children}
      </div>
    </div>
  );
};
