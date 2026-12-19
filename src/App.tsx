import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Download,
  Menu,
  MoreVertical,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  ApkRecord,
  AppCategory,
  AppItem,
  CloneDraft,
  ClonedApp,
  MainTab,
  SortMode,
} from './types';
import {
  INITIAL_APKS,
  INITIAL_APPS,
  INITIAL_CLONED_APPS,
} from './data/appsCatalog';
import {
  buildManifestPreviewXml,
  countEnabledOptions,
  getDefaultOptions,
} from './data/optionsSchema';
import { DEFAULT_ICON_CUSTOMIZATION, OpenClonerLogo } from './components/AppIcon';
import { Drawer } from './components/Drawer';
import { AppListPane } from './components/AppListPane';
import { CloneEditorPane } from './components/CloneEditorPane';
import {
  AboutModal,
  AddApkModal,
  CloneProgressDialog,
  ConfirmDeleteModal,
  DebugApkDownloadModal,
  LaunchCloneModal,
  ManifestPreviewModal,
  SettingsModal,
} from './components/Modals';
import { downloadJsonFile } from './utils/canvasIconExport';
import {
  buildDebugApkFromApp,
  buildDebugApkFromClone,
  downloadDebugApk,
} from './utils/apkDebugBuilder';

const STORAGE_KEY = 'open-cloner-state-v1';

interface PersistedState {
  apps: AppItem[];
  clonedApps: ClonedApp[];
  apks: ApkRecord[];
  drafts: Record<string, CloneDraft>;
  darkMode: boolean;
}

const CLONE_STEPS = [
  'Preparing workspace…',
  'Reading base APK manifest…',
  'Applying icon customizations & badge…',
  'Patching AndroidManifest.xml…',
  'Applying identity & privacy options…',
  'Updating resource identifiers…',
  'Zipaligning package archive…',
  'Signing clone with Open Cloner key…',
  'Finalizing clone…',
];

function createInitialDraft(app: AppItem, existingCloneCount = 0): CloneDraft {
  const cloneNumber = existingCloneCount + 1;
  return {
    sourceAppId: app.id,
    cloneNumber,
    cloneName: `${app.name} ${cloneNumber + 1}`,
    customPackageSuffix: `clone${cloneNumber}`,
    icon: {
      ...DEFAULT_ICON_CUSTOMIZATION,
      badgeText: cloneNumber > 0 ? String(cloneNumber + 1) : '',
    },
    options: getDefaultOptions(),
  };
}

function loadState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.apps) || parsed.apps.length === 0) return null;
    return {
      apps: parsed.apps,
      clonedApps: Array.isArray(parsed.clonedApps)
        ? parsed.clonedApps
        : INITIAL_CLONED_APPS,
      apks: Array.isArray(parsed.apks) ? parsed.apks : INITIAL_APKS,
      drafts: parsed.drafts && typeof parsed.drafts === 'object' ? parsed.drafts : {},
      darkMode: Boolean(parsed.darkMode),
    };
  } catch {
    return null;
  }
}

export default function App() {
  const initialState = useMemo(() => loadState(), []);

  const [apps, setApps] = useState<AppItem[]>(
    () => initialState?.apps ?? INITIAL_APPS
  );
  const [clonedApps, setClonedApps] = useState<ClonedApp[]>(
    () => initialState?.clonedApps ?? INITIAL_CLONED_APPS
  );
  const [apks, setApks] = useState<ApkRecord[]>(
    () => initialState?.apks ?? INITIAL_APKS
  );
  const [drafts, setDrafts] = useState<Record<string, CloneDraft>>(
    () => initialState?.drafts ?? {}
  );
  const [darkMode, setDarkMode] = useState<boolean>(
    () => initialState?.darkMode ?? false
  );

  const [activeTab, setActiveTab] = useState<MainTab>('apps');
  const [selectedAppId, setSelectedAppId] = useState<string>('device-service');
  const [mobileShowEditor, setMobileShowEditor] = useState<boolean>(false);

  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<AppCategory>('All');
  const [sortMode, setSortMode] = useState<SortMode>('name');
  const [sortMenuOpen, setSortMenuOpen] = useState<boolean>(false);
  const [overflowMenuOpen, setOverflowMenuOpen] = useState<boolean>(false);

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [addApkOpen, setAddApkOpen] = useState<boolean>(false);
  const [manifestOpen, setManifestOpen] = useState<boolean>(false);
  const [debugApkOpen, setDebugApkOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);
  const [launchClone, setLaunchClone] = useState<ClonedApp | null>(null);
  const [pendingDelete, setPendingDelete] = useState<
    | { kind: 'clone'; item: ClonedApp }
    | { kind: 'apk'; item: ApkRecord }
    | null
  >(null);

  // Clone build dialog state
  const [cloningOpen, setCloningOpen] = useState<boolean>(false);
  const [cloneProgress, setCloneProgress] = useState<number>(0);
  const [cloneStatus, setCloneStatus] = useState<string>(CLONE_STEPS[0]);
  const [cloneComplete, setCloneComplete] = useState<boolean>(false);
  const [pendingCloneResult, setPendingCloneResult] = useState<ClonedApp | null>(
    null
  );
  const cloneTimerRef = useRef<number | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const sortMenuRef = useRef<HTMLDivElement | null>(null);
  const overflowMenuRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Sync Tailwind dark mode class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Persist workspace locally
  useEffect(() => {
    try {
      const payload: PersistedState = {
        apps,
        clonedApps,
        apks,
        drafts,
        darkMode,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [apps, clonedApps, apks, drafts, darkMode]);

  // Close menus on outside click
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (
        sortMenuRef.current &&
        !sortMenuRef.current.contains(e.target as Node)
      ) {
        setSortMenuOpen(false);
      }
      if (
        overflowMenuRef.current &&
        !overflowMenuRef.current.contains(e.target as Node)
      ) {
        setOverflowMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  // Escape closes dialogs/menus
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setSortMenuOpen(false);
        setOverflowMenuOpen(false);
        setAddApkOpen(false);
        setManifestOpen(false);
        setDebugApkOpen(false);
        setSettingsOpen(false);
        setAboutOpen(false);
        setLaunchClone(null);
        setPendingDelete(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  // Ensure timers clean up
  useEffect(() => {
    return () => {
      if (cloneTimerRef.current) window.clearInterval(cloneTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const notify = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  };

  const selectedApp = useMemo(
    () => apps.find((a) => a.id === selectedAppId) ?? apps[0],
    [apps, selectedAppId]
  );

  const selectedDraft = useMemo(() => {
    const existing = drafts[selectedApp.id];
    if (existing) return existing;
    const count = clonedApps.filter((c) => c.sourceAppId === selectedApp.id).length;
    return createInitialDraft(selectedApp, count);
  }, [drafts, selectedApp, clonedApps]);

  const targetPackageName = useMemo(() => {
    const suffix = selectedDraft.customPackageSuffix.trim() || `clone${selectedDraft.cloneNumber}`;
    return `${selectedApp.packageName}.${suffix}`;
  }, [selectedApp.packageName, selectedDraft.customPackageSuffix, selectedDraft.cloneNumber]);

  const updateSelectedDraft = (updater: (prev: CloneDraft) => CloneDraft) => {
    setDrafts((prev) => {
      const current =
        prev[selectedApp.id] ??
        createInitialDraft(
          selectedApp,
          clonedApps.filter((c) => c.sourceAppId === selectedApp.id).length
        );
      return {
        ...prev,
        [selectedApp.id]: updater(current),
      };
    });
  };

  const handleSelectApp = (app: AppItem) => {
    setSelectedAppId(app.id);
    setMobileShowEditor(true);
  };

  const beginCloneProcess = (app: AppItem, draft: CloneDraft) => {
    if (cloneTimerRef.current) window.clearInterval(cloneTimerRef.current);

    const suffix = draft.customPackageSuffix.trim() || `clone${draft.cloneNumber}`;
    const pkg = `${app.packageName}.${suffix}`;
    const now = new Date().toISOString();
    const enabledCount = countEnabledOptions(draft.options);
    const builtClone: ClonedApp = {
      id: `clone-${app.id}-${Date.now()}`,
      sourceAppId: app.id,
      sourceAppName: app.name,
      iconKey: app.iconKey,
      primaryColor: app.primaryColor,
      secondaryColor: app.secondaryColor,
      cloneNumber: draft.cloneNumber,
      name: draft.cloneName.trim() || `${app.name} ${draft.cloneNumber + 1}`,
      packageName: pkg,
      versionName: app.versionName,
      sizeMb: Number((app.sizeMb + 0.6 + enabledCount * 0.1).toFixed(1)),
      category: app.category,
      icon: { ...draft.icon },
      options: { ...draft.options },
      enabledOptionCount: enabledCount,
      createdAt: now,
      updatedAt: now,
    };

    setPendingCloneResult(builtClone);
    setCloneProgress(0);
    setCloneStatus(CLONE_STEPS[0]);
    setCloneComplete(false);
    setCloningOpen(true);

    let current = 0;
    cloneTimerRef.current = window.setInterval(() => {
      current = Math.min(100, current + Math.floor(Math.random() * 14 + 8));
      setCloneProgress(current);
      const stepIdx = Math.min(
        CLONE_STEPS.length - 1,
        Math.floor((current / 100) * CLONE_STEPS.length)
      );
      setCloneStatus(CLONE_STEPS[stepIdx]);

      if (current >= 100) {
        if (cloneTimerRef.current) window.clearInterval(cloneTimerRef.current);
        setCloneComplete(true);
      }
    }, 180);
  };

  const handleCancelClone = () => {
    if (cloneTimerRef.current) window.clearInterval(cloneTimerRef.current);
    setCloningOpen(false);
    setCloneComplete(false);
    setPendingCloneResult(null);
    notify('Cloning cancelled');
  };

  const handleInstallClone = () => {
    if (!pendingCloneResult) return;
    setClonedApps((prev) => [pendingCloneResult, ...prev]);

    const apkSlug = pendingCloneResult.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const newApk: ApkRecord = {
      id: `apk-${Date.now()}`,
      fileName: `${apkSlug}-${pendingCloneResult.versionName}.apk`,
      appName: pendingCloneResult.name,
      packageName: pendingCloneResult.packageName,
      versionName: pendingCloneResult.versionName,
      sizeMb: pendingCloneResult.sizeMb,
      category: pendingCloneResult.category,
      primaryColor: pendingCloneResult.primaryColor,
      secondaryColor: pendingCloneResult.secondaryColor,
      iconKey: pendingCloneResult.iconKey,
      addedAt: new Date().toISOString(),
      source: 'built',
      cloneId: pendingCloneResult.id,
      options: pendingCloneResult.options,
      icon: pendingCloneResult.icon,
    };
    setApks((prev) => [newApk, ...prev]);

    setCloningOpen(false);
    setActiveTab('cloned');
    setMobileShowEditor(false);
    notify(`Installed ${pendingCloneResult.name}`);
    setPendingCloneResult(null);
  };

  const handleSaveRecipeJson = () => {
    if (!pendingCloneResult) return;
    const slug = pendingCloneResult.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    downloadJsonFile(pendingCloneResult, `${slug}-open-cloner-recipe.json`);
    notify(`Saved ${slug}-open-cloner-recipe.json`);
  };

  const handleQuickClone = (app: AppItem) => {
    const count = clonedApps.filter((c) => c.sourceAppId === app.id).length;
    const draft = drafts[app.id] ?? createInitialDraft(app, count);
    setSelectedAppId(app.id);
    beginCloneProcess(app, draft);
  };

  const handleEditClone = (clone: ClonedApp) => {
    const sourceApp = apps.find((a) => a.id === clone.sourceAppId);
    if (!sourceApp) {
      notify('Original app not found in list');
      return;
    }
    const suffix = clone.packageName.startsWith(`${sourceApp.packageName}.`)
      ? clone.packageName.slice(sourceApp.packageName.length + 1)
      : `clone${clone.cloneNumber}`;

    setDrafts((prev) => ({
      ...prev,
      [sourceApp.id]: {
        sourceAppId: sourceApp.id,
        cloneNumber: clone.cloneNumber,
        cloneName: clone.name,
        customPackageSuffix: suffix,
        icon: { ...clone.icon },
        options: { ...clone.options },
      },
    }));
    setSelectedAppId(sourceApp.id);
    setActiveTab('apps');
    setMobileShowEditor(true);
    notify(`Loaded settings for ${clone.name}`);
  };

  const handleAddApkApp = (app: AppItem, fileName: string) => {
    setApps((prev) => [app, ...prev]);
    const record: ApkRecord = {
      id: `apk-${Date.now()}`,
      fileName,
      appName: app.name,
      packageName: app.packageName,
      versionName: app.versionName,
      sizeMb: app.sizeMb,
      category: app.category,
      primaryColor: app.primaryColor,
      secondaryColor: app.secondaryColor,
      iconKey: app.iconKey,
      addedAt: new Date().toISOString(),
      source: 'imported',
    };
    setApks((prev) => [record, ...prev]);
    setSelectedAppId(app.id);
    notify(`Added ${app.name} to list`);
  };

  const handleCloneFromApk = (apk: ApkRecord) => {
    const existing = apps.find(
      (a) =>
        a.packageName === apk.packageName ||
        apk.packageName.startsWith(`${a.packageName}.`)
    );
    if (existing) {
      const nextDraft: CloneDraft = {
        sourceAppId: existing.id,
        cloneNumber: clonedApps.filter((c) => c.sourceAppId === existing.id).length + 1,
        cloneName: `${apk.appName} Copy`,
        customPackageSuffix: `clone${Date.now().toString().slice(-3)}`,
        icon: apk.icon ? { ...apk.icon } : { ...DEFAULT_ICON_CUSTOMIZATION },
        options: apk.options ? { ...apk.options } : getDefaultOptions(),
      };
      setDrafts((prev) => ({ ...prev, [existing.id]: nextDraft }));
      setSelectedAppId(existing.id);
      setActiveTab('apps');
      setMobileShowEditor(true);
      notify(`Opened ${existing.name} for cloning`);
    } else {
      const synthetic: AppItem = {
        id: `apk-src-${Date.now()}`,
        name: apk.appName,
        packageName: apk.packageName,
        versionName: apk.versionName,
        versionCode: 1000,
        sizeMb: apk.sizeMb,
        category: apk.category,
        iconKey: apk.iconKey,
        primaryColor: apk.primaryColor,
        secondaryColor: apk.secondaryColor,
        minSdk: 24,
        targetSdk: 34,
        isImported: true,
      };
      setApps((prev) => [synthetic, ...prev]);
      setSelectedAppId(synthetic.id);
      setActiveTab('apps');
      setMobileShowEditor(true);
      notify(`Loaded ${apk.appName}`);
    }
  };

  const handleImportSettingsJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const options = parsed.options ?? parsed;
        if (!options || typeof options !== 'object') {
          notify('Invalid settings JSON file');
          return;
        }
        updateSelectedDraft((prev) => ({
          ...prev,
          cloneName: typeof parsed.name === 'string' ? parsed.name : prev.cloneName,
          icon:
            parsed.icon && typeof parsed.icon === 'object'
              ? { ...prev.icon, ...parsed.icon }
              : prev.icon,
          options: { ...getDefaultOptions(), ...options },
        }));
        notify(`Imported settings for ${selectedApp.name}`);
      } catch {
        notify('Could not parse settings JSON');
      }
    };
    reader.readAsText(file);
  };

  const handleExportBackup = () => {
    downloadJsonFile(
      { apps, clonedApps, apks, drafts, darkMode, exportedAt: new Date().toISOString() },
      'open-cloner-backup.json'
    );
    notify('Exported Open Cloner backup');
  };

  const handleImportBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<PersistedState>;
        if (!Array.isArray(parsed.apps)) {
          notify('Invalid backup file format');
          return;
        }
        setApps(parsed.apps);
        if (Array.isArray(parsed.clonedApps)) setClonedApps(parsed.clonedApps);
        if (Array.isArray(parsed.apks)) setApks(parsed.apks);
        if (parsed.drafts && typeof parsed.drafts === 'object') setDrafts(parsed.drafts);
        if (typeof parsed.darkMode === 'boolean') setDarkMode(parsed.darkMode);
        notify('Restored backup successfully');
      } catch {
        notify('Failed to read backup file');
      }
    };
    reader.readAsText(file);
  };

  const handleResetWorkspace = () => {
    setApps(INITIAL_APPS);
    setClonedApps(INITIAL_CLONED_APPS);
    setApks(INITIAL_APKS);
    setDrafts({});
    setSelectedAppId('device-service');
    setCategoryFilter('All');
    setSearchQuery('');
    localStorage.removeItem(STORAGE_KEY);
    notify('Workspace reset to defaults');
  };

  const handleDownloadSelectedDebugApk = () => {
    try {
      const fileName = downloadDebugApk(
        buildDebugApkFromApp(
          selectedApp,
          selectedDraft.cloneName || selectedApp.name,
          targetPackageName,
          selectedDraft.icon,
          selectedDraft.options
        )
      );
      notify(`Downloaded ${fileName}`);
    } catch {
      notify('Failed to build app-debug.apk');
    }
  };

  const handleDownloadAppDebugApk = (app: AppItem) => {
    try {
      const count = clonedApps.filter((c) => c.sourceAppId === app.id).length;
      const draft = drafts[app.id] ?? createInitialDraft(app, count);
      const suffix = draft.customPackageSuffix.trim() || `clone${draft.cloneNumber}`;
      const fileName = downloadDebugApk(
        buildDebugApkFromApp(
          app,
          draft.cloneName || app.name,
          `${app.packageName}.${suffix}`,
          draft.icon,
          draft.options
        )
      );
      notify(`Downloaded ${fileName}`);
    } catch {
      notify('Failed to build app-debug.apk');
    }
  };

  const handleDownloadCloneDebugApk = (clone: ClonedApp) => {
    try {
      const fileName = downloadDebugApk(buildDebugApkFromClone(clone));
      notify(`Downloaded ${fileName}`);
    } catch {
      notify('Failed to build debug APK');
    }
  };

  const handleDownloadApkDebugFile = (apk: ApkRecord) => {
    try {
      const fileName = downloadDebugApk({
        appName: apk.appName,
        sourcePackageName: apk.packageName.replace(/\.clone\d+$/, ''),
        targetPackageName: apk.packageName,
        versionName: apk.versionName,
        versionCode: 1000,
        minSdk: 24,
        targetSdk: 34,
        icon: apk.icon ?? DEFAULT_ICON_CUSTOMIZATION,
        options: apk.options ?? getDefaultOptions(),
        fileName: apk.fileName.endsWith('.apk') ? apk.fileName : `${apk.fileName}.apk`,
      });
      notify(`Downloaded ${fileName}`);
    } catch {
      notify('Failed to download APK');
    }
  };

  const manifestXml = useMemo(
    () =>
      buildManifestPreviewXml(
        selectedDraft.cloneName || selectedApp.name,
        targetPackageName,
        selectedApp.versionName,
        selectedApp.versionCode,
        selectedApp.minSdk,
        selectedApp.targetSdk,
        selectedDraft.options
      ),
    [selectedDraft, selectedApp, targetPackageName]
  );

  const tabClass = (tab: MainTab) =>
    `flex-1 lg:flex-none lg:px-6 h-10 sm:h-11 text-xs font-semibold tracking-wider uppercase whitespace-nowrap transition-colors border-b-[3px] flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:bg-white/10 ${
      activeTab === tab
        ? 'text-white border-white'
        : 'text-white/75 border-transparent hover:text-white'
    }`;

  return (
    <div className="min-h-screen h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#121212] text-[#212121] dark:text-[#EDEDED] overflow-hidden">
      {/* Classic App Cloner by AppListo Material Blue Header + Seamless Tab Strip */}
      <header className="bg-[#1976D2] dark:bg-[#1E1E1E] text-white shadow-md z-30 shrink-0">
        {/* Row 1: App Bar */}
        <div className="h-12 sm:h-14 px-2 sm:px-4 flex items-center justify-between gap-2">
          {searchOpen ? (
            <div className="flex-1 flex items-center gap-2 bg-white/15 rounded-md px-2 h-9">
              <Search className="w-4 h-4 text-white/85 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${activeTab === 'apps' ? 'apps' : activeTab === 'cloned' ? 'cloned apps' : 'APKs'}...`}
                className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder:text-white/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchOpen(false);
                }}
                className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/15 shrink-0"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                  aria-label="Open menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2.5 min-w-0">
                  <OpenClonerLogo size={26} className="hidden sm:block shrink-0" />
                  <h1 className="text-[19px] font-semibold tracking-tight whitespace-nowrap truncate">
                    Open Cloner
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setDebugApkOpen(true)}
                  className="h-9 px-2.5 sm:px-3 rounded-md bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1.5 mr-1 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                  title="Download app-debug.apk"
                  aria-label="Download app-debug.apk"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">app-debug.apk</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                  aria-label="Search apps"
                >
                  <Search className="w-5 h-5" />
                </button>

                <div ref={sortMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setSortMenuOpen((v) => !v)}
                    className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                    aria-label="Sort list"
                  >
                    <ArrowUpDown className="w-5 h-5" />
                  </button>
                  {sortMenuOpen && (
                    <div className="absolute right-0 top-11 z-40 w-44 bg-white dark:bg-[#2A2A2A] text-[#1F2937] dark:text-[#EDEDED] rounded-lg shadow-xl border border-black/10 dark:border-white/10 py-1.5 text-sm">
                      {(
                        [
                          { id: 'name', label: 'Sort by name' },
                          { id: 'package', label: 'Sort by package' },
                          { id: 'size', label: 'Sort by size' },
                          { id: 'clones', label: 'Most cloned' },
                        ] as { id: SortMode; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSortMode(opt.id);
                            setSortMenuOpen(false);
                          }}
                          className={`w-full px-4 py-2 text-left hover:bg-black/5 dark:hover:bg-white/8 ${
                            sortMode === opt.id
                              ? 'text-[#1976D2] dark:text-[#64B5F6] font-semibold'
                              : ''
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div ref={overflowMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setOverflowMenuOpen((v) => !v)}
                    className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                    aria-label="More actions"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </button>
                  {overflowMenuOpen && (
                    <div className="absolute right-0 top-11 z-40 w-52 bg-white dark:bg-[#2A2A2A] text-[#1F2937] dark:text-[#EDEDED] rounded-lg shadow-xl border border-black/10 dark:border-white/10 py-1.5 text-sm">
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowMenuOpen(false);
                          setDebugApkOpen(true);
                        }}
                        className="w-full px-4 py-2 text-left text-[#1565C0] dark:text-[#64B5F6] font-medium hover:bg-[#E3F2FD]/60 dark:hover:bg-[#1976D2]/15"
                      >
                        Download app-debug.apk
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowMenuOpen(false);
                          setAddApkOpen(true);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-black/5 dark:hover:bg-white/8"
                      >
                        Add APK / custom app
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowMenuOpen(false);
                          setSettingsOpen(true);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-black/5 dark:hover:bg-white/8"
                      >
                        Settings & backups
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowMenuOpen(false);
                          setDarkMode((d) => !d);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-black/5 dark:hover:bg-white/8"
                      >
                        {darkMode ? 'Light theme' : 'Dark theme'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowMenuOpen(false);
                          setAboutOpen(true);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-black/5 dark:hover:bg-white/8"
                      >
                        About Open Cloner
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Row 2: Iconic AppListo Material Tabs */}
        <div className="flex items-center px-1 sm:px-3" role="tablist" aria-label="Open Cloner sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'apps'}
            onClick={() => {
              setActiveTab('apps');
              setMobileShowEditor(false);
            }}
            className={tabClass('apps')}
          >
            <span>Apps</span>
            <span className="text-[11px] opacity-80 tabular-nums">
              {apps.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'cloned'}
            onClick={() => {
              setActiveTab('cloned');
              setMobileShowEditor(false);
            }}
            className={tabClass('cloned')}
          >
            <span>Cloned apps</span>
            <span className="text-[11px] opacity-80 tabular-nums">
              {clonedApps.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'apks'}
            onClick={() => {
              setActiveTab('apks');
              setMobileShowEditor(false);
            }}
            className={tabClass('apks')}
          >
            <span>APKs</span>
            <span className="text-[11px] opacity-80 tabular-nums">
              {apks.length}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content: Full-width Material Master-Detail on desktop, clean stacked flow on mobile */}
      <main className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* Left/List Pane */}
        <section
          className={`w-full lg:w-[400px] xl:w-[430px] shrink-0 h-full border-r border-black/8 dark:border-white/8 flex flex-col relative ${
            mobileShowEditor ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <AppListPane
            activeTab={activeTab}
            apps={apps}
            clonedApps={clonedApps}
            apks={apks}
            selectedAppId={selectedApp.id}
            searchQuery={searchQuery}
            sortMode={sortMode}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            onSelectApp={handleSelectApp}
            onQuickClone={handleQuickClone}
            onEditClone={handleEditClone}
            onLaunchClone={(clone) => setLaunchClone(clone)}
            onExportCloneJson={(clone) => {
              downloadJsonFile(
                clone,
                `${clone.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-clone.json`
              );
              notify(`Exported ${clone.name} settings`);
            }}
            onDeleteClone={(clone) => setPendingDelete({ kind: 'clone', item: clone })}
            onCloneFromApk={handleCloneFromApk}
            onDeleteApk={(apk) => setPendingDelete({ kind: 'apk', item: apk })}
            onOpenAddApk={() => setAddApkOpen(true)}
            onExportAppJson={(app) => {
              downloadJsonFile(app, `${app.packageName}.json`);
              notify(`Exported ${app.name} metadata`);
            }}
            onDownloadAppDebugApk={(app) => handleDownloadAppDebugApk(app)}
            onDownloadCloneDebugApk={(clone) => handleDownloadCloneDebugApk(clone)}
            onDownloadApkDebugFile={(apk) => handleDownloadApkDebugFile(apk)}
          />

          {/* Mobile/list Add APK FAB */}
          <button
            type="button"
            onClick={() => setAddApkOpen(true)}
            className="absolute right-4 bottom-5 z-20 w-13 h-13 rounded-full bg-[#1976D2] hover:bg-[#1565C0] active:scale-95 text-white shadow-lg flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1976D2]"
            aria-label="Add APK or custom app"
            title="Add APK or custom app"
          >
            <Plus className="w-6 h-6" />
          </button>
        </section>

        {/* Right/Editor Pane (classic App Cloner Configuration screen) */}
        <section
          className={`flex-1 min-w-0 h-full flex flex-col ${
            mobileShowEditor ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <CloneEditorPane
            app={selectedApp}
            draft={selectedDraft}
            targetPackageName={targetPackageName}
            onBack={() => setMobileShowEditor(false)}
            onUpdateDraft={updateSelectedDraft}
            onResetDraft={() => {
              const count = clonedApps.filter(
                (c) => c.sourceAppId === selectedApp.id
              ).length;
              setDrafts((prev) => ({
                ...prev,
                [selectedApp.id]: createInitialDraft(selectedApp, count),
              }));
              notify(`Reset ${selectedApp.name} options to default`);
            }}
            onStartClone={() => beginCloneProcess(selectedApp, selectedDraft)}
            onOpenManifestPreview={() => setManifestOpen(true)}
            onDownloadDebugApk={() => setDebugApkOpen(true)}
            onExportSettingsJson={() => {
              downloadJsonFile(
                {
                  app: selectedApp.packageName,
                  name: selectedDraft.cloneName,
                  icon: selectedDraft.icon,
                  options: selectedDraft.options,
                },
                `${selectedApp.packageName}-open-cloner.json`
              );
              notify(`Exported settings for ${selectedApp.name}`);
            }}
            onImportSettingsJson={handleImportSettingsJson}
            onNotify={notify}
          />
        </section>
      </main>

      {/* Slide-out Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setMobileShowEditor(false);
        }}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAbout={() => setAboutOpen(true)}
        onDownloadDebugApk={() => setDebugApkOpen(true)}
        appCount={apps.length}
        clonedCount={clonedApps.length}
        apkCount={apks.length}
      />

      {/* Modals */}
      <CloneProgressDialog
        open={cloningOpen}
        app={selectedApp}
        cloneName={
          pendingCloneResult?.name ??
          (selectedDraft.cloneName || selectedApp.name)
        }
        packageName={pendingCloneResult?.packageName ?? targetPackageName}
        icon={pendingCloneResult?.icon ?? selectedDraft.icon}
        progress={cloneProgress}
        statusText={cloneStatus}
        isComplete={cloneComplete}
        onCancel={handleCancelClone}
        onInstall={handleInstallClone}
        onSaveRecipe={handleSaveRecipeJson}
        onDownloadDebugApk={() => {
          if (pendingCloneResult) {
            handleDownloadCloneDebugApk(pendingCloneResult);
          } else {
            handleDownloadSelectedDebugApk();
          }
        }}
        onDone={() => {
          setCloningOpen(false);
          setPendingCloneResult(null);
        }}
      />

      <AddApkModal
        open={addApkOpen}
        onClose={() => setAddApkOpen(false)}
        onAddApp={handleAddApkApp}
      />

      <LaunchCloneModal
        clone={launchClone}
        onClose={() => setLaunchClone(null)}
        onEdit={handleEditClone}
      />

      <ManifestPreviewModal
        open={manifestOpen}
        xml={manifestXml}
        fileName={`${targetPackageName}-AndroidManifest.xml`}
        onClose={() => setManifestOpen(false)}
        onNotify={notify}
      />

      <DebugApkDownloadModal
        open={debugApkOpen}
        appName={selectedDraft.cloneName || selectedApp.name}
        targetPackageName={targetPackageName}
        versionName={selectedApp.versionName}
        onClose={() => setDebugApkOpen(false)}
        onDownloadCustom={handleDownloadSelectedDebugApk}
        onNotify={notify}
      />

      <ConfirmDeleteModal
        open={Boolean(pendingDelete)}
        title={
          pendingDelete?.kind === 'clone'
            ? `Uninstall ${pendingDelete.item.name}?`
            : 'Remove APK entry?'
        }
        message={
          pendingDelete?.kind === 'clone'
            ? `This removes the cloned app (${pendingDelete.item.packageName}) from your Cloned Apps tab.`
            : `Remove ${pendingDelete?.item.fileName ?? ''} from your APK library?`
        }
        confirmLabel={pendingDelete?.kind === 'clone' ? 'Uninstall' : 'Remove'}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          if (pendingDelete.kind === 'clone') {
            setClonedApps((prev) =>
              prev.filter((c) => c.id !== pendingDelete.item.id)
            );
            notify(`Uninstalled ${pendingDelete.item.name}`);
          } else {
            setApks((prev) =>
              prev.filter((a) => a.id !== pendingDelete.item.id)
            );
            notify(`Removed ${pendingDelete.item.fileName}`);
          }
          setPendingDelete(null);
        }}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetWorkspace={handleResetWorkspace}
      />

      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />

      {/* Material Snackbar Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-lg bg-[#262626] dark:bg-[#F3F4F6] text-white dark:text-[#111827] text-xs font-medium shadow-xl whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
