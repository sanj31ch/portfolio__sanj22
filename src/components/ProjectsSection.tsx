import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ExternalLink, Github, Layers } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { ProjectPreviewVisual } from './ProjectPreviewVisual';

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(projects[0]?.id ?? '');

  useEffect(() => {
    if (projects.length > 0 && !projects.some((p) => p.id === selectedId)) {
      setSelectedId(projects[0].id);
    }
  }, [projects, selectedId]);

  const activeProject = projects.find((p) => p.id === selectedId) || projects[0];

  if (projects.length === 0) {
    return null;
  }

  return (
    <section
      id="projects"
      className="py-20 sm:py-24 border-b border-[#C58B86]/15 bg-[#241A1D]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-3 mb-12">
          <p className="text-xs font-mono tracking-[0.18em] text-[#C58B86]">
            SELECTED WORK
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#FAF4F0]">
              Engineering Projects
            </h2>
            <p className="text-sm text-[#D9AAA2] max-w-md">
              Select any project from the list to inspect its architecture, problem statement, core features, and verified links.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Vertical Interactive Project List */}
          <div
            role="listbox"
            aria-label="Project list"
            className="lg:col-span-5 space-y-3"
          >
            {projects.map((project, index) => {
              const isSelected = activeProject?.id === project.id;
              const numLabel = String(index + 1).padStart(2, '0');
              return (
                <button
                  key={project.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(project.id)}
                  className={`w-full text-left rounded-xl p-5 border transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C58B86] ${
                    isSelected
                      ? 'bg-[#3B101F] border-[#C58B86]/70 shadow-lg shadow-[#3B101F]/40'
                      : 'bg-[#2E1F24]/70 border-[#C58B86]/15 hover:bg-[#3B101F]/45 hover:border-[#C58B86]/40'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`font-mono text-xs pt-1 tabular-nums shrink-0 ${
                        isSelected ? 'text-[#E8C9B8] font-semibold' : 'text-[#C58B86]/80'
                      }`}
                    >
                      {numLabel}
                    </span>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-[#FAF4F0] leading-snug">
                          {project.title}
                        </h3>
                        {isSelected && (
                          <span className="text-[11px] font-mono text-[#E8C9B8] shrink-0">
                            Active
                          </span>
                        )}
                      </div>

                      <p className="text-xs sm:text-sm text-[#D9AAA2]/85 line-clamp-2 leading-relaxed">
                        {project.short_description}
                      </p>

                      {project.technologies.length > 0 && (
                        <p className="text-xs font-mono text-[#C58B86] pt-1 truncate">
                          {project.technologies.join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Dynamic Project Details Panel */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <AnimatePresence mode="wait">
              {activeProject && (
                <motion.article
                  key={activeProject.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-2xl border border-[#C58B86]/30 bg-gradient-to-b from-[#3B101F]/65 to-[#241A1D] p-6 sm:p-8 space-y-6"
                >
                  <ProjectPreviewVisual project={activeProject} />

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#D9AAA2]">
                      <span className="font-mono text-[#C58B86]">
                        {activeProject.status_label || 'Software Project'}
                      </span>
                      {activeProject.technologies.length > 0 && (
                        <span className="font-mono text-[#E8C9B8]/90">
                          {activeProject.technologies.join(' · ')}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF4F0] leading-tight">
                      {activeProject.title}
                    </h3>

                    <p className="text-sm sm:text-base text-[#FAF4F0]/85 leading-relaxed">
                      {activeProject.description}
                    </p>
                  </div>

                  {activeProject.problem_solved && (
                    <div className="pt-4 border-t border-[#C58B86]/15 space-y-1.5">
                      <h4 className="text-xs font-mono tracking-wider text-[#C58B86]">
                        PROBLEM IT SOLVES
                      </h4>
                      <p className="text-sm text-[#D9AAA2] leading-relaxed">
                        {activeProject.problem_solved}
                      </p>
                    </div>
                  )}

                  {activeProject.features.length > 0 && (
                    <div className="pt-4 border-t border-[#C58B86]/15 space-y-3">
                      <h4 className="text-xs font-mono tracking-wider text-[#C58B86]">
                        MAIN FEATURES
                      </h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {activeProject.features.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-2.5 text-sm text-[#FAF4F0]/90"
                          >
                            <Check className="w-4 h-4 text-[#C58B86] shrink-0 mt-0.5" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeProject.contribution && (
                    <div className="pt-4 border-t border-[#C58B86]/15 space-y-1.5">
                      <h4 className="text-xs font-mono tracking-wider text-[#C58B86]">
                        MY CONTRIBUTION
                      </h4>
                      <p className="text-sm text-[#D9AAA2] leading-relaxed">
                        {activeProject.contribution}
                      </p>
                    </div>
                  )}

                  {/* Verified Links Only */}
                  {(activeProject.github_url || activeProject.live_demo_url) && (
                    <div className="pt-4 border-t border-[#C58B86]/15 flex flex-wrap items-center gap-3">
                      {activeProject.github_url && (
                        <a
                          href={activeProject.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] text-[#241A1D] text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <Github className="w-4 h-4" />
                          <span>View on GitHub</span>
                        </a>
                      )}
                      {activeProject.live_demo_url && (
                        <a
                          href={activeProject.live_demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#C58B86]/45 bg-[#3B101F]/70 hover:bg-[#511B30] text-[#FAF4F0] text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <ExternalLink className="w-4 h-4 text-[#E8C9B8]" />
                          <span>Live Demo</span>
                        </a>
                      )}
                    </div>
                  )}

                  {!activeProject.github_url && !activeProject.live_demo_url && (
                    <div className="pt-4 border-t border-[#C58B86]/15 flex items-center gap-2 text-xs text-[#D9AAA2]/80">
                      <Layers className="w-4 h-4 text-[#C58B86]" />
                      <span>Academic / Prototype build — repository link can be added when public.</span>
                    </div>
                  )}
                </motion.article>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
