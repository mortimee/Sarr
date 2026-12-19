import React from 'react';
import {
  Archive,
  CopyCheck,
  Download,
  Info,
  Moon,
  Settings,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import { MainTab } from '../types';
import { OpenClonerLogo } from './AppIcon';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenSettings: () => void;
  onOpenAbout: () => void;
  onDownloadDebugApk: () => void;
  appCount: number;
  clonedCount: number;
  apkCount: number;
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  onClose,
  activeTab,
  onSelectTab,
  darkMode,
  onToggleDarkMode,
  onOpenSettings,
  onOpenAbout,
  onDownloadDebugApk,
  appCount,
  clonedCount,
  apkCount,
}) => {
  if (!open) return null;

  const navItemClass = (isActive: boolean) =>
    `w-full flex items-center justify-between px-5 py-3 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#E3F2FD] text-[#1565C0] dark:bg-[#1976D2]/20 dark:text-[#64B5F6]'
        : 'text-[#374151] dark:text-[#D4D4D4] hover:bg-black/5 dark:hover:bg-white/5'
    }`;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-black/45 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative z-10 w-[292px] max-w-[85vw] h-full bg-white dark:bg-[#1E1E1E] shadow-2xl flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-label="Open Cloner navigation"
      >
        {/* Iconic AppListo blue drawer header */}
        <div className="bg-gradient-to-br from-[#1976D2] to-[#1565C0] dark:from-[#1565C0] dark:to-[#0D47A1] px-5 pt-6 pb-5 text-white relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center text-white/85 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
          <OpenClonerLogo size={46} className="mb-3" />
          <div className="text-lg font-semibold tracking-tight leading-tight">
            Open Cloner
          </div>
          <div className="text-xs text-white/85 mt-1">
            APK cloning & customization workbench
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          <button
            type="button"
            onClick={() => {
              onSelectTab('apps');
              onClose();
            }}
            className={navItemClass(activeTab === 'apps')}
          >
            <span className="flex items-center gap-4">
              <Smartphone className="w-5 h-5 opacity-80" />
              Apps
            </span>
            <span className="text-xs tabular-nums opacity-70">{appCount}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectTab('cloned');
              onClose();
            }}
            className={navItemClass(activeTab === 'cloned')}
          >
            <span className="flex items-center gap-4">
              <CopyCheck className="w-5 h-5 opacity-80" />
              Cloned apps
            </span>
            <span className="text-xs tabular-nums opacity-70">{clonedCount}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectTab('apks');
              onClose();
            }}
            className={navItemClass(activeTab === 'apks')}
          >
            <span className="flex items-center gap-4">
              <Archive className="w-5 h-5 opacity-80" />
              APKs
            </span>
            <span className="text-xs tabular-nums opacity-70">{apkCount}</span>
          </button>

          <div className="my-2 border-t border-black/8 dark:border-white/10" />

          <button
            type="button"
            onClick={() => {
              onToggleDarkMode();
            }}
            className="w-full flex items-center justify-between px-5 py-3 text-sm font-medium text-[#374151] dark:text-[#D4D4D4] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <span className="flex items-center gap-4">
              {darkMode ? (
                <Sun className="w-5 h-5 opacity-80" />
              ) : (
                <Moon className="w-5 h-5 opacity-80" />
              )}
              {darkMode ? 'Light theme' : 'Dark theme'}
            </span>
            <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              {darkMode ? 'On' : 'Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onDownloadDebugApk();
            }}
            className="w-full flex items-center gap-4 px-5 py-3 text-sm font-medium text-[#1565C0] dark:text-[#64B5F6] hover:bg-[#E3F2FD]/60 dark:hover:bg-[#1976D2]/15 transition-colors"
          >
            <Download className="w-5 h-5" />
            Download app-debug.apk
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="w-full flex items-center gap-4 px-5 py-3 text-sm font-medium text-[#374151] dark:text-[#D4D4D4] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <Settings className="w-5 h-5 opacity-80" />
            Settings & backups
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAbout();
            }}
            className="w-full flex items-center gap-4 px-5 py-3 text-sm font-medium text-[#374151] dark:text-[#D4D4D4] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <Info className="w-5 h-5 opacity-80" />
            About Open Cloner
          </button>
        </nav>

        <div className="px-5 py-3.5 border-t border-black/8 dark:border-white/10 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Local browser storage · No server uploads
        </div>
      </aside>
    </div>
  );
};
