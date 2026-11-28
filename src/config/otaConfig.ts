/**
 * OTA (Over-The-Air) Configuration for StudyVault PDF
 *
 * Replace YOUR_GITHUB_USERNAME/MeraApp below with your GitHub repository
 * once you push to GitHub, OR change the Manifest URL inside the app's
 * OTA Update Center (for example: http://<YOUR-PC-IP>:8089/ota-manifest.json).
 */
export const EMBEDDED_BUNDLE_VERSION = '1.0.0';

export const DEFAULT_OTA_MANIFEST_URL =
  'https://raw.githubusercontent.com/YOUR_GITHUB_USERNAME/MeraApp/ota-updates/ota-manifest.json';

export function isPlaceholderManifestUrl(url: string): boolean {
  return !url || url.includes('YOUR_GITHUB_USERNAME');
}
