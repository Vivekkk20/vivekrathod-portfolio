import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Download, ExternalLink, Hash, Check, Copy, ShieldCheck, CheckCircle2, FileWarning } from 'lucide-react';
import { Certificate } from '../../types';

interface CertificateModalProps {
  certificate: Certificate | null;
  previewImage?: string;
  onClose: () => void;
}

function isPdf(src: string): boolean {
  return src.toLowerCase().includes('.pdf');
}

function isDirectFileUrl(url: string): boolean {
  return /\.(pdf|jpg|jpeg|png|webp|svg)(\?|$)/i.test(url);
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  certificate,
  previewImage,
  onClose,
}) => {
  const [copiedId, setCopiedId] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [imgError, setImgError] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setZoomed(false);
    setImgError(false);
    setCopiedId(false);
  }, [certificate?.id]);

  useEffect(() => {
    if (!certificate) return;
    triggerRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => closeBtnRef.current?.focus(), 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      triggerRef.current?.focus?.();
    };
  }, [certificate, onClose]);

  const copyCredentialId = useCallback(() => {
    if (!certificate?.credentialId) return;
    navigator.clipboard.writeText(certificate.credentialId);
    setCopiedId(true);
    window.setTimeout(() => setCopiedId(false), 2000);
  }, [certificate?.credentialId]);

  if (!certificate) return null;

  const localFile = certificate.originalFile ?? null;
  const remoteDirectFile =
    certificate.verificationUrl && isDirectFileUrl(certificate.verificationUrl)
      ? certificate.verificationUrl
      : null;

  const originalSrc = localFile ?? remoteDirectFile ?? null;
  const displaySrc = previewImage ?? originalSrc;
  const displayIsPdf = !previewImage && !!originalSrc && isPdf(originalSrc);
  const profilePageUrl =
    certificate.verificationUrl && (!localFile || !isDirectFileUrl(certificate.verificationUrl))
      ? certificate.verificationUrl
      : null;

  return (
    <div
      className="st-dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={certificate.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`st-dialog st-viewer ${zoomed ? 'is-zoom' : ''}`}>
        <div className="st-row st-viewer-head">
          <div className="st-viewer-title-group">
            <small>{certificate.category} · {certificate.issueDate}</small>
            <div className="st-serif">{certificate.title}</div>
            <div className="st-viewer-issuer">{certificate.issuer}</div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="st-round"
            onClick={onClose}
            aria-label="Close certificate"
          >
            ×
          </button>
        </div>

        <div className="st-zoomwrap">
          {!displaySrc ? (
            <div className="st-viewer-empty">
              <FileWarning className="w-8 h-8" />
              <p>Original certificate file has not been uploaded yet.</p>
            </div>
          ) : displayIsPdf ? (
            <iframe
              src={`${displaySrc}#toolbar=1&navpanes=0&scrollbar=0&view=FitH`}
              title={`${certificate.title} — Original Certificate`}
              className="st-viewer-pdf"
              onError={() => setImgError(true)}
            />
          ) : imgError ? (
            <div className="st-viewer-empty">
              <FileWarning className="w-8 h-8" />
              <p>Could not load certificate preview.</p>
              {originalSrc && (
                <a href={originalSrc} target="_blank" rel="noopener noreferrer" className="st-link">
                  Open file directly ↗
                </a>
              )}
            </div>
          ) : (
            <img
              src={displaySrc}
              alt={`${certificate.title} — Original Certificate`}
              onError={() => setImgError(true)}
            />
          )}
        </div>

        {certificate.credentialId && (
          <div className="st-viewer-meta">
            <Hash className="w-3.5 h-3.5" />
            <span>ID: <code>{certificate.credentialId}</code></span>
            <button type="button" className="st-copy-btn" onClick={copyCredentialId}>
              {copiedId ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
            </button>
          </div>
        )}

        {certificate.description && (
          <p className="st-viewer-desc">{certificate.description}</p>
        )}

        {certificate.skills?.length > 0 && (
          <div className="st-viewer-skills">
            {certificate.skills.map((skill) => (
              <span key={skill} className="st-viewer-skill">
                <CheckCircle2 className="w-3 h-3" /> {skill}
              </span>
            ))}
          </div>
        )}

        <div className="st-row st-viewer-actions">
          <div className="st-actions">
            {!displayIsPdf && displaySrc && (
              <button
                type="button"
                className="st-btn"
                onClick={() => setZoomed((z) => !z)}
              >
                {zoomed ? 'Fit to screen' : 'Zoom +'}
              </button>
            )}
            {profilePageUrl && (
              <a
                className="st-btn"
                href={profilePageUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Verify <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          <div className="st-actions">
            {originalSrc && (
              <a
                className="st-btn"
                href={originalSrc}
                download
              >
                <Download className="w-3.5 h-3.5" /> Download
              </a>
            )}
            {originalSrc && (
              <a
                className="st-btn st-solid"
                href={originalSrc}
                target="_blank"
                rel="noopener noreferrer"
              >
                Original certificate ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
