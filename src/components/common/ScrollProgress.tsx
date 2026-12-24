import React, { useEffect, useState } from 'react';

export const ScrollProgress: React.FC = () => {
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const top = window.scrollY;
      const denom = document.documentElement.scrollHeight - window.innerHeight;
      setScale(denom > 0 ? Math.max(0, Math.min(1, top / denom)) : 0);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      className="st-progress"
      style={{ transform: `scaleX(${scale})` }}
      aria-hidden="true"
    />
  );
};
