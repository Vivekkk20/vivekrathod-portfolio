import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

/**
 * Client-only Vercel Web Analytics and Speed Insights integration.
 * Defers mounting until after client hydration so static SSR prerendering stays pure.
 */
export const VercelTelemetry: React.FC = () => {
  const { pathname } = useLocation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <>
      <Analytics />
      <SpeedInsights route={pathname} />
    </>
  );
};
