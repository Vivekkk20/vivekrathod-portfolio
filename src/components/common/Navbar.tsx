import React from 'react';
import { Link } from 'react-router-dom';
import { useThemeIntro } from '../../context/ThemeIntroContext';
import { VrLogo } from './VrLogo';

interface NavbarProps {
  onOpenCommandPalette: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCommandPalette }) => {
  const { isNight, toggleTheme } = useThemeIntro();

  return (
    <header className="st-bar">
      <button
        type="button"
        className="st-menu st-mono st-actions"
        onClick={onOpenCommandPalette}
        aria-label="Open navigation"
      >
        <span>Menu</span>
      </button>

      <Link to="/" className="st-brand" aria-label="Vivek Rathod — Home">
        <VrLogo dataVrLogo />
        <span>VIVEK RATHOD</span>
      </Link>

      <div className="st-actions">
        <button
          type="button"
          className="st-search st-mono"
          onClick={onOpenCommandPalette}
          title="Search Portfolio (Ctrl + K)"
        >
          Search ⌘
        </button>
        <button
          type="button"
          className="st-round"
          id="mode"
          onClick={toggleTheme}
          aria-label="Switch colour theme"
          title={isNight ? 'Switch to Sage light theme' : 'Switch to Tide dark theme'}
        >
          {isNight ? '☀' : '☾'}
        </button>
        <a
          className="st-btn"
          href="/resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
        >
          Resume ↗
        </a>
      </div>
    </header>
  );
};
