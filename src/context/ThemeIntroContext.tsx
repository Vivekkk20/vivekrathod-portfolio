import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface ThemeIntroContextValue {
  isNight: boolean;
  toggleTheme: () => void;
  introOpen: boolean;
  setIntroOpen: (open: boolean) => void;
  replayCount: number;
  replayIntro: () => void;
}

const ThemeIntroContext = createContext<ThemeIntroContextValue | null>(null);

export const ThemeIntroProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isNight, setIsNight] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);
  const [replayCount, setReplayCount] = useState(0);

  // Hydrate persisted theme preference after mount to keep SSR/prerender HTML consistent
  useEffect(() => {
    try {
      const saved = localStorage.getItem('vr-night');
      if (saved === 'on') {
        setIsNight(true);
        document.body.classList.add('night');
        document.documentElement.classList.add('night');
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  useEffect(() => {
    document.body.classList.toggle('night', isNight);
    document.documentElement.classList.toggle('night', isNight);
  }, [isNight]);

  const toggleTheme = useCallback(() => {
    setIsNight((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('vr-night', next ? 'on' : 'off');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const replayIntro = useCallback(() => {
    setReplayCount((c) => c + 1);
  }, []);

  return (
    <ThemeIntroContext.Provider
      value={{ isNight, toggleTheme, introOpen, setIntroOpen, replayCount, replayIntro }}
    >
      {children}
    </ThemeIntroContext.Provider>
  );
};

export function useThemeIntro(): ThemeIntroContextValue {
  const ctx = useContext(ThemeIntroContext);
  if (!ctx) {
    throw new Error('useThemeIntro must be used within ThemeIntroProvider');
  }
  return ctx;
}
