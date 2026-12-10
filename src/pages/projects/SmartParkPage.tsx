import React, { Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Car,
  CheckCircle2,
  ExternalLink,
  QrCode,
} from 'lucide-react';
import { GithubIcon } from '../../components/common/Icons';
import { Button3D } from '../../components/common/Button3D';
import { PROJECTS_DATA } from '../../data/portfolioData';

const SmartPark3D = React.lazy(() =>
  import('../../components/projects/SmartPark3D').then((m) => ({ default: m.SmartPark3D }))
);

export const SmartParkPage: React.FC = () => {
  const project = PROJECTS_DATA.find((p) => p.slug === 'smartpark-management-dashboard')!;
  const [showQrModal, setShowQrModal] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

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
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-electric border border-blue-200 text-[10px] font-bold uppercase font-mono">
                {project.category} · {project.subCategory}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-mono font-bold">
                {project.status}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-navy tracking-tight mt-1">
              {project.title}
            </h1>
            <p className="text-xs text-text-muted font-mono font-semibold">
              Official Academic Title: {project.officialName}
            </p>
            <p className="text-sm sm:text-base text-blue-electric font-medium">
              {project.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {project.githubUrl && (
              <Button3D
                variant="primary"
                size="md"
                href={project.githubUrl}
                external
                icon={<GithubIcon className="w-4 h-4" />}
              >
                GitHub Code
              </Button3D>
            )}
            {project.liveDemoUrl && (
              <Button3D
                variant="secondary"
                size="md"
                href={project.liveDemoUrl}
                external
                icon={<ExternalLink className="w-4 h-4 text-blue-electric" />}
              >
                Live Demo on Render
              </Button3D>
            )}
          </div>
        </div>

        <p className="text-sm sm:text-base text-text-muted leading-relaxed">
          {project.fullDescription}
        </p>

        {project.liveDemoNote && (
          <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 text-xs text-navy">
            <strong>Host Notice:</strong> {project.liveDemoNote}
          </div>
        )}

        {/* Stats Row */}
        {project.stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {project.stats.map((s) => (
              <div key={s.label} className="p-3.5 rounded-2xl bg-surface-100 border border-border">
                <span className="text-[10px] uppercase font-mono font-bold text-text-muted block">
                  {s.label}
                </span>
                <strong className="text-xs sm:text-sm text-navy block mt-0.5">{s.value}</strong>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* EMBEDDED INTERACTIVE 3D PARKING LOT SIMULATION */}
      <div className="space-y-4">
        <div>
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            WEBGL GRAPHICS ENGINE
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            Interactive 3D Parking Lot Visualizer
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-xl">
            Live client-side Three.js implementation mirroring the production parking visualizer. You can orbit the camera, toggle between 3D and 2D grid modes, and inspect real-time bay allocation.
          </p>
        </div>

        {isClient ? (
          <Suspense
            fallback={
              <div className="h-[440px] sm:h-[520px] rounded-3xl bg-surface-100 border border-border flex items-center justify-center text-xs text-text-muted">
                Loading interactive 3D parking visualizer...
              </div>
            }
          >
            <SmartPark3D />
          </Suspense>
        ) : (
          <div className="h-[440px] sm:h-[520px] rounded-3xl bg-surface-100 border border-border flex items-center justify-center text-xs text-text-muted">
            Interactive 3D Parking Lot Visualizer (WebGL)
          </div>
        )}
      </div>

      {/* Features & Billing System */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 space-y-4 shadow-sm">
          <h3 className="text-lg font-bold text-navy flex items-center gap-2">
            <Car className="w-5 h-5 text-blue-electric" />
            Parking Bay & Billing Architecture
          </h3>
          <ul className="space-y-2.5 text-xs text-navy">
            {project.keyFeatures.map((f, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <span className="leading-relaxed">{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-navy flex items-center gap-2">
              <QrCode className="w-5 h-5 text-blue-electric" />
              Simulated Demo QR Settlement Flow
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              To support frictionless live academic presentations without real banking credentials or physical barrier gates, the system features a simulated QR payment checkout modal.
            </p>
            <div className="p-4 bg-surface-100 rounded-2xl border border-border text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-navy">Simulated Receipt Token:</span>
                <span className="font-mono text-blue-electric font-bold">RCP-20268819</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-muted">Payment Channel:</span>
                <span className="font-semibold text-emerald-700">UPI / QR (Demo Simulation)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-muted">Settlement Time:</span>
                <span className="font-mono text-navy">&lt; 1.2s (Instant Simulation)</span>
              </div>
            </div>
          </div>

          <Button3D
            variant="secondary"
            size="md"
            onClick={() => setShowQrModal(true)}
            icon={<QrCode className="w-4 h-4 text-blue-electric" />}
          >
            Launch Simulated QR Payment Modal
          </Button3D>
        </div>
      </div>

      {/* Demo QR Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center border border-border shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-electric flex items-center justify-center mx-auto shadow-xs">
              <QrCode className="w-6 h-6" />
            </div>

            <div>
              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-mono font-bold border border-amber-200 uppercase">
                Demo Simulation Only
              </span>
              <h4 className="text-base font-bold text-navy mt-1">Simulated Checkout Terminal</h4>
              <p className="text-xs text-text-muted mt-0.5">
                Scan simulation for Slot S07 · Total Fee: ₹40.00
              </p>
            </div>

            <div className="p-4 bg-slate-900 rounded-2xl text-white font-mono text-xs flex flex-col items-center justify-center gap-2">
              <div className="w-32 h-32 bg-white p-2 rounded-xl flex items-center justify-center text-slate-900">
                <QrCode className="w-28 h-28" />
              </div>
              <span className="text-[10px] text-slate-400">UPI ID: smartpark-demo@upi</span>
            </div>

            <div className="pt-2 flex items-center justify-center gap-2">
              <Button3D
                variant="primary"
                size="sm"
                onClick={() => {
                  alert('Demo payment successfully settled! Receipt RCP-20268819 ready to print.');
                  setShowQrModal(false);
                }}
              >
                Simulate Success
              </Button3D>
              <Button3D variant="outline" size="sm" onClick={() => setShowQrModal(false)}>
                Cancel
              </Button3D>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
