import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ProjectItem } from '../data/projects';
import { DrawingOverride } from '../utils/drawingStorage';
import { DrawingViewport } from './DrawingViewport';

interface ProjectModalProps {
  projects: ProjectItem[];
  totalProjects: number;
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
  onInquire: (title: string) => void;
  drawingOverride?: DrawingOverride;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const ProjectModal: React.FC<ProjectModalProps> = ({
  projects,
  totalProjects,
  currentIndex,
  onClose,
  onNavigate,
  onInquire,
  drawingOverride,
}) => {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  const isOpen = currentIndex !== null && Boolean(projects[currentIndex]);
  const project = currentIndex !== null ? projects[currentIndex] : null;
  const mediaItems = drawingOverride?.items ?? [];

  useEffect(() => {
    setActiveMediaIndex(0);
    setSlideDirection(1);
  }, [currentIndex, project?.id]);

  useEffect(() => {
    if (mediaItems.length > 0 && activeMediaIndex >= mediaItems.length) {
      setActiveMediaIndex(0);
    }
  }, [mediaItems.length, activeMediaIndex]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || currentIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        const prev = (currentIndex - 1 + projects.length) % projects.length;
        onNavigate(prev);
      } else if (e.key === 'ArrowRight') {
        const next = (currentIndex + 1) % projects.length;
        onNavigate(next);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, projects.length, onClose, onNavigate]);

  const handlePrev = () => {
    if (currentIndex === null) return;
    const prev = (currentIndex - 1 + projects.length) % projects.length;
    onNavigate(prev);
  };

  const handleNext = () => {
    if (currentIndex === null) return;
    const next = (currentIndex + 1) % projects.length;
    onNavigate(next);
  };

  const handlePrevPhoto = () => {
    if (mediaItems.length <= 1) return;
    setSlideDirection(-1);
    setActiveMediaIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
  };

  const handleNextPhoto = () => {
    if (mediaItems.length <= 1) return;
    setSlideDirection(1);
    setActiveMediaIndex((prev) => (prev + 1) % mediaItems.length);
  };

  const handleSelectPhoto = (idx: number) => {
    if (idx === activeMediaIndex) return;
    setSlideDirection(idx > activeMediaIndex ? 1 : -1);
    setActiveMediaIndex(idx);
  };

  const activePhoto = mediaItems[activeMediaIndex];
  const hasCustomPhotos = mediaItems.length > 0;
  const isLightSurface = drawingOverride?.surface === 'light' && hasCustomPhotos;

  return (
    <AnimatePresence>
      {isOpen && project && (
        <motion.div
          key="project-modal-backdrop"
          id="project-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE_OUT }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-10 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            id="modal-container"
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.32, ease: EASE_OUT }}
            className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl border border-hairline shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Modal Top Bar */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-hairline flex items-center justify-between shrink-0 bg-white gap-3 sm:gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  id="modal-badge"
                  className="font-mono text-[10px] sm:text-[11px] font-semibold px-2.5 py-1 rounded-full bg-black text-white whitespace-nowrap shrink-0 tabular-nums"
                >
                  PROJECT {project.num} OF {totalProjects}
                </span>
                <span
                  id="modal-category-label"
                  className="hidden sm:inline font-mono text-xs text-text-muted uppercase truncate"
                >
                  {project.categoryLabel} · {project.location}
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <motion.button
                  whileHover={{ x: -1 }}
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  aria-label="Previous project"
                  onClick={handlePrev}
                  className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-xs font-mono hover:bg-surface-container-low transition-colors"
                >
                  ←
                </motion.button>
                <motion.button
                  whileHover={{ x: 1 }}
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  aria-label="Next project"
                  onClick={handleNext}
                  className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-xs font-mono hover:bg-surface-container-low transition-colors"
                >
                  →
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  aria-label="Close modal"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-xs font-mono hover:bg-neutral-800 transition-colors ml-1 sm:ml-2"
                >
                  ✕
                </motion.button>
              </div>
            </div>

            {/* Mobile Category & Location Sub-Bar (prevents cramped truncation on narrow screens) */}
            <div className="sm:hidden px-4 py-2 border-b border-hairline bg-surface-warm shrink-0 font-mono text-[11px] text-text-muted uppercase tracking-wider truncate">
              {project.categoryLabel} · {project.location}
            </div>

            {/* Modal Scrollable Content */}
            <div id="modal-body" className="p-4 sm:p-8 overflow-y-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  className="space-y-6"
                >
                  <div>
                    <div className="font-mono text-xs text-text-muted uppercase tracking-wider">
                      {project.dateStatus}
                    </div>
                    <h2
                      id="modal-project-title"
                      className="font-display font-medium text-2xl sm:text-3xl text-black mt-1 tracking-tight"
                    >
                      {project.title}
                    </h2>
                    <p className="font-mono text-xs text-secondary mt-1">{project.subtitle}</p>
                    <p className="text-sm text-secondary mt-3 font-light leading-relaxed">
                      {project.summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {project.keyMetrics.map((m, idx) => (
                      <motion.div
                        key={m.label}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: idx * 0.05, ease: EASE_OUT }}
                        className="p-3.5 rounded-2xl bg-surface-warm border border-hairline"
                      >
                        <div className="font-mono text-[10px] uppercase text-text-muted tracking-wider">
                          {m.label}
                        </div>
                        <div className="font-mono text-sm font-semibold text-black mt-1 tabular-nums">
                          {m.value}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Primary Media / Gallery Viewport */}
                  <div className="space-y-3">
                    <div
                      className={`rounded-2xl overflow-hidden border border-hairline h-60 sm:h-80 w-full relative revealed ${
                        isLightSurface ? 'bg-white' : 'bg-[#0C0E12]'
                      }`}
                    >
                      {!isLightSurface && <div className="blueprint-scan-line" />}
                      <div
                        className={`absolute inset-0 z-10 overflow-hidden flex items-center justify-center ${
                          isLightSurface
                            ? drawingOverride?.fit === 'cover'
                              ? 'p-0'
                              : 'p-2 sm:p-3'
                            : drawingOverride?.fit === 'cover' && hasCustomPhotos
                            ? 'p-0'
                            : 'p-2 sm:p-4'
                        }`}
                      >
                        <AnimatePresence mode="wait" custom={slideDirection}>
                          <motion.div
                            key={`${project.id}-${activeMediaIndex}-${activePhoto?.src ?? 'cad'}`}
                            custom={slideDirection}
                            variants={{
                              enter: (dir: number) => ({
                                opacity: 0,
                                x: dir * 26,
                                scale: 0.99,
                              }),
                              center: { opacity: 1, x: 0, scale: 1 },
                              exit: (dir: number) => ({
                                opacity: 0,
                                x: dir * -26,
                                scale: 0.99,
                              }),
                            }}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.26, ease: EASE_OUT }}
                            className="w-full h-full"
                          >
                            <DrawingViewport
                              projectNum={project.num}
                              title={project.title}
                              override={drawingOverride}
                              activeMediaIndex={activeMediaIndex}
                            />
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      {mediaItems.length > 1 && (
                        <>
                          <motion.button
                            whileHover={{ scale: 1.06 }}
                            whileTap={{ scale: 0.92 }}
                            type="button"
                            aria-label="Previous photo"
                            onClick={handlePrevPhoto}
                            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/80 text-white border border-neutral-700 flex items-center justify-center text-sm font-mono hover:bg-black transition-colors"
                          >
                            ‹
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.06 }}
                            whileTap={{ scale: 0.92 }}
                            type="button"
                            aria-label="Next photo"
                            onClick={handleNextPhoto}
                            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/80 text-white border border-neutral-700 flex items-center justify-center text-sm font-mono hover:bg-black transition-colors"
                          >
                            ›
                          </motion.button>
                        </>
                      )}

                      {activePhoto?.caption && (
                        <span className="absolute bottom-2.5 left-3.5 z-20 font-mono text-[10px] text-white bg-black/80 px-2.5 py-1 rounded border border-neutral-700 max-w-[60%] truncate">
                          {activePhoto.caption}
                        </span>
                      )}

                      <span className="absolute bottom-2.5 right-3.5 z-20 font-mono text-[9px] text-emerald-400 bg-black/75 px-2 py-0.5 rounded border border-emerald-400/20 tabular-nums">
                        {mediaItems.length > 1
                          ? `PHOTO ${activeMediaIndex + 1} OF ${mediaItems.length}`
                          : hasCustomPhotos
                          ? 'CUSTOM DRAWING ACTIVE'
                          : 'LIVE BLUEPRINT VERIFICATION'}
                      </span>
                    </div>

                    {mediaItems.length > 1 && (
                      <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                        {mediaItems.map((item, idx) => {
                          const isSelected = idx === activeMediaIndex;
                          return (
                            <motion.button
                              key={item.id}
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.96 }}
                              type="button"
                              onClick={() => handleSelectPhoto(idx)}
                              aria-label={`View photo ${idx + 1}${item.caption ? `: ${item.caption}` : ''}`}
                              className={`relative w-20 h-14 rounded-xl overflow-hidden border shrink-0 transition-opacity ${
                                isSelected
                                  ? 'border-transparent opacity-100'
                                  : 'border-hairline opacity-65 hover:opacity-100'
                              } ${isLightSurface ? 'bg-white' : 'bg-[#0C0E12]'}`}
                            >
                              {isSelected && (
                                <motion.span
                                  layoutId="activePhotoThumbRing"
                                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                  className="absolute inset-0 rounded-xl border-2 border-black pointer-events-none z-10"
                                />
                              )}
                              <img
                                src={item.src}
                                alt={item.caption || `${project.title} thumbnail ${idx + 1}`}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </motion.button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="font-display font-medium text-sm text-black mb-3">
                      Technical Specifications
                    </h4>
                    <div className="rounded-2xl border border-hairline overflow-hidden bg-white">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <tbody className="divide-y divide-hairline">
                          {project.specs.map(([key, value]) => (
                            <tr key={key}>
                              <th className="p-3 sm:p-3.5 font-mono text-[10px] sm:text-[11px] text-text-muted bg-surface-warm w-[36%] sm:w-1/3 font-normal uppercase tracking-wider align-top break-words">
                                {key}
                              </th>
                              <td className="p-3 sm:p-3.5 text-black font-light tabular-nums break-words">
                                {value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-surface-warm border border-hairline space-y-2">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-black font-semibold">
                      Key Architectural Highlights
                    </div>
                    <ul className="text-xs text-secondary space-y-1.5 list-disc list-inside font-light">
                      {project.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2">
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      type="button"
                      onClick={() => onInquire(project.title)}
                      className="w-full py-4 rounded-full bg-black text-white text-xs font-mono uppercase tracking-wider hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 btn-arrow-nudge"
                    >
                      <span>Inquire About Similar Scope</span>
                      <svg
                        className="w-4 h-4 arrow-icon"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M14 5l7 7m0 0l-7 7m7-7H3"
                        />
                      </svg>
                    </motion.button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
