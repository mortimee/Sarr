import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Dices,
  Download,
  FileCode2,
  Fingerprint,
  FlipHorizontal2,
  Gamepad2,
  Globe,
  HardDrive,
  Minus,
  Monitor,
  Navigation,
  Package,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  Shield,
  Tag,
  Upload,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import {
  AppItem,
  BadgePosition,
  CloneDraft,
  IconShape,
  OptionCategory,
  OptionDefinition,
  OptionValue,
} from '../types';
import {
  OPTION_CATEGORIES,
  OPTION_DEFINITIONS,
  countCategoryEnabled,
  countEnabledOptions,
  isOptionEnabled,
} from '../data/optionsSchema';
import { BADGE_COLOR_PRESETS } from '../data/appsCatalog';
import { runGenerator } from '../utils/idGenerators';
import { exportCustomizedIconPng } from '../utils/canvasIconExport';
import { AppIcon } from './AppIcon';

interface CloneEditorPaneProps {
  app: AppItem;
  draft: CloneDraft;
  targetPackageName: string;
  onBack?: () => void;
  onUpdateDraft: (updater: (prev: CloneDraft) => CloneDraft) => void;
  onResetDraft: () => void;
  onStartClone: () => void;
  onOpenManifestPreview: () => void;
  onDownloadDebugApk: () => void;
  onExportSettingsJson: () => void;
  onImportSettingsJson: (file: File) => void;
  onNotify: (message: string) => void;
}

const CategoryIcon: React.FC<{
  name: OptionCategory['iconName'];
  color: string;
}> = ({ name, color }) => {
  const props = { className: 'w-5 h-5', style: { color } };
  switch (name) {
    case 'Copy':
      return <Copy {...props} />;
    case 'Fingerprint':
      return <Fingerprint {...props} />;
    case 'Shield':
      return <Shield {...props} />;
    case 'Monitor':
      return <Monitor {...props} />;
    case 'Volume2':
      return <Volume2 {...props} />;
    case 'Navigation':
      return <Navigation {...props} />;
    case 'Globe':
      return <Globe {...props} />;
    case 'HardDrive':
      return <HardDrive {...props} />;
    case 'Wifi':
      return <Wifi {...props} />;
    case 'Bell':
      return <Bell {...props} />;
    case 'Gamepad2':
      return <Gamepad2 {...props} />;
    case 'Code2':
      return <Code2 {...props} />;
  }
};

export const CloneEditorPane: React.FC<CloneEditorPaneProps> = ({
  app,
  draft,
  targetPackageName,
  onBack,
  onUpdateDraft,
  onResetDraft,
  onStartClone,
  onOpenManifestPreview,
  onDownloadDebugApk,
  onExportSettingsJson,
  onImportSettingsJson,
  onNotify,
}) => {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([
    'cloning',
    'identity',
  ]);
  const [showColorTools, setShowColorTools] = useState(false);
  const [showBadgeTools, setShowBadgeTools] = useState(false);
  const [optionSearch, setOptionSearch] = useState('');
  const [onlyEnabled, setOnlyEnabled] = useState(false);
  const iconSvgRef = useRef<SVGSVGElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const totalEnabled = useMemo(
    () => countEnabledOptions(draft.options),
    [draft.options]
  );

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const setOptionValue = (optionId: string, value: OptionValue) => {
    onUpdateDraft((prev) => ({
      ...prev,
      options: {
        ...prev.options,
        [optionId]: value,
      },
    }));
  };

  const filteredOptionsByCategory = useMemo(() => {
    const q = optionSearch.trim().toLowerCase();
    const map = new Map<string, OptionDefinition[]>();
    for (const cat of OPTION_CATEGORIES) {
      const items = OPTION_DEFINITIONS.filter((def) => {
        if (def.categoryId !== cat.id) return false;
        if (onlyEnabled && !isOptionEnabled(def, draft.options[def.id])) {
          return false;
        }
        if (!q) return true;
        return (
          def.label.toLowerCase().includes(q) ||
          def.description.toLowerCase().includes(q) ||
          cat.title.toLowerCase().includes(q)
        );
      });
      if (items.length > 0) {
        map.set(cat.id, items);
      }
    }
    return map;
  }, [optionSearch, onlyEnabled, draft.options]);

  const isFiltering = optionSearch.trim().length > 0 || onlyEnabled;

  const handleDownloadIcon = () => {
    const ok = exportCustomizedIconPng(
      iconSvgRef.current,
      draft.icon,
      app.primaryColor,
      app.secondaryColor,
      draft.cloneName || app.name
    );
    if (ok) {
      onNotify(`Saved customized icon PNG for ${draft.cloneName || app.name}`);
    }
  };

  const handleCloneNumberStep = (delta: number) => {
    onUpdateDraft((prev) => {
      const next = Math.max(1, Math.min(99, prev.cloneNumber + delta));
      const baseName = app.name;
      const shouldUpdateName =
        prev.cloneName === `${baseName} ${prev.cloneNumber}` ||
        prev.cloneName === `${baseName} ${prev.cloneNumber + 1}` ||
        prev.cloneName === baseName;
      return {
        ...prev,
        cloneNumber: next,
        cloneName: shouldUpdateName ? `${baseName} ${next + 1}` : prev.cloneName,
        customPackageSuffix: `clone${next}`,
      };
    });
  };

  const handleRotate = () => {
    const nextMap: Record<0 | 90 | 180 | 270, 0 | 90 | 180 | 270> = {
      0: 90,
      90: 180,
      180: 270,
      270: 0,
    };
    onUpdateDraft((prev) => ({
      ...prev,
      icon: { ...prev.icon, rotation: nextMap[prev.icon.rotation] },
    }));
  };

  const renderControl = (def: OptionDefinition) => {
    const value = draft.options[def.id] ?? def.defaultValue;

    if (def.type === 'toggle') {
      const checked = value === true;
      return (
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={def.label}
          onClick={() => setOptionValue(def.id, !checked)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1976D2] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#1C1C1C] ${
            checked
              ? 'bg-[#1976D2] dark:bg-[#42A5F5]'
              : 'bg-[#CBD5E1] dark:bg-[#404040]'
          }`}
        >
          <span
            className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform duration-150 ${
              checked ? 'translate-x-5.5' : 'translate-x-1'
            }`}
          />
        </button>
      );
    }

    if (def.type === 'select' && def.options) {
      return (
        <select
          value={String(value)}
          onChange={(e) => setOptionValue(def.id, e.target.value)}
          aria-label={def.label}
          className="text-xs font-medium bg-[#F3F4F6] dark:bg-[#2A2A2A] text-[#1F2937] dark:text-[#F3F4F6] border border-black/10 dark:border-white/12 rounded-md px-2.5 py-2 max-w-[190px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1976D2]"
        >
          {def.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );
    }

    if (def.type === 'slider') {
      const numVal = Number(value);
      return (
        <div className="flex items-center gap-3 w-full sm:w-52">
          <input
            type="range"
            min={def.min ?? 0}
            max={def.max ?? 100}
            step={def.step ?? 1}
            value={numVal}
            onChange={(e) => setOptionValue(def.id, Number(e.target.value))}
            aria-label={def.label}
            className="material-slider flex-1 bg-[#D1D5DB] dark:bg-[#404040]"
          />
          <span className="text-xs font-mono tabular-nums text-[#374151] dark:text-[#D1D5DB] w-12 text-right">
            {numVal}
            {def.unit ?? ''}
          </span>
        </div>
      );
    }

    if (def.type === 'generator' && def.generatorKind) {
      const strVal = String(value);
      return (
        <div className="flex items-center gap-2 w-full mt-2">
          <input
            type="text"
            value={strVal}
            onChange={(e) => setOptionValue(def.id, e.target.value)}
            placeholder={def.placeholder}
            aria-label={def.label}
            className="flex-1 min-w-0 font-mono text-xs bg-[#F8F9FA] dark:bg-[#252525] text-[#111827] dark:text-[#F3F4F6] border border-black/12 dark:border-white/14 rounded-md px-2.5 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1976D2]"
          />
          <button
            type="button"
            onClick={() => setOptionValue(def.id, runGenerator(def.generatorKind!))}
            className="px-2.5 py-2 rounded-md bg-[#E3F2FD] dark:bg-[#1976D2]/22 text-[#1565C0] dark:text-[#64B5F6] hover:bg-[#BBDEFB] dark:hover:bg-[#1976D2]/32 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            title="Generate random value"
          >
            <Dices className="w-3.5 h-3.5" />
            Random
          </button>
          {strVal && (
            <button
              type="button"
              onClick={() => setOptionValue(def.id, '')}
              className="w-8 h-8 rounded-md flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:bg-black/6 dark:hover:bg-white/10 shrink-0"
              aria-label={`Clear ${def.label}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      );
    }

    return (
      <input
        type="text"
        value={String(value)}
        onChange={(e) => setOptionValue(def.id, e.target.value)}
        placeholder={def.placeholder}
        aria-label={def.label}
        className="w-full sm:w-56 text-xs bg-[#F8F9FA] dark:bg-[#252525] text-[#111827] dark:text-[#F3F4F6] border border-black/12 dark:border-white/14 rounded-md px-2.5 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1976D2]"
      />
    );
  };

  return (
    <div className="relative flex flex-col h-full bg-[#FAFAFA] dark:bg-[#121212]">
      {/* App Cloner sub-header inside the editor pane */}
      <div className="px-4 sm:px-6 py-3 bg-white dark:bg-[#1C1C1C] border-b border-black/8 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="lg:hidden -ml-2 w-10 h-10 rounded-full flex items-center justify-center text-[#374151] dark:text-[#E5E7EB] hover:bg-black/6 dark:hover:bg-white/10 shrink-0"
              aria-label="Back to apps list"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-[#111827] dark:text-[#F5F5F5] truncate">
              {app.name}
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate tabular-nums">
              Version {app.versionName} · {totalEnabled} enabled · API {app.targetSdk}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onDownloadDebugApk}
            className="px-2.5 py-2 rounded-md text-xs font-semibold text-[#1565C0] dark:text-[#64B5F6] bg-[#E3F2FD]/80 dark:bg-[#1976D2]/18 hover:bg-[#BBDEFB] dark:hover:bg-[#1976D2]/28 flex items-center gap-1.5 whitespace-nowrap transition-colors"
            title="Download app-debug.apk"
          >
            <Package className="w-4 h-4" />
            <span className="hidden sm:inline">app-debug.apk</span>
          </button>
          <button
            type="button"
            onClick={onOpenManifestPreview}
            className="px-2.5 py-2 rounded-md text-xs font-medium text-[#374151] dark:text-[#D1D5DB] hover:bg-black/6 dark:hover:bg-white/10 flex items-center gap-1.5 whitespace-nowrap transition-colors"
            title="Preview AndroidManifest.xml"
          >
            <FileCode2 className="w-4 h-4" />
            <span className="hidden sm:inline">Manifest</span>
          </button>
          <button
            type="button"
            onClick={onExportSettingsJson}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#374151] dark:text-[#D1D5DB] hover:bg-black/6 dark:hover:bg-white/10 transition-colors"
            title="Export clone settings JSON"
            aria-label="Export clone settings JSON"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#374151] dark:text-[#D1D5DB] hover:bg-black/6 dark:hover:bg-white/10 transition-colors"
            title="Import clone settings JSON"
            aria-label="Import clone settings JSON"
          >
            <Upload className="w-4 h-4" />
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportSettingsJson(file);
              }
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={onResetDraft}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#374151] dark:text-[#D1D5DB] hover:bg-black/6 dark:hover:bg-white/10 transition-colors"
            title="Reset all options to default"
            aria-label="Reset all options to default"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Editor Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 pb-28 space-y-5">
        {/* Identity & Icon Customization Card (signature App Cloner top panel) */}
        <section className="bg-white dark:bg-[#1C1C1C] rounded-xl shadow-sm border border-black/7 dark:border-white/8 p-5">
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            {/* Live customized icon preview */}
            <div className="flex flex-col items-center gap-2.5 shrink-0">
              <AppIcon
                iconKey={app.iconKey}
                primaryColor={app.primaryColor}
                secondaryColor={app.secondaryColor}
                customization={draft.icon}
                size={84}
                svgRef={iconSvgRef}
              />
              <button
                type="button"
                onClick={handleDownloadIcon}
                className="text-xs font-medium text-[#1976D2] dark:text-[#64B5F6] hover:underline whitespace-nowrap"
              >
                Save icon PNG
              </button>
            </div>

            {/* Clone number, name, package name */}
            <div className="flex-1 min-w-0 w-full space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                <div className="sm:col-span-4">
                  <label className="block text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] mb-1.5">
                    Clone number
                  </label>
                  <div className="flex items-center border border-black/12 dark:border-white/15 rounded-md overflow-hidden bg-[#FAFAFA] dark:bg-[#242424]">
                    <button
                      type="button"
                      onClick={() => handleCloneNumberStep(-1)}
                      className="w-10 h-9 flex items-center justify-center text-[#374151] dark:text-[#D1D5DB] hover:bg-black/6 dark:hover:bg-white/10"
                      aria-label="Decrease clone number"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={draft.cloneNumber}
                      onChange={(e) => {
                        const n = Math.max(
                          1,
                          Math.min(99, parseInt(e.target.value, 10) || 1)
                        );
                        onUpdateDraft((prev) => ({
                          ...prev,
                          cloneNumber: n,
                          customPackageSuffix: `clone${n}`,
                        }));
                      }}
                      aria-label="Clone number"
                      className="flex-1 min-w-0 h-9 text-center text-sm font-semibold tabular-nums bg-transparent text-[#111827] dark:text-[#F5F5F5] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleCloneNumberStep(1)}
                      className="w-10 h-9 flex items-center justify-center text-[#374151] dark:text-[#D1D5DB] hover:bg-black/6 dark:hover:bg-white/10"
                      aria-label="Increase clone number"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-8">
                  <label
                    htmlFor="clone-name-input"
                    className="block text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] mb-1.5"
                  >
                    Name
                  </label>
                  <input
                    id="clone-name-input"
                    type="text"
                    value={draft.cloneName}
                    onChange={(e) =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        cloneName: e.target.value,
                      }))
                    }
                    placeholder={`${app.name} ${draft.cloneNumber + 1}`}
                    className="w-full h-9 px-3 text-sm font-medium rounded-md border border-black/12 dark:border-white/15 bg-[#FAFAFA] dark:bg-[#242424] text-[#111827] dark:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1976D2]"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-black/6 dark:border-white/8">
                <div className="min-w-0">
                  <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mr-2">
                    Target package:
                  </span>
                  <span className="font-mono text-xs font-medium text-[#1565C0] dark:text-[#64B5F6] break-all">
                    {targetPackageName}
                  </span>
                </div>
                <input
                  type="text"
                  value={draft.customPackageSuffix}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      customPackageSuffix: e.target.value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase(),
                    }))
                  }
                  aria-label="Package suffix"
                  placeholder="clone1"
                  className="w-28 h-8 px-2.5 text-xs font-mono rounded-md border border-black/12 dark:border-white/15 bg-[#FAFAFA] dark:bg-[#242424] text-[#111827] dark:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1976D2]"
                />
              </div>
            </div>
          </div>

          {/* App Cloner Iconic Icon Action Buttons */}
          <div className="mt-5 pt-4 border-t border-black/6 dark:border-white/8 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowColorTools((v) => !v)}
              className={`px-3 py-2 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                showColorTools
                  ? 'bg-[#1976D2] text-white dark:bg-[#42A5F5] dark:text-[#0B1929]'
                  : 'bg-[#F3F4F6] dark:bg-[#282828] text-[#374151] dark:text-[#E5E7EB] hover:bg-black/8 dark:hover:bg-white/12'
              }`}
            >
              Change icon color
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateDraft((prev) => ({
                  ...prev,
                  icon: {
                    ...prev.icon,
                    flipHorizontal: !prev.icon.flipHorizontal,
                  },
                }))
              }
              className={`px-3 py-2 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                draft.icon.flipHorizontal
                  ? 'bg-[#E3F2FD] text-[#1565C0] dark:bg-[#1976D2]/25 dark:text-[#64B5F6]'
                  : 'bg-[#F3F4F6] dark:bg-[#282828] text-[#374151] dark:text-[#E5E7EB] hover:bg-black/8 dark:hover:bg-white/12'
              }`}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              Flip icon
            </button>
            <button
              type="button"
              onClick={handleRotate}
              className={`px-3 py-2 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                draft.icon.rotation !== 0
                  ? 'bg-[#E3F2FD] text-[#1565C0] dark:bg-[#1976D2]/25 dark:text-[#64B5F6]'
                  : 'bg-[#F3F4F6] dark:bg-[#282828] text-[#374151] dark:text-[#E5E7EB] hover:bg-black/8 dark:hover:bg-white/12'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              Rotate {draft.icon.rotation}°
            </button>
            <button
              type="button"
              onClick={() => setShowBadgeTools((v) => !v)}
              className={`px-3 py-2 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                showBadgeTools || draft.icon.badgeText
                  ? 'bg-[#E3F2FD] text-[#1565C0] dark:bg-[#1976D2]/25 dark:text-[#64B5F6]'
                  : 'bg-[#F3F4F6] dark:bg-[#282828] text-[#374151] dark:text-[#E5E7EB] hover:bg-black/8 dark:hover:bg-white/12'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              Add badge
            </button>

            <div className="flex items-center gap-1 ml-auto">
              {(['squircle', 'rounded', 'circle'] as IconShape[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      icon: { ...prev.icon, shape: s },
                    }))
                  }
                  className={`px-2.5 py-1.5 rounded text-xs capitalize font-medium transition-colors ${
                    draft.icon.shape === s
                      ? 'bg-[#1976D2]/12 text-[#1565C0] dark:bg-[#42A5F5]/20 dark:text-[#64B5F6]'
                      : 'text-[#6B7280] dark:text-[#9CA3AF] hover:bg-black/5 dark:hover:bg-white/8'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Expandable Icon Color Controls */}
          {showColorTools && (
            <div className="mt-4 pt-4 border-t border-black/6 dark:border-white/8 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-medium text-[#374151] dark:text-[#D1D5DB]">
                    Hue shift
                  </span>
                  <span className="font-mono tabular-nums text-[#6B7280] dark:text-[#9CA3AF]">
                    {draft.icon.hueRotate}°
                  </span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  step={2}
                  value={draft.icon.hueRotate}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      icon: { ...prev.icon, hueRotate: Number(e.target.value) },
                    }))
                  }
                  aria-label="Hue shift"
                  className="material-slider w-full"
                  style={{
                    background:
                      'linear-gradient(90deg, #ff3b30, #ff9500, #ffcc00, #34c759, #007aff, #af52de, #ff3b30)',
                  }}
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-medium text-[#374151] dark:text-[#D1D5DB]">
                    Saturation
                  </span>
                  <span className="font-mono tabular-nums text-[#6B7280] dark:text-[#9CA3AF]">
                    {draft.icon.saturation}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={200}
                  step={5}
                  value={draft.icon.saturation}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      icon: { ...prev.icon, saturation: Number(e.target.value) },
                    }))
                  }
                  aria-label="Saturation"
                  className="material-slider w-full bg-[#CBD5E1] dark:bg-[#404040]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-medium text-[#374151] dark:text-[#D1D5DB]">
                    Brightness
                  </span>
                  <span className="font-mono tabular-nums text-[#6B7280] dark:text-[#9CA3AF]">
                    {draft.icon.brightness}%
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={150}
                  step={5}
                  value={draft.icon.brightness}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      icon: { ...prev.icon, brightness: Number(e.target.value) },
                    }))
                  }
                  aria-label="Brightness"
                  className="material-slider w-full bg-[#CBD5E1] dark:bg-[#404040]"
                />
              </div>
            </div>
          )}

          {/* Expandable Badge Controls */}
          {showBadgeTools && (
            <div className="mt-4 pt-4 border-t border-black/6 dark:border-white/8 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="badge-text-input"
                  className="text-xs font-medium text-[#374151] dark:text-[#D1D5DB] whitespace-nowrap"
                >
                  Badge text
                </label>
                <input
                  id="badge-text-input"
                  type="text"
                  maxLength={5}
                  value={draft.icon.badgeText}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      icon: { ...prev.icon, badgeText: e.target.value },
                    }))
                  }
                  placeholder="2, W, DEV"
                  className="w-24 h-8 px-2.5 text-xs font-semibold rounded-md border border-black/12 dark:border-white/15 bg-[#FAFAFA] dark:bg-[#242424] text-[#111827] dark:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1976D2]"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {BADGE_COLOR_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        icon: { ...prev.icon, badgeColor: hex },
                      }))
                    }
                    className={`w-6 h-6 rounded-full transition-transform ${
                      draft.icon.badgeColor === hex
                        ? 'ring-2 ring-offset-2 ring-[#1976D2] dark:ring-offset-[#1C1C1C] scale-110'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Set badge color ${hex}`}
                  />
                ))}
              </div>

              <select
                value={draft.icon.badgePosition}
                onChange={(e) =>
                  onUpdateDraft((prev) => ({
                    ...prev,
                    icon: {
                      ...prev.icon,
                      badgePosition: e.target.value as BadgePosition,
                    },
                  }))
                }
                aria-label="Badge position"
                className="h-8 px-2.5 text-xs font-medium rounded-md border border-black/12 dark:border-white/15 bg-[#FAFAFA] dark:bg-[#242424] text-[#1F2937] dark:text-[#F3F4F6] sm:ml-auto"
              >
                <option value="bottom-right">Bottom right</option>
                <option value="top-right">Top right</option>
                <option value="bottom-left">Bottom left</option>
                <option value="top-left">Top left</option>
              </select>
            </div>
          )}
        </section>

        {/* Search all cloning options bar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B7280] dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={optionSearch}
              onChange={(e) => setOptionSearch(e.target.value)}
              placeholder="Search cloning options (e.g. Android ID, proxy, screenshots)..."
              className="w-full h-10 pl-9 pr-9 rounded-lg bg-white dark:bg-[#1C1C1C] border border-black/10 dark:border-white/12 text-sm text-[#111827] dark:text-[#F5F5F5] placeholder:text-[#6B7280] dark:placeholder:text-[#8E8E8E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1976D2]"
            />
            {optionSearch && (
              <button
                type="button"
                onClick={() => setOptionSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-[#6B7280] hover:bg-black/6 dark:hover:bg-white/10"
                aria-label="Clear options search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setOnlyEnabled((v) => !v)}
            className={`h-10 px-4 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border ${
              onlyEnabled
                ? 'bg-[#1976D2] text-white border-[#1976D2] dark:bg-[#42A5F5] dark:text-[#0B1929] dark:border-[#42A5F5]'
                : 'bg-white dark:bg-[#1C1C1C] text-[#374151] dark:text-[#D1D5DB] border-black/10 dark:border-white/12 hover:bg-black/[0.03] dark:hover:bg-white/[0.05]'
            }`}
          >
            Enabled only ({totalEnabled})
          </button>
        </div>

        {/* Categorized Cloning Options List (classic AppListo visual hierarchy) */}
        <section className="bg-white dark:bg-[#1C1C1C] rounded-xl shadow-sm border border-black/7 dark:border-white/8 divide-y divide-black/7 dark:divide-white/8 overflow-hidden">
          {OPTION_CATEGORIES.map((category) => {
            const defs = filteredOptionsByCategory.get(category.id) || [];
            if (isFiltering && defs.length === 0) return null;

            const enabledCount = countCategoryEnabled(category.id, draft.options);
            const isExpanded = isFiltering || expandedCategories.includes(category.id);

            return (
              <div key={category.id}>
                <button
                  type="button"
                  onClick={() => toggleCategory(category.id)}
                  className="w-full px-5 py-3.5 flex items-center gap-4 text-left hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1976D2]"
                >
                  <span
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${category.color}18` }}
                  >
                    <CategoryIcon name={category.iconName} color={category.color} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F3F4F6]">
                        {category.title}
                      </span>
                      {enabledCount > 0 && (
                        <span className="text-xs font-medium text-[#1976D2] dark:text-[#64B5F6] tabular-nums">
                          {enabledCount} enabled
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate mt-0.5">
                      {category.subtitle}
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-[#6B7280] dark:text-[#9CA3AF] shrink-0" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-[#9CA3AF] shrink-0" />
                  )}
                </button>

                {isExpanded && (
                  <div className="px-5 pb-3 pt-1 divide-y divide-black/5 dark:divide-white/6 bg-[#FCFDFE] dark:bg-[#191919]">
                    {defs.map((def) => {
                      const active = isOptionEnabled(def, draft.options[def.id]);
                      const isInlineRow =
                        def.type === 'toggle' ||
                        def.type === 'select' ||
                        def.type === 'slider' ||
                        def.type === 'text';

                      return (
                        <div key={def.id} className="py-3.5 pl-2 sm:pl-14">
                          <div
                            className={`flex ${
                              isInlineRow
                                ? 'flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5'
                                : 'flex-col'
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <div className="text-sm font-medium text-[#1F2937] dark:text-[#EDEDED] flex items-center gap-2">
                                <span>{def.label}</span>
                                {active && def.type !== 'toggle' && (
                                  <span className="text-[11px] font-medium text-[#1976D2] dark:text-[#64B5F6]">
                                    Modified
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 leading-relaxed">
                                {def.description}
                              </p>
                            </div>
                            {renderControl(def)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {isFiltering && filteredOptionsByCategory.size === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-[#374151] dark:text-[#D1D5DB]">
                No cloning options match your filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setOptionSearch('');
                  setOnlyEnabled(false);
                }}
                className="mt-2 text-xs font-semibold text-[#1976D2] dark:text-[#64B5F6] hover:underline"
              >
                Show all options
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Iconic App Cloner bottom action bar + signature blue checkmark FAB */}
      <div className="sticky bottom-0 z-20 px-4 sm:px-6 py-3 bg-white/95 dark:bg-[#1C1C1C]/95 backdrop-blur-sm border-t border-black/8 dark:border-white/10 flex items-center justify-between gap-4">
        <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate tabular-nums">
          Ready to build <strong className="text-[#1F2937] dark:text-[#F5F5F5]">{draft.cloneName || app.name}</strong> · {totalEnabled} options enabled
        </div>
        <button
          type="button"
          onClick={onStartClone}
          className="h-11 px-5 rounded-full bg-[#1976D2] hover:bg-[#1565C0] active:scale-[0.98] text-white text-sm font-semibold shadow-md flex items-center gap-2 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1976D2]"
        >
          <Check className="w-4 h-4 stroke-[2.6]" />
          Clone app
        </button>
      </div>
    </div>
  );
};
