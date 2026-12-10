import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  CheckCircle2,
  Activity,
} from 'lucide-react';
import { GithubIcon } from '../../components/common/Icons';
import { Button3D } from '../../components/common/Button3D';
import { PROJECTS_DATA } from '../../data/portfolioData';

export const StegoVaultPage: React.FC = () => {
  const project = PROJECTS_DATA.find((p) => p.slug === 'stegovault')!;
  const [activePipeline, setActivePipeline] = useState<'encode' | 'decode'>('encode');

  const encodingSteps = [
    { num: '01', title: 'Secret Payload', desc: 'Plaintext message or binary file provided by user in memory.' },
    { num: '02', title: 'zlib Compression', desc: 'Lossless compression reduces payload footprint and flattens entropy.' },
    { num: '03', title: 'Scrypt KDF', desc: 'Derives 256-bit encryption key with N=16384, r=8, p=1 memory-hard salt.' },
    { num: '04', title: 'AES-256-GCM', desc: 'Encrypts payload and computes a 128-bit GHASH authentication tag.' },
    { num: '05', title: 'SVLT Envelope', desc: 'Packages 56-byte binary wire header containing salt, nonce, and tag as AAD.' },
    { num: '06', title: 'RGB LSB Embedding', desc: 'Sequentially replaces least significant bits of red, green, and blue raster channels.' },
    { num: '07', title: 'Stego Image Carrier', desc: 'Exports visually indistinguishable PNG, BMP, or TIFF lossless image.' },
  ];

  const decodingSteps = [
    { num: '01', title: 'Stego Image Carrier', desc: 'Suspicious or transmitted lossless image uploaded to local engine.' },
    { num: '02', title: 'Bitstream Extraction', desc: 'Sequential stream of LSBs read from RGB channels; alpha channel preserved.' },
    { num: '03', title: 'SVLT Header Parse', desc: 'Extracts magic bytes, payload length, 16-byte salt, 12-byte nonce, 16-byte tag.' },
    { num: '04', title: 'Scrypt KDF', desc: 'Passphrase combined with extracted salt to re-derive the 256-bit AES key.' },
    { num: '05', title: 'AEAD Tag Verification', desc: 'GHASH tag computed over ciphertext & AAD; any tamper aborts immediately.' },
    { num: '06', title: 'AES-256-GCM Decrypt', desc: 'Decryption performed strictly in memory; zlib decompression decompresses body.' },
    { num: '07', title: 'Original Payload', desc: 'Authentic decrypted secret payload delivered back to user.' },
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

      {/* VISUAL INTERACTIVE ENCODING & DECODING PIPELINES */}
      <div className="bg-surface-50 rounded-3xl border border-border p-6 sm:p-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
              CRYPTOGRAPHIC ARCHITECTURE
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
              Cryptographic Pipeline Visualizer
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-0.5">
              Strict Defense-in-Depth: Payloads are always encrypted and authenticated before embedding into pixel bits.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-border">
            <button
              onClick={() => setActivePipeline('encode')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activePipeline === 'encode'
                  ? 'bg-blue-electric text-white shadow-2xs'
                  : 'text-navy hover:bg-surface-100'
              }`}
            >
              Encoding Pipeline (Hiding)
            </button>
            <button
              onClick={() => setActivePipeline('decode')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activePipeline === 'decode'
                  ? 'bg-blue-electric text-white shadow-2xs'
                  : 'text-navy hover:bg-surface-100'
              }`}
            >
              Decoding Pipeline (Extraction)
            </button>
          </div>
        </div>

        {/* Pipeline Diagram */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {(activePipeline === 'encode' ? encodingSteps : decodingSteps).map((step, idx) => (
            <div
              key={step.num}
              className="bg-white p-4 rounded-2xl border border-border shadow-xs flex flex-col justify-between relative group hover:border-blue-electric hover:shadow-md transition-all"
            >
              <div>
                <span className="text-xs font-mono font-bold text-blue-electric block mb-1">
                  Step {step.num}
                </span>
                <h4 className="text-xs font-bold text-navy">{step.title}</h4>
                <p className="text-[11px] text-text-muted mt-1 leading-snug">{step.desc}</p>
              </div>

              {idx < 6 && (
                <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-blue-electric font-bold">
                  →
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Features Grid & Mathematical Fidelity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 space-y-4 shadow-sm">
          <h3 className="text-lg font-bold text-navy flex items-center gap-2">
            <Lock className="w-5 h-5 text-blue-electric" />
            Cryptographic & Steganographic Guarantees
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
          <h3 className="text-lg font-bold text-navy flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-electric" />
            Steganalysis & Mathematical Quality Metrics
          </h3>

          <div className="space-y-4 text-xs text-text-muted leading-relaxed">
            <div className="p-3.5 rounded-xl bg-surface-100 border border-border">
              <span className="font-bold text-navy block text-xs mb-1">
                Peak Signal-to-Noise Ratio (PSNR &gt; 70 dB)
              </span>
              Calculates logarithmic ratio between maximum pixel power ($MAX_I = 255$) and Mean Squared Error ($MSE$). A PSNR exceeding 70 dB proves the carrier exhibits zero human-perceivable visual distortion.
            </div>

            <div className="p-3.5 rounded-xl bg-surface-100 border border-border">
              <span className="font-bold text-navy block text-xs mb-1">
                Chi-Square ($\chi^2$) Statistical Attack
              </span>
              Applies Westfeld & Pfitzmann Pairs of Values (PoV) statistical analysis. Compares observed frequency counts between adjacent pixel pairs ($2k$ and $2k+1$) against theoretical expectations to calculate a detection $p$-value.
            </div>

            <div className="p-3.5 rounded-xl bg-surface-100 border border-border">
              <span className="font-bold text-navy block text-xs mb-1">
                Bit-0 Plane Slicing
              </span>
              Isolates least significant bit layers across RGB channels via vectorized NumPy bitmasking (\`arr & 1\`) to visually expose anomalous watermark blocks or spatial patterns.
            </div>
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
