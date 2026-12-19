import { OptionCategory, OptionDefinition, OptionValue } from '../types';

export const OPTION_CATEGORIES: OptionCategory[] = [
  {
    id: 'cloning',
    title: 'Cloning options',
    subtitle: 'Clone mode, crash handling, compatibility & libraries',
    color: '#1976D2',
    iconName: 'Copy',
  },
  {
    id: 'identity',
    title: 'Identity & tracking options',
    subtitle: 'Android ID, IMEI, MAC addresses, device profile & ads',
    color: '#00897B',
    iconName: 'Fingerprint',
  },
  {
    id: 'privacy',
    title: 'Privacy options',
    subtitle: 'App lock, permissions, screenshots, location & sensors',
    color: '#3949AB',
    iconName: 'Shield',
  },
  {
    id: 'display',
    title: 'Display options',
    subtitle: 'Rotation, language, font scale, immersive & dark mode',
    color: '#8E24AA',
    iconName: 'Monitor',
  },
  {
    id: 'media',
    title: 'Media options',
    subtitle: 'Volume defaults, audio focus, mono output & camera',
    color: '#F4511E',
    iconName: 'Volume2',
  },
  {
    id: 'navigation',
    title: 'Navigation options',
    subtitle: 'Back button behavior, gestures & exit confirmation',
    color: '#0097A7',
    iconName: 'Navigation',
  },
  {
    id: 'webview',
    title: 'WebView options',
    subtitle: 'User-Agent, cookies, WebRTC, zoom & debugging',
    color: '#43A047',
    iconName: 'Globe',
  },
  {
    id: 'storage',
    title: 'Storage options',
    subtitle: 'SD card install, accessible data directory & cache',
    color: '#FB8C00',
    iconName: 'HardDrive',
  },
  {
    id: 'networking',
    title: 'Networking options',
    subtitle: 'Proxy settings, background data, IPv4 & mobile data',
    color: '#546E7A',
    iconName: 'Wifi',
  },
  {
    id: 'notifications',
    title: 'Notification options',
    subtitle: 'Block, mute, quiet hours & persistent badges',
    color: '#D81B60',
    iconName: 'Bell',
  },
  {
    id: 'gaming',
    title: 'Game & automation options',
    subtitle: 'Frame rate cap, DPI override & overlay controls',
    color: '#E53935',
    iconName: 'Gamepad2',
  },
  {
    id: 'developer',
    title: 'Developer & manifest options',
    subtitle: 'SDK overrides, debug flags, backups & shortcuts',
    color: '#455A64',
    iconName: 'Code2',
  },
];

export const OPTION_DEFINITIONS: OptionDefinition[] = [
  // Cloning options
  {
    id: 'cloneMode',
    categoryId: 'cloning',
    label: 'Cloning mode',
    description: 'Select how package components and permissions are rewritten.',
    type: 'select',
    defaultValue: 'default',
    options: [
      { value: 'default', label: 'Default' },
      { value: 'manifest', label: 'Manifest' },
      { value: 'multi', label: 'Multi-account' },
    ],
  },
  {
    id: 'ignoreCrashes',
    categoryId: 'cloning',
    label: 'Ignore crashes',
    description: 'Prevents the app from showing crash dialogs and attempts recovery.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'noKill',
    categoryId: 'cloning',
    label: 'No kill',
    description: 'Blocks calls to finish or exit the process unexpectedly.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'safeMode',
    categoryId: 'cloning',
    label: 'Safe mode',
    description: 'Starts the clone with reduced resource patching for stability.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'skipNativeLibs',
    categoryId: 'cloning',
    label: 'Skip native libraries',
    description: 'Leaves bundled .so native binaries untouched during repackaging.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'increaseCompatibility',
    categoryId: 'cloning',
    label: 'Increase compatibility',
    description: 'Adjusts authority providers and intents for strict Android versions.',
    type: 'toggle',
    defaultValue: true,
  },
  {
    id: 'googlePlayServices',
    categoryId: 'cloning',
    label: 'Google Play Services support',
    description: 'Routes Play Services calls cleanly inside the cloned package.',
    type: 'toggle',
    defaultValue: true,
  },
  {
    id: 'hideFromLauncher',
    categoryId: 'cloning',
    label: 'Hide from launcher',
    description: 'Keeps the cloned app hidden from the home screen drawer.',
    type: 'toggle',
    defaultValue: false,
  },

  // Identity & tracking
  {
    id: 'changeAndroidId',
    categoryId: 'identity',
    label: 'Change Android ID',
    description: 'Returns a custom 16-character hex SSAID for this clone.',
    type: 'generator',
    defaultValue: '',
    placeholder: 'Leave empty to keep original',
    generatorKind: 'androidId',
  },
  {
    id: 'changeImei',
    categoryId: 'identity',
    label: 'Change IMEI',
    description: 'Supplies a Luhn-valid IMEI identifier to telephony queries.',
    type: 'generator',
    defaultValue: '',
    placeholder: 'Leave empty to keep original',
    generatorKind: 'imei',
  },
  {
    id: 'changeImsi',
    categoryId: 'identity',
    label: 'Change IMSI',
    description: 'Overrides the subscriber identity reported by SIM APIs.',
    type: 'generator',
    defaultValue: '',
    placeholder: 'Leave empty to keep original',
    generatorKind: 'imsi',
  },
  {
    id: 'hideSimInfo',
    categoryId: 'identity',
    label: 'Hide SIM & operator info',
    description: 'Masks carrier name, country ISO, and SIM serial number.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'changeWifiMac',
    categoryId: 'identity',
    label: 'Change Wi-Fi MAC address',
    description: 'Provides a locally administered hardware address for Wi-Fi calls.',
    type: 'generator',
    defaultValue: '',
    placeholder: 'AA:BB:CC:DD:EE:FF',
    generatorKind: 'wifiMac',
  },
  {
    id: 'changeBluetoothMac',
    categoryId: 'identity',
    label: 'Change Bluetooth MAC address',
    description: 'Masks the Bluetooth adapter address returned to the app.',
    type: 'generator',
    defaultValue: '',
    placeholder: 'AA:BB:CC:DD:EE:FF',
    generatorKind: 'bluetoothMac',
  },
  {
    id: 'changeAdId',
    categoryId: 'identity',
    label: 'Change Google Advertising ID',
    description: 'Replaces the GAID UUID used for analytics and attribution.',
    type: 'generator',
    defaultValue: '',
    placeholder: 'UUID v4',
    generatorKind: 'adId',
  },
  {
    id: 'deviceProfile',
    categoryId: 'identity',
    label: 'Spoof device profile',
    description: 'Overrides Build.MANUFACTURER, MODEL, and fingerprint strings.',
    type: 'select',
    defaultValue: 'original',
    options: [
      { value: 'original', label: 'Keep original device' },
      { value: 'pixel8pro', label: 'Google Pixel 8 Pro' },
      { value: 's24ultra', label: 'Samsung Galaxy S24 Ultra' },
      { value: 'oneplus12', label: 'OnePlus 12' },
      { value: 'xiaomi14', label: 'Xiaomi 14 Pro' },
    ],
  },
  {
    id: 'hideRoot',
    categoryId: 'identity',
    label: 'Hide root & emulator checks',
    description: 'Masks common su binaries, test-keys tags, and emulator flags.',
    type: 'toggle',
    defaultValue: false,
  },

  // Privacy
  {
    id: 'passwordProtect',
    categoryId: 'privacy',
    label: 'Password-protect app',
    description: 'Requires a passcode prompt before opening the cloned app.',
    type: 'text',
    defaultValue: '',
    placeholder: 'Enter 4–8 digit PIN',
  },
  {
    id: 'disableCamera',
    categoryId: 'privacy',
    label: 'Disable camera access',
    description: 'Blocks camera capture and returns unavailable state.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'disableMicrophone',
    categoryId: 'privacy',
    label: 'Disable microphone access',
    description: 'Mutes audio recording streams for this clone.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'disableContacts',
    categoryId: 'privacy',
    label: 'Disable contacts access',
    description: 'Returns an empty address book when queried.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'disableClipboard',
    categoryId: 'privacy',
    label: 'Disable clipboard read',
    description: 'Prevents reading copied text from the system clipboard.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'incognitoKeyboard',
    categoryId: 'privacy',
    label: 'Incognito keyboard',
    description: 'Requests no personalized learning in supported soft keyboards.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'preventScreenshots',
    categoryId: 'privacy',
    label: 'Prevent screenshots',
    description: 'Applies FLAG_SECURE to hide previews and block screen captures.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'spoofLocation',
    categoryId: 'privacy',
    label: 'Spoof location preset',
    description: 'Reports a static GPS coordinate instead of live location.',
    type: 'select',
    defaultValue: 'off',
    options: [
      { value: 'off', label: 'Off (real GPS)' },
      { value: 'london', label: 'London (51.5074, -0.1278)' },
      { value: 'newyork', label: 'New York (40.7128, -74.0060)' },
      { value: 'tokyo', label: 'Tokyo (35.6762, 139.6503)' },
      { value: 'nairobi', label: 'Nairobi (-1.2921, 36.8219)' },
      { value: 'berlin', label: 'Berlin (52.5200, 13.4050)' },
    ],
  },
  {
    id: 'fakeTimezone',
    categoryId: 'privacy',
    label: 'Override timezone',
    description: 'Reports a fixed timezone identifier to the app runtime.',
    type: 'select',
    defaultValue: 'system',
    options: [
      { value: 'system', label: 'System default' },
      { value: 'UTC', label: 'UTC' },
      { value: 'Europe/London', label: 'Europe/London' },
      { value: 'America/New_York', label: 'America/New_York' },
      { value: 'Asia/Tokyo', label: 'Asia/Tokyo' },
      { value: 'Africa/Nairobi', label: 'Africa/Nairobi' },
    ],
  },
  {
    id: 'blockSensors',
    categoryId: 'privacy',
    label: 'Block motion sensors',
    description: 'Suppresses accelerometer and gyroscope telemetry reads.',
    type: 'toggle',
    defaultValue: false,
  },

  // Display
  {
    id: 'rotationLock',
    categoryId: 'display',
    label: 'Rotation lock',
    description: 'Locks the preferred screen orientation for this clone.',
    type: 'select',
    defaultValue: 'default',
    options: [
      { value: 'default', label: 'Default' },
      { value: 'portrait', label: 'Portrait' },
      { value: 'landscape', label: 'Landscape' },
      { value: 'sensor', label: 'Full sensor' },
    ],
  },
  {
    id: 'languageOverride',
    categoryId: 'display',
    label: 'Language override',
    description: 'Forces a specific UI locale independent of system settings.',
    type: 'select',
    defaultValue: 'system',
    options: [
      { value: 'system', label: 'System default' },
      { value: 'en', label: 'English (US)' },
      { value: 'en-GB', label: 'English (UK)' },
      { value: 'es', label: 'Spanish' },
      { value: 'fr', label: 'French' },
      { value: 'de', label: 'German' },
      { value: 'sw', label: 'Swahili' },
      { value: 'ja', label: 'Japanese' },
    ],
  },
  {
    id: 'fontScale',
    categoryId: 'display',
    label: 'Font scale',
    description: 'Scales typography size inside the cloned application.',
    type: 'slider',
    defaultValue: 100,
    min: 75,
    max: 150,
    step: 5,
    unit: '%',
  },
  {
    id: 'darkModeOverride',
    categoryId: 'display',
    label: 'Force dark mode',
    description: 'Applies dark theme resources when supported by the OS.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'immersiveMode',
    categoryId: 'display',
    label: 'Immersive mode',
    description: 'Hides status and navigation bars while the app is active.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'keepScreenOn',
    categoryId: 'display',
    label: 'Keep screen on',
    description: 'Prevents automatic display sleep while the app is visible.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'disableAnimations',
    categoryId: 'display',
    label: 'Disable transitions & animations',
    description: 'Speeds up navigation by suppressing activity transitions.',
    type: 'toggle',
    defaultValue: false,
  },

  // Media
  {
    id: 'muteForeground',
    categoryId: 'media',
    label: 'Mute while in foreground',
    description: 'Temporarily silences media volume when the clone opens.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'defaultVolume',
    categoryId: 'media',
    label: 'Preferred media volume',
    description: 'Sets initial media playback level on launch.',
    type: 'slider',
    defaultValue: 80,
    min: 0,
    max: 100,
    step: 5,
    unit: '%',
  },
  {
    id: 'forceMonoAudio',
    categoryId: 'media',
    label: 'Force mono audio',
    description: 'Combines stereo channels into balanced mono output.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'disableMediaButtons',
    categoryId: 'media',
    label: 'Disable headset media buttons',
    description: 'Prevents hardware play/pause presses from hijacking playback.',
    type: 'toggle',
    defaultValue: false,
  },

  // Navigation
  {
    id: 'backConfirmsExit',
    categoryId: 'navigation',
    label: 'Confirm exit on back button',
    description: 'Shows an exit confirmation prompt at the root screen.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'doubleBackExit',
    categoryId: 'navigation',
    label: 'Press back twice to exit',
    description: 'Requires two quick back presses to close the cloned app.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'swipeToGoBack',
    categoryId: 'navigation',
    label: 'Swipe from edge to go back',
    description: 'Adds a smooth edge-swipe back gesture across activities.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'disablePullRefresh',
    categoryId: 'navigation',
    label: 'Disable pull-to-refresh',
    description: 'Locks vertical lists against accidental refresh gestures.',
    type: 'toggle',
    defaultValue: false,
  },

  // WebView
  {
    id: 'webviewRemoteDebug',
    categoryId: 'webview',
    label: 'Enable remote debugging',
    description: 'Allows inspecting embedded WebViews over USB debugging.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'customUserAgent',
    categoryId: 'webview',
    label: 'Custom User-Agent',
    description: 'Replaces the HTTP User-Agent sent by embedded WebViews.',
    type: 'text',
    defaultValue: '',
    placeholder: 'Mozilla/5.0 (Linux; Android 14)...',
  },
  {
    id: 'blockThirdPartyCookies',
    categoryId: 'webview',
    label: 'Block third-party cookies',
    description: 'Restricts cross-site cookies inside embedded browsers.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'disableWebRtc',
    categoryId: 'webview',
    label: 'Disable WebRTC leaks',
    description: 'Stops WebRTC from exposing local interface addresses.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'forceWebZoom',
    categoryId: 'webview',
    label: 'Force pinch-to-zoom',
    description: 'Overrides disabled zoom metadata on embedded pages.',
    type: 'toggle',
    defaultValue: false,
  },

  // Storage
  {
    id: 'installToSd',
    categoryId: 'storage',
    label: 'Install to SD card',
    description: 'Marks preferExternal so the OS can offload APK storage.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'accessibleDataDir',
    categoryId: 'storage',
    label: 'Accessible data directory',
    description: 'Exposes app-private files for easy local inspection and backup.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'redirectExternalStorage',
    categoryId: 'storage',
    label: 'Redirect external storage',
    description: 'Isolates shared files into a separate folder per clone.',
    type: 'toggle',
    defaultValue: true,
  },
  {
    id: 'clearCacheOnExit',
    categoryId: 'storage',
    label: 'Clear cache on exit',
    description: 'Removes temporary cache files whenever the app closes.',
    type: 'toggle',
    defaultValue: false,
  },

  // Networking
  {
    id: 'disableMobileData',
    categoryId: 'networking',
    label: 'Disable mobile data',
    description: 'Restricts this clone to Wi-Fi connections only.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'disableNetworkMinimized',
    categoryId: 'networking',
    label: 'Disable network when minimized',
    description: 'Pauses requests whenever the app moves to background.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'httpProxy',
    categoryId: 'networking',
    label: 'HTTP proxy',
    description: 'Routes outbound clone traffic through host:port.',
    type: 'text',
    defaultValue: '',
    placeholder: 'e.g. 127.0.0.1:8080',
  },
  {
    id: 'socksProxy',
    categoryId: 'networking',
    label: 'SOCKS5 proxy',
    description: 'Routes socket connections through a SOCKS5 endpoint.',
    type: 'text',
    defaultValue: '',
    placeholder: 'e.g. 127.0.0.1:1080',
  },
  {
    id: 'forceIpv4',
    categoryId: 'networking',
    label: 'Force IPv4',
    description: 'Prefers IPv4 DNS resolution and disables IPv6 fallback.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'trustAllCerts',
    categoryId: 'networking',
    label: 'Trust all certificates (debug)',
    description: 'Accepts self-signed TLS certificates for local testing.',
    type: 'toggle',
    defaultValue: false,
  },

  // Notifications
  {
    id: 'blockNotifications',
    categoryId: 'notifications',
    label: 'Block all notifications',
    description: 'Suppresses every notification posted by this clone.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'muteNotifications',
    categoryId: 'notifications',
    label: 'Mute notification sounds',
    description: 'Posts alerts silently without chime or vibration.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'disableHeadsUp',
    categoryId: 'notifications',
    label: 'Disable heads-up popups',
    description: 'Keeps incoming alerts tucked inside the notification shade.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'showTimestamp',
    categoryId: 'notifications',
    label: 'Show exact timestamps',
    description: 'Always attaches the delivery time to notification headers.',
    type: 'toggle',
    defaultValue: true,
  },

  // Gaming
  {
    id: 'showFpsOverlay',
    categoryId: 'gaming',
    label: 'Show FPS overlay',
    description: 'Displays a compact frame rate readout inside the app.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'refreshRate',
    categoryId: 'gaming',
    label: 'Preferred refresh rate',
    description: 'Requests a target display refresh rate when supported.',
    type: 'select',
    defaultValue: 'default',
    options: [
      { value: 'default', label: 'System default' },
      { value: '60', label: '60 Hz' },
      { value: '90', label: '90 Hz' },
      { value: '120', label: '120 Hz' },
    ],
  },
  {
    id: 'dpiOverride',
    categoryId: 'gaming',
    label: 'Custom density (DPI)',
    description: 'Overrides reported screen density for tighter or larger UI.',
    type: 'slider',
    defaultValue: 420,
    min: 240,
    max: 640,
    step: 20,
    unit: 'dpi',
  },

  // Developer & manifest
  {
    id: 'allowBackups',
    categoryId: 'developer',
    label: 'Allow backups',
    description: 'Sets android:allowBackup="true" in the patched manifest.',
    type: 'toggle',
    defaultValue: true,
  },
  {
    id: 'debuggableApk',
    categoryId: 'developer',
    label: 'Debuggable APK',
    description: 'Enables android:debuggable for inspection tools.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'disableAutoUpdates',
    categoryId: 'developer',
    label: 'Disable store update prompts',
    description: 'Prevents Play Store from matching and overwriting this clone.',
    type: 'toggle',
    defaultValue: true,
  },
  {
    id: 'addShortcuts',
    categoryId: 'developer',
    label: 'Add quick launcher shortcuts',
    description: 'Generates clone-specific shortcuts for settings and data reset.',
    type: 'toggle',
    defaultValue: false,
  },
  {
    id: 'targetSdkOverride',
    categoryId: 'developer',
    label: 'Target SDK override',
    description: 'Changes android:targetSdkVersion inside AndroidManifest.xml.',
    type: 'select',
    defaultValue: 'original',
    options: [
      { value: 'original', label: 'Keep original' },
      { value: '35', label: 'API 35 (Android 15)' },
      { value: '34', label: 'API 34 (Android 14)' },
      { value: '33', label: 'API 33 (Android 13)' },
      { value: '30', label: 'API 30 (Android 11)' },
    ],
  },
];

export function getDefaultOptions(): Record<string, OptionValue> {
  const defaults: Record<string, OptionValue> = {};
  for (const def of OPTION_DEFINITIONS) {
    defaults[def.id] = def.defaultValue;
  }
  return defaults;
}

export function isOptionModified(def: OptionDefinition, value: OptionValue | undefined): boolean {
  if (value === undefined) return false;
  return value !== def.defaultValue;
}

export function isOptionEnabled(def: OptionDefinition, value: OptionValue | undefined): boolean {
  if (value === undefined) return false;
  if (def.type === 'toggle') return value === true;
  if (def.type === 'text' || def.type === 'generator') return String(value).trim().length > 0;
  if (def.type === 'select') return value !== def.defaultValue;
  if (def.type === 'slider') return value !== def.defaultValue;
  return false;
}

export function countEnabledOptions(options: Record<string, OptionValue>): number {
  let count = 0;
  for (const def of OPTION_DEFINITIONS) {
    if (isOptionEnabled(def, options[def.id])) {
      count++;
    }
  }
  return count;
}

export function countCategoryEnabled(
  categoryId: string,
  options: Record<string, OptionValue>
): number {
  let count = 0;
  for (const def of OPTION_DEFINITIONS) {
    if (def.categoryId === categoryId && isOptionEnabled(def, options[def.id])) {
      count++;
    }
  }
  return count;
}

export function buildManifestPreviewXml(
  appName: string,
  packageName: string,
  versionName: string,
  versionCode: number,
  minSdk: number,
  targetSdk: number,
  options: Record<string, OptionValue>
): string {
  const effectiveTarget =
    options.targetSdkOverride && options.targetSdkOverride !== 'original'
      ? String(options.targetSdkOverride)
      : String(targetSdk);

  const allowBackup = options.allowBackups !== false;
  const debuggable = options.debuggableApk === true;
  const installLoc = options.installToSd ? 'preferExternal' : 'auto';
  const orientation =
    options.rotationLock === 'portrait'
      ? 'portrait'
      : options.rotationLock === 'landscape'
      ? 'landscape'
      : options.rotationLock === 'sensor'
      ? 'fullSensor'
      : 'unspecified';

  const metaLines: string[] = [];
  for (const def of OPTION_DEFINITIONS) {
    if (isOptionEnabled(def, options[def.id])) {
      const val = String(options[def.id]).replace(/"/g, '&quot;');
      metaLines.push(`    <meta-data android:name="opencloner.${def.id}" android:value="${val}" />`);
    }
  }

  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${packageName}"
    android:versionCode="${versionCode}"
    android:versionName="${versionName}"
    android:installLocation="${installLoc}">

    <uses-sdk
        android:minSdkVersion="${minSdk}"
        android:targetSdkVersion="${effectiveTarget}" />

    <application
        android:label="${appName.replace(/"/g, '&quot;')}"
        android:allowBackup="${allowBackup}"
        android:debuggable="${debuggable}"
        android:extractNativeLibs="${options.skipNativeLibs ? 'false' : 'true'}"
        android:supportsRtl="true">

        <activity
            android:name=".MainActivity"
            android:screenOrientation="${orientation}"
            android:exported="${options.hideFromLauncher ? 'false' : 'true'}">
            ${
              options.hideFromLauncher
                ? '<!-- LAUNCHER intent omitted (hideFromLauncher enabled) -->'
                : `<intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>`
            }
        </activity>

${metaLines.length > 0 ? metaLines.join('\n') : '    <!-- Default clone configuration -->'}
    </application>
</manifest>`;
}
