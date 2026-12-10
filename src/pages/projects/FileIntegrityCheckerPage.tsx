import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileWarning,
  Layers,
  Terminal,
} from 'lucide-react';
import { GithubIcon } from '../../components/common/Icons';
import { Button3D } from '../../components/common/Button3D';
import { PROJECTS_DATA } from '../../data/portfolioData';

export const FileIntegrityCheckerPage: React.FC = () => {
  const project = PROJECTS_DATA.find((p) => p.slug === 'file-integrity-checker')!;
  const [selectedVerdict, setSelectedVerdict] = useState<'MATCHED' | 'MODIFIED' | 'MISSING' | 'ERROR'>('MODIFIED');

  const verdictData = {
    MATCHED: {
      title: 'VERDICT: MATCHED',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <CheckCircle2 className="w-8 h-8 text-emerald-600" />,
      targetStatus: 'Accessible & Clean',
      baselineHash: '4e2b08fa16058c9735d480be631ef09c0f9949b925b6a37fc6f92a1ec70f443a',
      computedHash: '4e2b08fa16058c9735d480be631ef09c0f9949b925b6a37fc6f92a1ec70f443a',
      explanation: 'Target file SHA-256 matches baseline database record byte-for-byte. Digital integrity is intact with zero unauthorized modifications.',
    },
    MODIFIED: {
      title: 'VERDICT: MODIFIED (TAMPER DETECTED)',
      badgeColor: 'bg-red-50 text-red-700 border-red-200',
      icon: <AlertTriangle className="w-8 h-8 text-red-600" />,
      targetStatus: 'Unauthorized Content Alteration',
      baselineHash: '4e2b08fa16058c9735d480be631ef09c0f9949b925b6a37fc6f92a1ec70f443a',
      computedHash: '9a71fd10c71a33b839ef4267bb44a11fec02488a0bc3854194c73087ff2b3881',
      explanation: 'Cryptographic digest divergence! Even a single altered byte causes complete hash randomization due to the avalanche effect. Potential malware insertion or unauthorized tampering.',
    },
    MISSING: {
      title: 'VERDICT: MISSING (FILE DELETED/MOVED)',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: <FileWarning className="w-8 h-8 text-amber-600" />,
      targetStatus: 'Path Not Found on Filesystem',
      baselineHash: '4e2b08fa16058c9735d480be631ef09c0f9949b925b6a37fc6f92a1ec70f443a',
      computedHash: 'ENOENT: No such file or directory at target path',
      explanation: 'Baseline exists in SQLite, but target file is missing from filesystem. Indicates accidental deletion, directory renaming, or wiper malware activity.',
    },
    ERROR: {
      title: 'VERDICT: ERROR (PERMISSION DENIED / UNREADABLE)',
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
      icon: <XCircle className="w-8 h-8 text-purple-600" />,
      targetStatus: 'Access Denied or I/O Lock',
      baselineHash: '4e2b08fa16058c9735d480be631ef09c0f9949b925b6a37fc6f92a1ec70f443a',
      computedHash: 'EACCES: Permission denied (Read lock or restricted ACL)',
      explanation: 'System was unable to read file stream due to operating system permission boundary, exclusive lock, or missing baseline record.',
    },
  };

  const currentVerdict = verdictData[selectedVerdict];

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
            <p className="text-sm sm:text-base text-blue-electric font-medium">
              {project.tagline}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {project.githubUrl && (
              <Button3D
                variant="primary"
                size="md"
                href={project.githubUrl}
                external
                icon={<GithubIcon className="w-4 h-4" />}
              >
                GitHub Repository
              </Button3D>
            )}
          </div>
        </div>

        <p className="text-sm sm:text-base text-text-muted leading-relaxed">
          {project.fullDescription}
        </p>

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

      {/* ANIMATED FILE INTEGRITY COMPARISON VISUAL */}
      <div className="bg-surface-50 rounded-3xl border border-border p-6 sm:p-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
              FORENSIC COMPARATOR ENGINE
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
              File Integrity Verification Visualizer
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-0.5">
              Select any deterministic verdict to inspect how the SHA-256 verification comparator evaluates integrity.
            </p>
          </div>

          {/* Verdict Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-2xl border border-border">
            {(['MATCHED', 'MODIFIED', 'MISSING', 'ERROR'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setSelectedVerdict(v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold font-mono transition-all ${
                  selectedVerdict === v
                    ? 'bg-navy text-white shadow-xs'
                    : 'text-text-muted hover:text-navy hover:bg-surface-100'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Comparator Card */}
        <div className="bg-white rounded-2xl border border-border p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-center gap-4 pb-4 border-b border-border">
            {currentVerdict.icon}
            <div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono border ${currentVerdict.badgeColor}`}
              >
                {currentVerdict.title}
              </span>
              <p className="text-xs text-text-muted mt-1">{currentVerdict.explanation}</p>
            </div>
          </div>

          {/* Side by side Hashes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            {/* Baseline Hash */}
            <div className="p-4 rounded-xl bg-surface-100 border border-border space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-navy uppercase text-[10px]">
                  Trusted SQLite Baseline Hash
                </span>
                <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Immutable Record
                </span>
              </div>
              <p className="text-slate-800 break-all select-all bg-white p-2.5 rounded-lg border border-border">
                {currentVerdict.baselineHash}
              </p>
              <span className="text-[10px] text-text-muted block">
                Source: integrity_checker.db (Stored upon baseline creation)
              </span>
            </div>

            {/* Live Computed Target Hash */}
            <div className="p-4 rounded-xl bg-surface-100 border border-border space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-navy uppercase text-[10px]">
                  Live Target File Hash
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded border ${currentVerdict.badgeColor}`}
                >
                  {currentVerdict.targetStatus}
                </span>
              </div>
              <p
                className={`break-all select-all p-2.5 rounded-lg border ${
                  selectedVerdict === 'MATCHED'
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : selectedVerdict === 'MODIFIED'
                    ? 'bg-red-50 text-red-900 border-red-200'
                    : 'bg-white text-slate-800 border-border'
                }`}
              >
                {currentVerdict.computedHash}
              </p>
              <span className="text-[10px] text-text-muted block">
                Streaming 64 KB chunk verification buffer (O(1) memory)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dual Interface & Defensive Engineering */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 space-y-4 shadow-sm">
          <h3 className="text-lg font-bold text-navy flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-electric" />
            Core Implementation Capabilities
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

        <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 space-y-4 shadow-sm">
          <h3 className="text-lg font-bold text-navy flex items-center gap-2">
            <Terminal className="w-5 h-5 text-blue-electric" />
            Dual Interface: Web Dashboard + CLI
          </h3>
          <div className="space-y-3 text-xs text-text-muted leading-relaxed">
            <p>
              Engineered with a dual-access architecture to satisfy both interactive user audits and automated cron/systemd scripts:
            </p>
            <div className="p-3 bg-slate-950 text-slate-200 rounded-xl font-mono text-xs space-y-1">
              <span className="text-slate-400"># 1. Terminal CLI Automation</span>
              <div className="text-emerald-400">python cli.py baseline /etc/nginx/nginx.conf</div>
              <div className="text-emerald-400">python cli.py verify /etc/nginx/nginx.conf --report json</div>
            </div>
            <p>
              The Flask web dashboard presents real-time verification tabs, file drag-and-drop, and downloadable formal audit reports formatted for structured incident analysis and audit trails.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
