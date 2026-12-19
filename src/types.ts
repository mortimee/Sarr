export type AppCategory =
  | 'All'
  | 'System & Services'
  | 'Messaging'
  | 'Social'
  | 'Tools'
  | 'Media';

export type MainTab = 'apps' | 'cloned' | 'apks';

export type SortMode = 'name' | 'package' | 'size' | 'clones';

export type IconShape = 'squircle' | 'rounded' | 'circle';

export type BadgePosition = 'bottom-right' | 'top-right' | 'bottom-left' | 'top-left';

export interface IconCustomization {
  hueRotate: number; // -180 to 180
  saturation: number; // 0 to 200 (%)
  brightness: number; // 50 to 150 (%)
  flipHorizontal: boolean;
  rotation: 0 | 90 | 180 | 270;
  shape: IconShape;
  badgeText: string;
  badgeColor: string;
  badgePosition: BadgePosition;
}

export type OptionValue = boolean | string | number;

export type OptionControlType =
  | 'toggle'
  | 'select'
  | 'slider'
  | 'text'
  | 'generator';

export interface OptionDefinition {
  id: string;
  categoryId: string;
  label: string;
  description: string;
  type: OptionControlType;
  defaultValue: OptionValue;
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  placeholder?: string;
  generatorKind?: 'androidId' | 'imei' | 'imsi' | 'wifiMac' | 'bluetoothMac' | 'adId';
  dependsOn?: string;
}

export interface OptionCategory {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  iconName:
    | 'Copy'
    | 'Fingerprint'
    | 'Shield'
    | 'Monitor'
    | 'Volume2'
    | 'Navigation'
    | 'Globe'
    | 'HardDrive'
    | 'Wifi'
    | 'Bell'
    | 'Gamepad2'
    | 'Code2';
}

export interface AppItem {
  id: string;
  name: string;
  packageName: string;
  versionName: string;
  versionCode: number;
  sizeMb: number;
  category: Exclude<AppCategory, 'All'>;
  iconKey: string;
  primaryColor: string;
  secondaryColor: string;
  minSdk: number;
  targetSdk: number;
  isSystem?: boolean;
  isImported?: boolean;
}

export interface CloneDraft {
  sourceAppId: string;
  cloneNumber: number;
  cloneName: string;
  customPackageSuffix: string;
  icon: IconCustomization;
  options: Record<string, OptionValue>;
}

export interface ClonedApp {
  id: string;
  sourceAppId: string;
  sourceAppName: string;
  iconKey: string;
  primaryColor: string;
  secondaryColor: string;
  cloneNumber: number;
  name: string;
  packageName: string;
  versionName: string;
  sizeMb: number;
  category: Exclude<AppCategory, 'All'>;
  icon: IconCustomization;
  options: Record<string, OptionValue>;
  enabledOptionCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApkRecord {
  id: string;
  fileName: string;
  appName: string;
  packageName: string;
  versionName: string;
  sizeMb: number;
  category: Exclude<AppCategory, 'All'>;
  primaryColor: string;
  secondaryColor: string;
  iconKey: string;
  addedAt: string;
  source: 'built' | 'imported';
  cloneId?: string;
  options?: Record<string, OptionValue>;
  icon?: IconCustomization;
}
