import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileUp,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Upload,
  X,
} from 'lucide-react';
import {
  AppCategory,
  AppItem,
  ClonedApp,
  IconCustomization,
} from '../types';
import { OPTION_DEFINITIONS, isOptionEnabled } from '../data/optionsSchema';
import { AppIcon, OpenClonerLogo } from './AppIcon';
import { downloadTextFile } from '../utils/canvasIconExport';

const ModalShell: React.FC<{
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ title, onClose, children, maxWidth = 'max-w-md' }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
      onClick={onClose}
      aria-hidden="true"
    />
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={`relative z-10 w-full ${maxWidth} bg-white dark:bg-[#222222] rounded-xl shadow-2xl border border-black/8 dark:border-white/10 overflow-hidden max-h-[90vh] flex flex-col`}
    >
      <div className="px-5 py-4 border-b border-black/8 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
        <h3 className="text-base font-semibold text-[#111827] dark:text-[#F5F5F5]">
          {title}
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:bg-black/6 dark:hover:bg-white/10"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="overflow-y-auto flex-1">{children}</div>
    </div>
  </div>
);

interface CloneProgressDialogProps {
  open: boolean;
  app: AppItem;
  cloneName: string;
  packageName: string;
  icon: IconCustomization;
  progress: number;
  statusText: string;
  isComplete: boolean;
  onCancel: () => void;
  onInstall: () => void;
  onSaveRecipe: () => void;
  onDownloadDebugApk: () => void;
  onDone: () => void;
}

export const CloneProgressDialog: React.FC<CloneProgressDialogProps> = ({
  open,
  app,
  cloneName,
  packageName,
  icon,
  progress,
  statusText,
  isComplete,
  onCancel,
  onInstall,
  onSaveRecipe,
  onDownloadDebugApk,
  onDone,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/55" aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isComplete ? 'App cloned' : 'Cloning app'}
        className="relative z-10 w-full max-w-sm bg-white dark:bg-[#222222] rounded-xl shadow-2xl border border-black/8 dark:border-white/10 overflow-hidden"
      >
        <div className="px-6 pt-6 pb-5">
          <div className="flex items-center gap-4">
            <AppIcon
              iconKey={app.iconKey}
              primaryColor={app.primaryColor}
              secondaryColor={app.secondaryColor}
              customization={icon}
              size={56}
            />
            <div className="min-w-0 flex-1">
              <div className="text-base font-semibold text-[#111827] dark:text-[#F5F5F5] truncate">
                {isComplete ? 'App cloned' : `Cloning ${cloneName}...`}
              </div>
              <div className="text-xs font-mono text-[#6B7280] dark:text-[#9CA3AF] truncate mt-0.5">
                {packageName}
              </div>
            </div>
          </div>

          {!isComplete ? (
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[#374151] dark:text-[#D1D5DB] truncate pr-2">
                  {statusText}
                </span>
                <span className="font-mono font-semibold tabular-nums text-[#1976D2] dark:text-[#64B5F6]">
                  {progress}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#E3F2FD] dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#1976D2] dark:bg-[#42A5F5] transition-all duration-150 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="mt-5 flex items-start gap-3 p-3 rounded-lg bg-[#E8F5E9] dark:bg-[#2E7D32]/20 text-[#1B5E20] dark:text-[#A5D6A7]">
              <Check className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <strong>{cloneName}</strong> is ready. Install it to your Cloned Apps tab or export its clone recipe JSON.
              </div>
            </div>
          )}
        </div>

        <div className="px-4 py-3 bg-[#F8F9FA] dark:bg-[#1B1B1B] border-t border-black/6 dark:border-white/8 flex flex-wrap items-center justify-end gap-2">
          {!isComplete ? (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-md text-xs font-semibold text-[#1976D2] dark:text-[#64B5F6] hover:bg-black/5 dark:hover:bg-white/8 uppercase tracking-wide"
            >
              Cancel
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onDone}
                className="px-3 py-2 rounded-md text-xs font-semibold text-[#4B5563] dark:text-[#B0B0B0] hover:bg-black/5 dark:hover:bg-white/8 uppercase tracking-wide"
              >
                Done
              </button>
              <button
                type="button"
                onClick={onSaveRecipe}
                className="px-3 py-2 rounded-md text-xs font-semibold text-[#4B5563] dark:text-[#D1D5DB] hover:bg-black/5 dark:hover:bg-white/8 uppercase tracking-wide"
              >
                JSON
              </button>
              <button
                type="button"
                onClick={onDownloadDebugApk}
                className="px-3 py-2 rounded-md text-xs font-semibold text-[#1565C0] dark:text-[#64B5F6] bg-[#E3F2FD] dark:bg-[#1976D2]/20 hover:bg-[#BBDEFB] dark:hover:bg-[#1976D2]/30 whitespace-nowrap"
              >
                app-debug.apk
              </button>
              <button
                type="button"
                onClick={onInstall}
                className="px-4 py-2 rounded-md bg-[#1976D2] hover:bg-[#1565C0] text-white text-xs font-semibold uppercase tracking-wide transition-colors"
              >
                Install
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

interface AddApkModalProps {
  open: boolean;
  onClose: () => void;
  onAddApp: (app: AppItem, fileName: string) => void;
}

const ICON_COLOR_CHOICES = [
  { label: 'Blue', primary: '#1976D2', secondary: '#0D47A1' },
  { label: 'Teal', primary: '#00897B', secondary: '#004D40' },
  { label: 'Indigo', primary: '#3949AB', secondary: '#1A237E' },
  { label: 'Orange', primary: '#F4511E', secondary: '#BF360C' },
  { label: 'Green', primary: '#43A047', secondary: '#1B5E20' },
  { label: 'Slate', primary: '#546E7A', secondary: '#263238' },
];

export const AddApkModal: React.FC<AddApkModalProps> = ({
  open,
  onClose,
  onAddApp,
}) => {
  const [name, setName] = useState('');
  const [packageName, setPackageName] = useState('');
  const [versionName, setVersionName] = useState('1.0.0');
  const [sizeMb, setSizeMb] = useState('24.5');
  const [category, setCategory] =
    useState<Exclude<AppCategory, 'All'>>('Tools');
  const [colorIdx, setColorIdx] = useState(0);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    const cleaned = file.name.replace(/\.apk$/i, '').replace(/[_-]+/g, ' ').trim();
    if (!name && cleaned) {
      setName(cleaned.replace(/\b\w/g, (m) => m.toUpperCase()));
    }
    if (!packageName && cleaned) {
      const pkgSlug = cleaned.toLowerCase().replace(/[^a-z0-9]+/g, '');
      setPackageName(`com.imported.${pkgSlug || 'app'}`);
    }
    const mb = Math.max(0.5, file.size / (1024 * 1024));
    setSizeMb(mb.toFixed(1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPkg = packageName.trim();
    if (!trimmedName) {
      setError('Enter an app name.');
      return;
    }
    if (!/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(trimmedPkg)) {
      setError('Enter a valid Android package name (for example com.example.app).');
      return;
    }
    const palette = ICON_COLOR_CHOICES[colorIdx] || ICON_COLOR_CHOICES[0];
    const parsedSize = Math.max(0.5, parseFloat(sizeMb) || 12.0);
    const item: AppItem = {
      id: `custom-${Date.now()}`,
      name: trimmedName,
      packageName: trimmedPkg,
      versionName: versionName.trim() || '1.0.0',
      versionCode: Math.floor(Date.now() / 10000),
      sizeMb: parsedSize,
      category,
      iconKey: trimmedName.toLowerCase().includes('device')
        ? 'device-service'
        : 'default',
      primaryColor: palette.primary,
      secondaryColor: palette.secondary,
      minSdk: 24,
      targetSdk: 34,
      isImported: true,
    };
    const finalFile =
      fileName || `${trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${item.versionName}.apk`;
    onAddApp(item, finalFile);
    setName('');
    setPackageName('');
    setVersionName('1.0.0');
    setSizeMb('24.5');
    setFileName('');
    setError('');
    onClose();
  };

  return (
    <ModalShell title="Add APK or custom app" onClose={onClose} maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full py-4 px-4 rounded-lg border border-dashed border-[#1976D2]/45 bg-[#F4F8FD] dark:bg-[#1976D2]/12 hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2]/18 flex items-center justify-center gap-2.5 text-sm font-medium text-[#1565C0] dark:text-[#64B5F6] transition-colors"
        >
          <FileUp className="w-4 h-4" />
          {fileName ? fileName : 'Choose local .apk file (optional)'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".apk"
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files?.[0])}
        />

        <div>
          <label className="block text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] mb-1">
            App name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="e.g. Device Service Helper"
            className="w-full h-9 px-3 text-sm rounded-md border border-black/14 dark:border-white/15 bg-[#FAFAFA] dark:bg-[#2A2A2A] text-[#111827] dark:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1976D2]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] mb-1">
            Package name
          </label>
          <input
            type="text"
            value={packageName}
            onChange={(e) => {
              setPackageName(e.target.value);
              setError('');
            }}
            placeholder="com.example.service"
            className="w-full h-9 px-3 text-sm font-mono rounded-md border border-black/14 dark:border-white/15 bg-[#FAFAFA] dark:bg-[#2A2A2A] text-[#111827] dark:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1976D2]"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] mb-1">
              Version
            </label>
            <input
              type="text"
              value={versionName}
              onChange={(e) => setVersionName(e.target.value)}
              className="w-full h-9 px-2.5 text-sm rounded-md border border-black/14 dark:border-white/15 bg-[#FAFAFA] dark:bg-[#2A2A2A] text-[#111827] dark:text-[#F5F5F5]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] mb-1">
              Size (MB)
            </label>
            <input
              type="number"
              step="0.1"
              min="0.5"
              value={sizeMb}
              onChange={(e) => setSizeMb(e.target.value)}
              className="w-full h-9 px-2.5 text-sm tabular-nums rounded-md border border-black/14 dark:border-white/15 bg-[#FAFAFA] dark:bg-[#2A2A2A] text-[#111827] dark:text-[#F5F5F5]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as Exclude<AppCategory, 'All'>)
              }
              className="w-full h-9 px-2 text-xs rounded-md border border-black/14 dark:border-white/15 bg-[#FAFAFA] dark:bg-[#2A2A2A] text-[#111827] dark:text-[#F5F5F5]"
            >
              <option value="System & Services">System & Services</option>
              <option value="Tools">Tools</option>
              <option value="Messaging">Messaging</option>
              <option value="Social">Social</option>
              <option value="Media">Media</option>
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] mb-2">
            Icon color
          </span>
          <div className="flex items-center gap-2.5">
            {ICON_COLOR_CHOICES.map((c, idx) => (
              <button
                key={c.label}
                type="button"
                onClick={() => setColorIdx(idx)}
                className={`w-7 h-7 rounded-full transition-transform ${
                  colorIdx === idx
                    ? 'ring-2 ring-offset-2 ring-[#1976D2] dark:ring-offset-[#222222] scale-110'
                    : ''
                }`}
                style={{
                  background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`,
                }}
                aria-label={c.label}
              />
            ))}
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-[#C62828] dark:text-[#EF5350]">
            {error}
          </p>
        )}

        <div className="pt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md text-xs font-semibold text-[#4B5563] dark:text-[#B0B0B0] hover:bg-black/5 dark:hover:bg-white/8 uppercase tracking-wide"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-[#1976D2] hover:bg-[#1565C0] text-white text-xs font-semibold uppercase tracking-wide"
          >
            Add to list
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

interface LaunchCloneModalProps {
  clone: ClonedApp | null;
  onClose: () => void;
  onEdit: (clone: ClonedApp) => void;
}

export const LaunchCloneModal: React.FC<LaunchCloneModalProps> = ({
  clone,
  onClose,
  onEdit,
}) => {
  if (!clone) return null;

  const activeFlags = OPTION_DEFINITIONS.filter((def) =>
    isOptionEnabled(def, clone.options[def.id])
  );

  return (
    <ModalShell title="Clone preview" onClose={onClose} maxWidth="max-w-md">
      <div className="p-5 space-y-5">
        <div className="flex items-center gap-4">
          <AppIcon
            iconKey={clone.iconKey}
            primaryColor={clone.primaryColor}
            secondaryColor={clone.secondaryColor}
            customization={clone.icon}
            size={64}
          />
          <div className="min-w-0 flex-1">
            <h4 className="text-lg font-semibold text-[#111827] dark:text-[#F5F5F5] truncate">
              {clone.name}
            </h4>
            <p className="text-xs font-mono text-[#1565C0] dark:text-[#64B5F6] truncate mt-0.5">
              {clone.packageName}
            </p>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1 tabular-nums">
              Based on {clone.sourceAppName} · Version {clone.versionName} · {clone.sizeMb.toFixed(1)} MB
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#F4F8FD] dark:bg-[#1976D2]/12 border border-[#1976D2]/15 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#1976D2] dark:text-[#64B5F6] shrink-0 mt-0.5" />
          <div className="text-xs text-[#374151] dark:text-[#D1D5DB] leading-relaxed">
            This clone runs with an isolated package name and {activeFlags.length} active configuration overrides.
          </div>
        </div>

        <div>
          <h5 className="text-xs font-semibold text-[#4B5563] dark:text-[#9CA3AF] mb-2">
            Active overrides
          </h5>
          {activeFlags.length === 0 ? (
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              Default cloning configuration (no extra overrides enabled).
            </p>
          ) : (
            <div className="divide-y divide-black/6 dark:divide-white/8 border-t border-b border-black/6 dark:border-white/8 max-h-56 overflow-y-auto">
              {activeFlags.map((def) => (
                <div
                  key={def.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="font-medium text-[#1F2937] dark:text-[#EDEDED]">
                    {def.label}
                  </span>
                  <span className="font-mono text-[#6B7280] dark:text-[#9CA3AF] truncate max-w-[170px]">
                    {def.type === 'toggle'
                      ? 'Enabled'
                      : String(clone.options[def.id])}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(clone);
            }}
            className="px-4 py-2 rounded-md text-xs font-semibold text-[#1976D2] dark:text-[#64B5F6] hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2]/20"
          >
            Edit options
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-[#1976D2] hover:bg-[#1565C0] text-white text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

interface ManifestPreviewModalProps {
  open: boolean;
  xml: string;
  fileName: string;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const ManifestPreviewModal: React.FC<ManifestPreviewModalProps> = ({
  open,
  xml,
  fileName,
  onClose,
  onNotify,
}) => {
  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(xml);
      onNotify('Copied AndroidManifest.xml to clipboard');
    } catch {
      onNotify('Unable to copy automatically');
    }
  };

  return (
    <ModalShell
      title="AndroidManifest.xml preview"
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <div className="p-4 space-y-3">
        <pre className="p-4 rounded-lg bg-[#141920] text-[#D8E2EC] font-mono text-xs leading-relaxed overflow-x-auto max-h-[56vh]">
          {xml}
        </pre>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-md text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] hover:bg-black/6 dark:hover:bg-white/10 flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy XML
          </button>
          <button
            type="button"
            onClick={() => {
              downloadTextFile(xml, fileName, 'application/xml');
              onNotify(`Downloaded ${fileName}`);
            }}
            className="px-4 py-2 rounded-md bg-[#1976D2] hover:bg-[#1565C0] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Download XML
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

interface ConfirmDeleteModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  open,
  title,
  message,
  confirmLabel,
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;
  return (
    <ModalShell title={title} onClose={onCancel} maxWidth="max-w-sm">
      <div className="p-5 space-y-5">
        <p className="text-sm text-[#4B5563] dark:text-[#D1D5DB] leading-relaxed">
          {message}
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-md text-xs font-semibold text-[#4B5563] dark:text-[#B0B0B0] hover:bg-black/5 dark:hover:bg-white/8 uppercase tracking-wide"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-md bg-[#C62828] hover:bg-[#B71C1C] text-white text-xs font-semibold uppercase tracking-wide"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onResetWorkspace: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  darkMode,
  onToggleDarkMode,
  onExportBackup,
  onImportBackup,
  onResetWorkspace,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  if (!open) return null;

  return (
    <ModalShell title="Settings & backups" onClose={onClose} maxWidth="max-w-md">
      <div className="divide-y divide-black/7 dark:divide-white/8">
        <div className="px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[#111827] dark:text-[#F5F5F5]">
              Dark theme
            </div>
            <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              Switch between classic light Material and dark mode
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={darkMode}
            onClick={onToggleDarkMode}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              darkMode ? 'bg-[#42A5F5]' : 'bg-[#CBD5E1]'
            }`}
          >
            <span
              className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform ${
                darkMode ? 'translate-x-5.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="px-5 py-4 space-y-2.5">
          <div className="text-sm font-medium text-[#111827] dark:text-[#F5F5F5]">
            Workspace backup
          </div>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Save or restore your apps list, cloned apps, APK library, and saved cloning configurations as JSON.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={onExportBackup}
              className="px-3.5 py-2 rounded-md bg-[#E3F2FD] dark:bg-[#1976D2]/22 text-[#1565C0] dark:text-[#64B5F6] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#BBDEFB] dark:hover:bg-[#1976D2]/30"
            >
              <Download className="w-3.5 h-3.5" />
              Export backup
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-3.5 py-2 rounded-md bg-[#F3F4F6] dark:bg-[#2E2E2E] text-[#374151] dark:text-[#E5E7EB] text-xs font-semibold flex items-center gap-1.5 hover:bg-black/8 dark:hover:bg-white/12"
            >
              <Upload className="w-3.5 h-3.5" />
              Import backup
            </button>
            <input
              ref={inputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportBackup(file);
                e.target.value = '';
              }}
            />
          </div>
        </div>

        <div className="px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[#C62828] dark:text-[#EF5350]">
              Reset default library
            </div>
            <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              Restores initial apps including Device Service and sample clones
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onResetWorkspace();
              onClose();
            }}
            className="px-3 py-2 rounded-md border border-[#C62828]/35 text-[#C62828] dark:text-[#EF5350] text-xs font-semibold flex items-center gap-1.5 hover:bg-red-500/8 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <ModalShell title="About Open Cloner" onClose={onClose} maxWidth="max-w-sm">
      <div className="p-6 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1976D2] to-[#1565C0] flex items-center justify-center mx-auto shadow-md">
          <OpenClonerLogo size={42} />
        </div>
        <div>
          <h4 className="text-lg font-semibold text-[#111827] dark:text-[#F5F5F5]">
            Open Cloner
          </h4>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
            Classic Material APK cloning workspace
          </p>
        </div>
        <p className="text-xs text-[#4B5563] dark:text-[#D1D5DB] leading-relaxed">
          Configure app names, package suffixes, icon colors, badges, identity overrides, privacy toggles, and AndroidManifest previews directly in your browser. All settings, clones, and custom APK entries persist locally in your browser.
        </p>
        <div className="pt-1 flex items-center justify-center gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          <Smartphone className="w-3.5 h-3.5" />
          <span>Device Service included in app catalog</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-md bg-[#1976D2] hover:bg-[#1565C0] text-white text-xs font-semibold uppercase tracking-wide"
        >
          Close
        </button>
      </div>
    </ModalShell>
  );
};

interface DebugApkDownloadModalProps {
  open: boolean;
  appName: string;
  targetPackageName: string;
  versionName: string;
  onClose: () => void;
  onDownloadCustom: () => void;
  onNotify: (message: string) => void;
}

export const DebugApkDownloadModal: React.FC<DebugApkDownloadModalProps> = ({
  open,
  appName,
  targetPackageName,
  versionName,
  onClose,
  onDownloadCustom,
  onNotify,
}) => {
  if (!open) return null;

  const directUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/app-debug.apk`
      : '/app-debug.apk';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(directUrl);
      onNotify('Copied /app-debug.apk URL');
    } catch {
      onNotify('Copy failed — use the Download button');
    }
  };

  return (
    <ModalShell title="Download app-debug.apk" onClose={onClose} maxWidth="max-w-md">
      <div className="p-5 space-y-4">
        <div className="p-3.5 rounded-lg bg-[#F4F8FD] dark:bg-[#1976D2]/12 border border-[#1976D2]/18 space-y-1">
          <div className="text-sm font-semibold text-[#111827] dark:text-[#F5F5F5]">
            {appName}
          </div>
          <div className="text-xs font-mono text-[#1565C0] dark:text-[#64B5F6] break-all">
            {targetPackageName}
          </div>
          <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
            Version {versionName} · debug build · ZIP/APK archive
          </div>
        </div>

        <div className="text-xs text-[#4B5563] dark:text-[#D1D5DB] leading-relaxed">
          Choose the direct static <span className="font-mono font-medium">/app-debug.apk</span> file or generate a fresh package containing your active cloning options for <strong>{appName}</strong>.
        </div>

        <div className="rounded-lg border border-black/8 dark:border-white/10 divide-y divide-black/6 dark:divide-white/8 text-xs">
          <div className="px-3.5 py-2 flex justify-between">
            <span className="font-mono text-[#1F2937] dark:text-[#EDEDED]">AndroidManifest.xml</span>
            <span className="text-[#6B7280] dark:text-[#9CA3AF]">debuggable</span>
          </div>
          <div className="px-3.5 py-2 flex justify-between">
            <span className="font-mono text-[#1F2937] dark:text-[#EDEDED]">assets/opencloner-config.json</span>
            <span className="text-[#6B7280] dark:text-[#9CA3AF]">options</span>
          </div>
          <div className="px-3.5 py-2 flex justify-between">
            <span className="font-mono text-[#1F2937] dark:text-[#EDEDED]">META-INF/MANIFEST.MF</span>
            <span className="text-[#6B7280] dark:text-[#9CA3AF]">checksums</span>
          </div>
          <div className="px-3.5 py-2 flex justify-between">
            <span className="font-mono text-[#1F2937] dark:text-[#EDEDED]">README.txt</span>
            <span className="text-[#6B7280] dark:text-[#9CA3AF]">build notes</span>
          </div>
        </div>

        <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
          Unsigned web export package ready for inspection or Android SDK build-tools (<span className="font-mono">aapt2</span> / <span className="font-mono">zipalign</span> / <span className="font-mono">apksigner</span>).
        </p>

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={onDownloadCustom}
            className="w-full py-2.5 px-4 rounded-md bg-[#1976D2] hover:bg-[#1565C0] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download customized app-debug.apk
          </button>

          <div className="grid grid-cols-2 gap-2">
            <a
              href="/app-debug.apk"
              download="app-debug.apk"
              onClick={() => onNotify('Downloading /app-debug.apk')}
              className="py-2 px-3 rounded-md border border-[#1976D2]/35 text-[#1565C0] dark:text-[#64B5F6] hover:bg-[#E3F2FD] dark:hover:bg-[#1976D2]/20 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Direct file
            </a>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="py-2 px-3 rounded-md border border-black/12 dark:border-white/15 text-[#374151] dark:text-[#E5E7EB] hover:bg-black/5 dark:hover:bg-white/10 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy URL
            </button>
          </div>
        </div>
      </div>
    </ModalShell>
  );
};
