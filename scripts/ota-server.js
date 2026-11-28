const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OTA_DIR = path.join(ROOT, 'ota');
const MANIFEST_PATH = path.join(OTA_DIR, 'ota-manifest.json');
const ZIP_PATH = path.join(OTA_DIR, 'ota-bundle.zip');
const PORT = Number(process.env.OTA_PORT || 8089);

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return '127.0.0.1';
}

const server = http.createServer((req, res) => {
  const reqPath = (req.url || '/').split('?')[0];

  if (reqPath === '/ota-manifest.json') {
    if (!fs.existsSync(MANIFEST_PATH)) {
      res.writeHead(404, {'Content-Type': 'application/json'});
      res.end(JSON.stringify({error: 'Run npm run ota:build first'}));
      return;
    }
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    const host = req.headers.host || `${getLanIp()}:${PORT}`;
    manifest.bundleUrl = `http://${host}/ota-bundle.zip`;
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify(manifest, null, 2));
    return;
  }

  if (reqPath === '/ota-bundle.zip') {
    if (!fs.existsSync(ZIP_PATH)) {
      res.writeHead(404, {'Content-Type': 'application/json'});
      res.end(JSON.stringify({error: 'ota-bundle.zip not found'}));
      return;
    }
    const stat = fs.statSync(ZIP_PATH);
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Length': stat.size,
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(ZIP_PATH).pipe(res);
    return;
  }

  res.writeHead(200, {'Content-Type': 'text/plain'});
  res.end('StudyVault OTA Server running. Endpoints: /ota-manifest.json, /ota-bundle.zip\n');
});

server.listen(PORT, '0.0.0.0', () => {
  const ip = getLanIp();
  console.log('\nStudyVault Local OTA Server is running!');
  console.log(`Manifest URL for Phone: http://${ip}:${PORT}/ota-manifest.json`);
  console.log('Press Ctrl+C to stop.\n');
});
