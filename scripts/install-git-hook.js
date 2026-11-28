const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HOOK_PATH = path.join(ROOT, '.git', 'hooks', 'post-merge');

const hookScript = `#!/bin/sh
echo "[StudyVault OTA] Git pull detected — rebuilding OTA bundle..."
npm run ota:build
`;

fs.mkdirSync(path.dirname(HOOK_PATH), {recursive: true});
fs.writeFileSync(HOOK_PATH, hookScript, {mode: 0o755});
console.log(`Installed post-merge Git hook at: ${HOOK_PATH}`);
console.log('Now whenever you run "git pull", ota/ota-manifest.json and ota/ota-bundle.zip rebuild automatically.');
