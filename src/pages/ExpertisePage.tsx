import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Filter,
  ArrowRight,
  ShieldAlert,
  Code2,
  Activity,
  Network,
} from 'lucide-react';
import { Card3D } from '../components/common/Card3D';
import { SKILL_CATEGORIES } from '../data/portfolioData';
import { SkillItem } from '../types';

export const ExpertisePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const activeCatParam = searchParams.get('cat') || 'all';
  const initialSearch = searchParams.get('q') || '';

  const [activeCategory, setActiveCategory] = useState<string>(activeCatParam);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Learning' | 'Practised' | 'Used in Project'>('All');

  const categoryIcons: Record<string, React.ReactNode> = {
    'cat-offensive': <ShieldAlert className="w-5 h-5 text-red-500" />,
    'cat-networking': <Network className="w-5 h-5 text-blue-electric" />,
    'cat-development': <Code2 className="w-5 h-5 text-amber-500" />,
    'cat-defensive': <Activity className="w-5 h-5 text-emerald-600" />,
  };

  const statusStyles: Record<string, string> = {
    Learning: 'bg-blue-50 text-blue-electric border-blue-200',
    Practised: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Used in Project': 'bg-purple-50 text-purple-700 border-purple-200',
  };

  const totalSkillsCount = useMemo(() => {
    return SKILL_CATEGORIES.reduce((acc, c) => acc + c.skills.length, 0);
  }, []);

  const groupedCategories = useMemo(() => {
    return SKILL_CATEGORIES.map((cat) => {
      if (activeCategory !== 'all' && cat.id !== activeCategory) {
        return null;
      }
      let catSkills = cat.skills;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        catSkills = catSkills.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            s.subcategory.toLowerCase().includes(q) ||
            s.relatedTools?.some((t) => t.toLowerCase().includes(q)) ||
            (s.associatedProject && s.associatedProject.toLowerCase().includes(q)) ||
            (s.associatedLab && s.associatedLab.toLowerCase().includes(q))
        );
      }
      if (statusFilter !== 'All') {
        catSkills = catSkills.filter((s) => s.status === statusFilter);
      }
      if (catSkills.length === 0) return null;

      const subcategories: Record<string, SkillItem[]> = {};
      catSkills.forEach((s) => {
        if (!subcategories[s.subcategory]) {
          subcategories[s.subcategory] = [];
        }
        subcategories[s.subcategory].push(s);
      });

      return {
        category: cat,
        subcategories,
        totalSkills: catSkills.length,
      };
    }).filter(Boolean);
  }, [activeCategory, searchQuery, statusFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 space-y-12">
      {/* Page Header */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-electric text-xs font-semibold tracking-wider uppercase">
          Technical expertise
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-navy tracking-tight leading-tight">
          A skill map across{' '}
          <span className="text-blue-electric">offense and defense.</span>
        </h1>
        <p className="text-base text-text-muted leading-relaxed">
          Technical competencies and tools practised by Vivek Rathod across Cybersecurity, Digital Forensics, SOC Operations, Networking and Linux Administration, and System Administration — supported by{' '}
          <Link to="/education" className="text-blue-electric font-medium hover:underline">
            academic coursework at SPPU
          </Link>
          ,{' '}
          <Link to="/experience" className="text-blue-electric font-medium hover:underline">
            internship practice at Bits and Bytes Services
          </Link>
          , and the{' '}
          <Link to="/about" className="text-blue-electric font-medium hover:underline">
            About Vivek Rathod
          </Link>{' '}
          profile.
        </p>
      </div>

      {/* Filter Tabs & Search Controls */}
      <div className="space-y-4 bg-surface-50 p-4 sm:p-6 rounded-3xl border border-border">
        {/* Category Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeCategory === 'all'
                ? 'bg-blue-electric text-white shadow-sm'
                : 'bg-white text-navy hover:bg-surface-200 border border-border'
            }`}
          >
            All categories ({totalSkillsCount})
          </button>

          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                activeCategory === cat.id
                  ? 'bg-blue-electric text-white shadow-sm'
                  : 'bg-white text-navy hover:bg-surface-200 border border-border'
              }`}
            >
              {categoryIcons[cat.id]}
              <span>{cat.title}</span>
            </button>
          ))}
        </div>

        {/* Search and Status Dropdown Filter */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <div className="relative w-full sm:flex-1">
            <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill name, protocol, tool (e.g. Nmap, Wireshark, SQLi, AES)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-white text-xs font-medium text-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-blue-electric shadow-2xs"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-text-muted hidden sm:inline" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full sm:w-auto px-3 py-2.5 rounded-xl border border-border bg-white text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-blue-electric shadow-2xs"
            >
              <option value="All">All Verification Statuses</option>
              <option value="Used in Project">Used in Project</option>
              <option value="Practised">Practised in Labs</option>
              <option value="Learning">Active Learning</option>
            </select>
          </div>
        </div>
      </div>

      {/* Structured Grouped Categories Display */}
      {groupedCategories.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-border p-8">
          <p className="text-base font-bold text-navy">No skills matching this filter</p>
          <p className="text-xs text-text-muted mt-1">Try clearing your search query or switching categories.</p>
        </div>
      ) : (
        <div className="space-y-12">
          {groupedCategories.map((group) => {
            if (!group) return null;
            const { category, subcategories, totalSkills } = group;

            return (
              <div key={category.id} className="space-y-6">
                {/* Domain Header Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-2xl bg-white border border-border shadow-xs">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-surface-100 border border-border flex items-center justify-center flex-shrink-0">
                      {categoryIcons[category.id]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-blue-electric uppercase tracking-wider">
                          Domain {category.number}
                        </span>
                        <span className="text-text-muted text-xs">·</span>
                        <span className="text-xs font-semibold text-text-muted font-mono">
                          {totalSkills} Skills
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold text-navy">
                        {category.title}
                      </h2>
                    </div>
                  </div>
                  <p className="text-xs text-text-muted max-w-md hidden md:block leading-relaxed">
                    {category.description}
                  </p>
                </div>

                {/* Subcategories */}
                <div className="space-y-6">
                  {Object.entries(subcategories).map(([subcatName, skills]) => (
                    <div key={subcatName} className="space-y-3">
                      <div className="flex items-center gap-2 pl-1">
                        <span className="w-2 h-2 rounded-full bg-blue-electric" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-navy font-mono">
                          {subcatName}
                        </h3>
                        <span className="text-[10px] text-text-muted font-mono">
                          ({skills.length})
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {skills.map((skill, idx) => (
                          <Card3D key={idx} className="p-4 sm:p-5 flex flex-col justify-between">
                            <div className="space-y-2.5">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="text-sm font-bold text-navy leading-snug">
                                  {skill.name}
                                </h4>
                                <span
                                  className={`text-[9px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${
                                    statusStyles[skill.status] || 'bg-surface-100 text-text-muted'
                                  }`}
                                >
                                  {skill.status}
                                </span>
                              </div>

                              <p className="text-xs text-text-muted leading-relaxed">
                                {skill.description}
                              </p>

                              {skill.relatedTools && skill.relatedTools.length > 0 && (
                                <div className="flex flex-wrap gap-1 pt-1">
                                  {skill.relatedTools.map((tool) => (
                                    <span
                                      key={tool}
                                      className="px-1.5 py-0.5 rounded bg-surface-100 text-navy border border-border text-[10px] font-mono"
                                    >
                                      {tool}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {(skill.associatedProject || skill.associatedLab) && (
                              <div className="pt-2.5 mt-2.5 border-t border-border/70 flex items-center justify-between text-[10px]">
                                {skill.associatedProject && (
                                  <span className="text-blue-electric font-semibold truncate flex items-center gap-1">
                                    {skill.associatedProject} <ArrowRight className="w-2.5 h-2.5" />
                                  </span>
                                )}
                                {skill.associatedLab && (
                                  <span className="font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 truncate ml-auto">
                                    {skill.associatedLab}
                                  </span>
                                )}
                              </div>
                            )}
                          </Card3D>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
