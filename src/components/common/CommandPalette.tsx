import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PROJECTS_DATA,
  CERTIFICATES_DATA,
  SKILL_CATEGORIES,
  PERSONAL_INFO,
} from '../../data/portfolioData';
import { useThemeIntro } from '../../context/ThemeIntroContext';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Page' | 'Project' | 'Certificate' | 'Skill' | 'Action';
  url: string;
  isExternal?: boolean;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { replayIntro } = useThemeIntro();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      document.body.style.overflow = 'hidden';
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const allItems: SearchItem[] = useMemo(
    () => [
      { id: 'p-home', title: 'Home', subtitle: 'Portfolio Overview & Hero', category: 'Page', url: '/' },
      { id: 'p-about', title: 'About', subtitle: 'Biography & Focus Areas', category: 'Page', url: '/about' },
      { id: 'p-projects', title: 'Projects', subtitle: `${PROJECTS_DATA.length} Projects & Case Studies`, category: 'Page', url: '/projects' },
      { id: 'p-skills', title: 'Expertise', subtitle: '4 Categories of Technical Skills', category: 'Page', url: '/expertise' },
      { id: 'p-exp', title: 'Experience', subtitle: 'Bits and Bytes Services', category: 'Page', url: '/experience' },
      { id: 'p-edu', title: 'Education', subtitle: 'SPPU B.Sc. (Cyber and Digital Science)', category: 'Page', url: '/education' },
      { id: 'p-certs', title: 'Certifications', subtitle: `All ${CERTIFICATES_DATA.length} Verified Credentials`, category: 'Page', url: '/certifications' },
      { id: 'p-contact', title: 'Contact', subtitle: "Have an idea or opportunity? Let's connect.", category: 'Page', url: '/contact' },

      ...PROJECTS_DATA.map((p) => ({
        id: `proj-${p.id}`,
        title: p.title,
        subtitle: `${p.subCategory} · ${p.status}`,
        category: 'Project' as const,
        url: `/projects/${p.slug}`,
      })),

      ...CERTIFICATES_DATA.map((c) => ({
        id: `cert-${c.id}`,
        title: c.title,
        subtitle: `${c.issuer} (${c.category})`,
        category: 'Certificate' as const,
        url: `/certifications#${c.id}`,
      })),

      ...SKILL_CATEGORIES.flatMap((cat) =>
        cat.skills.map((s) => ({
          id: `sk-${cat.id}-${s.name.replace(/\s+/g, '-').toLowerCase()}`,
          title: s.name,
          subtitle: `${cat.title} · ${s.status}`,
          category: 'Skill' as const,
          url: `/expertise?cat=${cat.id}&q=${encodeURIComponent(s.name)}`,
        }))
      ),

      { id: 'act-resume', title: 'Download Resume', subtitle: 'Vivek_Rathod_Resume.pdf', category: 'Action', url: '/resume.pdf', isExternal: true },
      { id: 'act-email', title: 'Email Vivek Rathod', subtitle: PERSONAL_INFO.email, category: 'Action', url: `mailto:${PERSONAL_INFO.email}`, isExternal: true },
      { id: 'act-github', title: 'GitHub Profile', subtitle: PERSONAL_INFO.githubUrl, category: 'Action', url: PERSONAL_INFO.githubUrl, isExternal: true },
      { id: 'act-linkedin', title: 'LinkedIn Profile', subtitle: PERSONAL_INFO.linkedinUrl, category: 'Action', url: PERSONAL_INFO.linkedinUrl, isExternal: true },
      { id: 'act-tryhackme', title: 'TryHackMe Profile', subtitle: PERSONAL_INFO.tryhackmeUser, category: 'Action', url: PERSONAL_INFO.tryhackmeUrl, isExternal: true },
      { id: 'act-hackthebox', title: 'Hack The Box Profile', subtitle: PERSONAL_INFO.hacktheboxUser, category: 'Action', url: PERSONAL_INFO.hacktheboxUrl, isExternal: true },
    ],
    []
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 8);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [allItems, query]);

  const handleSelect = (item: SearchItem) => {
    onClose();
    if (item.isExternal) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    } else {
      navigate(item.url);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < filteredItems.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredItems.length - 1));
      } else if (e.key === 'Enter' && filteredItems[selectedIndex]) {
        e.preventDefault();
        handleSelect(filteredItems[selectedIndex]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!isOpen) return null;

  return (
    <div
      className="st-dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Vivek Rathod Menu and Search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="st-dialog">
        <div className="st-row">
          <small>Vivek Rathod / Menu</small>
          <button
            type="button"
            className="st-round"
            onClick={onClose}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          placeholder="Search"
          aria-label="Search portfolio"
        />

        <nav className="st-menu-nav" aria-label="Portfolio navigation">
          {filteredItems.length === 0 ? (
            <div className="st-menu-empty">No matches</div>
          ) : (
            filteredItems.map((item, i) => (
              <button
                key={item.id}
                type="button"
                className={`st-menu-item ${i === selectedIndex ? 'is-active' : ''}`}
                onMouseEnter={() => setSelectedIndex(i)}
                onClick={() => handleSelect(item)}
              >
                <small>{String(i + 1).padStart(2, '0')}</small>
                <span className="st-menu-title">
                  {item.title}
                  {query.trim() && (
                    <em className="st-menu-sub">{item.category} · {item.subtitle}</em>
                  )}
                </span>
                <span className="st-menu-arrow">↗</span>
              </button>
            ))
          )}
        </nav>

        <button
          type="button"
          className="st-link st-replay"
          onClick={() => {
            onClose();
            replayIntro();
          }}
        >
          ▷ Replay intro
        </button>
      </div>
    </div>
  );
};
