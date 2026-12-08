/**
 * Zenon static server.
 * Serves the site from the repository root and maps clean URLs to page folders,
 * so /updates serves updates/index.html instead of /updates/index.html.
 * No external dependencies, binds 0.0.0.0 so it works inside containers.
 */
import http from 'node:http';
import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

/** Optional .env file for local development (never committed). */
try {
  const envFile = path.join(ROOT, '.env');
  if (existsSync(envFile)) {
    for (const rawLine of readFileSync(envFile, 'utf8').split('\n')) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq < 1) continue;
      const key = line.slice(0, eq).trim();
      const value = line.slice(eq + 1).trim().replace(/^['\"]|['\"]$/g, '');
      if (!process.env[key]) process.env[key] = value;
    }
  }
} catch (error) {
  console.warn('could not read .env', error.message);
}

/** Only these variables are exposed to the browser through /env.js. */
const PUBLIC_ENV_KEYS = [
  'FIREBASE_API_KEY',
  'FIREBASE_AUTH_DOMAIN',
  'FIREBASE_DATABASE_URL',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_STORAGE_BUCKET',
  'FIREBASE_MESSAGING_SENDER_ID',
  'FIREBASE_APP_ID',
  'FIREBASE_MEASUREMENT_ID',
  'GEMINI_API_KEY',
  'GEMINI_MODEL',
  'ZENON_APK_URL'
];

function envScript() {
  const payload = {};
  for (const key of PUBLIC_ENV_KEYS) {
    const value = process.env[key];
    if (value && value.trim()) payload[key] = value.trim();
  }
  const json = JSON.stringify(payload).replace(/</g, '\\u003c');
  return `window.__ZENON_ENV__ = ${json};`;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.apk': 'application/vnd.android.package-archive',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.rules': 'text/plain; charset=utf-8'
};

const BLOCKED = new Set([
  'server.js', 'package.json', 'package-lock.json', 'node_modules',
  '.git', '.github', 'firestore.rules', 'storage.rules', 'README.md',
  '.env', '.gitignore', '.env.example', 'android', 'Dockerfile'
]);

/** Clean URLs that map a prefix to a single page folder. */
const PREFIX_PAGES = { u: 'u' };

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const normalized = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  const target = path.join(ROOT, normalized);
  if (!target.startsWith(ROOT)) return null;
  return target;
}

async function isFile(p) {
  try {
    const s = await stat(p);
    return s.isFile();
  } catch {
    return false;
  }
}

async function isDir(p) {
  try {
    const s = await stat(p);
    return s.isDirectory();
  } catch {
    return false;
  }
}

function send(res, status, body, type = 'text/plain; charset=utf-8', extra = {}) {
  res.writeHead(status, {
    'Content-Type': type,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    ...extra
  });
  res.end(body);
}

async function sendFile(req, res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  const info = await stat(filePath);
  const immutable = /\.(jpg|jpeg|png|webp|gif|svg|mp3|mp4|woff2?)$/i.test(filePath);
  res.writeHead(200, {
    'Content-Type': type,
    'Content-Length': info.size,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': immutable ? 'public, max-age=86400' : 'no-cache'
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      send(res, 405, 'Method Not Allowed');
      return;
    }

    let urlPath = '/';
    try {
      urlPath = new URL(req.url, 'http://localhost').pathname;
    } catch {
      send(res, 400, 'Bad Request');
      return;
    }

    if (urlPath === '/healthz') {
      send(res, 200, 'ok');
      return;
    }

    if (urlPath === '/env.js') {
      send(res, 200, envScript(), MIME['.js'], {
        'Cache-Control': 'no-store, must-revalidate',
        'Referrer-Policy': 'no-referrer'
      });
      return;
    }

    const segments = urlPath.split('/').filter(Boolean);
    if (segments.length > 1 && PREFIX_PAGES[segments[0]]) {
      const folder = path.join(ROOT, PREFIX_PAGES[segments[0]], 'index.html');
      if (await isFile(folder)) {
        await sendFile(req, res, folder);
        return;
      }
    }

    const topSegment = segments[0] || '';
    if (BLOCKED.has(topSegment)) {
      send(res, 404, 'Not Found');
      return;
    }

    let target = safePath(urlPath);
    if (!target) {
      send(res, 403, 'Forbidden');
      return;
    }

    if (await isDir(target)) {
      if (!urlPath.endsWith('/')) {
        res.writeHead(301, { Location: urlPath + '/' });
        res.end();
        return;
      }
      target = path.join(target, 'index.html');
    } else if (!path.extname(target)) {
      const asFolder = path.join(target, 'index.html');
      if (await isFile(asFolder)) {
        target = asFolder;
      } else if (await isFile(target + '.html')) {
        target = target + '.html';
      }
    }

    if (await isFile(target)) {
      await sendFile(req, res, target);
      return;
    }

    const notFound = path.join(ROOT, '404.html');
    if (await isFile(notFound)) {
      res.writeHead(404, { 'Content-Type': MIME['.html'] });
      createReadStream(notFound).pipe(res);
      return;
    }
    send(res, 404, 'Not Found');
  } catch (error) {
    console.error('request failed', error);
    send(res, 500, 'Internal Server Error');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Zenon running on http://${HOST}:${PORT}`);
});

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
