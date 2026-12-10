import React, { useRef, useState } from 'react';
import {
  MapPin,
  Copy,
  Check,
  Send,
  FileDown,
  Shield,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../components/common/Icons';
import { Button3D } from '../components/common/Button3D';
import { PERSONAL_INFO } from '../data/portfolioData';

type FieldName = 'name' | 'email' | 'subject' | 'message';

const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

function validateField(field: FieldName, value: string): string | undefined {
  const trimmed = value.trim();
  if (field === 'name') {
    if (trimmed.length < 2) return 'Please enter your full name (at least 2 characters).';
    if (trimmed.length > 100) return 'Full name must be 100 characters or fewer.';
  }
  if (field === 'email') {
    if (!trimmed || trimmed.length > 254 || !STRICT_EMAIL_REGEX.test(trimmed)) {
      return 'Please enter a valid email address in the format you@example.com.';
    }
  }
  if (field === 'subject') {
    if (trimmed.length < 2) return 'Please enter a subject (at least 2 characters).';
    if (trimmed.length > 150) return 'Subject must be 150 characters or fewer.';
  }
  if (field === 'message') {
    if (trimmed.length < 5) return 'Please enter a message (at least 5 characters).';
    if (trimmed.length > 5000) return 'Message must be 5,000 characters or fewer.';
  }
  return undefined;
}

export const ContactPage: React.FC = () => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '', // Honeypot spam trap
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [touchedFields, setTouchedFields] = useState<Partial<Record<FieldName, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const isSubmittingRef = useRef(false);

  const copyEmail = () => {
    navigator.clipboard.writeText(PERSONAL_INFO.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const focusField = (field: FieldName) => {
    const map: Record<FieldName, React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>> = {
      name: nameRef,
      email: emailRef,
      subject: subjectRef,
      message: messageRef,
    };
    map[field]?.current?.focus();
  };

  const handleFieldChange = (field: FieldName, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
    if (statusMessage?.type === 'success') {
      setStatusMessage(null);
    }
    // Clear existing field error once resolved while typing
    if (fieldErrors[field]) {
      const err = validateField(field, value);
      setFieldErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleFieldBlur = (field: FieldName) => {
    if (!touchedFields[field] && !formData[field]) return;
    const err = validateField(field, formData[field]);
    setFieldErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || isSubmitting) return;

    setStatusMessage(null);

    const errors: Partial<Record<FieldName, string>> = {};
    const orderedFields: FieldName[] = ['name', 'email', 'subject', 'message'];
    for (const field of orderedFields) {
      const err = validateField(field, formData[field]);
      if (err) errors[field] = err;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setTouchedFields({ name: true, email: true, subject: true, message: true });
      const firstInvalid = orderedFields.find((f) => errors[f]);
      if (firstInvalid) focusField(firstInvalid);
      setStatusMessage({
        type: 'error',
        text: errors[firstInvalid!] || 'Please fix the highlighted fields and try again.',
      });
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setFieldErrors({});

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
          website: formData.website,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.ok) {
        if (data?.field && ['name', 'email', 'subject', 'message'].includes(data.field)) {
          const f = data.field as FieldName;
          setFieldErrors({ [f]: data.error });
          focusField(f);
        }
        setStatusMessage({
          type: 'error',
          text:
            data?.error ||
            'Failed to send your message. Please try again or email vr6011171@gmail.com directly.',
        });
        return;
      }

      setStatusMessage({
        type: 'success',
        text:
          data.message ||
          'Your message has been sent successfully. Thank you for contacting me!',
      });
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        website: '',
      });
      setTouchedFields({});
      setFieldErrors({});
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Network error while sending your message. Please check your connection and try again.',
      });
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 space-y-16">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-electric text-xs font-semibold tracking-wider uppercase">
          Contact
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-navy tracking-tight leading-tight">
          Let&apos;s talk <span className="text-blue-electric">security.</span>
        </h1>
        <p className="text-base sm:text-lg text-text-muted leading-relaxed">
          Open to cybersecurity internships, SOC analyst and junior penetration testing opportunities, and conversations about security learning.
        </p>
      </div>

      {/* Main Grid: Contact Card (Left) & Form (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Direct Contact Details & Card (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-border shadow-lg p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-border">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-electric to-navy flex items-center justify-center text-white shadow-md shadow-blue-electric/25">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-navy">{PERSONAL_INFO.name}</h3>
              <p className="text-xs text-text-muted">{PERSONAL_INFO.title} · {PERSONAL_INFO.headline}</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            {/* Email with One-Click Copy */}
            <div className="p-4 rounded-2xl bg-surface-50 border border-border space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono uppercase text-[10px] text-text-muted font-bold">
                  Email Address
                </span>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-electric hover:text-navy transition-colors"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600">Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
              <a
                href={`mailto:${PERSONAL_INFO.email}`}
                className="font-mono text-sm font-bold text-navy hover:text-blue-electric transition-colors block"
              >
                {PERSONAL_INFO.email}
              </a>
            </div>

            {/* Location */}
            <div className="p-4 rounded-2xl bg-surface-50 border border-border flex items-center gap-3">
              <MapPin className="w-5 h-5 text-blue-electric flex-shrink-0" />
              <div>
                <span className="font-mono uppercase text-[10px] text-text-muted font-bold block">
                  Location
                </span>
                <strong className="text-xs text-navy">{PERSONAL_INFO.location}</strong>
              </div>
            </div>

            {/* Professional Profiles */}
            <div className="pt-2 space-y-2">
              <span className="font-mono uppercase text-[10px] text-text-muted font-bold block">
                Verified External Profiles
              </span>
              <div className="grid grid-cols-2 gap-2">
                <Button3D
                  variant="secondary"
                  size="sm"
                  href={PERSONAL_INFO.githubUrl}
                  external
                  icon={<GithubIcon className="w-4 h-4" />}
                >
                  GitHub
                </Button3D>
                <Button3D
                  variant="secondary"
                  size="sm"
                  href={PERSONAL_INFO.linkedinUrl}
                  external
                  icon={<LinkedinIcon className="w-4 h-4 text-blue-electric" />}
                >
                  LinkedIn
                </Button3D>
              </div>
            </div>

            {/* Resume Download CTA */}
            <div className="pt-2 space-y-2">
              <Button3D
                variant="primary"
                size="md"
                href="/resume.pdf"
                download="Vivek_Rathod_Resume.pdf"
                icon={<FileDown className="w-4 h-4" />}
                className="w-full"
              >
                Download Formal Resume
              </Button3D>
              <Button3D
                variant="outline"
                size="sm"
                href="/resume.pdf"
                external
                className="w-full text-center"
              >
                View Original PDF in Tab
              </Button3D>
            </div>
          </div>
        </div>

        {/* Right Column: Contact Form with Server-Side Backend Submission (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-border shadow-lg p-6 sm:p-10 space-y-6">
          <div className="space-y-1">
            <h3 id="contact-form-heading" className="text-xl font-bold text-navy">
              Send a Direct Message
            </h3>
            <p className="text-xs text-text-muted">
              Fill in your details below to send a message directly to{' '}
              <strong className="text-navy">{PERSONAL_INFO.email}</strong>.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            action="/api/contact"
            method="POST"
            aria-labelledby="contact-form-heading"
            noValidate
            className="space-y-4 text-xs"
          >
            {/* Hidden Honeypot Spam Field (invisible to users & assistive tech) */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="contact-website">Leave this field empty</label>
              <input
                id="contact-website"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={formData.website}
                onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-name"
                  className="block font-bold uppercase tracking-wider text-navy font-mono text-[10px]"
                >
                  Your Full Name *
                </label>
                <input
                  ref={nameRef}
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  aria-invalid={fieldErrors.name ? 'true' : 'false'}
                  aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                  value={formData.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  onBlur={() => handleFieldBlur('name')}
                  placeholder="e.g. Alex Henderson"
                  className={`w-full p-3 rounded-xl border bg-surface-50 text-navy focus:outline-none focus:ring-2 ${
                    fieldErrors.name
                      ? 'border-red-400 focus:ring-red-400'
                      : 'border-border focus:ring-blue-electric'
                  }`}
                />
                {fieldErrors.name && (
                  <p id="contact-name-error" className="text-[11px] text-red-700 flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.name}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-email"
                  className="block font-bold uppercase tracking-wider text-navy font-mono text-[10px]"
                >
                  Your Email Address *
                </label>
                <input
                  ref={emailRef}
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={fieldErrors.email ? 'true' : 'false'}
                  aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                  value={formData.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  onBlur={() => handleFieldBlur('email')}
                  placeholder="e.g. alex@company.com"
                  className={`w-full p-3 rounded-xl border bg-surface-50 text-navy focus:outline-none focus:ring-2 ${
                    fieldErrors.email
                      ? 'border-red-400 focus:ring-red-400'
                      : 'border-border focus:ring-blue-electric'
                  }`}
                />
                {fieldErrors.email && (
                  <p id="contact-email-error" className="text-[11px] text-red-700 flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.email}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-subject"
                className="block font-bold uppercase tracking-wider text-navy font-mono text-[10px]"
              >
                Subject / Topic *
              </label>
              <input
                ref={subjectRef}
                id="contact-subject"
                name="subject"
                type="text"
                required
                minLength={2}
                maxLength={150}
                aria-invalid={fieldErrors.subject ? 'true' : 'false'}
                aria-describedby={fieldErrors.subject ? 'contact-subject-error' : undefined}
                value={formData.subject}
                onChange={(e) => handleFieldChange('subject', e.target.value)}
                onBlur={() => handleFieldBlur('subject')}
                placeholder="e.g. Cybersecurity Internship / Student Research Collaboration"
                className={`w-full p-3 rounded-xl border bg-surface-50 text-navy focus:outline-none focus:ring-2 ${
                  fieldErrors.subject
                    ? 'border-red-400 focus:ring-red-400'
                    : 'border-border focus:ring-blue-electric'
                }`}
              />
              {fieldErrors.subject && (
                <p id="contact-subject-error" className="text-[11px] text-red-700 flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.subject}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-message"
                className="block font-bold uppercase tracking-wider text-navy font-mono text-[10px]"
              >
                Your Message *
              </label>
              <textarea
                ref={messageRef}
                id="contact-message"
                name="message"
                required
                minLength={5}
                maxLength={5000}
                rows={5}
                aria-invalid={fieldErrors.message ? 'true' : 'false'}
                aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                value={formData.message}
                onChange={(e) => handleFieldChange('message', e.target.value)}
                onBlur={() => handleFieldBlur('message')}
                placeholder="Write your message here..."
                className={`w-full p-3 rounded-xl border bg-surface-50 text-navy focus:outline-none focus:ring-2 leading-relaxed ${
                  fieldErrors.message
                    ? 'border-red-400 focus:ring-red-400'
                    : 'border-border focus:ring-blue-electric'
                }`}
              />
              {fieldErrors.message && (
                <p id="contact-message-error" className="text-[11px] text-red-700 flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.message}</span>
                </p>
              )}
            </div>

            {statusMessage && (
              <div
                role="status"
                aria-live="polite"
                className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2 ${
                  statusMessage.type === 'success'
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : 'bg-red-50 text-red-900 border-red-200'
                }`}
              >
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            <Button3D
              variant="primary"
              size="lg"
              type="submit"
              disabled={isSubmitting}
              icon={
                isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )
              }
              iconPosition="right"
              className="w-full sm:w-auto disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </Button3D>
          </form>
        </div>
      </div>
    </div>
  );
};
