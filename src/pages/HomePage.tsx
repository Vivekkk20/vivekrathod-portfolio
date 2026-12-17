import React, { Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  Network,
  Server,
  Terminal,
  ArrowRight,
  Download,
  ChevronDown,
  ExternalLink,
  Briefcase,
  GraduationCap,
  Code2,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../components/common/Icons';
import { Button3D } from '../components/common/Button3D';
import { Card3D } from '../components/common/Card3D';
import { HeroPortrait3D } from '../components/hero/HeroPortrait3D';
import {
  PERSONAL_INFO,
  PROJECTS_DATA,
  CERTIFICATES_DATA,
  SKILL_CATEGORIES,
} from '../data/portfolioData';
import { Certificate } from '../types';

const CertificateModal = React.lazy(() =>
  import('../components/common/CertificateModal').then((m) => ({ default: m.CertificateModal }))
);

export const HomePage: React.FC = () => {
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const featuredProjects = PROJECTS_DATA;
  const featuredCerts = CERTIFICATES_DATA.filter((c) => c.featured);

  const focusIcons: Record<string, React.ReactNode> = {
    'offensive-security': <ShieldAlert className="w-6 h-6 text-red-500" />,
    'defensive-security': <ShieldCheck className="w-6 h-6 text-emerald-600" />,
    'networking-linux': <Network className="w-6 h-6 text-blue-electric" />,
    'it-system-admin': <Server className="w-6 h-6 text-purple-600" />,
    'practical-development': <Terminal className="w-6 h-6 text-cyan-accent" />,
  };

  const categoryIcons: Record<string, React.ReactNode> = {
    'cat-offensive': <ShieldAlert className="w-6 h-6 text-red-500" />,
    'cat-networking': <Network className="w-6 h-6 text-blue-electric" />,
    'cat-development': <Code2 className="w-6 h-6 text-amber-500" />,
    'cat-defensive': <ShieldCheck className="w-6 h-6 text-emerald-600" />,
  };

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* ============================================================== */}
      {/* 1. HERO SECTION                                                */}
      {/* ============================================================== */}
      <section className="relative pt-6 sm:pt-12 lg:pt-14 pb-4 sm:pb-8 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-full mesh-gradient-subtle pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-6 lg:gap-y-5 lg:gap-x-10 items-center">
            {/* Left Col Top: Hero Typography & CTAs (7 Cols) */}
            <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1 order-1 space-y-5 sm:space-y-6 text-left">
              {/* Status Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-100 border border-border shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
                <span className="text-xs font-semibold text-navy uppercase tracking-wider">
                  Status: {PERSONAL_INFO.statusBadge}
                </span>
              </div>

              {/* Main Typography */}
              <div className="space-y-2">
                <div className="text-xs sm:text-sm font-mono font-semibold text-blue-electric uppercase tracking-wider">
                  {PERSONAL_INFO.degree} · SPPU
                </div>
                <h1 className="text-4xl sm:text-6xl font-extrabold text-navy tracking-tight leading-[1.08]">
                  {PERSONAL_INFO.name}
                </h1>
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <span className="text-base sm:text-xl font-bold text-blue-electric tracking-wide uppercase whitespace-nowrap">
                    {PERSONAL_INFO.title}
                  </span>
                  <span className="hidden sm:inline text-text-muted font-medium">|</span>
                  <span className="text-sm sm:text-lg font-semibold text-text-muted">
                    {PERSONAL_INFO.headline}
                  </span>
                </div>
              </div>

              {/* Tagline & Supporting Description */}
              <div className="space-y-2 max-w-2xl">
                <p className="text-sm sm:text-base font-semibold text-navy">
                  {PERSONAL_INFO.tagline}
                </p>
                <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                  {PERSONAL_INFO.heroDescription}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Button3D
                  variant="primary"
                  size="lg"
                  href="/projects"
                  icon={<ArrowRight className="w-4 h-4" />}
                  iconPosition="right"
                >
                  Explore My Work
                </Button3D>

                <Button3D
                  variant="secondary"
                  size="lg"
                  href="/resume.pdf"
                  download="Vivek_Rathod_Resume.pdf"
                  icon={<Download className="w-4 h-4 text-blue-electric" />}
                >
                  Download Resume
                </Button3D>
              </div>

              {/* Social Links & Location */}
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-text-muted">
                <div className="flex items-center gap-2">
                  <Button3D
                    variant="icon"
                    href={PERSONAL_INFO.githubUrl}
                    external
                    title="GitHub"
                  >
                    <GithubIcon className="w-4 h-4" />
                  </Button3D>
                  <Button3D
                    variant="icon"
                    href={PERSONAL_INFO.linkedinUrl}
                    external
                    title="LinkedIn"
                  >
                    <LinkedinIcon className="w-4 h-4 text-blue-electric" />
                  </Button3D>
                </div>
                <div className="h-4 w-px bg-border" />
                <span className="font-medium text-navy">{PERSONAL_INFO.location}</span>
                <span className="text-text-muted">·</span>
                <span className="font-mono text-blue-electric">{PERSONAL_INFO.university}</span>
              </div>
            </div>

            {/* Right Col: Personal Portrait + Restrained 3D Cybersecurity Backdrop */}
            <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 order-2 flex items-center justify-center self-center">
              <HeroPortrait3D />
            </div>

            {/* Left Col Bottom: Small Floating Information Cards */}
            <div className="lg:col-span-7 lg:col-start-1 lg:row-start-2 order-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PERSONAL_INFO.quickCards.map((card) => (
                <div
                  key={card.label}
                  className="p-3.5 rounded-2xl bg-white/90 border border-border shadow-xs hover:border-blue-electric/40 transition-colors"
                >
                  <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-text-muted block">
                    {card.label}
                  </span>
                  <strong className="text-xs font-bold text-navy block mt-0.5">
                    {card.value}
                  </strong>
                  <span className="text-[11px] text-text-muted block mt-0.5 leading-snug">
                    {card.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Scroll Down Indicator */}
          <div className="mt-6 sm:mt-8 text-center flex flex-col items-center justify-center gap-1 text-xs text-text-muted">
            <span className="uppercase tracking-widest text-[10px] font-mono">Scroll to explore</span>
            <ChevronDown className="w-4 h-4 motion-safe:animate-bounce text-blue-electric" />
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 2. ABOUT PREVIEW & 5 PRACTICAL LEARNING-INTEREST AREAS          */}
      {/* ============================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
              ABOUT
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-navy tracking-tight">
              Learning cybersecurity by breaking, analyzing, and building.
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-2 max-w-2xl leading-relaxed">
              {PERSONAL_INFO.aboutParagraphs[0]} {PERSONAL_INFO.aboutParagraphs[1]}{' '}
              <Link to="/education" className="text-blue-electric font-medium hover:underline">
                Academic background
              </Link>
              {' · '}
              <Link to="/experience" className="text-blue-electric font-medium hover:underline">
                Bits and Bytes Services internship
              </Link>
              {' · '}
              <Link to="/expertise" className="text-blue-electric font-medium hover:underline">
                Technical expertise
              </Link>
            </p>
          </div>

          <Button3D variant="secondary" size="md" href="/about" icon={<ArrowRight className="w-4 h-4" />} iconPosition="right">
            About Vivek Rathod
          </Button3D>
        </div>

        {/* 5 Practical Learning-Interest Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PERSONAL_INFO.focusAreas.map((area) => (
            <Card3D key={area.id} className="p-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-surface-100 border border-border flex items-center justify-center shadow-xs">
                  {focusIcons[area.id] || <ShieldAlert className="w-6 h-6 text-blue-electric" />}
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-navy">{area.title}</h3>
                  <p className="text-xs text-text-muted leading-relaxed">{area.summary}</p>
                </div>

                <ul className="space-y-1.5 pt-2 text-xs text-navy border-t border-border/60">
                  {area.points.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-electric mt-1.5 flex-shrink-0" />
                      <span className="leading-snug">{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 mt-4 border-t border-border/80">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-electric hover:text-navy transition-colors"
                >
                  Explore Domain Details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </Card3D>
          ))}

          {/* Education Summary Card */}
          <Card3D className="p-6 flex flex-col justify-between bg-gradient-to-br from-white via-surface-50 to-blue-50/30">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-electric shadow-xs">
                <GraduationCap className="w-6 h-6" />
              </div>

              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-bold block">
                  Academic Focus
                </span>
                <h3 className="text-base font-bold text-navy mt-0.5">{PERSONAL_INFO.degree}</h3>
                <p className="text-xs text-text-muted mt-1">{PERSONAL_INFO.college}</p>
                <p className="text-xs font-mono text-blue-electric font-semibold mt-0.5">
                  {PERSONAL_INFO.university} ({PERSONAL_INFO.duration})
                </p>
              </div>

              <p className="text-xs text-text-muted leading-relaxed border-t border-border/60 pt-3">
                Focusing on theoretical computing foundations, operating system kernels, cryptographic math, and security operations.
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-border/80">
              <Link
                to="/education"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-electric hover:text-navy transition-colors"
              >
                View Education Details <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Card3D>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 3. FOUR DISCIPLINES, ONE SECURITY MINDSET (EXPERTISE PREVIEW)  */}
      {/* ============================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
              EXPERTISE
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-navy tracking-tight">
              Four disciplines, one security mindset.
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-xl">
              From offensive testing to defensive monitoring — the technical areas I am learning and practising.
            </p>
          </div>

          <Button3D variant="secondary" size="md" href="/expertise" icon={<ArrowRight className="w-4 h-4" />} iconPosition="right">
            View All Skills
          </Button3D>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SKILL_CATEGORIES.map((cat) => (
            <Card3D key={cat.id} className="p-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-surface-100 border border-border flex items-center justify-center shadow-xs">
                    {categoryIcons[cat.id] || <ShieldCheck className="w-6 h-6 text-blue-electric" />}
                  </div>
                  <span className="font-mono text-xs font-bold text-blue-electric bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                    {cat.number}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-navy leading-snug">{cat.title}</h3>
                  <p className="text-xs text-text-muted mt-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1 pt-1">
                  {cat.skills.slice(0, 4).map((s) => (
                    <span
                      key={s.name}
                      className="px-2 py-0.5 rounded bg-surface-100 text-navy text-[11px] font-mono border border-border"
                    >
                      {s.name}
                    </span>
                  ))}
                  {cat.skills.length > 4 && (
                    <span className="px-2 py-0.5 rounded bg-surface-200 text-text-muted text-[11px] font-mono">
                      +{cat.skills.length - 4} more
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-border/80">
                <Link
                  to={`/expertise?cat=${cat.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-electric hover:text-navy transition-colors"
                >
                  Explore Category <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </Card3D>
          ))}
        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. EXPERIENCE & EDUCATION PREVIEWS                             */}
      {/* ============================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Experience Preview Card */}
          <Card3D className="p-7 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-electric shadow-xs">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-muted block">
                    Experience
                  </span>
                  <h3 className="text-lg font-bold text-navy mt-0.5">Cybersecurity Intern</h3>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-semibold text-blue-electric">Bits and Bytes Services</p>
                <p className="text-xs text-text-muted font-mono">Internship · May – Present</p>
              </div>

              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                Practical internship engagement focusing on foundational systems security, network traffic analysis, and defensive monitoring best practices.
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-border">
              <Button3D variant="secondary" size="sm" href="/experience" icon={<ArrowRight className="w-3.5 h-3.5" />} iconPosition="right">
                View Experience Details
              </Button3D>
            </div>
          </Card3D>

          {/* Education Preview Card */}
          <Card3D className="p-7 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-electric shadow-xs">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-muted block">
                    Education
                  </span>
                  <h3 className="text-lg font-bold text-navy mt-0.5">{PERSONAL_INFO.degree}</h3>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-semibold text-blue-electric">
                  {PERSONAL_INFO.university}
                </p>
                <p className="text-xs text-text-muted">
                  {PERSONAL_INFO.college} · {PERSONAL_INFO.duration}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                Structured university education paired with hands-on lab experiments covering network protocols, Linux administration, and defensive security.
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-border">
              <Button3D variant="secondary" size="sm" href="/education" icon={<ArrowRight className="w-3.5 h-3.5" />} iconPosition="right">
                View Education Details
              </Button3D>
            </div>
          </Card3D>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 5. PRACTICAL SECURITY PROJECTS (SHOWCASE)                      */}
      {/* ============================================================== */}
      <section id="projects" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
              PROJECTS
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-navy tracking-tight">
              Practical Security Projects
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-xl">
              Utilities and applications built while learning — plus an AI-powered platform currently in development.
            </p>
          </div>

          <Button3D variant="secondary" size="md" href="/projects" icon={<ArrowRight className="w-4 h-4" />} iconPosition="right">
            View All {PROJECTS_DATA.length} Projects
          </Button3D>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProjects.map((project) => (
            <Card3D key={project.id} className="p-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-surface-100 text-blue-electric border border-border text-[11px] font-semibold uppercase tracking-wider">
                    {project.subCategory}
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                      project.status === 'Completed'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {project.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-navy tracking-tight">
                    {project.title}
                  </h3>
                  {project.officialName && (
                    <p className="text-[11px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 mt-1 inline-block">
                      {project.id === 'smartpark-management-dashboard'
                        ? `Official academic project name: ${project.officialName}`
                        : `Brand: ${project.officialName}`}
                    </p>
                  )}
                  <p className="text-xs text-blue-electric font-medium mt-0.5">
                    {project.tagline}
                  </p>
                  <p className="text-xs text-text-muted mt-2 line-clamp-3 leading-relaxed">
                    {project.shortDescription}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1 pt-1">
                  {project.technologies.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 rounded-md bg-surface-100 text-navy border border-border text-[11px] font-mono"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 mt-4 border-t border-border flex items-center justify-between gap-2">
                <Button3D
                  variant="primary"
                  size="sm"
                  href={`/projects/${project.slug}`}
                  icon={<ArrowRight className="w-3.5 h-3.5" />}
                  iconPosition="right"
                >
                  Case Study
                </Button3D>

                <div className="flex items-center gap-1.5">
                  {project.githubUrl && (
                    <Button3D
                      variant="secondary"
                      size="sm"
                      href={project.githubUrl}
                      external
                      icon={<GithubIcon className="w-3.5 h-3.5" />}
                    >
                      GitHub
                    </Button3D>
                  )}
                  {project.liveDemoUrl && (
                    <Button3D
                      variant="outline"
                      size="sm"
                      href={project.liveDemoUrl}
                      external
                      icon={<ExternalLink className="w-3.5 h-3.5" />}
                    >
                      Demo
                    </Button3D>
                  )}
                </div>
              </div>
            </Card3D>
          ))}
        </div>
      </section>

      {/* ============================================================== */}
      {/* 6. FEATURED CERTIFICATIONS PREVIEW                             */}
      {/* ============================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
              CERTIFICATIONS
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-navy tracking-tight">
              Featured Certificates
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-xl">
              Industry simulations and academic training credentials from Deloitte, Mastercard, Central University of Haryana, and TryHackMe.
            </p>
          </div>

          <Button3D
            variant="secondary"
            size="md"
            href="/certifications"
            icon={<ArrowRight className="w-4 h-4" />}
            iconPosition="right"
          >
            View All {CERTIFICATES_DATA.length} Certifications
          </Button3D>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredCerts.map((cert) => (
            <Card3D
              key={cert.id}
              className="p-6 flex flex-col justify-between cursor-pointer"
              onClick={() => setSelectedCert(cert)}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-electric border border-blue-200 text-[10px] font-bold uppercase tracking-wider">
                    {cert.category}
                  </span>
                  <span className="text-[11px] font-mono text-text-muted">{cert.issueDate}</span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-navy leading-snug">{cert.title}</h3>
                  <p className="text-xs text-blue-electric font-semibold mt-0.5">
                    {cert.issuer}
                  </p>
                  <p className="text-xs text-text-muted mt-2 line-clamp-3 leading-relaxed">
                    {cert.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-border flex items-center justify-between text-xs">
                {cert.originalFile ? (
                  <span className="text-blue-electric font-semibold flex items-center gap-1">
                    View Original Certificate <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                ) : (
                  <span className="text-text-muted font-mono text-[11px] flex items-center gap-1">
                    Certificate File Coming Soon
                  </span>
                )}
                {cert.credentialId && (
                  <span className="text-[10px] font-mono text-text-muted truncate max-w-[120px]">
                    ID: {cert.credentialId}
                  </span>
                )}
              </div>
            </Card3D>
          ))}
        </div>
      </section>

      {/* ============================================================== */}
      {/* 7. CONTACT CTA BANNER                                          */}
      {/* ============================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-navy via-navy-800 to-navy text-white p-8 sm:p-12 border border-border shadow-2xl relative overflow-hidden text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <span className="text-xs font-mono font-bold text-cyan-accent uppercase tracking-widest block">
              READY FOR COLLABORATION
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Have an idea or opportunity? Let&apos;s connect.
            </h2>
            <p className="text-sm text-blue-100 leading-relaxed">
              Open to cybersecurity internships, SOC analyst and junior penetration testing opportunities, and conversations with fellow security enthusiasts.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <Button3D
              variant="primary"
              size="lg"
              href="/contact"
              className="w-full sm:w-auto bg-gradient-to-r from-blue-electric to-cyan-500 border-none"
            >
              Get In Touch
            </Button3D>
            <Button3D
              variant="secondary"
              size="lg"
              href={`mailto:${PERSONAL_INFO.email}`}
              className="w-full sm:w-auto"
            >
              Email Directly
            </Button3D>
          </div>
        </div>
      </section>

      {/* Certificate Modal Lightbox (Preserved) */}
      {selectedCert && (
        <Suspense fallback={null}>
          <CertificateModal
            certificate={selectedCert}
            onClose={() => setSelectedCert(null)}
          />
        </Suspense>
      )}
    </div>
  );
};
