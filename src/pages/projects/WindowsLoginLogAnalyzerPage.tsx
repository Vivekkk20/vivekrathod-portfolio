import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Filter,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { GithubIcon } from '../../components/common/Icons';
import { Button3D } from '../../components/common/Button3D';
import { PROJECTS_DATA } from '../../data/portfolioData';

export const WindowsLoginLogAnalyzerPage: React.FC = () => {
  const project = PROJECTS_DATA.find((p) => p.slug === 'windows-login-log-analyzer')!;
  const [selectedEventId, setSelectedEventId] = useState<'ALL' | '4624' | '4625'>('ALL');

  const sampleEvents = [
    {
      time: '2026-04-12 09:14:22 UTC',
      eventId: '4625',
      outcome: 'Failed',
      account: 'CORP\\backup_admin',
      computer: 'WIN-LAB-DC01',
      ip: '192.168.56.42',
      logonType: '10 · Remote interactive',
    },
    {
      time: '2026-04-12 09:12:05 UTC',
      eventId: '4625',
      outcome: 'Failed',
      account: 'CORP\\backup_admin',
      computer: 'WIN-LAB-DC01',
      ip: '192.168.56.42',
      logonType: '3 · Network',
    },
    {
      time: '2026-04-12 08:50:11 UTC',
      eventId: '4624',
      outcome: 'Successful',
      account: 'WORKSTATION\\vivek',
      computer: 'WIN-SOC-HOST',
      ip: '127.0.0.1',
      logonType: '2 · Interactive',
    },
    {
      time: '2026-04-12 08:31:49 UTC',
      eventId: '4624',
      outcome: 'Successful',
      account: 'NT AUTHORITY\\SYSTEM',
      computer: 'WIN-LAB-DC01',
      ip: '—',
      logonType: '5 · Service',
    },
  ];

  const visibleEvents =
    selectedEventId === 'ALL'
      ? sampleEvents
      : sampleEvents.filter((evt) => evt.eventId === selectedEventId);

  const logonTypes = [
    { code: '2', label: 'Interactive' },
    { code: '3', label: 'Network' },
    { code: '4', label: 'Batch' },
    { code: '5', label: 'Service' },
    { code: '7', label: 'Unlock' },
    { code: '10', label: 'Remote interactive' },
    { code: '11', label: 'Cached interactive' },
  ];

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

          <div className="flex flex-wrap items-center gap-3">
            {project.githubUrl && (
              <Button3D
                variant="primary"
                size="md"
                href={project.githubUrl}
                external
                icon={<GithubIcon className="w-4 h-4" />}
              >
                Source Code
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
                Live Demo
              </Button3D>
            )}
          </div>
        </div>

        <p className="text-sm sm:text-base text-text-muted leading-relaxed">
          {project.fullDescription}
        </p>

        {/* Technologies */}
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="px-2.5 py-1 rounded-lg bg-surface-100 text-navy border border-border text-xs font-mono font-medium"
            >
              {tech}
            </span>
          ))}
        </div>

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

      {/* INTERACTIVE EVENT FILTER PREVIEW */}
      <div className="bg-surface-50 rounded-3xl border border-border p-6 sm:p-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
              EVENT ID 4624 &amp; 4625 TRIAGE
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
              Security Log Filtering Preview
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-0.5">
              Preview how exported Security CSV records are classified between successful (4624) and failed (4625) logon attempts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-2xl border border-border shrink-0">
            {(['ALL', '4624', '4625'] as const).map((ev) => (
              <button
                key={ev}
                onClick={() => setSelectedEventId(ev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold font-mono whitespace-nowrap transition-all ${
                  selectedEventId === ev
                    ? 'bg-navy text-white shadow-xs'
                    : 'text-text-muted hover:text-navy hover:bg-surface-100'
                }`}
              >
                {ev === 'ALL'
                  ? 'All Events'
                  : ev === '4624'
                  ? '4624 · Success'
                  : '4625 · Failed'}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-border overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-100 border-b border-border text-[11px] font-mono uppercase text-text-muted">
                <tr>
                  <th className="py-3 px-4">Date and time</th>
                  <th className="py-3 px-4">Outcome</th>
                  <th className="py-3 px-4">Event ID</th>
                  <th className="py-3 px-4">Account</th>
                  <th className="py-3 px-4">Computer</th>
                  <th className="py-3 px-4">Source IP</th>
                  <th className="py-3 px-4">Logon type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono">
                {visibleEvents.map((evt, idx) => (
                  <tr key={idx} className="hover:bg-surface-50 transition-colors">
                    <td className="py-3 px-4 text-text-muted whitespace-nowrap">{evt.time}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                          evt.eventId === '4624'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                      >
                        {evt.eventId === '4624' ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : (
                          <ShieldAlert className="w-3 h-3" />
                        )}
                        {evt.outcome}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-navy">{evt.eventId}</td>
                    <td className="py-3 px-4 text-navy">{evt.account}</td>
                    <td className="py-3 px-4 text-text-muted">{evt.computer}</td>
                    <td className="py-3 px-4 text-text-muted">{evt.ip}</td>
                    <td className="py-3 px-4 text-text-muted whitespace-nowrap">{evt.logonType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-surface-50 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-text-muted">
            <span>Illustrative preview — open the Live Demo to load real Windows Security CSVs or explore the built-in dataset.</span>
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-electric hover:underline inline-flex items-center gap-1"
              >
                Open Full Analyzer <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Capabilities & PowerShell Export Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 space-y-4 shadow-sm">
          <h3 className="text-lg font-bold text-navy flex items-center gap-2">
            <Filter className="w-5 h-5 text-blue-electric" />
            Core Analysis Capabilities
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

        <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-navy flex items-center gap-2">
              <Terminal className="w-5 h-5 text-blue-electric" />
              PowerShell CSV Export &amp; Logon Types
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              The analyzer ships with a built-in PowerShell <code className="font-mono text-navy">Get-WinEvent</code> export command that pulls the last 7 days of Security Event IDs 4624 and 4625 into a UTC CSV for local browser inspection.
            </p>
            <div className="p-3 bg-slate-950 text-slate-200 rounded-xl font-mono text-[11px] overflow-x-auto space-y-1">
              <span className="text-slate-400"># Built-in PowerShell export command (7-day Security log CSV)</span>
              <div className="text-emerald-400">
                Get-WinEvent -FilterHashtable @{'{'} LogName = &apos;Security&apos;; Id = 4624, 4625 {'}'}
              </div>
              <div className="text-slate-300">
                | Export-Csv -NoTypeInformation -Encoding UTF8
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-border">
            <div className="flex items-center gap-1.5 text-xs font-bold text-navy">
              <FileSpreadsheet className="w-4 h-4 text-blue-electric" />
              <span>Mapped Windows Logon Types</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {logonTypes.map((lt) => (
                <span
                  key={lt.code}
                  className="px-2.5 py-1 rounded-lg bg-surface-100 border border-border text-[11px] font-mono text-navy"
                >
                  <strong className="text-blue-electric">{lt.code}</strong> · {lt.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
