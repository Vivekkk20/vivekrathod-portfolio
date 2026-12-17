import React from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  FolderGit2,
  Terminal,
  Award,
  ArrowRight,
} from 'lucide-react';
import { INTERNSHIP_DATA, CERTIFICATES_DATA, PROJECTS_DATA } from '../data/portfolioData';
import { Card3D } from '../components/common/Card3D';

export const ExperiencePage: React.FC = () => {
  const beyondCards = [
    {
      title: 'Security projects',
      description: 'Steganography, integrity checking, scanning and web applications.',
      link: '/projects',
      icon: <FolderGit2 className="w-5 h-5 text-blue-electric" />,
      tag: `${PROJECTS_DATA.length} Projects`,
    },
    {
      title: 'Labs & CTF practice',
      description: 'TryHackMe, Hack The Box, PortSwigger Academy and DVWA.',
      link: '/about#learning-profiles',
      icon: <Terminal className="w-5 h-5 text-amber-500" />,
      tag: 'Self-Directed',
    },
    {
      title: 'Certifications',
      description: 'Job simulations and cybersecurity programmes.',
      link: '/certifications',
      icon: <Award className="w-5 h-5 text-purple-600" />,
      tag: `${CERTIFICATES_DATA.length} Credentials`,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 space-y-16">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-electric text-xs font-semibold tracking-wider uppercase">
          Professional experience
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-navy tracking-tight leading-tight">
          Applying security learning{' '}
          <span className="text-blue-electric">in a professional setting.</span>
        </h1>
        <p className="text-base text-text-muted leading-relaxed">
          Verified professional cybersecurity internship experience for Vivek Rathod at Bits and Bytes Services, focused on foundational systems security, network traffic analysis, and defensive monitoring alongside{' '}
          <Link to="/education" className="text-blue-electric font-medium hover:underline">
            B.Sc. (Cyber and Digital Science) studies at SPPU
          </Link>
          .{' '}
          <Link to="/about" className="text-blue-electric font-medium hover:underline">
            Read biography
          </Link>
          {' · '}
          <Link to="/expertise" className="text-blue-electric font-medium hover:underline">
            View technical expertise
          </Link>
        </p>
      </div>

      {/* Main Internship Information Card */}
      <div className="bg-white rounded-3xl border border-border shadow-lg p-6 sm:p-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-electric shadow-xs">
              <Briefcase className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase font-mono">
                  Active Internship · Current
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-navy mt-1">
                {INTERNSHIP_DATA.position}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted mt-0.5 font-medium">
                <span className="font-semibold text-blue-electric">{INTERNSHIP_DATA.company}</span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-text-muted" />
                  {INTERNSHIP_DATA.duration}
                </span>
                <span>·</span>
                <span>{INTERNSHIP_DATA.type}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Overview */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-navy font-mono">
            Role Overview
          </h3>
          <p className="text-sm text-text-muted leading-relaxed">
            {INTERNSHIP_DATA.overview}
          </p>
        </div>

        {/* Responsibilities & Applied Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
          {/* Responsibilities */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-navy font-mono">
              Core Responsibilities & Learning
            </h3>
            <div className="space-y-2.5 text-xs">
              {INTERNSHIP_DATA.learningOutcomes.map((outcome, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-surface-50 border border-border flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <span className="text-navy leading-snug">{outcome}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tools & Tech */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-navy font-mono">
              Skills & Tools
            </h3>
            <div className="flex flex-wrap gap-2">
              {INTERNSHIP_DATA.toolsAndTech.map((tool) => (
                <span
                  key={tool}
                  className="px-3 py-1.5 rounded-xl bg-surface-100 border border-border text-navy text-xs font-mono font-medium"
                >
                  {tool}
                </span>
              ))}
            </div>
            <div className="pt-4 border-t border-border mt-4">
              <p className="text-xs text-text-muted italic">
                * {INTERNSHIP_DATA.note}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Beyond the internship Section */}
      <div className="space-y-6 pt-6 border-t border-border">
        <div>
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            Beyond the internship
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            Where else I build skills.
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-xl">
            Hands-on practice that complements professional experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {beyondCards.map((card) => (
            <Link key={card.title} to={card.link} className="block group">
              <Card3D className="p-6 sm:p-7 h-full flex flex-col justify-between hover:border-blue-electric/40 transition-all">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-surface-100 border border-border flex items-center justify-center">
                      {card.icon}
                    </div>
                    <span className="text-[10px] font-mono font-bold text-text-muted uppercase">
                      {card.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-navy group-hover:text-blue-electric transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs text-text-muted mt-1.5 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-border/80 flex items-center text-xs font-semibold text-blue-electric gap-1.5">
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Card3D>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
