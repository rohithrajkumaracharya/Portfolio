import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { KeyRound, Lock } from 'lucide-react';
import { ProjectCategory, ProjectItem } from '../data/projects';
import { changeDevPasscode, DevAuthMode } from '../utils/archiveSync';
import {
  createMediaId,
  DrawingMediaItem,
  DrawingOverride,
  DrawingOverridesMap,
  normalizeOverridesMap,
  readImageFileAsDataUrl,
} from '../utils/drawingStorage';
import { getNextProjectNumber } from '../utils/projectStorage';
import { DrawingViewport } from './DrawingViewport';

export interface DevConfigBundle {
  version: 2;
  drawings: DrawingOverridesMap;
  customProjects: ProjectItem[];
}

interface DevDrawingPanelProps {
  isOpen: boolean;
  onClose: () => void;
  allProjects: ProjectItem[];
  customProjects: ProjectItem[];
  overrides: DrawingOverridesMap;
  onUpdateOverride: (targetId: string, override: DrawingOverride) => void;
  onResetOverride: (targetId: string) => void;
  onResetAllDrawings: () => void;
  onAddProject: (project: ProjectItem, drawing?: DrawingOverride) => void;
  onUpdateProject: (project: ProjectItem, drawing?: DrawingOverride) => void;
  onDeleteProject: (projectId: string) => void;
  onClearCustomProjects: () => void;
  onImportBundle: (bundle: { drawings?: DrawingOverridesMap; customProjects?: ProjectItem[] }) => void;
  onShowToast: (msg: string) => void;
  authMode?: DevAuthMode | null;
  authToken?: string | null;
  onTokenRotated?: (token: string) => void;
  onLockPanel: () => void;
}

interface DrawingSlot {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  variant: 'hero' | 'card';
  isCustomProject?: boolean;
}

type DevTab = 'drawings' | 'projects';

const CATEGORY_META: Array<{
  id: Exclude<ProjectCategory, 'all'>;
  label: string;
}> = [
  { id: 'structural', label: 'Structural & Steel' },
  { id: 'buildings', label: 'Residential & Healthcare' },
  { id: 'industrial', label: 'Industrial & Process' },
  { id: 'safety-mep', label: 'Fire Safety & MEP' },
  { id: 'survey', label: 'Survey & Infrastructure' },
];

interface ProjectDraft {
  num: string;
  title: string;
  subtitle: string;
  location: string;
  dateStatus: string;
  client: string;
  category: Exclude<ProjectCategory, 'all'>;
  role: string;
  summary: string;
  metric1Label: string;
  metric1Value: string;
  metric2Label: string;
  metric2Value: string;
  metric3Label: string;
  metric3Value: string;
  specs: Array<{ key: string; value: string }>;
  highlightsText: string;
  drawingItems: DrawingMediaItem[];
  drawingFit: 'cover' | 'contain';
  drawingSurface: 'dark' | 'light';
}

function createEmptyDraft(nextNum: string): ProjectDraft {
  return {
    num: nextNum,
    title: '',
    subtitle: '',
    location: 'Mysuru, Karnataka',
    dateStatus: 'November 2026 · Proposed',
    client: 'Private Client (Confidential)',
    category: 'structural',
    role: 'Structural design, detailing & execution oversight',
    summary: '',
    metric1Label: 'Footprint',
    metric1Value: '',
    metric2Label: 'Structural System',
    metric2Value: '',
    metric3Label: 'Design Codes',
    metric3Value: 'IS 800 · IS 456',
    specs: [
      { key: 'Structure', value: '' },
      { key: 'Foundation', value: '' },
    ],
    highlightsText: '',
    drawingItems: [],
    drawingFit: 'contain',
    drawingSurface: 'dark',
  };
}

function projectToDraft(
  project: ProjectItem,
  drawing?: DrawingOverride
): ProjectDraft {
  return {
    num: project.num,
    title: project.title,
    subtitle: project.subtitle,
    location: project.location,
    dateStatus: project.dateStatus,
    client: project.client,
    category: project.category,
    role: project.role,
    summary: project.summary,
    metric1Label: project.keyMetrics[0]?.label ?? 'Scope',
    metric1Value: project.keyMetrics[0]?.value ?? '',
    metric2Label: project.keyMetrics[1]?.label ?? 'System',
    metric2Value: project.keyMetrics[1]?.value ?? '',
    metric3Label: project.keyMetrics[2]?.label ?? 'Codes',
    metric3Value: project.keyMetrics[2]?.value ?? '',
    specs:
      project.specs.length > 0
        ? project.specs.map(([key, value]) => ({ key, value }))
        : [{ key: 'Structure', value: '' }],
    highlightsText: project.highlights.join('\n'),
    drawingItems: drawing?.items ? [...drawing.items] : [],
    drawingFit: drawing?.fit ?? 'contain',
    drawingSurface: drawing?.surface ?? 'dark',
  };
}

export const DevDrawingPanel: React.FC<DevDrawingPanelProps> = ({
  isOpen,
  onClose,
  allProjects,
  customProjects,
  overrides,
  onUpdateOverride,
  onResetOverride,
  onResetAllDrawings,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onClearCustomProjects,
  onImportBundle,
  onShowToast,
  authMode,
  authToken,
  onTokenRotated,
  onLockPanel,
}) => {
  const [activeTab, setActiveTab] = useState<DevTab>('drawings');
  const [searchQuery, setSearchQuery] = useState('');
  const [urlInputs, setUrlInputs] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProjectDraft>(() =>
    createEmptyDraft(getNextProjectNumber(allProjects))
  );
  const [draftUrlInput, setDraftUrlInput] = useState('');
  const [draftBusy, setDraftBusy] = useState(false);

  const [changePasscodeOpen, setChangePasscodeOpen] = useState(false);
  const [currentPasscode, setCurrentPasscode] = useState('');
  const [newPasscode, setNewPasscode] = useState('');
  const [confirmNewPasscode, setConfirmNewPasscode] = useState('');
  const [passcodeSaving, setPasscodeSaving] = useState(false);
  const [passcodeError, setPasscodeError] = useState<string | null>(null);

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const draftFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setChangePasscodeOpen(false);
      setCurrentPasscode('');
      setNewPasscode('');
      setConfirmNewPasscode('');
      setPasscodeError(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!editingProjectId) {
      setDraft((prev) => ({
        ...prev,
        num: prev.title ? prev.num : getNextProjectNumber(allProjects),
      }));
    }
  }, [allProjects, editingProjectId]);

  const customProjectIds = useMemo(
    () => new Set(customProjects.map((p) => p.id)),
    [customProjects]
  );

  const allSlots: DrawingSlot[] = useMemo(
    () => [
      {
        id: 'hero-specimen',
        num: '11',
        title: 'Hero Practice Specimen',
        subtitle: 'Top-of-page CAD preview card',
        variant: 'hero',
      },
      ...allProjects.map((p) => ({
        id: p.id,
        num: p.num,
        title: p.title,
        subtitle: `${p.categoryLabel} · ${p.location}`,
        variant: 'card' as const,
        isCustomProject: customProjectIds.has(p.id),
      })),
    ],
    [allProjects, customProjectIds]
  );

  const filteredSlots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allSlots;
    return allSlots.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.num.toLowerCase().includes(q)
    );
  }, [allSlots, searchQuery]);

  const totalCustomPhotos = useMemo(
    () =>
      Object.values(overrides).reduce(
        (sum, entry) => sum + (entry?.items?.length ?? 0),
        0
      ),
    [overrides]
  );

  const handleFilesSelected = async (
    slot: DrawingSlot,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setBusyId(slot.id);
    try {
      const uploadedItems: DrawingMediaItem[] = [];
      for (const file of files) {
        const dataUrl = await readImageFileAsDataUrl(file);
        uploadedItems.push({
          id: createMediaId(),
          src: dataUrl,
          fileName: file.name,
        });
      }

      const existing = overrides[slot.id];
      const nextItems = [...(existing?.items ?? []), ...uploadedItems];
      onUpdateOverride(slot.id, {
        items: nextItems,
        fit: existing?.fit ?? 'contain',
        surface: existing?.surface ?? 'dark',
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      onShowToast(
        err instanceof Error ? err.message : 'Failed to load drawing photos.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleAddUrl = (slot: DrawingSlot) => {
    const raw = (urlInputs[slot.id] ?? '').trim();
    if (!raw) {
      onShowToast('Enter an image URL first.');
      return;
    }
    const existing = overrides[slot.id];
    const nextItems: DrawingMediaItem[] = [
      ...(existing?.items ?? []),
      {
        id: createMediaId(),
        src: raw,
        fileName: 'External URL',
      },
    ];
    onUpdateOverride(slot.id, {
      items: nextItems,
      fit: existing?.fit ?? 'contain',
      surface: existing?.surface ?? 'dark',
      updatedAt: new Date().toISOString(),
    });
    setUrlInputs((prev) => ({ ...prev, [slot.id]: '' }));
  };

  const handleRemoveSlotMedia = (slotId: string, mediaId: string) => {
    const existing = overrides[slotId];
    if (!existing) return;
    const remaining = existing.items.filter((item) => item.id !== mediaId);
    if (remaining.length === 0) {
      onResetOverride(slotId);
    } else {
      onUpdateOverride(slotId, {
        ...existing,
        items: remaining,
        updatedAt: new Date().toISOString(),
      });
    }
  };

  const handleSetPrimarySlotMedia = (slotId: string, mediaId: string) => {
    const existing = overrides[slotId];
    if (!existing) return;
    const target = existing.items.find((i) => i.id === mediaId);
    if (!target) return;
    const reordered = [target, ...existing.items.filter((i) => i.id !== mediaId)];
    onUpdateOverride(slotId, {
      ...existing,
      items: reordered,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleUpdateSlotCaption = (
    slotId: string,
    mediaId: string,
    caption: string
  ) => {
    const existing = overrides[slotId];
    if (!existing) return;
    onUpdateOverride(slotId, {
      ...existing,
      items: existing.items.map((item) =>
        item.id === mediaId ? { ...item, caption } : item
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDraftFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setDraftBusy(true);
    try {
      const uploaded: DrawingMediaItem[] = [];
      for (const file of files) {
        const dataUrl = await readImageFileAsDataUrl(file);
        uploaded.push({
          id: createMediaId(),
          src: dataUrl,
          fileName: file.name,
        });
      }
      setDraft((prev) => ({
        ...prev,
        drawingItems: [...prev.drawingItems, ...uploaded],
      }));
    } catch (err) {
      onShowToast(
        err instanceof Error ? err.message : 'Failed to load project photos.'
      );
    } finally {
      setDraftBusy(false);
    }
  };

  const handleAddDraftUrl = () => {
    const raw = draftUrlInput.trim();
    if (!raw) {
      onShowToast('Enter an image URL first.');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      drawingItems: [
        ...prev.drawingItems,
        {
          id: createMediaId(),
          src: raw,
          fileName: 'External URL',
        },
      ],
    }));
    setDraftUrlInput('');
  };

  const handleSubmitProject = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.location.trim() || !draft.summary.trim()) {
      onShowToast('Please fill in project title, location, and summary.');
      return;
    }

    const categoryObj =
      CATEGORY_META.find((c) => c.id === draft.category) ?? CATEGORY_META[0];
    const cleanNum = draft.num.trim() || getNextProjectNumber(allProjects);
    const id = editingProjectId ?? `custom-${Date.now()}`;

    const metrics = [
      {
        label: draft.metric1Label.trim() || 'Scope',
        value: draft.metric1Value.trim() || 'Custom Scope',
      },
      {
        label: draft.metric2Label.trim() || 'System',
        value: draft.metric2Value.trim() || categoryObj.label,
      },
      {
        label: draft.metric3Label.trim() || 'Codes',
        value: draft.metric3Value.trim() || 'IS 800 · IS 456',
      },
    ];

    const specs: [string, string][] = draft.specs
      .filter((row) => row.key.trim() && row.value.trim())
      .map((row) => [row.key.trim(), row.value.trim()]);

    const highlights = draft.highlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const projectPayload: ProjectItem = {
      num: cleanNum,
      id,
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim() || `${categoryObj.label} Engineering Dossier`,
      location: draft.location.trim(),
      dateStatus: draft.dateStatus.trim() || 'Proposed',
      client: draft.client.trim() || 'Private Client (Confidential)',
      category: draft.category,
      categoryLabel: categoryObj.label,
      role: draft.role.trim() || 'Engineering design & documentation',
      summary: draft.summary.trim(),
      keyMetrics: metrics,
      specs:
        specs.length > 0
          ? specs
          : [['Scope', `${categoryObj.label} engineering package`]],
      highlights:
        highlights.length > 0
          ? highlights
          : ['Prepared and verified under RAJ CIVIL WORKS engineering standards.'],
    };

    const drawingOverride: DrawingOverride | undefined =
      draft.drawingItems.length > 0
        ? {
            items: draft.drawingItems,
            fit: draft.drawingFit,
            surface: draft.drawingSurface,
            updatedAt: new Date().toISOString(),
          }
        : undefined;

    if (editingProjectId) {
      onUpdateProject(projectPayload, drawingOverride);
      setEditingProjectId(null);
    } else {
      onAddProject(projectPayload, drawingOverride);
    }

    const updatedListForNum = editingProjectId
      ? allProjects
      : [projectPayload, ...allProjects];
    setDraft(createEmptyDraft(getNextProjectNumber(updatedListForNum)));
    setDraftUrlInput('');
  };

  const handleStartEditProject = (project: ProjectItem) => {
    setEditingProjectId(project.id);
    setDraft(projectToDraft(project, overrides[project.id]));
    setDraftUrlInput('');
    setActiveTab('projects');
  };

  const handleCancelEdit = () => {
    setEditingProjectId(null);
    setDraft(createEmptyDraft(getNextProjectNumber(allProjects)));
    setDraftUrlInput('');
  };

  const handleExportConfig = () => {
    const bundle: DevConfigBundle = {
      version: 2,
      drawings: overrides,
      customProjects,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'raj-civil-works-dev-config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast('Projects and photo configuration exported.');
  };

  const handleImportConfig = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as unknown;
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('Invalid JSON structure.');
        }
        const record = parsed as Record<string, unknown>;
        if ('version' in record && ('drawings' in record || 'customProjects' in record)) {
          onImportBundle({
            drawings: normalizeOverridesMap(record.drawings),
            customProjects: Array.isArray(record.customProjects)
              ? (record.customProjects as ProjectItem[])
              : [],
          });
        } else {
          onImportBundle({
            drawings: normalizeOverridesMap(record),
          });
        }
      } catch {
        onShowToast('Invalid JSON file. Could not import configuration.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="dev-panel-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Developer Panel for Project Photos and Projects"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl bg-white h-full flex flex-col border-l border-hairline shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-hairline flex items-center justify-between gap-4 bg-white shrink-0">
              <div className="min-w-0">
                <div className="font-mono text-[10px] uppercase tracking-kicker text-text-muted">
                  Developer Panel · Ctrl+Shift+D
                </div>
                <h2 className="font-display font-semibold text-lg sm:text-xl text-black tracking-tight mt-0.5 truncate">
                  Drawings &amp; Projects Studio
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-[11px] text-secondary tabular-nums hidden md:inline mr-1">
                  {allProjects.length} projects · {totalCustomPhotos} photos
                </span>
                {authMode === 'claimed' && authToken && (
                  <button
                    type="button"
                    onClick={() => {
                      setChangePasscodeOpen((prev) => !prev);
                      setPasscodeError(null);
                    }}
                    title="Change Dev Panel passcode"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-hairline bg-surface-warm text-[11px] font-mono text-black hover:bg-neutral-200 transition-colors"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Passcode</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onLockPanel}
                  title="Lock Dev Panel"
                  aria-label="Lock Dev Panel"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-hairline bg-white text-[11px] font-mono text-black hover:bg-neutral-100 transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Lock</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Dev Panel"
                  className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center text-xs font-mono hover:bg-neutral-800 transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>

            {changePasscodeOpen && authMode === 'claimed' && authToken && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setPasscodeError(null);
                  if (!currentPasscode) {
                    setPasscodeError('Enter your current passcode.');
                    return;
                  }
                  if (newPasscode.trim().length < 4) {
                    setPasscodeError('New passcode must be at least 4 characters.');
                    return;
                  }
                  if (newPasscode !== confirmNewPasscode) {
                    setPasscodeError('New passcodes do not match.');
                    return;
                  }
                  setPasscodeSaving(true);
                  const res = await changeDevPasscode(currentPasscode, newPasscode, authToken);
                  setPasscodeSaving(false);
                  if (!res.ok || !res.token) {
                    setPasscodeError(res.error ?? 'Failed to update passcode.');
                    return;
                  }
                  onTokenRotated?.(res.token);
                  setCurrentPasscode('');
                  setNewPasscode('');
                  setConfirmNewPasscode('');
                  setChangePasscodeOpen(false);
                  onShowToast('Dev Panel passcode updated');
                }}
                className="px-6 py-4 border-b border-hairline bg-surface-warm space-y-3 shrink-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                    Update Dev Panel Passcode
                  </span>
                  <button
                    type="button"
                    onClick={() => setChangePasscodeOpen(false)}
                    className="font-mono text-[11px] text-secondary hover:text-black"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={currentPasscode}
                    onChange={(e) => setCurrentPasscode(e.target.value)}
                    placeholder="Current passcode"
                    className="px-3 py-2 rounded-lg bg-white border border-hairline text-xs font-mono text-black focus:outline-none focus:ring-1 focus:ring-black"
                  />
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={newPasscode}
                    onChange={(e) => setNewPasscode(e.target.value)}
                    placeholder="New passcode (4+ chars)"
                    className="px-3 py-2 rounded-lg bg-white border border-hairline text-xs font-mono text-black focus:outline-none focus:ring-1 focus:ring-black"
                  />
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={confirmNewPasscode}
                    onChange={(e) => setConfirmNewPasscode(e.target.value)}
                    placeholder="Confirm new passcode"
                    className="px-3 py-2 rounded-lg bg-white border border-hairline text-xs font-mono text-black focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {passcodeError ? (
                    <span className="text-xs font-mono text-red-700">{passcodeError}</span>
                  ) : (
                    <span className="text-[11px] font-mono text-text-muted">
                      Active sessions are rotated immediately after update.
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={passcodeSaving}
                    className="px-4 py-1.5 rounded-full bg-black text-white text-[11px] font-mono hover:bg-neutral-800 disabled:opacity-50"
                  >
                    {passcodeSaving ? 'Updating...' : 'Save Passcode'}
                  </button>
                </div>
              </form>
            )}

            {/* Mode Switcher + Global Export/Import */}
            <div className="px-6 py-3.5 border-b border-hairline bg-surface-warm flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="inline-flex rounded-xl bg-surface-container-high/70 p-1 border border-hairline">
                <button
                  type="button"
                  onClick={() => setActiveTab('drawings')}
                  className={`relative px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors whitespace-nowrap ${
                    activeTab === 'drawings'
                      ? 'text-black font-semibold'
                      : 'text-secondary hover:text-black'
                  }`}
                >
                  {activeTab === 'drawings' && (
                    <motion.span
                      layoutId="devPanelTab"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-xs"
                    />
                  )}
                  <span className="relative z-10">Project Photos ({allSlots.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('projects')}
                  className={`relative px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors whitespace-nowrap ${
                    activeTab === 'projects'
                      ? 'text-black font-semibold'
                      : 'text-secondary hover:text-black'
                  }`}
                >
                  {activeTab === 'projects' && (
                    <motion.span
                      layoutId="devPanelTab"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-xs"
                    />
                  )}
                  <span className="relative z-10">
                    {editingProjectId ? 'Edit Project' : 'Add / Manage Projects'} ({customProjects.length})
                  </span>
                </button>
              </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportConfig}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg bg-white border border-hairline text-[11px] font-mono text-black hover:bg-neutral-100 transition-colors whitespace-nowrap"
            >
              Import JSON
            </button>
            <button
              type="button"
              onClick={handleExportConfig}
              disabled={totalCustomPhotos === 0 && customProjects.length === 0}
              className="px-3 py-1.5 rounded-lg bg-white border border-hairline text-[11px] font-mono text-black hover:bg-neutral-100 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
            >
              Export JSON
            </button>
          </div>
        </div>

        {/* TAB 1: PROJECT PHOTOS & DRAWINGS */}
        {activeTab === 'drawings' && (
          <>
            <div className="px-6 py-3 border-b border-hairline bg-white flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by project number or title..."
                aria-label="Filter projects"
                className="flex-1 px-3.5 py-2 rounded-xl bg-surface-warm border border-hairline text-xs text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black"
              />
              <button
                type="button"
                onClick={onResetAllDrawings}
                disabled={totalCustomPhotos === 0}
                className="px-3.5 py-2 rounded-xl bg-black text-white text-[11px] font-mono hover:bg-neutral-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
              >
                Reset All Photos
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {filteredSlots.length === 0 ? (
                <div className="py-12 text-center text-sm text-secondary">
                  No projects match &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                filteredSlots.map((slot) => {
                  const current = overrides[slot.id];
                  const items = current?.items ?? [];
                  const hasPhotos = items.length > 0;
                  const isBusy = busyId === slot.id;

                  return (
                    <div
                      key={slot.id}
                      className="rounded-2xl border border-hairline bg-white p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row gap-4">
                        {/* Primary Preview Thumbnail */}
                        <div className="w-full sm:w-44 h-28 rounded-xl overflow-hidden border border-hairline bg-obsidian shrink-0 relative">
                          <DrawingViewport
                            projectNum={slot.num}
                            title={slot.title}
                            override={current}
                            variant={slot.variant}
                          />
                          {items.length > 1 && (
                            <span className="absolute bottom-1.5 right-1.5 font-mono text-[9px] bg-black/80 text-white px-1.5 py-0.5 rounded tabular-nums">
                              +{items.length - 1} more
                            </span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-text-muted">
                              <span className="tabular-nums">
                                {slot.id === 'hero-specimen'
                                  ? 'HERO SPECIMEN'
                                  : `PROJECT ${slot.num}${slot.isCustomProject ? ' · ADDED' : ''}`}
                              </span>
                              <span
                                className={
                                  hasPhotos
                                    ? 'text-black font-semibold tabular-nums'
                                    : 'text-text-muted'
                                }
                              >
                                {hasPhotos
                                  ? `${items.length} Photo${items.length > 1 ? 's' : ''} Attached`
                                  : 'Default CAD Vector'}
                              </span>
                            </div>
                            <h3 className="font-display font-medium text-base text-black mt-0.5 truncate">
                              {slot.title}
                            </h3>
                            <p className="font-mono text-[11px] text-secondary truncate">
                              {slot.subtitle}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              ref={(el) => {
                                fileInputRefs.current[slot.id] = el;
                              }}
                              type="file"
                              accept="image/*,.svg"
                              multiple
                              onChange={(e) => handleFilesSelected(slot, e)}
                              className="hidden"
                            />
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => fileInputRefs.current[slot.id]?.click()}
                              className="px-3.5 py-2 rounded-full bg-black text-white text-xs font-mono hover:bg-neutral-800 disabled:opacity-50 transition-colors whitespace-nowrap"
                            >
                              {isBusy
                                ? 'Uploading...'
                                : hasPhotos
                                ? '+ Add Photos / SVGs'
                                : 'Upload Photos / SVGs'}
                            </button>

                            {hasPhotos && (
                              <button
                                type="button"
                                onClick={() => onResetOverride(slot.id)}
                                className="px-3.5 py-2 rounded-full border border-hairline bg-surface-warm text-black text-xs font-mono hover:bg-neutral-200 transition-colors whitespace-nowrap"
                              >
                                Reset to CAD
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Attached Photos List */}
                      {hasPhotos && (
                        <div className="pt-3 border-t border-hairline space-y-2.5">
                          <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                            Gallery Order (First photo displays on card)
                          </div>
                          <div className="space-y-2">
                            {items.map((item, idx) => (
                              <div
                                key={item.id}
                                className="p-2.5 rounded-xl bg-surface-warm border border-hairline flex items-center gap-3"
                              >
                                <div className="w-14 h-10 rounded-lg overflow-hidden border border-hairline bg-obsidian shrink-0">
                                  <img
                                    src={item.src}
                                    alt={item.caption || `${slot.title} photo ${idx + 1}`}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                </div>

                                <div className="flex-1 min-w-0 space-y-1">
                                  <div className="flex items-center gap-2 text-[10px] font-mono">
                                    <span className="text-black font-semibold tabular-nums">
                                      #{idx + 1} {idx === 0 ? '· Primary' : ''}
                                    </span>
                                    {item.fileName && (
                                      <span className="text-text-muted truncate">
                                        {item.fileName}
                                      </span>
                                    )}
                                  </div>
                                  <input
                                    type="text"
                                    value={item.caption ?? ''}
                                    onChange={(e) =>
                                      handleUpdateSlotCaption(slot.id, item.id, e.target.value)
                                    }
                                    placeholder="Optional photo caption (e.g. Site Elevation)..."
                                    className="w-full px-2 py-1 rounded bg-white border border-hairline text-[11px] text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black"
                                  />
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  {idx > 0 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleSetPrimarySlotMedia(slot.id, item.id)
                                      }
                                      className="px-2 py-1 rounded-lg bg-white border border-hairline text-[10px] font-mono text-black hover:border-black whitespace-nowrap"
                                    >
                                      Set Primary
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    aria-label={`Remove photo ${idx + 1}`}
                                    onClick={() => handleRemoveSlotMedia(slot.id, item.id)}
                                    className="w-7 h-7 rounded-lg bg-white border border-hairline text-xs font-mono text-secondary hover:text-black hover:border-black flex items-center justify-center"
                                  >
                                    ✕
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Add by URL + Framing / Backdrop */}
                      <div className="pt-3 border-t border-hairline space-y-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="url"
                            value={urlInputs[slot.id] ?? ''}
                            onChange={(e) =>
                              setUrlInputs((prev) => ({
                                ...prev,
                                [slot.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddUrl(slot);
                              }
                            }}
                            placeholder="Or paste a photo/drawing URL (https://...)"
                            aria-label={`Image URL for ${slot.title}`}
                            className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-surface-warm border border-hairline text-xs text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddUrl(slot)}
                            className="px-3.5 py-2 rounded-lg border border-hairline bg-white text-xs font-mono text-black hover:border-black transition-colors whitespace-nowrap shrink-0"
                          >
                            + Add URL
                          </button>
                        </div>

                        {hasPhotos && current && (
                          <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono">
                            <div className="flex items-center gap-2">
                              <span className="text-text-muted">Framing:</span>
                              <div className="inline-flex rounded-lg bg-surface-container-low p-0.5 border border-hairline">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateOverride(slot.id, {
                                      ...current,
                                      fit: 'contain',
                                    })
                                  }
                                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                                    current.fit === 'contain'
                                      ? 'bg-white text-black shadow-xs font-semibold'
                                      : 'text-secondary hover:text-black'
                                  }`}
                                >
                                  Contain
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateOverride(slot.id, {
                                      ...current,
                                      fit: 'cover',
                                    })
                                  }
                                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                                    current.fit === 'cover'
                                      ? 'bg-white text-black shadow-xs font-semibold'
                                      : 'text-secondary hover:text-black'
                                  }`}
                                >
                                  Cover
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-text-muted">Backdrop:</span>
                              <div className="inline-flex rounded-lg bg-surface-container-low p-0.5 border border-hairline">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateOverride(slot.id, {
                                      ...current,
                                      surface: 'dark',
                                    })
                                  }
                                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                                    current.surface === 'dark'
                                      ? 'bg-white text-black shadow-xs font-semibold'
                                      : 'text-secondary hover:text-black'
                                  }`}
                                >
                                  Dark Blueprint
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateOverride(slot.id, {
                                      ...current,
                                      surface: 'light',
                                    })
                                  }
                                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                                    current.surface === 'light'
                                      ? 'bg-white text-black shadow-xs font-semibold'
                                      : 'text-secondary hover:text-black'
                                  }`}
                                >
                                  White Sheet
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* TAB 2: ADD & MANAGE PROJECTS */}
        {activeTab === 'projects' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            <form
              onSubmit={handleSubmitProject}
              className="rounded-2xl border border-hairline bg-surface-warm p-5 sm:p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-4 border-b border-hairline pb-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-kicker text-text-muted">
                    {editingProjectId ? 'Editing Custom Dossier' : 'New Archive Entry'}
                  </span>
                  <h3 className="font-display font-semibold text-lg text-black mt-0.5">
                    {editingProjectId ? `Update Project ${draft.num}` : 'Add New Project'}
                  </h3>
                </div>
                {editingProjectId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-3 py-1.5 rounded-full border border-hairline bg-white text-xs font-mono text-black hover:bg-neutral-100"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-text-muted mb-1.5">
                    Project No.
                  </label>
                  <input
                    type="text"
                    value={draft.num}
                    onChange={(e) => setDraft({ ...draft, num: e.target.value })}
                    placeholder="12"
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-hairline text-sm font-mono text-black focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-text-muted mb-1.5">
                    Engineering Category *
                  </label>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        category: e.target.value as Exclude<ProjectCategory, 'all'>,
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-hairline text-sm text-black focus:outline-none focus:ring-1 focus:ring-black"
                  >
                    {CATEGORY_META.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-text-muted mb-1.5">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    placeholder="e.g. Pre-Engineered Logistics Hub, Mysuru"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-hairline text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-text-muted mb-1.5">
                    Technical Subtitle
                  </label>
                  <input
                    type="text"
                    value={draft.subtitle}
                    onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                    placeholder="e.g. Clear-Span PEB Portal Frame & Mezzanine Package"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-hairline text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-text-muted mb-1.5">
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={draft.location}
                    onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                    placeholder="e.g. Hebbal Industrial Area, Mysuru"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-hairline text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-text-muted mb-1.5">
                    Date / Status
                  </label>
                  <input
                    type="text"
                    value={draft.dateStatus}
                    onChange={(e) => setDraft({ ...draft, dateStatus: e.target.value })}
                    placeholder="e.g. November 2026 · Proposed"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-hairline text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-text-muted mb-1.5">
                  Project Summary *
                </label>
                <textarea
                  rows={3}
                  required
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  placeholder="Describe structural scope, span geometry, design standards, or execution responsibilities..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-hairline text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>

              <div className="space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                  Key Metrics (Metric 1 appears on card header)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-white border border-hairline space-y-2">
                    <input
                      type="text"
                      value={draft.metric1Label}
                      onChange={(e) => setDraft({ ...draft, metric1Label: e.target.value })}
                      placeholder="Label (e.g. Footprint)"
                      className="w-full text-[11px] font-mono text-text-muted border-b border-hairline pb-1 focus:outline-none focus:border-black"
                    />
                    <input
                      type="text"
                      value={draft.metric1Value}
                      onChange={(e) => setDraft({ ...draft, metric1Value: e.target.value })}
                      placeholder="e.g. 12,400 sq ft"
                      className="w-full text-xs font-mono font-semibold text-black focus:outline-none"
                    />
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-hairline space-y-2">
                    <input
                      type="text"
                      value={draft.metric2Label}
                      onChange={(e) => setDraft({ ...draft, metric2Label: e.target.value })}
                      placeholder="Label (e.g. Span)"
                      className="w-full text-[11px] font-mono text-text-muted border-b border-hairline pb-1 focus:outline-none focus:border-black"
                    />
                    <input
                      type="text"
                      value={draft.metric2Value}
                      onChange={(e) => setDraft({ ...draft, metric2Value: e.target.value })}
                      placeholder="e.g. 24 m Clear Span"
                      className="w-full text-xs font-mono font-semibold text-black focus:outline-none"
                    />
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-hairline space-y-2">
                    <input
                      type="text"
                      value={draft.metric3Label}
                      onChange={(e) => setDraft({ ...draft, metric3Label: e.target.value })}
                      placeholder="Label (e.g. Codes)"
                      className="w-full text-[11px] font-mono text-text-muted border-b border-hairline pb-1 focus:outline-none focus:border-black"
                    />
                    <input
                      type="text"
                      value={draft.metric3Value}
                      onChange={(e) => setDraft({ ...draft, metric3Value: e.target.value })}
                      placeholder="e.g. IS 800 · IS 456"
                      className="w-full text-xs font-mono font-semibold text-black focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                    Technical Specifications
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        specs: [...prev.specs, { key: '', value: '' }],
                      }))
                    }
                    className="px-2.5 py-1 rounded-lg bg-white border border-hairline text-[11px] font-mono text-black hover:border-black"
                  >
                    + Add Spec Row
                  </button>
                </div>
                <div className="space-y-2">
                  {draft.specs.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={row.key}
                        onChange={(e) => {
                          const next = [...draft.specs];
                          next[idx] = { ...next[idx], key: e.target.value };
                          setDraft({ ...draft, specs: next });
                        }}
                        placeholder="Parameter (e.g. Columns)"
                        className="w-1/3 px-3 py-2 rounded-lg bg-white border border-hairline text-xs font-mono text-black focus:outline-none focus:ring-1 focus:ring-black"
                      />
                      <input
                        type="text"
                        value={row.value}
                        onChange={(e) => {
                          const next = [...draft.specs];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setDraft({ ...draft, specs: next });
                        }}
                        placeholder="Specification value"
                        className="flex-1 px-3 py-2 rounded-lg bg-white border border-hairline text-xs text-black focus:outline-none focus:ring-1 focus:ring-black"
                      />
                      {draft.specs.length > 1 && (
                        <button
                          type="button"
                          aria-label="Remove specification row"
                          onClick={() => {
                            const next = draft.specs.filter((_, i) => i !== idx);
                            setDraft({ ...draft, specs: next });
                          }}
                          className="w-8 h-8 rounded-lg border border-hairline bg-white text-xs font-mono text-secondary hover:text-black shrink-0"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-text-muted mb-1.5">
                  Architectural Highlights (one per line)
                </label>
                <textarea
                  rows={2}
                  value={draft.highlightsText}
                  onChange={(e) => setDraft({ ...draft, highlightsText: e.target.value })}
                  placeholder="Clear-span portal frame optimized for crane runway&#10;Coordinated base plate and M25 pedestal schedule"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-hairline text-xs text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>

              {/* Multi-Photo Upload Section in Project Form */}
              <div className="p-4 rounded-xl bg-white border border-hairline space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                    Project Photos &amp; Drawings ({draft.drawingItems.length})
                  </span>
                  {draft.drawingItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, drawingItems: [] }))}
                      className="text-[11px] font-mono text-secondary hover:text-black underline"
                    >
                      Clear All Photos
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div className="w-full sm:w-40 h-24 rounded-lg overflow-hidden border border-hairline bg-obsidian shrink-0">
                    <DrawingViewport
                      projectNum={draft.num || '12'}
                      title={draft.title || 'New Project'}
                      override={
                        draft.drawingItems.length > 0
                          ? {
                              items: draft.drawingItems,
                              fit: draft.drawingFit,
                              surface: draft.drawingSurface,
                              updatedAt: '',
                            }
                          : undefined
                      }
                    />
                  </div>

                  <div className="flex-1 w-full space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={draftFileInputRef}
                        type="file"
                        accept="image/*,.svg"
                        multiple
                        onChange={handleDraftFilesSelected}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={draftBusy}
                        onClick={() => draftFileInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-full bg-black text-white text-xs font-mono hover:bg-neutral-800 disabled:opacity-50"
                      >
                        {draftBusy
                          ? 'Uploading...'
                          : draft.drawingItems.length > 0
                          ? '+ Add More Photos'
                          : 'Upload Photos / SVGs'}
                      </button>
                      <span className="font-mono text-[11px] text-text-muted">
                        {draft.drawingItems.length > 0
                          ? `${draft.drawingItems.length} attached`
                          : 'Uses generated CAD if empty'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        value={draftUrlInput}
                        onChange={(e) => setDraftUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddDraftUrl();
                          }
                        }}
                        placeholder="Or paste photo URL (https://...)"
                        className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-surface-warm border border-hairline text-xs text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black"
                      />
                      <button
                        type="button"
                        onClick={handleAddDraftUrl}
                        className="px-3 py-1.5 rounded-lg border border-hairline bg-white text-xs font-mono text-black hover:border-black shrink-0"
                      >
                        + Add
                      </button>
                    </div>

                    {draft.drawingItems.length > 0 && (
                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono pt-1">
                        <div className="inline-flex rounded-lg bg-surface-container-low p-0.5 border border-hairline">
                          <button
                            type="button"
                            onClick={() => setDraft({ ...draft, drawingFit: 'contain' })}
                            className={`px-2 py-0.5 rounded ${
                              draft.drawingFit === 'contain'
                                ? 'bg-white text-black font-semibold'
                                : 'text-secondary'
                            }`}
                          >
                            Contain
                          </button>
                          <button
                            type="button"
                            onClick={() => setDraft({ ...draft, drawingFit: 'cover' })}
                            className={`px-2 py-0.5 rounded ${
                              draft.drawingFit === 'cover'
                                ? 'bg-white text-black font-semibold'
                                : 'text-secondary'
                            }`}
                          >
                            Cover
                          </button>
                        </div>
                        <div className="inline-flex rounded-lg bg-surface-container-low p-0.5 border border-hairline">
                          <button
                            type="button"
                            onClick={() => setDraft({ ...draft, drawingSurface: 'dark' })}
                            className={`px-2 py-0.5 rounded ${
                              draft.drawingSurface === 'dark'
                                ? 'bg-white text-black font-semibold'
                                : 'text-secondary'
                            }`}
                          >
                            Dark
                          </button>
                          <button
                            type="button"
                            onClick={() => setDraft({ ...draft, drawingSurface: 'light' })}
                            className={`px-2 py-0.5 rounded ${
                              draft.drawingSurface === 'light'
                                ? 'bg-white text-black font-semibold'
                                : 'text-secondary'
                            }`}
                          >
                            White
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {draft.drawingItems.length > 0 && (
                  <div className="pt-3 border-t border-hairline space-y-2">
                    {draft.drawingItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className="p-2 rounded-lg bg-surface-warm border border-hairline flex items-center gap-2.5"
                      >
                        <img
                          src={item.src}
                          alt={item.caption || `Draft photo ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-12 h-9 rounded object-cover border border-hairline bg-obsidian shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-[10px] font-mono text-text-muted mb-1">
                            #{idx + 1} {idx === 0 ? '· Primary' : ''}{' '}
                            {item.fileName ? `(${item.fileName})` : ''}
                          </div>
                          <input
                            type="text"
                            value={item.caption ?? ''}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                drawingItems: prev.drawingItems.map((m) =>
                                  m.id === item.id ? { ...m, caption: e.target.value } : m
                                ),
                              }))
                            }
                            placeholder="Optional caption..."
                            className="w-full px-2 py-1 rounded bg-white border border-hairline text-[11px] text-black focus:outline-none focus:ring-1 focus:ring-black"
                          />
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  drawingItems: [
                                    item,
                                    ...prev.drawingItems.filter((m) => m.id !== item.id),
                                  ],
                                }))
                              }
                              className="px-2 py-1 rounded bg-white border border-hairline text-[10px] font-mono text-black hover:border-black"
                            >
                              Primary
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label="Remove photo"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                drawingItems: prev.drawingItems.filter((m) => m.id !== item.id),
                              }))
                            }
                            className="w-6 h-6 rounded bg-white border border-hairline text-[11px] font-mono text-secondary hover:text-black flex items-center justify-center"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-black text-white text-xs font-mono uppercase tracking-wider hover:bg-neutral-800 transition-colors"
              >
                {editingProjectId ? 'Save Project Changes' : 'Add Project to Portfolio'}
              </button>
            </form>

            {/* Custom Added Projects List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <h4 className="font-mono text-xs uppercase tracking-wider text-text-muted">
                  Custom Added Projects ({customProjects.length})
                </h4>
                {customProjects.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearCustomProjects}
                    className="text-xs font-mono text-secondary hover:text-black underline"
                  >
                    Clear Custom Projects
                  </button>
                )}
              </div>

              {customProjects.length === 0 ? (
                <div className="p-6 rounded-2xl border border-dashed border-hairline text-center text-xs text-secondary">
                  No custom projects added yet. Use the form above to add a new project to Selected
                  Works.
                </div>
              ) : (
                <div className="space-y-3">
                  {customProjects.map((project) => {
                    const count = overrides[project.id]?.items.length ?? 0;
                    return (
                      <div
                        key={project.id}
                        className="p-4 rounded-2xl border border-hairline bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-16 h-12 rounded-lg overflow-hidden border border-hairline bg-obsidian shrink-0">
                            <DrawingViewport
                              projectNum={project.num}
                              title={project.title}
                              override={overrides[project.id]}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-mono text-[10px] text-text-muted uppercase tabular-nums">
                              Project {project.num} · {project.categoryLabel}
                              {count > 0 ? ` · ${count} photo${count > 1 ? 's' : ''}` : ''}
                            </div>
                            <div className="font-display font-medium text-sm text-black truncate">
                              {project.title}
                            </div>
                            <div className="font-mono text-[11px] text-secondary truncate">
                              {project.location}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartEditProject(project)}
                            className="px-3 py-1.5 rounded-full border border-hairline bg-surface-warm text-xs font-mono text-black hover:border-black"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (editingProjectId === project.id) {
                                handleCancelEdit();
                              }
                              onDeleteProject(project.id);
                            }}
                            className="px-3 py-1.5 rounded-full border border-hairline bg-white text-xs font-mono text-secondary hover:text-black hover:border-black"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

            {/* Footer Note */}
            <div className="px-6 py-3.5 border-t border-hairline bg-surface-warm text-[11px] font-mono text-text-muted flex items-center justify-between gap-4 shrink-0">
              <span>Saved automatically to local browser storage</span>
              <button
                type="button"
                onClick={onClose}
                className="text-black font-medium hover:underline whitespace-nowrap"
              >
                Done
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
