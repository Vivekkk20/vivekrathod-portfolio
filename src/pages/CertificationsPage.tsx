import React, { Suspense, useState, useMemo } from 'react';
import { Search, ArrowRight, ExternalLink } from 'lucide-react';
import { Card3D } from '../components/common/Card3D';
import { CERTIFICATES_DATA } from '../data/portfolioData';
import { Certificate } from '../types';

const CertificateModal = React.lazy(() =>
  import('../components/common/CertificateModal').then((m) => ({ default: m.CertificateModal }))
);

export const CertificationsPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProvider, setSelectedProvider] = useState<string>('All');
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeModalCert, setActiveModalCert] = useState<Certificate | null>(null);

  const featuredCerts = useMemo(() => CERTIFICATES_DATA.filter((c) => c.featured), []);

  const providers = useMemo(() => {
    const list = Array.from(new Set(CERTIFICATES_DATA.map((c) => c.issuer)));
    return ['All', ...list];
  }, []);

  const years = useMemo(() => {
    const list = Array.from(
      new Set(
        CERTIFICATES_DATA.map((c) => {
          const match = c.issueDate.match(/\b(20\d\d)\b/);
          return match ? match[1] : '2026';
        })
      )
    ).sort().reverse();
    return ['All', ...list];
  }, []);

  const filteredCerts = useMemo(() => {
    return CERTIFICATES_DATA.filter((cert) => {
      const matchCat = selectedCategory === 'All' || cert.category === selectedCategory;
      const matchProv = selectedProvider === 'All' || cert.issuer === selectedProvider;
      const matchYear = selectedYear === 'All' || cert.issueDate.includes(selectedYear);
      const matchSearch =
        !searchQuery.trim() ||
        cert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.issuer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (cert.credentialId && cert.credentialId.toLowerCase().includes(searchQuery.toLowerCase())) ||
        cert.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchCat && matchProv && matchYear && matchSearch;
    });
  }, [selectedCategory, selectedProvider, selectedYear, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 space-y-16">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-electric text-xs font-semibold tracking-wider uppercase">
          Verifiable Academic & Industry Credentials
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-navy tracking-tight leading-tight">
          Certifications & Simulations Gallery
        </h1>
        <p className="text-base text-text-muted leading-relaxed">
          Complete inventory of {CERTIFICATES_DATA.length} completed cybersecurity credentials spanning enterprise job simulations (Deloitte, Mastercard, Tata), cloud security fundamentals, academic conclaves, hands-on lab challenges, and technical networking foundations.
        </p>
      </div>

      {/* FEATURED FIVE SECTION */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
              TOP INDUSTRY SIMULATIONS & WORKSHOPS
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
              Featured 5 Credentials
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredCerts.map((cert) => (
            <Card3D
              key={cert.id}
              className="p-6 flex flex-col justify-between cursor-pointer border-blue-electric/30 shadow-md hover:border-blue-electric"
              onClick={() => setActiveModalCert(cert)}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-electric border border-blue-200 text-[10px] font-bold uppercase font-mono">
                    {cert.category}
                  </span>
                  <span className="text-[11px] font-mono text-text-muted">{cert.issueDate}</span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-navy leading-snug">{cert.title}</h3>
                  <p className="text-xs text-blue-electric font-semibold mt-0.5">
                    {cert.issuer}
                  </p>
                  <p className="text-xs text-text-muted mt-2 line-clamp-3 leading-relaxed">
                    {cert.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1 pt-1">
                  {cert.skills.slice(0, 3).map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded bg-surface-100 text-navy text-[10px] font-mono border border-border"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-border flex items-center justify-between gap-2 text-xs">
                {cert.originalFile ? (
                  <span className="text-blue-electric font-semibold flex items-center gap-1">
                    View Certificate <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                ) : (
                  <span className="text-text-muted font-mono text-[11px] flex items-center gap-1">
                    Certificate File Coming Soon
                  </span>
                )}
                <div className="flex items-center gap-2.5">
                  {cert.credentialId && (
                    <span className="text-[10px] font-mono text-text-muted truncate max-w-[110px]">
                      ID: {cert.credentialId}
                    </span>
                  )}
                  {cert.verificationUrl && (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-blue-electric font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      Verify <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </Card3D>
          ))}
        </div>
      </div>

      {/* COMPLETE CERTIFICATE GALLERY */}
      <div className="space-y-6 pt-6 border-t border-border">
        <div>
          <span className="text-xs font-mono font-bold text-blue-electric uppercase tracking-widest block mb-1">
            COMPLETE CREDENTIAL INVENTORY
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            All {CERTIFICATES_DATA.length} Certificates & Training Records
          </h2>
        </div>

        {/* Filter Bar */}
        <div className="space-y-4 bg-surface-50 p-4 sm:p-6 rounded-3xl border border-border">
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Job Simulations', 'Courses', 'Hands-on Labs', 'Events & Workshops'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    selectedCategory === cat
                      ? 'bg-blue-electric text-white shadow-sm'
                      : 'bg-white text-navy hover:bg-surface-200 border border-border'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative w-full sm:flex-1">
              <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search certificates by title, skill, or ID..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-white text-xs font-medium text-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-blue-electric shadow-2xs"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
                className="flex-1 sm:flex-initial px-3 py-2.5 rounded-xl border border-border bg-white text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-blue-electric shadow-2xs"
              >
                {providers.map((p) => (
                  <option key={p} value={p}>
                    {p === 'All' ? 'All Providers' : p}
                  </option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="flex-1 sm:flex-initial px-3 py-2.5 rounded-xl border border-border bg-white text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-blue-electric shadow-2xs"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y === 'All' ? 'All Years' : y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Certificates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCerts.length === 0 ? (
            <div className="col-span-full py-16 text-center">
              <p className="text-base font-bold text-navy">No certificates match your criteria</p>
              <p className="text-xs text-text-muted mt-1">Try clearing your filters or search term.</p>
            </div>
          ) : (
            filteredCerts.map((cert) => (
              <Card3D
                key={cert.id}
                className="p-6 flex flex-col justify-between cursor-pointer"
                onClick={() => setActiveModalCert(cert)}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-100 text-blue-electric border border-border text-[10px] font-bold uppercase font-mono">
                      {cert.category}
                    </span>
                    <span className="text-[11px] font-mono text-text-muted">{cert.issueDate}</span>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-navy leading-snug">
                      {cert.title}
                    </h3>
                    <p className="text-xs text-blue-electric font-semibold mt-0.5">
                      {cert.issuer}
                    </p>
                    <p className="text-xs text-text-muted mt-2 line-clamp-2 leading-relaxed">
                      {cert.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-border flex items-center justify-between gap-2 text-xs">
                  {cert.originalFile ? (
                    <span className="text-blue-electric font-semibold flex items-center gap-1">
                      View Certificate <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  ) : (
                    <span className="text-text-muted font-mono text-[11px] flex items-center gap-1">
                      Certificate File Coming Soon
                    </span>
                  )}
                  <div className="flex items-center gap-2.5">
                    {cert.credentialId && (
                      <span className="text-[10px] font-mono text-text-muted truncate max-w-[110px]">
                        ID: {cert.credentialId}
                      </span>
                    )}
                    {cert.verificationUrl && (
                      <a
                        href={cert.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-blue-electric font-semibold hover:underline inline-flex items-center gap-1"
                      >
                        Verify <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </Card3D>
            ))
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeModalCert && (
        <Suspense fallback={null}>
          <CertificateModal
            certificate={activeModalCert}
            onClose={() => setActiveModalCert(null)}
          />
        </Suspense>
      )}
    </div>
  );
};
