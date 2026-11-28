/**
 * OTA (Over-The-Air) Configuration for StudyVault PDF
 *
 * Connected to GitHub repo: shiva12102006/studyhub (ota-updates branch).
 * You can also override the Manifest URL inside the app's OTA Update Center.
 */
export const EMBEDDED_BUNDLE_VERSION = '1.0.0';

export const DEFAULT_OTA_MANIFEST_URL =
  'https://raw.githubusercontent.com/shiva12102006/studyhub/ota-updates/ota-manifest.json';

export function isPlaceholderManifestUrl(url: string): boolean {
  return !url || url.includes('YOUR_GITHUB_USERNAME');
}
