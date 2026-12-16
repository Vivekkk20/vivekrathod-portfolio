import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Mail, MapPin, ArrowUpRight } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './Icons';
import { PERSONAL_INFO } from '../../data/portfolioData';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-surface-100 border-t border-border mt-20 pt-16 pb-12 text-navy relative overflow-hidden">
      {/* Subtle top gradient accent */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-electric via-cyan-accent to-blue-electric" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-border">
          {/* Col 1 & 2: Brand & Positioning */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-electric to-navy flex items-center justify-center text-white shadow-md shadow-blue-electric/20">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-navy tracking-tight uppercase">
                  {PERSONAL_INFO.name}
                </h3>
                <p className="text-xs text-text-muted font-medium">
                  {PERSONAL_INFO.title} · {PERSONAL_INFO.headline}
                </p>
              </div>
            </div>

            <p className="text-sm text-text-muted leading-relaxed max-w-sm">
              &ldquo;{PERSONAL_INFO.tagline}&rdquo;
            </p>

            <div className="flex items-center gap-2 pt-1 text-xs text-text-muted">
              <MapPin className="w-3.5 h-3.5 text-blue-electric flex-shrink-0" />
              <span>{PERSONAL_INFO.location}</span>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <a
                href={PERSONAL_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-white border border-border flex items-center justify-center text-navy hover:text-blue-electric hover:border-blue-electric/40 transition-colors shadow-xs"
                title="GitHub Profile"
                aria-label="Vivek Rathod on GitHub"
              >
                <GithubIcon className="w-4 h-4" />
              </a>
              <a
                href={PERSONAL_INFO.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-white border border-border flex items-center justify-center text-navy hover:text-blue-electric hover:border-blue-electric/40 transition-colors shadow-xs"
                title="LinkedIn Profile"
                aria-label="Vivek Rathod on LinkedIn"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${PERSONAL_INFO.email}`}
                className="w-9 h-9 rounded-xl bg-white border border-border flex items-center justify-center text-navy hover:text-blue-electric hover:border-blue-electric/40 transition-colors shadow-xs"
                title="Send Email"
                aria-label="Email Vivek Rathod at vr6011171@gmail.com"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href={PERSONAL_INFO.tryhackmeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-xl bg-white border border-border text-navy hover:text-blue-electric hover:border-blue-electric/40 transition-colors shadow-xs text-xs font-mono font-semibold"
                title="TryHackMe Profile"
                aria-label="Vivek Rathod on TryHackMe"
              >
                THM
              </a>
            </div>
          </div>

          {/* Col 3: Portfolio Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-navy mb-4">
              Explore Portfolio
            </h4>
            <ul className="space-y-2.5 text-xs text-text-muted font-medium">
              <li>
                <Link to="/about" className="hover:text-blue-electric transition-colors">
                  About &amp; Biography
                </Link>
              </li>
              <li>
                <Link to="/expertise" className="hover:text-blue-electric transition-colors">
                  Interactive Skills
                </Link>
              </li>
              <li>
                <Link to="/experience" className="hover:text-blue-electric transition-colors">
                  Internship &amp; Experience
                </Link>
              </li>
              <li>
                <Link to="/education" className="hover:text-blue-electric transition-colors">
                  Education &amp; Roadmap
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-blue-electric transition-colors">
                  All 7 Projects
                </Link>
              </li>
              <li>
                <a
                  href="/resume.pdf"
                  download="Vivek_Rathod_Resume.pdf"
                  className="hover:text-blue-electric transition-colors text-blue-electric font-semibold flex items-center gap-1"
                >
                  Download Resume (PDF)
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Credentials & Profiles */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-navy mb-4">
              Credentials &amp; Profiles
            </h4>
            <ul className="space-y-2.5 text-xs text-text-muted font-medium">
              <li>
                <Link to="/certifications" className="hover:text-blue-electric transition-colors">
                  Certifications Gallery
                </Link>
              </li>
              <li>
                <a
                  href={PERSONAL_INFO.tryhackmeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-electric transition-colors flex items-center gap-1"
                >
                  TryHackMe ({PERSONAL_INFO.tryhackmeUser}) <ArrowUpRight className="w-3 h-3 text-text-muted" />
                </a>
              </li>
              <li>
                <a
                  href={PERSONAL_INFO.hacktheboxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-electric transition-colors flex items-center gap-1"
                >
                  Hack The Box ({PERSONAL_INFO.hacktheboxUser}) <ArrowUpRight className="w-3 h-3 text-text-muted" />
                </a>
              </li>
              <li>
                <Link to="/contact" className="hover:text-blue-electric transition-colors">
                  Contact &amp; Connect
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Projects Direct Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-navy mb-4">
              Projects
            </h4>
            <ul className="space-y-2.5 text-xs text-text-muted font-medium">
              <li>
                <Link to="/projects/stegovault" className="hover:text-blue-electric transition-colors flex items-center gap-1">
                  StegoVault <ArrowUpRight className="w-3 h-3 text-text-muted" />
                </Link>
              </li>
              <li>
                <Link to="/projects/securevault" className="hover:text-blue-electric transition-colors flex items-center gap-1">
                  SecureVault <ArrowUpRight className="w-3 h-3 text-text-muted" />
                </Link>
              </li>
              <li>
                <Link to="/projects/file-integrity-checker" className="hover:text-blue-electric transition-colors flex items-center gap-1">
                  File Integrity Checker <ArrowUpRight className="w-3 h-3 text-text-muted" />
                </Link>
              </li>
              <li>
                <Link to="/projects/netguard-vulnerability-scanner" className="hover:text-blue-electric transition-colors flex items-center gap-1">
                  NetGuard Scanner <ArrowUpRight className="w-3 h-3 text-text-muted" />
                </Link>
              </li>
              <li>
                <Link to="/projects/smartpark-management-dashboard" className="hover:text-blue-electric transition-colors flex items-center gap-1">
                  SmartPark 3D <ArrowUpRight className="w-3 h-3 text-text-muted" />
                </Link>
              </li>
              <li>
                <Link to="/projects/ai-cybersecurity-learning-ctf-platform" className="hover:text-blue-electric transition-colors flex items-center gap-1">
                  CYBERSEC AI <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 px-1 rounded">Dev</span>
                </Link>
              </li>
              <li>
                <Link to="/projects/windows-login-log-analyzer" className="hover:text-blue-electric transition-colors flex items-center gap-1">
                  Windows Login Log Analyzer <ArrowUpRight className="w-3 h-3 text-text-muted" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <p>
            &copy; {currentYear}{' '}
            <Link to="/" className="hover:text-blue-electric transition-colors">
              {PERSONAL_INFO.name}
            </Link>
            . All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
