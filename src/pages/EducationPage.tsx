import React from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  CheckCircle2,
  Target,
  ArrowRight,
  Info,
} from 'lucide-react';
import { PERSONAL_INFO, ROADMAP_STEPS, NEXT_OBJECTIVES } from '../data/portfolioData';
import { Card3D } from '../components/common/Card3D';

export const EducationPage: React.FC = () => {
  const statusBadgeStyles: Record<string, string> = {
    Foundation: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'In progress': 'bg-blue-50 text-blue-electric border-blue-200',
    'Learning objective': 'bg-purple-50 text-purple-700 border-purple-200',
    // Fallbacks if mapped differently
    Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Active Learning': 'bg-blue-50 text-blue-electric border-blue-200',
    'Future Objective': 'bg-purple-50 text-purple-700 border-purple-200',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 space-y-16">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-electric text-xs font-semibold tracking-wider uppercase">
          Education
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-navy tracking-tight leading-tight">
          Formal study,{' '}
          <span className="text-blue-electric">hands-on learning.</span>
        </h1>
        <p className="text-base text-text-muted leading-relaxed">
          Vivek Rathod is pursuing a {PERSONAL_INFO.degree} at {PERSONAL_INFO.college}, affiliated with {PERSONAL_INFO.university}, paired with practical study across networking, system administration, and security operations.{' '}
          <Link to="/about" className="text-blue-electric font-medium hover:underline">
            About Vivek Rathod
          </Link>
          {' · '}
          <Link to="/experience" className="text-blue-electric font-medium hover:underline">
            Industry Experience
          </Link>
          {' · '}
          <Link to="/expertise" className="text-blue-electric font-medium hover:underline">
            Technical Expertise
          </Link>
        </p>
      </div>

      {/* Main Degree Card */}
      <div className="space-y-6">
        <div>
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            Education timeline
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            Where I study.
          </h2>
        </div>

        <div className="bg-white rounded-3xl border border-border shadow-lg p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-electric shadow-xs">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase font-mono">
                  Degree Programme · Active
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-navy mt-1">
                  {PERSONAL_INFO.degree}
                </h3>
                <p className="text-xs sm:text-sm font-semibold text-blue-electric mt-0.5">
                  {PERSONAL_INFO.university}
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-xs text-text-muted block font-mono">Duration</span>
              <span className="text-sm font-bold text-navy font-mono">{PERSONAL_INFO.duration}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-navy leading-relaxed">
            <div>
              <span className="text-text-muted font-mono uppercase font-bold text-[10px] block mb-1">
                College & Department
              </span>
              <strong className="text-sm font-bold text-navy block">
                {PERSONAL_INFO.college}
              </strong>
              <p className="text-text-muted mt-2">
                Undergraduate study focusing on computational theory, digital electronics, network protocols, operating system architectures, and cybersecurity fundamentals.
              </p>
            </div>

            <div>
              <span className="text-text-muted font-mono uppercase font-bold text-[10px] block mb-1">
                Core Coursework & Competencies
              </span>
              <ul className="space-y-1.5 text-text-muted">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-electric shrink-0" /> Operating System Architectures & Linux Internals
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-electric shrink-0" /> Computer Networks, TCP/IP & Packet Routing
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-electric shrink-0" /> Cryptographic Mathematics & Data Integrity
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-electric shrink-0" /> Relational Database Management Systems & SQL
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Learning journey section (7-Step Roadmap) */}
      <div className="space-y-6 pt-4 border-t border-border">
        <div>
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            Learning journey
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            How the skills are being built.
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-xl">
            Foundations first, then practice. Goals are marked as objectives — not achievements.
          </p>
        </div>

        <div className="space-y-4">
          {ROADMAP_STEPS.map((step) => (
            <div
              key={step.step}
              className="bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-blue-electric/40 transition-colors"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 text-blue-electric font-mono font-bold text-xs flex items-center justify-center flex-shrink-0">
                    {step.step}
                  </span>
                  <h3 className="text-base font-bold text-navy">{step.title}</h3>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      statusBadgeStyles[step.status] || 'bg-surface-100 text-text-muted'
                    }`}
                  >
                    {step.status}
                  </span>
                </div>

                <p className="text-xs text-text-muted leading-relaxed pl-11">
                  {step.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pl-11 pt-1">
                  {step.topics.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-surface-100 text-navy border border-border text-[11px] font-mono"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="md:text-right pl-11 md:pl-0 flex-shrink-0">
                <span className="text-[11px] font-mono text-text-muted">
                  {step.status === 'Foundation' || step.status === 'Completed'
                    ? '✓ Foundation'
                    : step.status === 'In progress' || step.status === 'Active Learning'
                    ? '⚡ In progress'
                    : '🎯 Learning objective'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Next Objectives Section */}
      <div className="space-y-6 pt-4 border-t border-border">
        <div>
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            Next objectives
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            What I'm working toward.
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-xl">
            Concrete milestones I am preparing for through continued lab practice and tool building.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {NEXT_OBJECTIVES.map((obj, idx) => (
            <Card3D key={idx} className="p-5 flex items-start gap-4 border border-dashed border-border bg-surface-50">
              <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 text-purple-600 flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-purple-700 uppercase tracking-wider">
                  Objective 0{idx + 1}
                </span>
                <p className="text-xs sm:text-sm text-navy font-medium leading-relaxed">
                  {obj}
                </p>
              </div>
            </Card3D>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-surface-100 border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <Info className="w-4 h-4 text-blue-electric shrink-0" />
            <span>* Objectives are future goals, not completed qualifications or professional claims.</span>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 text-xs font-semibold text-blue-electric hover:underline shrink-0"
          >
            Get in touch
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
