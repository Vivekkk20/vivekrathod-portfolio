import React, { useState, useMemo } from 'react';
import {
  ExternalLink,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Globe,
  Sparkles,
} from 'lucide-react';
import { GithubIcon } from '../components/common/Icons';
import { Card3D } from '../components/common/Card3D';
import { Button3D } from '../components/common/Button3D';
import { PROJECTS_DATA } from '../data/portfolioData';

export const ProjectsPage: React.FC = () => {
  const [selectedFilter, setSelectedFilter] = useState<'All' | 'Offensive' | 'Defensive' | 'Utility' | 'Web' | 'AI'>('All');

  const filteredProjects = useMemo(() => {
    if (selectedFilter === 'All') return PROJECTS_DATA;
    return PROJECTS_DATA.filter((p) => p.category === selectedFilter);
  }, [selectedFilter]);

  const categoryIcons: Record<string, React.ReactNode> = {
    Offensive: <ShieldAlert className="w-4 h-4 text-red-500" />,
    Defensive: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
    Utility: <Terminal className="w-4 h-4 text-cyan-500" />,
    Web: <Globe className="w-4 h-4 text-blue-electric" />,
    AI: <Sparkles className="w-4 h-4 text-purple-500" />,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 space-y-12">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-electric text-xs font-semibold tracking-wider uppercase">
          Projects
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-navy tracking-tight leading-tight">
          Practical security <span className="text-blue-electric">projects.</span>
        </h1>
        <p className="text-base text-text-muted leading-relaxed">
          Seven hands-on projects spanning steganography, file integrity, Windows logon analysis, network scanning, password security, management systems and an AI platform.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-surface-50 p-3 sm:p-4 rounded-2xl border border-border">
        {(['All', 'Offensive', 'Defensive', 'Utility', 'Web', 'AI'] as const).map((filter) => (
          <button
            key={filter}
            onClick={() => setSelectedFilter(filter)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
              selectedFilter === filter
                ? 'bg-blue-electric text-white shadow-sm'
                : 'bg-white text-navy hover:bg-surface-200 border border-border'
            }`}
          >
            {filter !== 'All' && categoryIcons[filter]}
            <span>{filter === 'All' ? `All projects (${PROJECTS_DATA.length})` : filter}</span>
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProjects.map((project) => (
          <Card3D key={project.id} className="p-6 sm:p-7 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-surface-100 text-blue-electric border border-border text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  {categoryIcons[project.category]}
                  {project.category}
                </span>

                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                    project.status === 'Completed'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {project.status}
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-navy tracking-tight">
                  {project.title}
                </h3>
                {project.officialName && (
                  <p className="text-[11px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 mt-1 inline-block">
                    {project.id === 'smartpark-management-dashboard'
                      ? `Official academic project name: ${project.officialName}`
                      : `Brand: ${project.officialName}`}
                  </p>
                )}
                <p className="text-xs text-blue-electric font-medium mt-1">
                  {project.tagline}
                </p>
                <p className="text-xs text-text-muted mt-2 line-clamp-3 leading-relaxed">
                  {project.shortDescription}
                </p>
              </div>

              {/* Technologies */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.technologies.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded bg-surface-100 text-navy border border-border text-[11px] font-mono"
                  >
                    {tech}
                  </span>
                ))}
                {project.technologies.length > 4 && (
                  <span className="px-2 py-0.5 rounded bg-surface-200 text-text-muted text-[11px] font-mono">
                    +{project.technologies.length - 4}
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-6 mt-6 border-t border-border flex items-center justify-between gap-2">
              <Button3D
                variant="primary"
                size="sm"
                href={`/projects/${project.slug}`}
                icon={<ArrowRight className="w-3.5 h-3.5" />}
                iconPosition="right"
              >
                Case Study
              </Button3D>

              <div className="flex items-center gap-2">
                {project.githubUrl && (
                  <Button3D
                    variant="secondary"
                    size="sm"
                    href={project.githubUrl}
                    external
                    icon={<GithubIcon className="w-3.5 h-3.5" />}
                  >
                    Code
                  </Button3D>
                )}
                {project.liveDemoUrl && (
                  <Button3D
                    variant="outline"
                    size="sm"
                    href={project.liveDemoUrl}
                    external
                    icon={<ExternalLink className="w-3.5 h-3.5" />}
                  >
                    Demo
                  </Button3D>
                )}
              </div>
            </div>
          </Card3D>
        ))}
      </div>
    </div>
  );
};
