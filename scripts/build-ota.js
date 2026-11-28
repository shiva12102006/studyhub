const {execSync} = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OTA_DIR = path.join(ROOT, 'ota');
const DIST_DIR = path.join(OTA_DIR, 'dist');
const BUNDLE_OUT = path.join(DIST_DIR, 'index.android.bundle');
const ZIP_OUT = path.join(OTA_DIR, 'ota-bundle.zip');
const MANIFEST_OUT = path.join(OTA_DIR, 'ota-manifest.json');

function safeExec(cmd, cwd = ROOT) {
  try {
    return execSync(cmd, {cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
  } catch {
    return '';
  }
}

function parseBaseUrl() {
  const idx = process.argv.indexOf('--base-url');
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1].replace(/\/+$/, '');
  }
  return '';
}

function main() {
  fs.rmSync(DIST_DIR, {recursive: true, force: true});
  fs.mkdirSync(DIST_DIR, {recursive: true});

  console.log('Bundling Android JS + assets for OTA...');
  execSync(
    `npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output "${BUNDLE_OUT}" --assets-dest "${DIST_DIR}"`,
    {cwd: ROOT, stdio: 'inherit'},
  );

  if (fs.existsSync(ZIP_OUT)) {
    fs.unlinkSync(ZIP_OUT);
  }

  console.log('Packaging ota-bundle.zip...');
  if (process.platform === 'win32') {
    execSync(
      `powershell -NoProfile -Command "Compress-Archive -Path '${DIST_DIR}\\*' -DestinationPath '${ZIP_OUT}' -Force"`,
      {cwd: ROOT, stdio: 'inherit'},
    );
  } else {
    execSync(`zip -r "${ZIP_OUT}" .`, {cwd: DIST_DIR, stdio: 'inherit'});
  }

  const zipBuffer = fs.readFileSync(ZIP_OUT);
  const sha256 = crypto.createHash('sha256').update(zipBuffer).digest('hex');

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const commitHash = safeExec('git rev-parse --short HEAD') || 'local';
  const commitCount = safeExec('git rev-list --count HEAD') || String(Math.floor(Date.now() / 1000));
  const commitMessage = safeExec('git log -1 --pretty=%s') || 'OTA Bundle Update';

  const baseParts = (pkg.version || '1.0.0').split('.');
  const major = baseParts[0] || '1';
  const minor = baseParts[1] || '0';
  const version = `${major}.${minor}.${commitCount}-${commitHash}`;

  const baseUrl = parseBaseUrl();
  const manifest = {
    version,
    commit: commitHash,
    notes: commitMessage,
    bundleFile: 'ota-bundle.zip',
    bundleUrl: baseUrl ? `${baseUrl}/ota-bundle.zip` : 'http://REPLACE_WITH_HOST/ota-bundle.zip',
    sha256,
    minNativeVersionCode: 1,
    updatedAt: new Date().toISOString(),
  };

  fs.writeFileSync(MANIFEST_OUT, JSON.stringify(manifest, null, 2));
  console.log('\nOTA Build Complete:');
  console.log(`  Version : ${manifest.version}`);
  console.log(`  Commit  : ${manifest.commit} (${manifest.notes})`);
  console.log(`  SHA-256 : ${manifest.sha256}`);
  console.log(`  Output  : ${ZIP_OUT}`);
}

main();
