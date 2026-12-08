import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FILTER_OPTIONS, ProjectCategory, ProjectItem } from '../data/projects';
import { DrawingOverridesMap } from '../utils/drawingStorage';
import { DrawingViewport } from './DrawingViewport';

interface WorksSectionProps {
  activeFilter: ProjectCategory;
  onFilterChange: (filter: ProjectCategory) => void;
  projects: ProjectItem[];
  totalProjects: number;
  onSelectProject: (index: number) => void;
  drawingOverrides: DrawingOverridesMap;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const WorksSection: React.FC<WorksSectionProps> = ({
  activeFilter,
  onFilterChange,
  projects,
  totalProjects,
  onSelectProject,
  drawingOverrides,
}) => {
  return (
    <section id="works" className="py-24 sm:py-32 bg-surface border-b border-hairline">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
        {/* Header & Category Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12 sm:mb-16">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-kicker text-text-muted mb-2"
            >
              <motion.span
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
                style={{ originX: 0 }}
                className="w-4 h-[1px] bg-neutral-400 inline-block"
                aria-hidden="true"
              />
              <span>02 / Project Archive</span>
            </motion.div>
            <div className="overflow-hidden">
              <motion.h2
                initial={{ y: '100%', opacity: 0 }}
                whileInView={{ y: '0%', opacity: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, delay: 0.06, ease: EASE_OUT }}
                className="font-display font-medium text-3xl sm:text-5xl tracking-tightHeadline text-black"
              >
                Selected Works
              </motion.h2>
            </div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.14, ease: EASE_OUT }}
              className="text-secondary text-sm sm:text-base mt-2 font-light flex items-center flex-wrap gap-1.5"
            >
              <span>Showing</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={`${activeFilter}-${projects.length}`}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="font-mono text-xs font-semibold text-black tabular-nums px-1.5 py-0.5 rounded bg-surface-container-low border border-hairline"
                >
                  {projects.length}
                </motion.span>
              </AnimatePresence>
              <span>
                of {totalProjects} engineering assignments across structural design, site
                execution, and statutory licensing.
              </span>
            </motion.p>
          </div>

          {/* Filter Bar with Shared-Element Sliding Pill */}
          <motion.div
            id="filter-bar"
            role="tablist"
            aria-label="Filter projects by engineering discipline"
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE_OUT }}
            className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none"
          >
            {FILTER_OPTIONS.map((opt) => {
              const isActive = activeFilter === opt.id;
              const label = opt.id === 'all' ? `All (${totalProjects})` : opt.label;
              return (
                <motion.button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onFilterChange(opt.id)}
                  className={`relative shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-xs font-mono transition-colors duration-200 ${
                    isActive
                      ? 'text-white'
                      : 'bg-white text-secondary border border-hairline hover:text-black hover:border-black'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeFilterPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-black -z-0"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        {/* Animated Editorial Gallery Grid */}
        <div
          id="projects-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence initial={false}>
            {projects.map((p, index) => {
              const override = drawingOverrides[p.id];
              const photoCount = override?.items.length ?? 0;
              const isLightSurface = override?.surface === 'light' && photoCount > 0;
              return (
                <motion.article
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min((index % 3) * 0.05, 0.15),
                    ease: EASE_OUT,
                  }}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectProject(index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProject(index);
                    }
                  }}
                  className="blueprint-card group flex flex-col bg-[#FFFFFF] rounded-3xl border border-hairline overflow-hidden cursor-pointer revealed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
                >
                  {/* Blueprint / CAD Art Specimen Viewport */}
                  <div
                    className={`h-56 w-full overflow-hidden relative border-b border-hairline ${
                      isLightSurface ? 'bg-white' : 'bg-[#0C0E12]'
                    }`}
                  >
                    {!isLightSurface && <div className="blueprint-scan-line" />}

                    {/* Subtle Architectural Corner Crosshairs on Hover */}
                    <span
                      aria-hidden="true"
                      className="absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 pointer-events-none"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 pointer-events-none"
                    />

                    <div
                      className={`cad-preview absolute inset-0 z-10 flex items-center justify-center ${
                        isLightSurface
                          ? override?.fit === 'cover'
                            ? 'p-0'
                            : 'p-2 sm:p-3'
                          : override?.fit === 'cover' && photoCount > 0
                          ? 'p-0'
                          : 'p-2 sm:p-3'
                      }`}
                    >
                      <DrawingViewport projectNum={p.num} title={p.title} override={override} />
                    </div>

                    <div className="absolute top-4 left-4 z-20">
                      <span className="font-mono text-[10px] font-semibold px-2.5 py-1 rounded-full bg-white text-black tracking-wider uppercase shadow-sm border border-hairline/80 tabular-nums transition-transform duration-300 group-hover:translate-x-0.5">
                        Project {p.num}
                      </span>
                    </div>
                    <div className="absolute top-4 right-4 z-20">
                      <span className="font-mono text-[10px] uppercase px-2.5 py-1 rounded-full bg-black/80 text-white/90 border border-neutral-700 backdrop-blur-sm">
                        {p.categoryLabel}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-4 z-20 flex items-center gap-2">
                      <span
                        className={`font-mono text-[10px] tracking-wider ${
                          isLightSurface
                            ? 'text-black/80 bg-white/85 px-2 py-0.5 rounded'
                            : 'text-white/60'
                        }`}
                      >
                        {p.location}
                      </span>
                    </div>
                    <div className="absolute bottom-3 right-4 z-20 flex items-center gap-1.5">
                      {photoCount > 1 ? (
                        <span className="font-mono text-[9px] text-white bg-black/80 px-2 py-0.5 rounded border border-neutral-700 tabular-nums">
                          {photoCount} Photos
                        </span>
                      ) : photoCount === 1 ? (
                        <span className="font-mono text-[9px] text-white bg-black/80 px-2 py-0.5 rounded border border-neutral-700 tabular-nums">
                          Photo
                        </span>
                      ) : (
                        <span className="font-mono text-[9px] text-emerald-400 bg-black/75 px-2 py-0.5 rounded coord-badge border border-emerald-400/20 tabular-nums">
                          CAD SPEC #{p.num}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Editorial Card Body with Top Calibration Trace */}
                  <div className="relative p-6 sm:p-7 flex flex-col justify-between flex-grow">
                    <div
                      aria-hidden="true"
                      className="absolute top-0 left-0 right-0 h-[2px] bg-black scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    />
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-text-muted mb-2 uppercase tracking-wider gap-2">
                        <span className="tabular-nums">Dossier #{p.num}</span>
                        <span className="text-black font-medium tabular-nums truncate">
                          {p.keyMetrics[0].value}
                        </span>
                      </div>
                      <h3 className="font-display font-medium text-lg sm:text-xl text-black group-hover:text-neutral-600 transition-colors leading-snug">
                        {p.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-secondary mt-3 line-clamp-2 font-light leading-relaxed">
                        {p.summary}
                      </p>
                    </div>

                    <div className="mt-6 pt-5 border-t border-hairline flex items-center justify-between">
                      <span className="font-mono text-[11px] text-black font-medium tracking-tight group-hover:translate-x-0.5 transition-transform duration-300">
                        View Dossier Specs
                      </span>
                      <span className="card-arrow-circle w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-xs">
                        →
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
