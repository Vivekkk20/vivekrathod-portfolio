import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  Copy,
  Check,
} from 'lucide-react';
import { GithubIcon } from '../../components/common/Icons';
import { Button3D } from '../../components/common/Button3D';
import { PROJECTS_DATA } from '../../data/portfolioData';

export const SecureVaultPage: React.FC = () => {
  const project = PROJECTS_DATA.find((p) => p.slug === 'securevault')!;

  const [inputVal, setInputVal] = useState('CyberSec#2026_Tr1@d!');
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => {
    const s = inputVal;
    const len = s.length;
    let pool = 0;
    if (/[a-z]/.test(s)) pool += 26;
    if (/[A-Z]/.test(s)) pool += 26;
    if (/[0-9]/.test(s)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(s)) pool += 33;

    const entropy = pool > 0 && len > 0 ? Math.round(len * Math.log2(pool)) : 0;
    const hasWalk = /qwerty|asdf|123456|password|admin/i.test(s);
    const hasRepeats = /(.)\1{2,}/.test(s);

    const checks = [
      { label: '12+ characters length', pass: len >= 12 },
      { label: 'Contains uppercase letters (A-Z)', pass: /[A-Z]/.test(s) },
      { label: 'Contains lowercase letters (a-z)', pass: /[a-z]/.test(s) },
      { label: 'Contains numerical digits (0-9)', pass: /[0-9]/.test(s) },
      { label: 'Contains special symbols (!@#$)', pass: /[^a-zA-Z0-9]/.test(s) },
      { label: 'Not in common dictionary blacklist', pass: !hasWalk },
      { label: 'Avoids repetitive sequences', pass: !hasRepeats },
    ];

    const passedCount = checks.filter((c) => c.pass).length;
    const score = Math.round((passedCount / checks.length) * 100);

    return { len, pool, entropy, checks, passedCount, score, hasWalk, hasRepeats };
  }, [inputVal]);

  const copyPassword = () => {
    navigator.clipboard.writeText(inputVal);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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

      {/* Interactive Shannon Entropy & Pattern Visualizer */}
      <div className="bg-surface-50 rounded-3xl border border-border p-6 sm:p-10 space-y-6">
        <div className="max-w-2xl">
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            MATHEMATICAL ENTROPY ENGINE
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            Shannon Entropy & Pattern Analysis Interactive Demo
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            Simulates the NIST SP 800-63B evaluation logic executed in SecureVault. Evaluated strictly in volatile client memory.
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-navy">
            Test Input String
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="flex-1 p-3.5 rounded-2xl border border-border bg-white text-navy font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-electric shadow-2xs"
            />
            <button
              onClick={copyPassword}
              className="p-3.5 rounded-2xl border border-border bg-white hover:bg-surface-100 text-navy transition-colors flex items-center justify-center shadow-2xs"
              title="Copy to clipboard"
            >
              {copied ? <Check className="w-5 h-5 text-emerald-600" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 bg-white rounded-2xl border border-border">
            <span className="text-text-muted font-mono uppercase text-[10px]">Shannon Entropy</span>
            <div className="flex items-baseline gap-1 mt-1">
              <strong className="text-2xl font-bold text-blue-electric">{analysis.entropy}</strong>
              <span className="text-xs text-text-muted">bits</span>
            </div>
            <span className="text-[10px] text-text-muted block mt-1">H = L × log₂(R)</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-border">
            <span className="text-text-muted font-mono uppercase text-[10px]">Character Pool (R)</span>
            <div className="flex items-baseline gap-1 mt-1">
              <strong className="text-2xl font-bold text-navy">{analysis.pool}</strong>
              <span className="text-xs text-text-muted">symbols</span>
            </div>
            <span className="text-[10px] text-text-muted block mt-1">Total possible domain</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-border">
            <span className="text-text-muted font-mono uppercase text-[10px]">Checks Passed</span>
            <div className="flex items-baseline gap-1 mt-1">
              <strong className="text-2xl font-bold text-emerald-600">
                {analysis.passedCount}/{analysis.checks.length}
              </strong>
            </div>
            <span className="text-[10px] text-text-muted block mt-1">Security Score: {analysis.score}%</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-border">
            <span className="text-text-muted font-mono uppercase text-[10px]">Pattern Risk</span>
            <div className="mt-1">
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  analysis.hasWalk || analysis.hasRepeats
                    ? 'bg-red-100 text-red-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {analysis.hasWalk ? 'Keyboard Walk Found' : analysis.hasRepeats ? 'Repeats Detected' : 'Clean Sequences'}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Checklist */}
        <div className="bg-white rounded-2xl p-5 border border-border space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-navy font-mono mb-2">
            Dynamic 7-Point Password Requirements Checklist:
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {analysis.checks.map((c, i) => (
              <div
                key={i}
                className={`flex items-center gap-2 p-2 rounded-xl border ${
                  c.pass
                    ? 'bg-emerald-50/50 border-emerald-200 text-emerald-950 font-medium'
                    : 'bg-surface-50 border-border text-text-muted'
                }`}
              >
                <CheckCircle2
                  className={`w-4 h-4 ${c.pass ? 'text-emerald-600' : 'text-slate-300'}`}
                />
                <span>{c.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Core Features & Principles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 space-y-4 shadow-sm">
          <h3 className="text-lg font-bold text-navy flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-electric" />
            Key Architecture & Features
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
            <Lock className="w-5 h-5 text-blue-electric" />
            Zero-Knowledge Principles
          </h3>
          <p className="text-xs text-text-muted leading-relaxed">
            SecureVault operates on strict zero-knowledge in-memory guarantees:
          </p>
          <div className="space-y-3 text-xs text-text-muted">
            <div className="p-3 rounded-xl bg-surface-100 border border-border">
              <strong className="text-navy block">1. Volatile Memory Only:</strong>
              No credential data is ever written to disk, SQLite, or browser localStorage.
            </div>
            <div className="p-3 rounded-xl bg-surface-100 border border-border">
              <strong className="text-navy block">2. Hardware-Seeded CSPRNG:</strong>
              The generator uses Python&apos;s standard library \`secrets\` module, drawing randomness from OS cryptographic entropy pools (/dev/urandom or Windows CryptGenRandom).
            </div>
            <div className="p-3 rounded-xl bg-surface-100 border border-border">
              <strong className="text-navy block">3. NIST SP 800-63B Alignment:</strong>
              Prioritizes password length, passphrase structure, and dictionary rejection over arbitrary forced symbol rotation policies.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
