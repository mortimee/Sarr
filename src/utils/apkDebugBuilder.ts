import { AppItem, ClonedApp, IconCustomization, OptionValue } from '../types';
import { buildManifestPreviewXml, countEnabledOptions } from '../data/optionsSchema';

// Precomputed CRC-32 lookup table (IEEE 802.3)
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

interface ZipEntry {
  name: string;
  content: Uint8Array;
}

function buildZipArchive(entries: ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const localChunks: Uint8Array[] = [];
  const centralChunks: Uint8Array[] = [];
  let offset = 0;

  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((Math.floor(now.getSeconds() / 2) & 0x1f) << 0);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0xf) << 5) |
    (now.getDate() & 0x1f);

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.content;
    const crc = crc32(data);
    const size = data.length;

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed to extract (2.0)
    lv.setUint16(6, 0, true); // General purpose bit flag
    lv.setUint16(8, 0, true); // Compression method (0 = store)
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true); // Compressed size
    lv.setUint32(22, size, true); // Uncompressed size
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // Extra field length
    localHeader.set(nameBytes, 30);

    localChunks.push(localHeader, data);

    // Central directory file header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central directory signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed
    cv.setUint16(8, 0, true); // Flags
    cv.setUint16(10, 0, true); // Method (store)
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true); // Extra field length
    cv.setUint16(32, 0, true); // File comment length
    cv.setUint16(34, 0, true); // Disk number start
    cv.setUint16(36, 0, true); // Internal attributes
    cv.setUint32(38, 0, true); // External attributes
    cv.setUint32(42, offset, true); // Relative offset of local header
    centralHeader.set(nameBytes, 46);

    centralChunks.push(centralHeader);
    offset += localHeader.length + size;
  }

  const centralDirSize = centralChunks.reduce((sum, c) => sum + c.length, 0);

  // End of central directory record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralDirSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLength = offset + centralDirSize + eocd.length;
  const output = new Uint8Array(totalLength);
  let pos = 0;
  for (const chunk of localChunks) {
    output.set(chunk, pos);
    pos += chunk.length;
  }
  for (const chunk of centralChunks) {
    output.set(chunk, pos);
    pos += chunk.length;
  }
  output.set(eocd, pos);
  return output;
}

async function sha256Base64(data: Uint8Array): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buffer = data.slice().buffer as ArrayBuffer;
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    const bytes = new Uint8Array(digest);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
  return '';
}

export interface DebugApkInput {
  appName: string;
  sourcePackageName: string;
  targetPackageName: string;
  versionName: string;
  versionCode: number;
  minSdk: number;
  targetSdk: number;
  icon: IconCustomization;
  options: Record<string, OptionValue>;
  fileName?: string;
}

/**
 * Generates and downloads a valid ZIP-structured `app-debug.apk` package archive
 * containing the debug AndroidManifest.xml, Open Cloner configuration JSON,
 * META-INF SHA-256 manifest, and build notes.
 */
export async function downloadDebugApk(input: DebugApkInput): Promise<string> {
  const encoder = new TextEncoder();
  const debugOptions: Record<string, OptionValue> = {
    ...input.options,
    debuggableApk: true,
  };

  const manifestXml = buildManifestPreviewXml(
    input.appName,
    input.targetPackageName,
    input.versionName,
    input.versionCode,
    input.minSdk,
    input.targetSdk,
    debugOptions
  );

  const configPayload = JSON.stringify(
    {
      generator: 'Open Cloner',
      buildType: 'debug',
      exportedAt: new Date().toISOString(),
      sourcePackageName: input.sourcePackageName,
      targetPackageName: input.targetPackageName,
      appName: input.appName,
      versionName: input.versionName,
      versionCode: input.versionCode,
      minSdk: input.minSdk,
      targetSdk: input.targetSdk,
      enabledOptionCount: countEnabledOptions(debugOptions),
      icon: input.icon,
      options: debugOptions,
    },
    null,
    2
  );

  const readmeText = [
    'Open Cloner — Debug APK Package Export',
    '=======================================',
    `App Name: ${input.appName}`,
    `Target Package: ${input.targetPackageName}`,
    `Source Package: ${input.sourcePackageName}`,
    `Version: ${input.versionName} (${input.versionCode})`,
    `Build Type: debug (android:debuggable="true")`,
    '',
    'Contents:',
    '- AndroidManifest.xml (configured debug manifest)',
    '- assets/opencloner-config.json (full icon & clone options recipe)',
    '- META-INF/MANIFEST.MF (SHA-256 digests)',
    '',
    'Note: This file was exported client-side from the Open Cloner web workbench.',
    'It is a valid ZIP archive for inspection, backup, or Android build tooling.',
    'To produce an installable Android binary, compile and sign with Android SDK',
    'build-tools (aapt2 / d8 / zipalign / apksigner).',
  ].join('\n');

  const manifestBytes = encoder.encode(manifestXml);
  const configBytes = encoder.encode(configPayload);
  const readmeBytes = encoder.encode(readmeText);

  const [manifestHash, configHash, readmeHash] = await Promise.all([
    sha256Base64(manifestBytes),
    sha256Base64(configBytes),
    sha256Base64(readmeBytes),
  ]);

  const metaInfManifest = [
    'Manifest-Version: 1.0',
    'Created-By: Open Cloner Debug Packager',
    '',
    'Name: AndroidManifest.xml',
    manifestHash ? `SHA-256-Digest: ${manifestHash}` : '',
    '',
    'Name: assets/opencloner-config.json',
    configHash ? `SHA-256-Digest: ${configHash}` : '',
    '',
    'Name: README.txt',
    readmeHash ? `SHA-256-Digest: ${readmeHash}` : '',
    '',
  ]
    .filter((line, idx, arr) => line !== '' || arr[idx - 1] !== '')
    .join('\r\n');

  const zipBytes = buildZipArchive([
    { name: 'AndroidManifest.xml', content: manifestBytes },
    { name: 'assets/opencloner-config.json', content: configBytes },
    { name: 'README.txt', content: readmeBytes },
    { name: 'META-INF/MANIFEST.MF', content: encoder.encode(metaInfManifest) },
  ]);

  const finalFileName = input.fileName || 'app-debug.apk';
  const blob = new Blob([zipBytes.slice().buffer as ArrayBuffer], {
    type: 'application/vnd.android.package-archive',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = finalFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return finalFileName;
}

export function buildDebugApkFromApp(
  app: AppItem,
  cloneName: string,
  targetPackageName: string,
  icon: IconCustomization,
  options: Record<string, OptionValue>
): DebugApkInput {
  return {
    appName: cloneName || app.name,
    sourcePackageName: app.packageName,
    targetPackageName,
    versionName: app.versionName,
    versionCode: app.versionCode,
    minSdk: app.minSdk,
    targetSdk: app.targetSdk,
    icon,
    options,
    fileName: 'app-debug.apk',
  };
}

export function buildDebugApkFromClone(clone: ClonedApp): DebugApkInput {
  return {
    appName: clone.name,
    sourcePackageName: clone.packageName.replace(/\.clone\d+$/, ''),
    targetPackageName: clone.packageName,
    versionName: clone.versionName,
    versionCode: 1000 + clone.cloneNumber,
    minSdk: 24,
    targetSdk: 34,
    icon: clone.icon,
    options: clone.options,
    fileName: `${clone.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-debug.apk`,
  };
}
