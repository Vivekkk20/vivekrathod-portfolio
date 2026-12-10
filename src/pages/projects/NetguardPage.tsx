import React from 'react';
import { Link } from 'react-router-dom';
import { GithubIcon } from '../../components/common/Icons';
import { Button3D } from '../../components/common/Button3D';
import { PROJECTS_DATA } from '../../data/portfolioData';

export const NetguardPage: React.FC = () => {
  const project = PROJECTS_DATA.find((p) => p.slug === 'netguard-vulnerability-scanner')!;

  const samplePorts = [
    { port: 23, service: 'Telnet', severity: 'Critical', weakness: 'Unencrypted cleartext protocol transmission', issue: 'Adversary on local network or ISP can sniff cleartext admin credentials in transit.', solution: 'Disable Telnet daemon; deploy OpenSSH on Port 22 with public-key authentication.' },
    { port: 21, service: 'FTP', severity: 'High', weakness: 'Cleartext authentication & potential anonymous login', issue: 'Allows unauthorized file uploads, sensitive data exfiltration, or credential interception.', solution: 'Replace with SFTP/SCP or enforce FTPS (TLS). Disable anonymous access completely.' },
    { port: 445, service: 'SMB', severity: 'High', weakness: 'Direct SMB file sharing exposed to external network', issue: 'Vulnerable to relay attacks, EternalBlue-style exploits, and lateral movement.', solution: 'Block Port 445 at the border firewall; restrict SMB traffic exclusively to internal LAN/VPN.' },
    { port: 3389, service: 'RDP', severity: 'High', weakness: 'Remote Desktop Protocol public listening socket', issue: 'Targeted heavily by automated brute-force dictionaries and ransomware initial access.', solution: 'Place RDP behind a VPN, enforce Network Level Authentication (NLA) and account lockout policies.' },
    { port: 80, service: 'HTTP', severity: 'Medium', weakness: 'Cleartext web traffic without transport encryption', issue: 'Exposes user session cookies and unencrypted web form data to Man-in-the-Middle eavesdropping.', solution: 'Enforce automatic 301 redirects to HTTPS (Port 443) and enable HSTS response headers.' },
    { port: 22, service: 'SSH', severity: 'Medium', weakness: 'Standard administrative port exposed to public IP', issue: 'Receives non-stop automated dictionary password spray bot attempts.', solution: 'Disable root login (PermitRootLogin no), disable passwords in sshd_config, configure Fail2ban.' },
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

      {/* INTERACTIVE NETWORK TOPOLOGY ILLUSTRATION */}
      <div className="bg-surface-50 rounded-3xl border border-border p-6 sm:p-10 space-y-8">
        <div>
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            SCANNING PIPELINE TOPOLOGY
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            High-Concurrency Reconnaissance Architecture
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-2xl">
            Probes 51 enterprise infrastructure ports using concurrent non-blocking worker threads, grabs banners safely, extracts passive ASN/WHOIS records, and scores vulnerabilities quantitatively.
          </p>
        </div>

        {/* Visual Topology Diagram */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="p-4 rounded-2xl bg-white border border-border space-y-2">
            <span className="text-xs font-mono font-bold text-blue-electric block">01 · Target Normalization</span>
            <h4 className="text-xs font-bold text-navy">IPv4 / FQDN Input</h4>
            <p className="text-[11px] text-text-muted leading-relaxed">
              Validates target format, performs forward DNS lookup, checks private/reserved CIDRs, and fetches passive ASN records.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-border space-y-2">
            <span className="text-xs font-mono font-bold text-blue-electric block">02 · Task Distribution</span>
            <h4 className="text-xs font-bold text-navy">51-Port FIFO Queue</h4>
            <p className="text-[11px] text-text-muted leading-relaxed">
              Dispatches enterprise ports (SSH, RDP, SMB, Databases, Mail) to 20 concurrent thread workers with 0.8s timeout.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-border space-y-2">
            <span className="text-xs font-mono font-bold text-blue-electric block">03 · Safe Fingerprinting</span>
            <h4 className="text-xs font-bold text-navy">Banner Extraction</h4>
            <p className="text-[11px] text-text-muted leading-relaxed">
              Probes socket responses safely without crashing services to extract software versions, SSH headers, and HTTP banners.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-border space-y-2">
            <span className="text-xs font-mono font-bold text-blue-electric block">04 · Risk Scoring</span>
            <h4 className="text-xs font-bold text-navy">CVSS-Aligned Engine</h4>
            <p className="text-[11px] text-text-muted leading-relaxed">
              Assigns weighted penalty scores for exposed services: Critical (-25), High (-15), Medium (-8), Low (-3).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-border space-y-2">
            <span className="text-xs font-mono font-bold text-blue-electric block">05 · Executive Output</span>
            <h4 className="text-xs font-bold text-navy">Tri-Format Reporting</h4>
            <p className="text-[11px] text-text-muted leading-relaxed">
              Compiles standalone HTML executive summary, machine-readable JSON, and tabular CSV spreadsheet for audit compliance.
            </p>
          </div>
        </div>
      </div>

      {/* 51-Port Attack Surface Sample Matrix */}
      <div className="space-y-4">
        <div>
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            PORT ATTACK SURFACE MATRIX
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            Vulnerability Weakness & Remediation Mapping
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-2xl">
            NetGuard doesn&apos;t just flag open ports — it explains the exact security risk and delivers concrete firewall and configuration fixes.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-border overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-100 border-b border-border text-navy font-bold uppercase text-[10px] font-mono tracking-wider">
                <tr>
                  <th className="p-3.5 sm:p-4">Port / Service</th>
                  <th className="p-3.5 sm:p-4">Severity</th>
                  <th className="p-3.5 sm:p-4">Weakness Identified</th>
                  <th className="p-3.5 sm:p-4">What Issue Does It Create?</th>
                  <th className="p-3.5 sm:p-4">Actionable Solution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {samplePorts.map((p) => (
                  <tr key={p.port} className="hover:bg-surface-50/80 transition-colors">
                    <td className="p-3.5 sm:p-4 font-mono font-bold text-navy">
                      Port {p.port} ({p.service})
                    </td>
                    <td className="p-3.5 sm:p-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                          p.severity === 'Critical'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : p.severity === 'High'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {p.severity}
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-4 font-medium text-navy">{p.weakness}</td>
                    <td className="p-3.5 sm:p-4 text-text-muted">{p.issue}</td>
                    <td className="p-3.5 sm:p-4 text-emerald-800 font-medium">{p.solution}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Tech Stack & Code Setup */}
      <div className="bg-surface-100 rounded-3xl border border-border p-6 sm:p-8 space-y-4">
        <h3 className="text-base font-bold text-navy">Technologies Utilized</h3>
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((t) => (
            <span
              key={t}
              className="px-3 py-1 rounded-xl bg-white border border-border text-xs font-medium text-navy font-mono"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
