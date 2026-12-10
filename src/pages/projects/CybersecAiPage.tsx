import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Languages,
  Layers,
  Terminal,
  Construction,
} from 'lucide-react';
import { Card3D } from '../../components/common/Card3D';
import { PROJECTS_DATA } from '../../data/portfolioData';

export const CybersecAiPage: React.FC = () => {
  const project = PROJECTS_DATA.find((p) => p.slug === 'ai-cybersecurity-learning-ctf-platform')!;

  const plannedPillars = [
    {
      title: 'Contextual AI Learning Assistant',
      status: 'Planned Architecture',
      desc: 'An AI assistant trained on cybersecurity concepts that provides real-time conceptual guidance and debugging tips without giving away direct CTF flags.',
      icon: <Bot className="w-5 h-5 text-blue-electric" />,
    },
    {
      title: 'Multilingual Security Education',
      status: 'Research Phase',
      desc: 'Breaking language barriers for Indian students by explaining complex network and cryptographic concepts in English, Hindi, Marathi, and Hinglish.',
      icon: <Languages className="w-5 h-5 text-purple-600" />,
    },
    {
      title: 'Adaptive CTF Hint Engine',
      status: 'Design Phase',
      desc: 'Progressive, multi-tiered hints (Recon -> Enumerate -> Hypothesise -> Document) that coach students through challenge resolution instead of spoiling solutions.',
      icon: <Terminal className="w-5 h-5 text-emerald-600" />,
    },
    {
      title: 'Isolated Web-Sandbox Labs',
      status: 'Prototype Phase',
      desc: 'Lightweight browser-accessible containers allowing users to safely test command execution and web vulnerabilities in strict legal isolation.',
      icon: <Layers className="w-5 h-5 text-cyan-accent" />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 space-y-16">
      {/* Back button */}
      <div>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-blue-electric transition-colors"
        >
          ← Back to Projects Gallery
        </Link>
      </div>

      {/* Hero Header */}
      <div className="bg-white rounded-3xl border border-border shadow-lg p-6 sm:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold uppercase font-mono">
                {project.category} · {project.subCategory}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-mono font-bold flex items-center gap-1">
                <Construction className="w-3 h-3" />
                {project.status}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-navy tracking-tight mt-1">
              {project.title}
            </h1>
            <p className="text-xs text-text-muted font-mono font-semibold">
              Official Project Vision: {project.officialName}
            </p>
            <p className="text-sm sm:text-base text-blue-electric font-medium">
              {project.tagline}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold font-mono">
              In Active Prototyping
            </span>
          </div>
        </div>

        <p className="text-sm sm:text-base text-text-muted leading-relaxed">
          {project.fullDescription}
        </p>

        {/* In-Development Transparency Notice */}
        <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl text-xs text-amber-950 space-y-1">
          <strong className="block font-bold flex items-center gap-1.5 text-amber-900">
            <Construction className="w-4 h-4 text-amber-700" />
            Project Status Notice & Ethical Transparency:
          </strong>
          <p className="leading-relaxed">
            All capabilities described on this page represent planned features, architectural designs, and active prototypes. In keeping with my commitment to authentic reporting, no public code repository or production live demo has been claimed until testing is finalized.
          </p>
        </div>
      </div>

      {/* Planned Capabilities Grid */}
      <div className="space-y-6">
        <div>
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            PLANNED CAPABILITIES
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            Target Educational Capabilities
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {plannedPillars.map((pillar, idx) => (
            <Card3D key={idx} className="p-6 sm:p-7 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-surface-100 border border-border flex items-center justify-center shadow-xs">
                    {pillar.icon}
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-surface-100 text-text-muted text-[10px] font-mono font-semibold border border-border">
                    {pillar.status}
                  </span>
                </div>

                <h3 className="text-base font-bold text-navy">{pillar.title}</h3>
                <p className="text-xs text-text-muted leading-relaxed">{pillar.desc}</p>
              </div>

              <div className="pt-4 mt-4 border-t border-border/80 flex items-center gap-1.5 text-xs text-blue-electric font-semibold">
                <span>Phase 0{idx + 1} Milestone</span>
              </div>
            </Card3D>
          ))}
        </div>
      </div>

      {/* Multilingual Vision */}
      <div className="bg-surface-50 rounded-3xl border border-border p-6 sm:p-10 space-y-6">
        <div className="max-w-2xl">
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            REGIONAL ACCESSIBILITY
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            Democratizing Cybersecurity in Vernacular Languages
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-1 leading-relaxed">
            Many talented students across Maharashtra and India struggle with cybersecurity not because the concepts are out of reach, but because technical documentation is exclusively in dense English jargon.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-center">
          <div className="p-4 rounded-2xl bg-white border border-border shadow-xs">
            <span className="text-lg font-bold text-navy block">English</span>
            <span className="text-[11px] text-text-muted mt-0.5 block">Standard Technical</span>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-border shadow-xs">
            <span className="text-lg font-bold text-navy block">हिन्दी (Hindi)</span>
            <span className="text-[11px] text-text-muted mt-0.5 block">National Vernacular</span>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-border shadow-xs">
            <span className="text-lg font-bold text-navy block">मराठी (Marathi)</span>
            <span className="text-[11px] text-text-muted mt-0.5 block">Regional Native</span>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-border shadow-xs">
            <span className="text-lg font-bold text-navy block">Hinglish</span>
            <span className="text-[11px] text-text-muted mt-0.5 block">Conversational Code</span>
          </div>
        </div>
      </div>
    </div>
  );
};
