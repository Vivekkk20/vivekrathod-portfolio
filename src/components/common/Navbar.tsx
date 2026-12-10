import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Shield,
  Search,
  Menu,
  X,
  FileDown,
  Cpu,
  Award,
  Layers,
  Briefcase,
  GraduationCap,
  User,
} from 'lucide-react';
import { Button3D } from './Button3D';
import { cn } from '../../lib/utils';

interface NavbarProps {
  onOpenCommandPalette: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCommandPalette }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home',           path: '/',              icon: Shield },
    { name: 'About',          path: '/about',         icon: User },
    { name: 'Expertise',      path: '/expertise',     icon: Cpu },
    { name: 'Experience',     path: '/experience',    icon: Briefcase },
    { name: 'Education',      path: '/education',     icon: GraduationCap },
    { name: 'Projects',       path: '/projects',      icon: Layers },
    { name: 'Certifications', path: '/certifications',icon: Award },
    { name: 'Contact',        path: '/contact',       icon: Shield },
  ];

  const isLinkActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <header
        className={cn(
          'fixed top-0 inset-x-0 z-40 transition-all duration-300 select-none',
          isScrolled
            ? 'bg-white/90 backdrop-blur-md border-b border-border shadow-[0_4px_20px_rgba(15,23,42,0.03)] py-3'
            : 'bg-white/80 backdrop-blur-sm border-b border-border/50 py-4'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-electric rounded-lg"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-electric to-navy flex items-center justify-center text-white shadow-md shadow-blue-electric/20 group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-navy tracking-tight text-base sm:text-lg flex items-center gap-2">
                VIVEK RATHOD
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Active Learning" />
              </span>
              <span className="text-[11px] font-medium text-text-muted uppercase tracking-wider hidden sm:inline-block">
                Cybersecurity Portfolio
              </span>
            </div>
          </Link>

          {/* Desktop Navigation - Primary Links */}
          <nav aria-label="Primary Navigation" className="hidden xl:flex items-center gap-0.5 bg-surface-100/90 p-1 rounded-2xl border border-border/80 shadow-xs">
            {navLinks.map((link) => {
              const active = isLinkActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={cn(
                    'relative px-2.5 py-1 rounded-xl text-[11px] 2xl:text-xs 2xl:px-3 font-medium transition-all duration-150 flex items-center gap-1',
                    active
                      ? 'bg-white text-blue-electric font-semibold shadow-xs border border-border/60'
                      : 'text-text-muted hover:text-navy hover:bg-white/60'
                  )}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Action Tools & Triggers */}
          <div className="flex items-center gap-2.5">
            {/* Command Palette Trigger */}
            <button
              onClick={onOpenCommandPalette}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-100 hover:bg-surface-200 border border-border text-text-muted hover:text-navy text-xs font-medium transition-colors shadow-xs group"
              title="Search Portfolio (Ctrl + K)"
            >
              <Search className="w-3.5 h-3.5 text-text-muted group-hover:text-blue-electric transition-colors" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-white border border-border text-[10px] text-text-muted rounded-md font-mono">
                Ctrl K
              </kbd>
            </button>

            {/* Resume Button */}
            <Button3D
              variant="secondary"
              size="sm"
              icon={<FileDown className="w-3.5 h-3.5 text-blue-electric" />}
              href="/resume.pdf"
              download="Vivek_Rathod_Resume.pdf"
              className="hidden sm:inline-flex"
            >
              Resume
            </Button3D>

            {/* Contact CTA */}
            <Button3D
              variant="primary"
              size="sm"
              href="/contact"
              className="hidden lg:inline-flex"
            >
              Connect
            </Button3D>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-xl bg-surface-100 hover:bg-surface-200 border border-border text-navy transition-colors focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 xl:hidden pt-20 pb-6 px-4 bg-white/95 backdrop-blur-xl border-b border-border overflow-y-auto animate-in fade-in duration-200">
          <div className="max-w-md mx-auto space-y-4">
            <div className="p-3 bg-surface-100 rounded-2xl border border-border flex items-center justify-between">
              <span className="text-xs text-text-muted font-medium">Quick Command Search</span>
              <kbd
                onClick={onOpenCommandPalette}
                className="px-2.5 py-1 bg-white border border-border rounded-lg text-xs font-mono font-medium text-blue-electric cursor-pointer hover:bg-blue-50"
              >
                Ctrl + K
              </kbd>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((link) => {
                const IconComponent = link.icon;
                const active = isLinkActive(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'p-3 rounded-xl border flex items-center gap-2.5 transition-all',
                      active
                        ? 'bg-blue-50 border-blue-200 text-blue-electric font-semibold'
                        : 'bg-white border-border text-navy hover:bg-surface-100'
                    )}
                  >
                    <IconComponent className={cn('w-4 h-4', active ? 'text-blue-electric' : 'text-text-muted')} />
                    <span className="text-xs font-medium">{link.name}</span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <Button3D
                variant="primary"
                size="md"
                href="/contact"
                className="w-full"
                onClick={() => setMobileMenuOpen(false)}
              >
                Let&apos;s Connect
              </Button3D>
              <Button3D
                variant="secondary"
                size="md"
                icon={<FileDown className="w-4 h-4 text-blue-electric" />}
                href="/resume.pdf"
                download="Vivek_Rathod_Resume.pdf"
                className="w-full"
              >
                Download Resume
              </Button3D>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
