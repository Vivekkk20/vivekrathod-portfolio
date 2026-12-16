import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Layers,
  Award,
  Cpu,
  Shield,
  Terminal,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import {
  PROJECTS_DATA,
  CERTIFICATES_DATA,
  SKILL_CATEGORIES,
  PERSONAL_INFO,
} from '../../data/portfolioData';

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
  const resultsRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Build searchable index
  const allItems: SearchItem[] = useMemo(() => {
    const items: SearchItem[] = [
      // Primary Pages
      { id: 'p-home', title: 'Home', subtitle: 'Portfolio Overview & Hero', category: 'Page', url: '/' },
      { id: 'p-about', title: 'About Vivek Rathod', subtitle: 'Biography & Focus Areas', category: 'Page', url: '/about' },
      { id: 'p-skills', title: 'Interactive Expertise', subtitle: '4 Categories of Technical Skills', category: 'Page', url: '/expertise' },
      { id: 'p-exp', title: 'Experience & Internship', subtitle: 'Bits and Bytes Services', category: 'Page', url: '/experience' },
      { id: 'p-edu', title: 'Education & Roadmap', subtitle: 'SPPU B.Sc. (Cyber and Digital Science)', category: 'Page', url: '/education' },
      { id: 'p-projects', title: 'All Projects Gallery', subtitle: `${PROJECTS_DATA.length} Full Projects & Case Studies`, category: 'Page', url: '/projects' },
      { id: 'p-certs', title: 'Certifications Gallery', subtitle: `All ${CERTIFICATES_DATA.length} Verified Credentials`, category: 'Page', url: '/certifications' },
      { id: 'p-contact', title: 'Contact Vivek', subtitle: "Have an idea or opportunity? Let's connect.", category: 'Page', url: '/contact' },

      // Projects
      ...PROJECTS_DATA.map((p) => ({
        id: `proj-${p.id}`,
        title: p.title,
        subtitle: `${p.subCategory} · ${p.status}`,
        category: 'Project' as const,
        url: `/projects/${p.slug}`,
      })),

      // Featured Certs
      ...CERTIFICATES_DATA.map((c) => ({
        id: `cert-${c.id}`,
        title: c.title,
        subtitle: `${c.issuer} (${c.category})`,
        category: 'Certificate' as const,
        url: `/certifications#${c.id}`,
      })),

      // Skills
      ...SKILL_CATEGORIES.flatMap((cat) =>
        cat.skills.map((s) => ({
          id: `sk-${s.name.replace(/\s+/g, '-').toLowerCase()}`,
          title: s.name,
          subtitle: `${cat.title} [Status: ${s.status}]`,
          category: 'Skill' as const,
          url: `/expertise?cat=${cat.id}&q=${encodeURIComponent(s.name)}`,
        }))
      ),

      // Actions
      { id: 'act-resume', title: 'Download Resume', subtitle: 'Vivek_Rathod_Resume.pdf', category: 'Action', url: '/resume.pdf', isExternal: true },
      { id: 'act-view-resume', title: 'View Resume (PDF)', subtitle: 'Open original PDF in browser tab', category: 'Action', url: '/resume.pdf', isExternal: true },
      { id: 'act-email', title: 'Email Vivek Rathod', subtitle: PERSONAL_INFO.email, category: 'Action', url: `mailto:${PERSONAL_INFO.email}`, isExternal: true },
      { id: 'act-github', title: 'GitHub Profile', subtitle: PERSONAL_INFO.githubUrl, category: 'Action', url: PERSONAL_INFO.githubUrl, isExternal: true },
      { id: 'act-linkedin', title: 'LinkedIn Profile', subtitle: PERSONAL_INFO.linkedinUrl, category: 'Action', url: PERSONAL_INFO.linkedinUrl, isExternal: true },
      { id: 'act-tryhackme', title: 'TryHackMe Profile', subtitle: PERSONAL_INFO.tryhackmeUser, category: 'Action', url: PERSONAL_INFO.tryhackmeUrl, isExternal: true },
      { id: 'act-hackthebox', title: 'Hack The Box Profile', subtitle: PERSONAL_INFO.hacktheboxUser, category: 'Action', url: PERSONAL_INFO.hacktheboxUrl, isExternal: true },
    ];
    return items;
  }, []);

  // Filter items based on query
  const filteredItems = useMemo(() => {
    if (!query.trim()) {
      return allItems.slice(0, 8); // Top default suggestions
    }
    const q = query.toLowerCase();
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [allItems, query]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < filteredItems.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredItems.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          handleSelect(filteredItems[selectedIndex]);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex]);

  const handleSelect = (item: SearchItem) => {
    onClose();
    if (item.isExternal) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    } else {
      navigate(item.url);
    }
  };

  if (!isOpen) return null;

  const categoryIcons = {
    Page: Shield,
    Project: Layers,
    Certificate: Award,
    Skill: Cpu,
    Action: Terminal,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-navy/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Palette Container */}
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-[0_25px_60px_-15px_rgba(15,23,42,0.25)] border border-border overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-border bg-surface-50">
          <Search className="w-5 h-5 text-blue-electric flex-shrink-0 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search projects, skills, certificates, pages..."
            className="w-full bg-transparent text-navy placeholder:text-text-muted focus:outline-none text-sm font-medium"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-text-muted hover:text-navy rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[11px] font-mono text-text-muted bg-white border border-border rounded-md shadow-2xs">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div ref={resultsRef} className="max-h-96 overflow-y-auto p-2 divide-y divide-border/40">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center">
              <Search className="w-8 h-8 text-text-muted/40 mx-auto mb-2" />
              <p className="text-sm font-medium text-navy">No matching results found</p>
              <p className="text-xs text-text-muted mt-1">
                Try searching for &quot;StegoVault&quot;, &quot;SOC&quot;, &quot;Deloitte&quot;, &quot;SQLi&quot; or &quot;Linux&quot;
              </p>
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const Icon = categoryIcons[item.category] || Shield;
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-blue-50/80 text-blue-electric border border-blue-200/80 shadow-xs'
                      : 'hover:bg-surface-100 text-navy'
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isSelected
                          ? 'bg-blue-electric text-white'
                          : 'bg-surface-200 text-text-muted'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-semibold text-navy flex items-center gap-2 truncate">
                        {item.title}
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-surface-200 text-text-muted font-normal uppercase">
                          {item.category}
                        </span>
                      </div>
                      <div className="text-[11px] text-text-muted truncate">{item.subtitle}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                    {item.isExternal ? (
                      <ExternalLink className="w-3.5 h-3.5 text-text-muted" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 text-text-muted" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 bg-surface-100 border-t border-border flex items-center justify-between text-[11px] text-text-muted">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 bg-white border border-border rounded font-mono text-[10px]">↑</kbd>{' '}
              <kbd className="px-1.5 py-0.5 bg-white border border-border rounded font-mono text-[10px]">↓</kbd> navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 bg-white border border-border rounded font-mono text-[10px]">↵</kbd> select
            </span>
          </div>
          <span>Vivek Rathod Portfolio 2.0</span>
        </div>
      </div>
    </div>
  );
};
