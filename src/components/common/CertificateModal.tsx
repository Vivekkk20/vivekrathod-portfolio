
import React, { useEffect, useState, useCallback } from 'react';
import {
  X,
  Download,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  FileImage,
  FileWarning,
  Hash,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { Certificate } from '../../types';

interface CertificateModalProps {
  certificate: Certificate | null;
  onClose: () => void;
}

/** Detect whether a path/URL resolves to a PDF */
function isPdf(src: string): boolean {
  return src.toLowerCase().includes('.pdf');
}

/** Detect whether a URL is a direct-file URL (not a profile/page link) */
function isDirectFileUrl(url: string): boolean {
  return /\.(pdf|jpg|jpeg|png|webp|svg)(\?|$)/i.test(url);
}

export const CertificateModal: React.FC<CertificateModalProps> = ({ certificate, onClose }) => {
  const [copiedId, setCopiedId] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [imgError, setImgError] = useState(false);

  /* ── Reset state when certificate changes ── */
  useEffect(() => {
    setZoom(1);
    setImgError(false);
    setCopiedId(false);
  }, [certificate?.id]);

  /* ── Keyboard / body-scroll management ── */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (certificate) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'auto';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [certificate, onClose]);

  const copyCredentialId = useCallback(() => {
    if (!certificate?.credentialId) return;
    navigator.clipboard.writeText(certificate.credentialId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  }, [certificate?.credentialId]);

  if (!certificate) return null;

  /* ── Determine which source to show ── */
  // Priority 1: local file uploaded to /public/certificates/
  // Priority 2: a verificationUrl that points directly at a PDF/image file
  // Priority 3: nothing — show honest "not uploaded" state
  const localFile = certificate.originalFile ?? null;
  const remoteDirectFile =
    certificate.verificationUrl && isDirectFileUrl(certificate.verificationUrl)
      ? certificate.verificationUrl
      : null;

  const viewSrc = localFile ?? remoteDirectFile ?? null;
  const downloadSrc = localFile ?? remoteDirectFile ?? null;
  const profilePageUrl =
    !localFile && certificate.verificationUrl && !isDirectFileUrl(certificate.verificationUrl)
      ? certificate.verificationUrl
      : null;

  const srcIsPdf = viewSrc ? isPdf(viewSrc) : false;
  const hasAnything = !!viewSrc;

  /* ── Zoom helpers ── */
  const zoomIn  = () => setZoom((z) => Math.min(z + 0.25, 3));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));
  const zoomReset = () => setZoom(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-navy/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal shell */}
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-[0_30px_80px_rgba(15,23,42,0.30)] border border-border overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]">

        {/* ── Header bar ── */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-border bg-surface-50 flex-shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-electric border border-blue-200 text-[10px] font-bold uppercase font-mono">
                {certificate.category}
              </span>
              {certificate.featured && (
                <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold uppercase font-mono">
                  Featured
                </span>
              )}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-navy leading-snug mt-1 pr-4">
              {certificate.title}
            </h2>
            <p className="text-xs text-blue-electric font-semibold mt-0.5">{certificate.issuer}</p>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 p-2 rounded-xl hover:bg-surface-200 text-text-muted hover:text-navy transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Viewer area ── */}
        <div className="flex-1 overflow-y-auto min-h-0">

          {/* Original Certificate Viewer */}
          <div className="bg-zinc-100 border-b border-border">

            {/* Toolbar — only show when there's something to view */}
            {hasAnything && (
              <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-border gap-2 flex-wrap">
                <div className="flex items-center gap-1 text-xs text-text-muted font-mono">
                  {srcIsPdf ? (
                    <><FileImage className="w-3.5 h-3.5 text-red-500" /> PDF Document</>
                  ) : (
                    <><FileImage className="w-3.5 h-3.5 text-blue-electric" /> Image</>
                  )}
                  {localFile && (
                    <span className="ml-2 text-emerald-600 font-semibold">● Local file</span>
                  )}
                  {!localFile && remoteDirectFile && (
                    <span className="ml-2 text-amber-600 font-semibold">● Remote file (Forage)</span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {!srcIsPdf && (
                    <>
                      <button
                        onClick={zoomOut}
                        disabled={zoom <= 0.5}
                        className="p-1.5 rounded-lg hover:bg-surface-200 disabled:opacity-30 transition-colors"
                        title="Zoom out"
                      >
                        <ZoomOut className="w-3.5 h-3.5 text-navy" />
                      </button>
                      <span className="text-[11px] font-mono text-navy w-9 text-center">
                        {Math.round(zoom * 100)}%
                      </span>
                      <button
                        onClick={zoomIn}
                        disabled={zoom >= 3}
                        className="p-1.5 rounded-lg hover:bg-surface-200 disabled:opacity-30 transition-colors"
                        title="Zoom in"
                      >
                        <ZoomIn className="w-3.5 h-3.5 text-navy" />
                      </button>
                      <button
                        onClick={zoomReset}
                        className="p-1.5 rounded-lg hover:bg-surface-200 transition-colors"
                        title="Reset zoom"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-navy" />
                      </button>
                    </>
                  )}
                  {downloadSrc && (
                    <a
                      href={downloadSrc}
                      download
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-electric text-white text-[11px] font-semibold hover:bg-blue-700 transition-colors"
                      title="Download certificate"
                    >
                      <Download className="w-3 h-3" />
                      Download
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Content */}
            <div className="relative overflow-auto" style={{ maxHeight: '55vh', minHeight: '220px' }}>
              {!hasAnything ? (
                /* ── Not uploaded state ── */
                <div className="flex flex-col items-center justify-center gap-4 py-16 px-6 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-zinc-200 flex items-center justify-center">
                    <FileWarning className="w-7 h-7 text-zinc-500" />
                  </div>
                  <div>
                    <p className="font-bold text-navy text-sm">Original certificate not uploaded yet</p>
                    <p className="text-xs text-text-muted mt-1 max-w-sm">
                      The original certificate file has not been added to this portfolio.
                      {certificate.verificationUrl && (
                        <> You can view the credential record on the issuer's platform instead.</>
                      )}
                    </p>
                  </div>
                  {profilePageUrl && (
                    <a
                      href={profilePageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-electric text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      View on Issuer Platform
                    </a>
                  )}
                </div>
              ) : srcIsPdf ? (
                /* ── Embedded PDF viewer ── */
                <iframe
                  src={viewSrc + '#toolbar=1&navpanes=0&scrollbar=0&view=FitH'}
                  title={`${certificate.title} — Original Certificate`}
                  className="w-full border-0 block"
                  style={{ height: '55vh', minHeight: '320px' }}
                  onError={() => setImgError(true)}
                />
              ) : imgError ? (
                /* ── Image load error ── */
                <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
                  <FileWarning className="w-9 h-9 text-zinc-400" />
                  <p className="text-sm font-bold text-navy">Could not load certificate image</p>
                  <a
                    href={viewSrc!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-electric underline"
                  >
                    Open file directly →
                  </a>
                </div>
              ) : (
                /* ── Image certificate ── */
                <div
                  className="flex items-start justify-center p-4 overflow-auto"
                  style={{ minHeight: '220px' }}
                >
                  <img
                    src={viewSrc!}
                    alt={`${certificate.title} — Original Certificate`}
                    style={{
                      transform: `scale(${zoom})`,
                      transformOrigin: 'top center',
                      transition: 'transform 0.2s ease',
                      maxWidth: '100%',
                      display: 'block',
                    }}
                    onError={() => setImgError(true)}
                    className="rounded-lg shadow-lg"
                  />
                </div>
              )}
            </div>
          </div>

          {/* ── Metadata section ── */}
          <div className="p-5 space-y-5">

            {/* Credential ID */}
            {certificate.credentialId && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-text-muted">
                <div className="flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5 text-blue-electric flex-shrink-0" />
                  <span>Credential ID:</span>
                  <span className="font-semibold text-navy select-all bg-surface-100 px-2 py-0.5 rounded border border-border">
                    {certificate.credentialId}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={copyCredentialId}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-electric hover:bg-blue-100 font-sans font-semibold transition-colors"
                >
                  {copiedId ? (
                    <><Check className="w-3 h-3 text-emerald-600" /><span className="text-emerald-700">Copied!</span></>
                  ) : (
                    <><Copy className="w-3 h-3" /><span>Copy</span></>
                  )}
                </button>
                <span className="text-text-muted ml-1">{certificate.issueDate}</span>
              </div>
            )}

            {/* Description */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                About This Credential
              </h4>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                {certificate.description}
              </p>
            </div>

            {/* Skills */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-navy mb-2">
                Demonstrated Skills
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {certificate.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-100 border border-border text-xs text-navy font-medium"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Action bar */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-2.5 border-t border-border">
              {/* Verify on issuer platform (profile pages or when no local file) */}
              {profilePageUrl && (
                <a
                  href={profilePageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-electric text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verify on Issuer Platform
                  <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
                </a>
              )}
              {/* Download original */}
              {downloadSrc && (
                <a
                  href={downloadSrc}
                  download
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-100 border border-border text-navy text-xs font-semibold hover:bg-surface-200 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Original
                </a>
              )}
              <button
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-100 border border-border text-navy text-xs font-semibold hover:bg-surface-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
