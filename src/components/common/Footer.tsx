import React from 'react';
import { Link } from 'react-router-dom';
import { PERSONAL_INFO } from '../../data/portfolioData';
import { useThemeIntro } from '../../context/ThemeIntroContext';
import { WaveCanvas } from './WaveCanvas';

export const Footer: React.FC = () => {
  const { replayIntro } = useThemeIntro();

  const handleBackHomeTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="st-dark st-end" id="contact">
      <WaveCanvas />
      <div className="st-wrap">
        <div className="st-tag">Ready for collaboration</div>
        <h2>
          Have an idea or opportunity? <i>Let&apos;s connect.</i>
        </h2>
        <p>
          Open to cybersecurity internships, SOC analyst and junior penetration testing opportunities, and conversations with fellow security enthusiasts.
        </p>

        <div className="st-actions">
          <Link className="st-btn st-solid" to="/contact">
            Get In Touch ↗
          </Link>
          <a className="st-btn" href={`mailto:${PERSONAL_INFO.email}`}>
            Email Directly ↗
          </a>
        </div>

        <div className="st-footer-links">
          <Link to="/about">About</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/expertise">Expertise</Link>
          <Link to="/experience">Experience</Link>
          <Link to="/education">Education</Link>
          <Link to="/certifications">Certifications</Link>
          <Link to="/contact">Contact</Link>
          <a href="/resume.pdf" download="Vivek_Rathod_Resume.pdf">
            Resume PDF
          </a>
          <a href={PERSONAL_INFO.githubUrl} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={PERSONAL_INFO.linkedinUrl} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={PERSONAL_INFO.tryhackmeUrl} target="_blank" rel="noopener noreferrer">
            TryHackMe
          </a>
          <a href={PERSONAL_INFO.hacktheboxUrl} target="_blank" rel="noopener noreferrer">
            Hack The Box
          </a>
        </div>

        <div className="st-row st-footer-bottom">
          <Link to="/" onClick={handleBackHomeTop}>
            {PERSONAL_INFO.name} ↑
          </Link>
          <button type="button" className="st-replay" onClick={replayIntro}>
            ▷ Replay intro
          </button>
        </div>
      </div>
    </footer>
  );
};
