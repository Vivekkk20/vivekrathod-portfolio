import React, { Suspense, useState, useEffect } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { ThemeIntroProvider, useThemeIntro } from './context/ThemeIntroContext';
import { IntroBoot } from './components/common/IntroBoot';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ScrollProgress } from './components/common/ScrollProgress';
import { SeoHead } from './components/seo/SeoHead';
import { VercelTelemetry } from './components/analytics/VercelTelemetry';
import { LetsConnectPopup } from './components/common/LetsConnectPopup';

const CommandPalette = React.lazy(() =>
  import('./components/common/CommandPalette').then((m) => ({ default: m.CommandPalette }))
);

// Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ExpertisePage } from './pages/ExpertisePage';
import { ExperiencePage } from './pages/ExperiencePage';
import { EducationPage } from './pages/EducationPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { StegoVaultPage } from './pages/projects/StegoVaultPage';
import { SecureVaultPage } from './pages/projects/SecureVaultPage';
import { FileIntegrityCheckerPage } from './pages/projects/FileIntegrityCheckerPage';
import { NetguardPage } from './pages/projects/NetguardPage';
import { SmartParkPage } from './pages/projects/SmartParkPage';
import { CybersecAiPage } from './pages/projects/CybersecAiPage';
import { WindowsLoginLogAnalyzerPage } from './pages/projects/WindowsLoginLogAnalyzerPage';
import { CertificationsPage } from './pages/CertificationsPage';
import { ContactPage } from './pages/ContactPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

const NotFoundPage: React.FC = () => (
  <section className="st-wrap st-section text-center space-y-6">
    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-surface-100 border border-border text-blue-electric mx-auto">
      <ShieldAlert className="w-7 h-7" />
    </div>
    <h1 className="st-serif text-4xl sm:text-5xl tracking-tight">
      404 — Page Not Found
    </h1>
    <p className="mx-auto">
      The page you requested does not exist on Vivek Rathod&apos;s portfolio.
    </p>
    <div className="st-actions justify-center pt-2">
      <Link to="/" className="st-btn st-solid">
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>
      <Link to="/projects" className="st-btn">
        View Projects
      </Link>
    </div>
  </section>
);

const AppShell: React.FC = () => {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const { introOpen } = useThemeIntro();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 520);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="st-app">
      <SeoHead />
      <VercelTelemetry />
      <ScrollToTop />
      <ScrollProgress />
      <IntroBoot />

      <Navbar onOpenCommandPalette={() => setCommandPaletteOpen(true)} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/expertise" element={<ExpertisePage />} />
          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/education" element={<EducationPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/stegovault" element={<StegoVaultPage />} />
          <Route path="/projects/securevault" element={<SecureVaultPage />} />
          <Route path="/projects/file-integrity-checker" element={<FileIntegrityCheckerPage />} />
          <Route path="/projects/netguard-vulnerability-scanner" element={<NetguardPage />} />
          <Route path="/projects/smartpark-management-dashboard" element={<SmartParkPage />} />
          <Route path="/projects/ai-cybersecurity-learning-ctf-platform" element={<CybersecAiPage />} />
          <Route path="/projects/windows-login-log-analyzer" element={<WindowsLoginLogAnalyzerPage />} />
          <Route path="/certifications" element={<CertificationsPage />} />
          <Route path="/certifications/all" element={<CertificationsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />

      {commandPaletteOpen && (
        <Suspense fallback={null}>
          <CommandPalette
            isOpen={commandPaletteOpen}
            onClose={() => setCommandPaletteOpen(false)}
          />
        </Suspense>
      )}

      <LetsConnectPopup blocked={commandPaletteOpen || introOpen} />

      <button
        type="button"
        className="st-round st-top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        hidden={!showBackToTop}
      >
        ↑
      </button>
    </div>
  );
};

export const App: React.FC = () => (
  <ThemeIntroProvider>
    <AppShell />
  </ThemeIntroProvider>
);
