import React, { Suspense, useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Download } from 'lucide-react';
import { HeroPortrait3D } from '../components/hero/HeroPortrait3D';
import { WaveCanvas } from '../components/common/WaveCanvas';
import { ProjectCard3D } from '../components/projects/ProjectCard3D';
import { FeaturedCertsGallery3D } from '../components/certifications/FeaturedCertsGallery3D';
import { HomeLabSection } from '../components/homelab/HomeLabSection';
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

const SKILL_LOGOS: { name: string; file: string }[] = [
  // Row 1
  { name: 'Python', file: 'python.svg' },
  { name: 'Linux', file: 'linux.svg' },
  { name: 'Windows', file: 'windows11.svg' },
  { name: 'C', file: 'c.svg' },
  { name: 'JavaScript', file: 'javascript.svg' },
  // Row 2
  { name: 'HTML', file: 'html5.svg' },
  { name: 'Nmap', file: 'nmap.png' },
  { name: 'Wireshark', file: 'wireshark.png' },
  { name: 'Windows Server', file: 'windows-server.svg' },
  { name: 'Burp Suite', file: 'burpsuite.svg' },
];

const FEATURED_CERT_ORDER = [
  'cwl-csf',
  'cuh-ai-cyber-conclave',
  'mastercard-cyber',
  'thm-aoc-2023',
  'cyber-ninja-bootcamp',
];

const FEATURED_CERT_THUMBNAILS: Record<string, string> = {
  'cwl-csf': '/images/certs/cert-csf.jpg',
  'cuh-ai-cyber-conclave': '/images/certs/cert-1.jpg',
  'mastercard-cyber': '/images/certs/cert-2.jpg',
  'thm-aoc-2023': '/images/certs/cert-3.jpg',
  'cyber-ninja-bootcamp': '/images/certs/cert-4.jpg',
};

export const HomePage: React.FC = () => {
  const [projectIndex, setProjectIndex] = useState(0);
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const projects = PROJECTS_DATA;
  const activeProject = projects[projectIndex % projects.length];
  const featuredCerts = FEATURED_CERT_ORDER.map((id) =>
    CERTIFICATES_DATA.find((c) => c.id === id)
  ).filter((c): c is Certificate => Boolean(c));

  // Subtle magnetic button pull on pointer hover devices (matches reference)
  const handleBtnMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover)').matches) return;
    const b = e.currentTarget.getBoundingClientRect();
    const tx = (e.clientX - b.left - b.width / 2) * 0.07;
    const ty = (e.clientY - b.top - b.height / 2) * 0.12;
    e.currentTarget.style.translate = `${tx}px ${ty}px`;
  };
  const handleBtnLeave = (e: React.PointerEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.translate = '';
  };

  // Scroll-triggered entrance animation
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const nodes = document.querySelectorAll(
      '#home section .st-tag, #home section h2, #home .st-journey, #home .st-certs'
    );
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('st-enter');
          observer.unobserve(entry.target);
        }
      });
    });
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);

  const showProject = (nextIdx: number) => {
    const len = projects.length;
    setProjectIndex(((nextIdx % len) + len) % len);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 60 && Math.abs(dy) < 45) {
      showProject(projectIndex - Math.sign(dx));
    }
  };

  const nameParts = PERSONAL_INFO.name.split(' ');
  const firstName = nameParts[0] || 'Vivek';
  const lastName = nameParts.slice(1).join(' ') || 'Rathod';

  return (
    <div id="home">
      {/* ============================================================== */}
      {/* 1. HERO SECTION                                                */}
      {/* ============================================================== */}
      <section className="st-wrap st-lead">
        <div>
          <div className="st-badge">Status: {PERSONAL_INFO.statusBadge}</div>
          <h1>
            {firstName} <i>{lastName}</i>
          </h1>
          <div className="st-role">{PERSONAL_INFO.headline}</div>
          <div className="st-mono st-degree">
            {PERSONAL_INFO.title} &nbsp; | &nbsp; {PERSONAL_INFO.degree} · SPPU
          </div>
          <p>{PERSONAL_INFO.tagline}</p>
          <p>{PERSONAL_INFO.heroDescription}</p>

          <div className="st-actions st-hero-actions">
            <a
              className="st-btn st-solid st-hero-primary"
              href="#projects"
              onPointerMove={handleBtnMove}
              onPointerLeave={handleBtnLeave}
            >
              Explore My Work <span>↓</span>
            </a>
            <a
              className="st-btn st-btn-outline"
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onPointerMove={handleBtnMove}
              onPointerLeave={handleBtnLeave}
            >
              <Eye size={16} aria-hidden="true" className="st-btn-icon" />
              View Resume
            </a>
            <a
              className="st-btn st-btn-secondary"
              href="/resume.pdf"
              download="Vivek_Rathod_Resume.pdf"
              onPointerMove={handleBtnMove}
              onPointerLeave={handleBtnLeave}
            >
              <Download size={16} aria-hidden="true" className="st-btn-icon" />
              Download Resume
            </a>
          </div>

          <div className="st-social">
            <a href={PERSONAL_INFO.githubUrl} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
            <a href={PERSONAL_INFO.linkedinUrl} target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
            <span>{PERSONAL_INFO.location}</span>
          </div>
        </div>

        <HeroPortrait3D />
      </section>

      {/* ============================================================== */}
      {/* 2. DARK TIDE FOCUS STRIP                                       */}
      {/* ============================================================== */}
      <div className="st-dark">
        <WaveCanvas />
        <div className="st-wrap st-strip">
          {PERSONAL_INFO.quickCards.map((card) => (
            <div key={card.label}>
              <small>{card.label}</small>
              <b>{card.value}</b>
              <span>{card.desc}</span>
            </div>
          ))}
          <a className="st-actions" href="#about">
            <small>Scroll to explore</small> ↓
          </a>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ABOUT SECTION                                               */}
      {/* ============================================================== */}
      <section id="about" className="st-wrap st-section st-split">
        <div>
          <div className="st-tag">About</div>
          <h2>
            Learning cybersecurity by breaking, analyzing, <i>and building.</i>
          </h2>
        </div>
        <div>
          <p>{PERSONAL_INFO.aboutParagraphs[0]}</p>
          <p>{PERSONAL_INFO.aboutParagraphs[1]}</p>
          <div className="st-links">
            <a href="#education">Academic background</a>
            <a href="#experience">Bits and Bytes Services internship</a>
            <a href="#expertise">Technical expertise</a>
          </div>
          <Link className="st-link" to="/about">
            About Vivek Rathod ↗
          </Link>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. PRACTICAL SECURITY PROJECTS (DARK TIDE CAROUSEL)            */}
      {/* ============================================================== */}
      <section id="projects" className="st-dark st-section">
        <div className="st-wrap">
          <div className="st-tag">Projects</div>
          <div className="st-row">
            <h2>
              Practical Security <i>Projects</i>
            </h2>
            <Link className="st-link" to="/projects">
              View All {projects.length} Projects ↗
            </Link>
          </div>
          <p>
            Utilities and applications built while learning — plus an AI-powered platform currently in development.
          </p>

          <div className="st-picks" role="group" aria-label="Select project">
            {projects.map((p, i) => (
              <button
                key={p.id}
                type="button"
                title={p.title}
                aria-label={p.title}
                aria-pressed={i === projectIndex}
                onClick={() => showProject(i)}
              >
                {String(i + 1).padStart(2, '0')}
              </button>
            ))}
          </div>

          <div
            className="st-project"
            aria-live="polite"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <ProjectCard3D
              key={`art-${activeProject.slug}`}
              slug={activeProject.slug}
              title={activeProject.title}
            />

            <div key={`info-${activeProject.slug}`} className="st-enter">
              <div className="st-mono">
                {activeProject.subCategory} · {activeProject.status}
              </div>
              <h3>{activeProject.title}</h3>
              <p>
                <strong>{activeProject.tagline}</strong>
              </p>
              <p>{activeProject.shortDescription}</p>
              <div className="st-actions">
                <Link className="st-btn st-solid" to={`/projects/${activeProject.slug}`}>
                  Case Study ↗
                </Link>
                {activeProject.githubUrl && (
                  <a href={activeProject.githubUrl} target="_blank" rel="noopener noreferrer">
                    GitHub ↗
                  </a>
                )}
                {activeProject.liveDemoUrl && (
                  <a href={activeProject.liveDemoUrl} target="_blank" rel="noopener noreferrer">
                    Demo ↗
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="st-row">
            <small className="st-mono">
              {String(projectIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
            </small>
            <div className="st-actions">
              <button
                type="button"
                className="st-round"
                onClick={() => showProject(projectIndex - 1)}
                aria-label="Previous project"
              >
                ←
              </button>
              <button
                type="button"
                className="st-round"
                onClick={() => showProject(projectIndex + 1)}
                aria-label="Next project"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 4B. ACTIVE DIRECTORY HOME LAB (3D + GUIDED WALKTHROUGH)        */}
      {/* ============================================================== */}
      <HomeLabSection />

      {/* ============================================================== */}
      {/* 5. EXPERTISE, SKILLS LOGOS, EXPERIENCE & EDUCATION             */}
      {/* ============================================================== */}
      <section id="expertise" className="st-section st-wrap">
        <div className="st-tag">Expertise</div>
        <h2>
          Four disciplines, <i>one security mindset.</i>
        </h2>
        <p>
          From offensive testing to defensive monitoring — the technical areas I am learning and practising.
        </p>

        <div className="st-skills-logos">
          {SKILL_LOGOS.map((skill) => (
            <div key={skill.name} className="st-tool">
              <div className="st-tool-icon">
                <img
                  src={`/images/skills/${skill.file}`}
                  alt={`${skill.name} logo`}
                  width={42}
                  height={42}
                  loading="lazy"
                />
              </div>
              <span>{skill.name}</span>
            </div>
          ))}
        </div>

        <div className="st-list">
          {SKILL_CATEGORIES.map((cat, i) => (
            <details key={cat.id} className="st-details">
              <summary>
                <small>{String(i + 1).padStart(2, '0')}</small>
                <span className="st-serif">{cat.title}</span>
              </summary>
              <div className="st-details-body">
                <p>{cat.description}</p>
                <div className="st-skill-chips">
                  {cat.skills.map((s) => (
                    <span key={s.name} className="st-skill-chip">
                      {s.name}
                    </span>
                  ))}
                </div>
                <Link className="st-link" to={`/expertise?cat=${cat.id}`}>
                  View All Skills ↗
                </Link>
              </div>
            </details>
          ))}
        </div>

        <Link className="st-link" to="/expertise">
          View All Skills ↗
        </Link>

        <div className="st-split st-journey">
          <div id="experience">
            <div className="st-tag">Experience</div>
            <h3>Cybersecurity Intern</h3>
            <p>
              Bits and Bytes Services
              <br />
              Internship · May – Present
            </p>
            <p>
              Practical internship engagement focusing on foundational systems security, network traffic analysis, and defensive monitoring best practices.
            </p>
            <Link className="st-link" to="/experience">
              View Experience Details ↗
            </Link>
          </div>

          <div id="education">
            <div className="st-tag">Education</div>
            <h3>{PERSONAL_INFO.degree}</h3>
            <p>
              {PERSONAL_INFO.university}
              <br />
              {PERSONAL_INFO.college} · {PERSONAL_INFO.duration}
            </p>
            <p>
              Structured university education paired with hands-on lab experiments covering network protocols, Linux administration, and defensive security.
            </p>
            <Link className="st-link" to="/education">
              View Education Details ↗
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 6. FEATURED CERTIFICATIONS                                     */}
      {/* ============================================================== */}
      <section id="certifications" className="st-section st-wrap">
        <div className="st-tag">Certifications</div>
        <h2>
          Featured <i>Certificates</i>
        </h2>
        <p>
          Industry simulations and academic training credentials from Deloitte, Mastercard, Central University of Haryana, and TryHackMe.
        </p>

        <FeaturedCertsGallery3D
          certificates={featuredCerts}
          thumbnails={FEATURED_CERT_THUMBNAILS}
          onSelectCertificate={(cert) => setSelectedCert(cert)}
        />

        <Link className="st-link" to="/certifications">
          View All {CERTIFICATES_DATA.length} Certifications ↗
        </Link>
      </section>

      {selectedCert && (
        <Suspense fallback={null}>
          <CertificateModal
            certificate={selectedCert}
            previewImage={FEATURED_CERT_THUMBNAILS[selectedCert.id]}
            onClose={() => setSelectedCert(null)}
          />
        </Suspense>
      )}
    </div>
  );
};
