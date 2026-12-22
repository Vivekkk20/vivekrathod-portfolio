import React, { Suspense, useState, useEffect } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { ArrowUp, ShieldAlert, ArrowLeft } from 'lucide-react';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ScrollProgress } from './components/common/ScrollProgress';
import { CustomCursor } from './components/common/CustomCursor';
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
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

const NotFoundPage: React.FC = () => (
  <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-6">
    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 text-blue-electric mx-auto">
      <ShieldAlert className="w-7 h-7" />
    </div>
    <h1 className="text-3xl sm:text-4xl font-extrabold text-navy tracking-tight">
      404 — Page Not Found
    </h1>
    <p className="text-sm sm:text-base text-text-muted leading-relaxed">
      The page you requested does not exist on Vivek Rathod&apos;s portfolio.
    </p>
    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-electric text-white text-sm font-semibold hover:opacity-95 transition-opacity"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>
      <Link
        to="/projects"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-border text-navy text-sm font-semibold hover:border-blue-electric/40 transition-colors"
      >
        View Projects
      </Link>
    </div>
  </section>
);

export const App: React.FC = () => {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Global keydown for Ctrl+K / Cmd+K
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

  // Back to top scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-navy font-sans antialiased selection:bg-blue-electric selection:text-white relative">
      <SeoHead />
      <VercelTelemetry />
      <ScrollToTop />
      <ScrollProgress />
      <CustomCursor />

      {/* Global Navigation */}
      <Navbar onOpenCommandPalette={() => setCommandPaletteOpen(true)} />

      {/* Main Content Area */}
      <main className="flex-1 pt-16 sm:pt-20">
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
          {/* Catch-all 404 route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {/* Global Footer */}
      <Footer />

      {/* Command Palette Modal */}
      {commandPaletteOpen && (
        <Suspense fallback={null}>
          <CommandPalette
            isOpen={commandPaletteOpen}
            onClose={() => setCommandPaletteOpen(false)}
          />
        </Suspense>
      )}

      {/* Session-gated "Let's Connect!" Popup */}
      <LetsConnectPopup blocked={commandPaletteOpen} />

      {/* Back to top floating button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 p-3 rounded-2xl bg-white/90 backdrop-blur-md border border-border shadow-[0_8px_25px_rgba(15,23,42,0.12)] text-navy hover:text-blue-electric hover:shadow-[0_12px_30px_rgba(0,102,255,0.2)] hover:-translate-y-1 transition-all duration-200"
          aria-label="Scroll back to top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
