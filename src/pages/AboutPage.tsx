import React from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Network,
  Server,
  Terminal,
  Download,
  GraduationCap,
  MapPin,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { Card3D } from '../components/common/Card3D';
import { Button3D } from '../components/common/Button3D';
import { PERSONAL_INFO } from '../data/portfolioData';

export const AboutPage: React.FC = () => {
  const domainIcons: Record<string, React.ReactNode> = {
    'offensive-security': <ShieldAlert className="w-6 h-6 text-red-500" />,
    'defensive-security': <ShieldCheck className="w-6 h-6 text-emerald-600" />,
    'networking-linux': <Network className="w-6 h-6 text-blue-electric" />,
    'it-system-admin': <Server className="w-6 h-6 text-purple-600" />,
    'practical-development': <Terminal className="w-6 h-6 text-cyan-accent" />,
  };

  const technicalFocusList = [
    { num: '01', label: 'Offensive Security' },
    { num: '02', label: 'Vulnerability Assessment' },
    { num: '03', label: 'Networking' },
    { num: '04', label: 'Linux Administration' },
    { num: '05', label: 'Defensive Security Operations' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 space-y-20">
      {/* Page Header */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-electric text-xs font-semibold tracking-wider uppercase">
          About me
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-navy tracking-tight leading-tight">
          Vivek Rathod —{' '}
          <span className="text-blue-electric">Cybersecurity &amp; IT Operations.</span>
        </h1>
        <p className="text-base sm:text-lg text-text-muted leading-relaxed">
          {PERSONAL_INFO.aboutIntroduction}
        </p>
      </div>

      {/* Main Biography & Profile Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Biography Paragraphs & Actions */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-5 text-base sm:text-lg text-text-muted leading-relaxed">
            {PERSONAL_INFO.aboutParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
            <p className="text-sm text-text-muted">
              Explore{' '}
              <Link to="/education" className="text-blue-electric font-medium hover:underline">
                education at K. K. Wagh College (SPPU)
              </Link>
              ,{' '}
              <Link to="/experience" className="text-blue-electric font-medium hover:underline">
                cybersecurity internship experience at Bits and Bytes Services
              </Link>
              , and{' '}
              <Link to="/expertise" className="text-blue-electric font-medium hover:underline">
                technical expertise across cybersecurity and system administration
              </Link>
              .
            </p>
          </div>

          <div className="pt-4 flex flex-wrap gap-4">
            <Button3D
              variant="primary"
              size="md"
              href="/projects"
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Explore my work
            </Button3D>
            <Button3D
              variant="secondary"
              size="md"
              href="/resume.pdf"
              download="Vivek_Rathod_Resume.pdf"
              icon={<Download className="w-4 h-4" />}
            >
              Download Resume
            </Button3D>
            <Button3D
              variant="outline"
              size="md"
              href="/contact"
            >
              Get in touch
            </Button3D>
          </div>
        </div>

        {/* Right Column: Profile Summary Card */}
        <div className="lg:col-span-5">
          <Card3D className="p-7 sm:p-8 bg-gradient-to-br from-white via-surface-100 to-blue-50/30 border border-border">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest">
                Profile.summary
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Active Student
              </span>
            </div>

            <div className="grid grid-cols-2 gap-5 py-5 text-xs border-b border-border">
              <div>
                <span className="text-[10px] font-mono uppercase text-text-muted block">Full Name</span>
                <p className="font-bold text-navy mt-1 text-sm leading-snug">{PERSONAL_INFO.name}</p>
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-text-muted block">Profile</span>
                <p className="font-semibold text-blue-electric mt-1 text-xs leading-snug">
                  Cybersecurity &amp; IT Operations
                </p>
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-text-muted block">Programme</span>
                <p className="font-semibold text-navy mt-1 text-sm leading-snug">{PERSONAL_INFO.degree}</p>
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-text-muted block">Duration</span>
                <p className="font-semibold text-blue-electric mt-1 text-sm">{PERSONAL_INFO.duration}</p>
              </div>
              <div className="col-span-2">
                <span className="text-[10px] font-mono uppercase text-text-muted block">College &amp; University</span>
                <p className="font-medium text-navy mt-1 text-xs leading-relaxed">
                  {PERSONAL_INFO.college} · {PERSONAL_INFO.university}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-text-muted block">Experience</span>
                <Link to="/experience" className="font-semibold text-navy hover:text-blue-electric mt-1 text-xs block">
                  Bits and Bytes Services
                </Link>
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-text-muted block">Location</span>
                <p className="font-medium text-navy mt-1 text-xs flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-electric shrink-0" />
                  {PERSONAL_INFO.location}
                </p>
              </div>
            </div>

            <div className="pt-5 space-y-3">
              <span className="text-[10px] font-mono uppercase font-bold text-text-muted tracking-wider block">
                Technical focus areas
              </span>
              <div className="space-y-2">
                {technicalFocusList.map((item) => (
                  <div key={item.num} className="flex items-center gap-3 text-xs text-navy">
                    <span className="font-mono text-[11px] font-bold text-blue-electric w-5">
                      {item.num}
                    </span>
                    <span className="w-4 h-px bg-border" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card3D>
        </div>
      </div>

      {/* Section 2: Cybersecurity Learning Profiles */}
      <div id="learning-profiles" className="scroll-mt-24 space-y-6 pt-6 border-t border-border">
        <div>
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            Hands-On Platforms
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
            Cybersecurity Learning Profiles
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-xl">
            Verified lab platforms where I practise offensive security, defensive monitoring, and challenge solving.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* TryHackMe Profile Card */}
          <Card3D className="p-6 sm:p-7 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-6 h-6 text-[#C11111]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M17.5 19H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.2 9.5a3.5 3.5 0 0 1 .3 9.5Z" />
                      <path d="M9.5 14.5h5" />
                      <path d="M12 12v5" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-navy">TryHackMe</h3>
                    <p className="text-xs font-mono text-text-muted">Username: @vivekkk20</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-surface-100 border border-border text-[10px] font-mono font-semibold text-navy uppercase tracking-wider">
                  Active Labs
                </span>
              </div>

              <p className="text-xs text-text-muted leading-relaxed">
                Continuous hands-on learning across Linux fundamentals, networking, web exploitation, and Advent of Cyber defensive &amp; offensive challenge rooms.
              </p>
            </div>

            <div className="pt-5 mt-5 border-t border-border/80">
              <Button3D
                variant="secondary"
                size="sm"
                href="https://tryhackme.com/p/vivekkk20"
                external
                icon={<ExternalLink className="w-3.5 h-3.5 text-blue-electric" />}
                iconPosition="right"
              >
                View TryHackMe Profile
              </Button3D>
            </div>
          </Card3D>

          {/* Hack The Box Profile Card */}
          <Card3D className="p-6 sm:p-7 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-6 h-6 text-emerald-700"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z" />
                      <path d="m4 7 8 4.5L20 7" />
                      <path d="M12 11.5v10" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-navy">Hack The Box</h3>
                    <p className="text-xs font-mono text-text-muted">Username: @vivekkk20</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-surface-100 border border-border text-[10px] font-mono font-semibold text-navy uppercase tracking-wider">
                  Lab Practice
                </span>
              </div>

              <p className="text-xs text-text-muted leading-relaxed">
                Practicing network enumeration, service reconnaissance, and security problem-solving in isolated penetration testing lab environments.
              </p>
            </div>

            <div className="pt-5 mt-5 border-t border-border/80">
              <Button3D
                variant="secondary"
                size="sm"
                href="https://app.hackthebox.com/profile/overview"
                external
                icon={<ExternalLink className="w-3.5 h-3.5 text-blue-electric" />}
                iconPosition="right"
              >
                View Hack The Box Profile
              </Button3D>
            </div>
          </Card3D>
        </div>
      </div>

      {/* Section 3: Interests / What I'm drawn to in cybersecurity */}
      <div className="space-y-8 pt-6 border-t border-border">
        <div>
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            Interests
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-navy tracking-tight">
            What I'm drawn to in cybersecurity.
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-xl">
            Each area combines formal academic coursework with laboratory experimentation and code development.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PERSONAL_INFO.focusAreas.map((area) => (
            <Card3D key={area.id} className="p-6 sm:p-7 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-surface-100 border border-border flex items-center justify-center shadow-xs">
                  {domainIcons[area.id] || <Shield className="w-6 h-6 text-blue-electric" />}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-navy">{area.title}</h3>
                  <p className="text-xs text-text-muted mt-1 leading-relaxed">{area.summary}</p>
                </div>

                <div className="pt-2 border-t border-border/80">
                  <span className="text-[10px] font-mono uppercase font-bold text-text-muted block mb-2">
                    Key Practical Topics:
                  </span>
                  <ul className="space-y-2 text-xs text-navy">
                    {area.points.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-electric mt-0.5 flex-shrink-0" />
                        <span className="leading-snug">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card3D>
          ))}
        </div>
      </div>

      {/* Section 3: Academic Timeline Summary & Education Link */}
      <div className="bg-surface-100 rounded-3xl p-6 sm:p-10 border border-border flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-blue-electric uppercase tracking-widest">
            <GraduationCap className="w-4 h-4" />
            Education Timeline
          </div>
          <h3 className="text-2xl font-bold text-navy">
            Academic Degree & 7-Step Learning Journey
          </h3>
          <p className="text-sm text-text-muted leading-relaxed">
            Pursuing {PERSONAL_INFO.degree} at {PERSONAL_INFO.university} ({PERSONAL_INFO.duration}), paired with a self-driven 7-step roadmap from computing fundamentals to offensive security, defensive monitoring, and AI-assisted defense.
          </p>
        </div>

        <Link
          to="/education"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-electric text-white font-semibold text-sm hover:bg-blue-600 transition-colors shadow-sm shrink-0"
        >
          View Full Journey & Timeline
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
