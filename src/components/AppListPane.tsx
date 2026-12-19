import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  Download,
  MoreVertical,
  Package,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  ApkRecord,
  AppCategory,
  AppItem,
  ClonedApp,
  MainTab,
  SortMode,
} from '../types';
import { APP_CATEGORIES } from '../data/appsCatalog';
import { AppIcon } from './AppIcon';

interface AppListPaneProps {
  activeTab: MainTab;
  apps: AppItem[];
  clonedApps: ClonedApp[];
  apks: ApkRecord[];
  selectedAppId: string | null;
  searchQuery: string;
  sortMode: SortMode;
  categoryFilter: AppCategory;
  onCategoryChange: (category: AppCategory) => void;
  onSelectApp: (app: AppItem) => void;
  onQuickClone: (app: AppItem) => void;
  onEditClone: (clone: ClonedApp) => void;
  onLaunchClone: (clone: ClonedApp) => void;
  onExportCloneJson: (clone: ClonedApp) => void;
  onDeleteClone: (clone: ClonedApp) => void;
  onCloneFromApk: (apk: ApkRecord) => void;
  onDeleteApk: (apk: ApkRecord) => void;
  onOpenAddApk: () => void;
  onExportAppJson: (app: AppItem) => void;
  onDownloadAppDebugApk: (app: AppItem) => void;
  onDownloadCloneDebugApk: (clone: ClonedApp) => void;
  onDownloadApkDebugFile: (apk: ApkRecord) => void;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export const AppListPane: React.FC<AppListPaneProps> = ({
  activeTab,
  apps,
  clonedApps,
  apks,
  selectedAppId,
  searchQuery,
  sortMode,
  categoryFilter,
  onCategoryChange,
  onSelectApp,
  onQuickClone,
  onEditClone,
  onLaunchClone,
  onExportCloneJson,
  onDeleteClone,
  onCloneFromApk,
  onDeleteApk,
  onOpenAddApk,
  onExportAppJson,
  onDownloadAppDebugApk,
  onDownloadCloneDebugApk,
  onDownloadApkDebugFile,
}) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const cloneCountBySource = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of clonedApps) {
      map.set(c.sourceAppId, (map.get(c.sourceAppId) || 0) + 1);
    }
    return map;
  }, [clonedApps]);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = apps.filter((app) => {
      if (categoryFilter !== 'All' && app.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.packageName.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'package') return a.packageName.localeCompare(b.packageName);
      if (sortMode === 'size') return b.sizeMb - a.sizeMb;
      if (sortMode === 'clones') {
        const diff =
          (cloneCountBySource.get(b.id) || 0) -
          (cloneCountBySource.get(a.id) || 0);
        return diff !== 0 ? diff : a.name.localeCompare(b.name);
      }
      // Always keep Device Service cleanly sorted alphabetically in Name mode
      return a.name.localeCompare(b.name);
    });
  }, [apps, searchQuery, sortMode, categoryFilter, cloneCountBySource]);

  const filteredClones = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clonedApps.filter((c) => {
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.packageName.toLowerCase().includes(q) ||
        c.sourceAppName.toLowerCase().includes(q)
      );
    });
  }, [clonedApps, searchQuery, categoryFilter]);

  const filteredApks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return apks.filter((a) => {
      if (categoryFilter !== 'All' && a.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        a.appName.toLowerCase().includes(q) ||
        a.fileName.toLowerCase().includes(q) ||
        a.packageName.toLowerCase().includes(q)
      );
    });
  }, [apks, searchQuery, categoryFilter]);

  return (
    <div ref={menuContainerRef} className="flex flex-col h-full bg-white dark:bg-[#181818]">
      {/* Category filter strip (clean interactive button controls) */}
      <div className="px-3 py-2 border-b border-black/8 dark:border-white/8 overflow-x-auto flex items-center gap-1.5 bg-[#F8F9FA] dark:bg-[#1C1C1C] shrink-0">
        {APP_CATEGORIES.map((cat) => {
          const active = categoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1976D2] ${
                active
                  ? 'bg-[#1976D2] text-white dark:bg-[#2196F3] dark:text-[#0B1929]'
                  : 'text-[#4B5563] dark:text-[#B0B0B0] hover:bg-black/6 dark:hover:bg-white/8'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Scrollable Material List */}
      <div className="flex-1 overflow-y-auto divide-y divide-black/6 dark:divide-white/7">
        {activeTab === 'apps' && (
          <>
            {filteredApps.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="text-sm font-medium text-[#374151] dark:text-[#D1D5DB]">
                  No apps match your filter
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                  Try clearing search or switching the category filter.
                </p>
              </div>
            ) : (
              filteredApps.map((app) => {
                const cloneCount = cloneCountBySource.get(app.id) || 0;
                const isSelected = selectedAppId === app.id;
                const menuOpen = openMenuId === `app-${app.id}`;

                return (
                  <div
                    key={app.id}
                    className={`group relative flex items-center gap-3.5 px-4 py-3 min-h-[70px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E3F2FD]/75 dark:bg-[#1976D2]/18'
                        : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                    }`}
                    onClick={() => onSelectApp(app)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectApp(app);
                      }
                    }}
                  >
                    <AppIcon
                      iconKey={app.iconKey}
                      primaryColor={app.primaryColor}
                      secondaryColor={app.secondaryColor}
                      size={44}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F3F4F6] truncate">
                          {app.name}
                        </span>
                        {app.isSystem && (
                          <span className="text-[11px] font-medium text-[#1565C0] dark:text-[#64B5F6] shrink-0">
                            System
                          </span>
                        )}
                        {app.isImported && (
                          <span className="text-[11px] font-medium text-[#00897B] dark:text-[#4DB6AC] shrink-0">
                            Imported
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate mt-0.5 font-mono">
                        {app.packageName}
                      </div>
                      <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 flex items-center gap-1.5 tabular-nums flex-wrap">
                        <span>Version {app.versionName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{app.sizeMb.toFixed(1)} MB</span>
                        {cloneCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#1976D2] dark:text-[#64B5F6] font-medium">
                              {cloneCount} {cloneCount === 1 ? 'clone' : 'clones'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div
                      className="relative shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId(menuOpen ? null : `app-${app.id}`)
                        }
                        className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:bg-black/8 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1976D2]"
                        aria-label={`More options for ${app.name}`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {menuOpen && (
                        <div className="absolute right-0 top-10 z-30 w-48 bg-white dark:bg-[#262626] rounded-lg shadow-xl border border-black/10 dark:border-white/10 py-1.5 text-sm">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onSelectApp(app);
                            }}
                            className="w-full px-4 py-2 text-left flex items-center gap-3 text-[#1F2937] dark:text-[#E5E7EB] hover:bg-black/5 dark:hover:bg-white/8"
                          >
                            <SlidersHorizontal className="w-4 h-4 opacity-75" />
                            Configure clone
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onQuickClone(app);
                            }}
                            className="w-full px-4 py-2 text-left flex items-center gap-3 text-[#1F2937] dark:text-[#E5E7EB] hover:bg-black/5 dark:hover:bg-white/8"
                          >
                            <Play className="w-4 h-4 opacity-75" />
                            Quick clone
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDownloadAppDebugApk(app);
                            }}
                            className="w-full px-4 py-2 text-left flex items-center gap-3 text-[#1565C0] dark:text-[#64B5F6] hover:bg-[#E3F2FD]/60 dark:hover:bg-[#1976D2]/15 font-medium"
                          >
                            <Package className="w-4 h-4" />
                            app-debug.apk
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onExportAppJson(app);
                            }}
                            className="w-full px-4 py-2 text-left flex items-center gap-3 text-[#1F2937] dark:text-[#E5E7EB] hover:bg-black/5 dark:hover:bg-white/8"
                          >
                            <Download className="w-4 h-4 opacity-75" />
                            Export app info
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}

        {activeTab === 'cloned' && (
          <>
            {filteredClones.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="text-sm font-medium text-[#374151] dark:text-[#D1D5DB]">
                  No cloned apps yet
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                  Open any app from the Apps tab and tap the clone button.
                </p>
              </div>
            ) : (
              filteredClones.map((clone) => {
                const menuOpen = openMenuId === `clone-${clone.id}`;
                return (
                  <div
                    key={clone.id}
                    className="flex items-center gap-3.5 px-4 py-3 min-h-[74px] hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors"
                  >
                    <AppIcon
                      iconKey={clone.iconKey}
                      primaryColor={clone.primaryColor}
                      secondaryColor={clone.secondaryColor}
                      customization={clone.icon}
                      size={44}
                    />
                    <div
                      className="min-w-0 flex-1 cursor-pointer"
                      onClick={() => onLaunchClone(clone)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onLaunchClone(clone);
                        }
                      }}
                    >
                      <div className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F3F4F6] truncate">
                        {clone.name}
                      </div>
                      <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate font-mono mt-0.5">
                        {clone.packageName}
                      </div>
                      <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 flex items-center gap-1.5 tabular-nums flex-wrap">
                        <span>Version {clone.versionName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{clone.enabledOptionCount} options</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatShortDate(clone.updatedAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onLaunchClone(clone)}
                        className="px-3 py-1.5 rounded-md text-xs font-semibold text-[#1976D2] dark:text-[#64B5F6] hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2]/20 transition-colors whitespace-nowrap"
                      >
                        Launch
                      </button>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenuId(menuOpen ? null : `clone-${clone.id}`)
                          }
                          className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:bg-black/8 dark:hover:bg-white/10"
                          aria-label={`Actions for ${clone.name}`}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {menuOpen && (
                          <div className="absolute right-0 top-10 z-30 w-48 bg-white dark:bg-[#262626] rounded-lg shadow-xl border border-black/10 dark:border-white/10 py-1.5 text-sm">
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onEditClone(clone);
                              }}
                              className="w-full px-4 py-2 text-left flex items-center gap-3 text-[#1F2937] dark:text-[#E5E7EB] hover:bg-black/5 dark:hover:bg-white/8"
                            >
                              <RotateCcw className="w-4 h-4 opacity-75" />
                              Edit & re-clone
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onDownloadCloneDebugApk(clone);
                              }}
                              className="w-full px-4 py-2 text-left flex items-center gap-3 text-[#1565C0] dark:text-[#64B5F6] hover:bg-[#E3F2FD]/60 dark:hover:bg-[#1976D2]/15 font-medium"
                            >
                              <Package className="w-4 h-4" />
                              app-debug.apk
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onExportCloneJson(clone);
                              }}
                              className="w-full px-4 py-2 text-left flex items-center gap-3 text-[#1F2937] dark:text-[#E5E7EB] hover:bg-black/5 dark:hover:bg-white/8"
                            >
                              <Download className="w-4 h-4 opacity-75" />
                              Export settings
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onDeleteClone(clone);
                              }}
                              className="w-full px-4 py-2 text-left flex items-center gap-3 text-[#C62828] dark:text-[#EF5350] hover:bg-red-500/8"
                            >
                              <Trash2 className="w-4 h-4" />
                              Uninstall
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}

        {activeTab === 'apks' && (
          <>
            <div className="px-4 py-3 bg-[#F4F8FD] dark:bg-[#1976D2]/12 border-b border-black/6 dark:border-white/8 flex flex-wrap items-center justify-between gap-2.5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#1F2937] dark:text-[#F3F4F6]">
                  APK library
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Download app-debug.apk or import local APKs
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href="/app-debug.apk"
                  download="app-debug.apk"
                  className="px-3 py-2 rounded-md bg-white dark:bg-[#262626] border border-[#1976D2]/30 text-[#1565C0] dark:text-[#64B5F6] hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2]/20 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  app-debug.apk
                </a>
                <button
                  type="button"
                  onClick={onOpenAddApk}
                  className="px-3 py-2 rounded-md bg-[#1976D2] hover:bg-[#1565C0] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add APK
                </button>
              </div>
            </div>
            {filteredApks.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="text-sm font-medium text-[#374151] dark:text-[#D1D5DB]">
                  No APK files saved
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                  Clone an app or add a custom APK file to get started.
                </p>
              </div>
            ) : (
              filteredApks.map((apk) => (
                <div
                  key={apk.id}
                  className="flex items-center gap-3.5 px-4 py-3 min-h-[72px] hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors"
                >
                  <AppIcon
                    iconKey={apk.iconKey}
                    primaryColor={apk.primaryColor}
                    secondaryColor={apk.secondaryColor}
                    customization={apk.icon}
                    size={42}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F3F4F6] truncate">
                      {apk.appName}
                    </div>
                    <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate font-mono mt-0.5">
                      {apk.fileName}
                    </div>
                    <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 flex items-center gap-1.5 tabular-nums flex-wrap">
                      <span>{apk.source === 'built' ? 'Built clone' : 'Imported APK'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{apk.sizeMb.toFixed(1)} MB</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(apk.addedAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onDownloadApkDebugFile(apk)}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#1976D2] dark:text-[#64B5F6] hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2]/20 transition-colors"
                      aria-label={`Download debug APK for ${apk.appName}`}
                      title="Download app-debug.apk"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onCloneFromApk(apk)}
                      className="px-3 py-1.5 rounded-md text-xs font-semibold text-[#1976D2] dark:text-[#64B5F6] hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2]/20 transition-colors whitespace-nowrap"
                    >
                      Clone
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteApk(apk)}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#C62828] dark:hover:text-[#EF5350] hover:bg-red-500/8 transition-colors"
                      aria-label={`Remove ${apk.fileName}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
};
