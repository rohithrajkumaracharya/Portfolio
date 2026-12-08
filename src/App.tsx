import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ArchitecturalMarquee } from './components/ArchitecturalMarquee';
import { ContactSection } from './components/ContactSection';
import { CredentialsSection } from './components/CredentialsSection';
import { DevDrawingPanel } from './components/DevDrawingPanel';
import { DevPasscodeModal } from './components/DevPasscodeModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OpeningSequence } from './components/OpeningSequence';
import { PracticeSection } from './components/PracticeSection';
import { ProjectModal } from './components/ProjectModal';
import { WorksSection } from './components/WorksSection';
import { ProjectCategory, ProjectItem, PROJECTS } from './data/projects';
import {
  DevAuthMode,
  fetchDevAuthStatus,
  fetchServerArchiveConfig,
  pushServerArchiveConfig,
} from './utils/archiveSync';
import {
  DrawingOverride,
  DrawingOverridesMap,
  loadDrawingOverrides,
  saveDrawingOverrides,
} from './utils/drawingStorage';
import { loadCustomProjects, saveCustomProjects } from './utils/projectStorage';

export default function App() {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('all');
  const [selectedProjectIndex, setSelectedProjectIndex] = useState<number | null>(null);
  const [prefillBrief, setPrefillBrief] = useState<{ text: string; key: number } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [devPanelOpen, setDevPanelOpen] = useState(false);
  const [passcodeModalOpen, setPasscodeModalOpen] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [devAuthMode, setDevAuthMode] = useState<DevAuthMode | null>(null);
  const [showIntro, setShowIntro] = useState(true);
  const [drawingOverrides, setDrawingOverrides] = useState<DrawingOverridesMap>(() =>
    loadDrawingOverrides()
  );
  const [customProjects, setCustomProjects] = useState<ProjectItem[]>(() =>
    loadCustomProjects()
  );
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const allProjects = useMemo(
    () => [...customProjects, ...PROJECTS],
    [customProjects]
  );

  const latestProjectNum = allProjects[0]?.num ?? '11';

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return allProjects;
    return allProjects.filter((p) => p.category === activeFilter);
  }, [activeFilter, allProjects]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Hydrate shared photos & custom projects from server so phone & desktop stay in sync
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const serverConfig = await fetchServerArchiveConfig();
      if (cancelled || !serverConfig) return;

      const serverHasData =
        Object.keys(serverConfig.drawings).length > 0 ||
        serverConfig.customProjects.length > 0;

      if (serverHasData) {
        setDrawingOverrides(serverConfig.drawings);
        setCustomProjects(serverConfig.customProjects);
        saveDrawingOverrides(serverConfig.drawings);
        saveCustomProjects(serverConfig.customProjects);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const openDevPanelOrPrompt = useCallback(() => {
    if (!devToken) {
      setPasscodeModalOpen(true);
      return;
    }

    setDevPanelOpen(true);
    void (async () => {
      const status = await fetchDevAuthStatus(devToken);
      if (!status || !status.authenticated) {
        setDevToken(null);
        setDevPanelOpen(false);
        setPasscodeModalOpen(true);
      } else {
        setDevAuthMode(status.mode);
      }
    })();
  }, [devToken]);

  const handleLockDevPanel = useCallback(() => {
    setDevToken(null);
    setDevPanelOpen(false);
    showToast('Dev Panel locked');
  }, [showToast]);

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        if (devPanelOpen) {
          setDevPanelOpen(false);
        } else {
          openDevPanelOrPrompt();
        }
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [devPanelOpen, openDevPanelOrPrompt]);

  const handleFilterChange = (filter: ProjectCategory) => {
    setActiveFilter(filter);
    setSelectedProjectIndex(null);
  };

  const handleInquireFromModal = (title: string) => {
    setSelectedProjectIndex(null);
    setPrefillBrief({
      text: `Hello Rohith, inquiring regarding specifications for "${title}".`,
      key: Date.now(),
    });
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  };

  const syncArchiveToServer = useCallback(
    async (nextDrawings: DrawingOverridesMap, nextProjects: ProjectItem[]) => {
      const res = await pushServerArchiveConfig(nextDrawings, nextProjects, devToken);
      if (res.unauthorized) {
        setDevToken(null);
        setDevPanelOpen(false);
        setPasscodeModalOpen(true);
        showToast('Session expired — enter passcode to save to server.');
        return;
      }
      if (!res.ok) {
        showToast('Saved locally, but could not sync to server.');
      }
    },
    [devToken, showToast]
  );

  const persistOverrides = (
    next: DrawingOverridesMap,
    successToast?: string,
    projectsForSync: ProjectItem[] = customProjects
  ) => {
    const result = saveDrawingOverrides(next);
    setDrawingOverrides(next);
    void syncArchiveToServer(next, projectsForSync);

    if (!result.ok && !result.quotaExceeded) {
      showToast(result.error ?? 'Failed to save drawing override locally');
      return false;
    }
    if (successToast) showToast(successToast);
    return true;
  };

  const persistCustomProjects = (
    next: ProjectItem[],
    successToast?: string,
    drawingsForSync: DrawingOverridesMap = drawingOverrides
  ) => {
    const result = saveCustomProjects(next);
    setCustomProjects(next);
    void syncArchiveToServer(drawingsForSync, next);

    if (!result.ok && !result.quotaExceeded) {
      showToast(result.error ?? 'Failed to save custom project locally');
      return false;
    }
    if (successToast) showToast(successToast);
    return true;
  };

  const handleUpdateOverride = (targetId: string, override: DrawingOverride) => {
    const next = { ...drawingOverrides, [targetId]: override };
    persistOverrides(next, 'Project drawing updated');
  };

  const handleResetOverride = (targetId: string) => {
    const next = { ...drawingOverrides };
    delete next[targetId];
    persistOverrides(next, 'Restored default CAD diagram');
  };

  const handleResetAllDrawings = () => {
    persistOverrides({}, 'All drawings restored to default CAD');
  };

  const handleAddProject = (project: ProjectItem, drawing?: DrawingOverride) => {
    const nextProjects = [project, ...customProjects];
    const nextDrawings = drawing
      ? { ...drawingOverrides, [project.id]: drawing }
      : drawingOverrides;

    saveCustomProjects(nextProjects);
    setCustomProjects(nextProjects);
    if (drawing) {
      saveDrawingOverrides(nextDrawings);
      setDrawingOverrides(nextDrawings);
    }
    void syncArchiveToServer(nextDrawings, nextProjects);
    showToast(`Added Project ${project.num}: ${project.title}`);
  };

  const handleUpdateProject = (project: ProjectItem, drawing?: DrawingOverride) => {
    const nextProjects = customProjects.map((p) => (p.id === project.id ? project : p));
    const nextDrawings = { ...drawingOverrides };
    if (drawing) {
      nextDrawings[project.id] = drawing;
    } else {
      delete nextDrawings[project.id];
    }

    saveCustomProjects(nextProjects);
    saveDrawingOverrides(nextDrawings);
    setCustomProjects(nextProjects);
    setDrawingOverrides(nextDrawings);
    void syncArchiveToServer(nextDrawings, nextProjects);
    showToast(`Updated Project ${project.num}`);
  };

  const handleDeleteProject = (projectId: string) => {
    const nextProjects = customProjects.filter((p) => p.id !== projectId);
    const nextDrawings = { ...drawingOverrides };
    delete nextDrawings[projectId];

    saveCustomProjects(nextProjects);
    saveDrawingOverrides(nextDrawings);
    setCustomProjects(nextProjects);
    setDrawingOverrides(nextDrawings);
    void syncArchiveToServer(nextDrawings, nextProjects);
    setSelectedProjectIndex(null);
    showToast('Custom project removed');
  };

  const handleClearCustomProjects = () => {
    const customIds = new Set(customProjects.map((p) => p.id));
    const nextDrawings = { ...drawingOverrides };
    customIds.forEach((id) => delete nextDrawings[id]);

    saveCustomProjects([]);
    saveDrawingOverrides(nextDrawings);
    setCustomProjects([]);
    setDrawingOverrides(nextDrawings);
    void syncArchiveToServer(nextDrawings, []);
    setSelectedProjectIndex(null);
    showToast('All custom projects cleared');
  };

  const handleImportBundle = (bundle: {
    drawings?: DrawingOverridesMap;
    customProjects?: ProjectItem[];
  }) => {
    const nextProjects = bundle.customProjects ?? customProjects;
    const nextDrawings = bundle.drawings ?? drawingOverrides;

    if (bundle.customProjects) {
      saveCustomProjects(nextProjects);
      setCustomProjects(nextProjects);
    }
    if (bundle.drawings) {
      saveDrawingOverrides(nextDrawings);
      setDrawingOverrides(nextDrawings);
    }
    void syncArchiveToServer(nextDrawings, nextProjects);
    showToast('Dev configuration imported');
  };

  const activeSelectedProject =
    selectedProjectIndex !== null ? filteredProjects[selectedProjectIndex] : undefined;
  const customOverrideCount = Object.keys(drawingOverrides).length;
  const totalChanges = customOverrideCount + customProjects.length;

  return (
    <MotionConfig reducedMotion="user">
      <OpeningSequence isVisible={showIntro} onComplete={() => setShowIntro(false)} />
      <div className="min-h-screen flex flex-col justify-between bg-[#FFFFFF] text-primary">
        <Header latestProjectNum={latestProjectNum} />
        <main>
          <HeroSection
            heroOverride={drawingOverrides['hero-specimen']}
            totalProjects={allProjects.length}
            latestProjectNum={latestProjectNum}
            introReady={!showIntro}
          />
          <ArchitecturalMarquee variant="light" />
          <PracticeSection />
          <WorksSection
            activeFilter={activeFilter}
            onFilterChange={handleFilterChange}
            projects={filteredProjects}
            totalProjects={allProjects.length}
            onSelectProject={setSelectedProjectIndex}
            drawingOverrides={drawingOverrides}
          />
          <CredentialsSection />
          <ContactSection onShowToast={showToast} prefillBrief={prefillBrief} />
        </main>
        <Footer
          latestProjectNum={latestProjectNum}
          onReplayIntro={() => setShowIntro(true)}
        />

        <ProjectModal
          projects={filteredProjects}
          totalProjects={allProjects.length}
          currentIndex={selectedProjectIndex}
          onClose={() => setSelectedProjectIndex(null)}
          onNavigate={setSelectedProjectIndex}
          onInquire={handleInquireFromModal}
          drawingOverride={
            activeSelectedProject ? drawingOverrides[activeSelectedProject.id] : undefined
          }
        />

        {/* Floating Dev Panel Trigger */}
        <motion.button
          type="button"
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={openDevPanelOrPrompt}
          aria-label="Open Dev Panel for Drawings and Projects"
          className="fixed bottom-3 right-3 sm:bottom-6 sm:left-6 sm:right-auto z-40 inline-flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full bg-obsidian/95 backdrop-blur-sm text-white border border-neutral-700 shadow-xl text-[11px] sm:text-xs font-mono hover:bg-neutral-800 transition-colors whitespace-nowrap"
        >
          {devToken ? (
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          ) : (
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          )}
          <span className="sm:hidden">Dev</span>
          <span className="hidden sm:inline">Dev Panel</span>
          {totalChanges > 0 && (
            <span className="text-neutral-300 tabular-nums">({totalChanges})</span>
          )}
        </motion.button>

        <DevPasscodeModal
          isOpen={passcodeModalOpen}
          onClose={() => setPasscodeModalOpen(false)}
          onAuthenticated={(token, mode) => {
            setDevToken(token);
            setDevAuthMode(mode);
            setPasscodeModalOpen(false);
            setDevPanelOpen(true);
            showToast('Dev Panel unlocked');
          }}
        />

        <DevDrawingPanel
          isOpen={devPanelOpen && Boolean(devToken)}
          onClose={() => setDevPanelOpen(false)}
          allProjects={allProjects}
          customProjects={customProjects}
          overrides={drawingOverrides}
          onUpdateOverride={handleUpdateOverride}
          onResetOverride={handleResetOverride}
          onResetAllDrawings={handleResetAllDrawings}
          onAddProject={handleAddProject}
          onUpdateProject={handleUpdateProject}
          onDeleteProject={handleDeleteProject}
          onClearCustomProjects={handleClearCustomProjects}
          onImportBundle={handleImportBundle}
          onShowToast={showToast}
          authMode={devAuthMode}
          authToken={devToken}
          onTokenRotated={(nextToken) => setDevToken(nextToken)}
          onLockPanel={handleLockDevPanel}
        />

        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key="toast-notification"
              id="toast"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-full bg-black text-white text-xs font-mono shadow-2xl border border-neutral-700"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
