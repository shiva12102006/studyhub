import {NativeModules} from 'react-native';
import {
  DEFAULT_OTA_MANIFEST_URL,
  EMBEDDED_BUNDLE_VERSION,
  isPlaceholderManifestUrl,
} from '../config/otaConfig';

export interface OtaNativeStatus {
  activeVersion: string | null;
  activeBundlePath: string | null;
  manifestUrl: string | null;
  appVersion: string;
  versionCode: number;
}

export interface OtaManifest {
  version: string;
  commit?: string;
  notes?: string;
  bundleUrl: string;
  sha256?: string;
  minNativeVersionCode?: number;
  updatedAt?: string;
}

export interface OtaCheckResult {
  hasUpdate: boolean;
  currentVersion: string;
  manifestUrl: string;
  manifest?: OtaManifest;
  reason?: string;
}

interface OtaNativeModule {
  getOtaStatus: () => Promise<OtaNativeStatus>;
  setManifestUrl: (url: string) => Promise<boolean>;
  installUpdate: (
    downloadUrl: string,
    version: string,
    sha256: string | null,
  ) => Promise<string>;
  rollbackToBuiltIn: () => Promise<boolean>;
  reloadApp: () => void;
}

const nativeOta: OtaNativeModule | undefined = NativeModules.OtaUpdater;

export async function getOtaStatus(): Promise<OtaNativeStatus> {
  if (!nativeOta) {
    return {
      activeVersion: null,
      activeBundlePath: null,
      manifestUrl: DEFAULT_OTA_MANIFEST_URL,
      appVersion: EMBEDDED_BUNDLE_VERSION,
      versionCode: 1,
    };
  }
  const status = await nativeOta.getOtaStatus();
  const stored = status.manifestUrl?.trim();
  return {
    ...status,
    manifestUrl:
      stored && !isPlaceholderManifestUrl(stored)
        ? stored
        : DEFAULT_OTA_MANIFEST_URL,
  };
}

export async function saveManifestUrl(url: string): Promise<void> {
  if (nativeOta) {
    await nativeOta.setManifestUrl(url.trim());
  }
}

export async function checkForOtaUpdate(
  urlOverride?: string,
): Promise<OtaCheckResult> {
  const status = await getOtaStatus();
  const currentVersion = status.activeVersion || EMBEDDED_BUNDLE_VERSION;
  const rawOverride = urlOverride?.trim();
  const effectiveUrl =
    rawOverride && !isPlaceholderManifestUrl(rawOverride)
      ? rawOverride
      : status.manifestUrl || DEFAULT_OTA_MANIFEST_URL;
  const manifestUrl = effectiveUrl.trim();

  if (isPlaceholderManifestUrl(manifestUrl)) {
    return {
      hasUpdate: false,
      currentVersion,
      manifestUrl,
      reason: 'Update server URL is not configured.',
    };
  }

  const separator = manifestUrl.includes('?') ? '&' : '?';
  const res = await fetch(`${manifestUrl}${separator}t=${Date.now()}`, {
    headers: {'Cache-Control': 'no-cache'},
  });

  if (!res.ok) {
    throw new Error(`Manifest fetch failed (HTTP ${res.status})`);
  }

  const manifest = (await res.json()) as OtaManifest;
  if (!manifest?.version || !manifest?.bundleUrl) {
    throw new Error('Invalid ota-manifest.json format');
  }

  if (
    manifest.minNativeVersionCode &&
    status.versionCode < manifest.minNativeVersionCode
  ) {
    return {
      hasUpdate: false,
      currentVersion,
      manifestUrl,
      manifest,
      reason: 'A new APK binary update is required for this release.',
    };
  }

  const hasUpdate = manifest.version !== currentVersion;
  return {
    hasUpdate,
    currentVersion,
    manifestUrl,
    manifest,
    reason: hasUpdate ? undefined : 'You are already on the latest version.',
  };
}

export async function installAndReloadOta(
  manifest: OtaManifest,
): Promise<void> {
  if (!nativeOta) {
    throw new Error('OTA native module is only available on Android builds.');
  }
  await nativeOta.installUpdate(
    manifest.bundleUrl,
    manifest.version,
    manifest.sha256 || null,
  );
  nativeOta.reloadApp();
}

export async function rollbackOtaAndReload(): Promise<void> {
  if (!nativeOta) {
    return;
  }
  await nativeOta.rollbackToBuiltIn();
  nativeOta.reloadApp();
}
