const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};
const HIDDEN_FILES = new Set(['server.js', 'package.json', 'package-lock.json', 'README.md']);

function applySecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  }
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; style-src-elem 'self' https://fonts.googleapis.com; style-src-attr 'unsafe-inline'; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self' https://forms.gle",
  );
}

function createServer() {
  const healthWindows = new Map();
  return http.createServer((req, res) => {
    applySecurityHeaders(res);
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
      res.writeHead(400).end('Bad request');
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      res.writeHead(405).end('Method not allowed');
      return;
    }

    if (pathname === '/api/health') {
      const now = Date.now();
      const client = req.socket.remoteAddress || 'unknown';
      let window = healthWindows.get(client);
      if (!window || now - window.startedAt >= 60_000) {
        window = { startedAt: now, count: 0 };
        healthWindows.set(client, window);
        if (healthWindows.size > 1_000) {
          for (const [address, entry] of healthWindows) {
            if (now - entry.startedAt >= 60_000) healthWindows.delete(address);
          }
        }
      }
      window.count += 1;
      if (window.count > 120) {
        res.setHeader('Retry-After', '60');
        res.writeHead(429, { 'Cache-Control': 'no-store' }).end('Too many requests');
        return;
      }
      const body = JSON.stringify({ ok: true, service: 'dv-track-xc-camp' });
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(req.method === 'HEAD' ? undefined : body);
      return;
    }

    if (pathname.includes('\0') || pathname.split('/').some(part => part.startsWith('.'))) {
      res.writeHead(404).end('Not found');
      return;
    }

    const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const filePath = path.resolve(ROOT, relative);
    if (!filePath.startsWith(`${ROOT}${path.sep}`) || HIDDEN_FILES.has(path.basename(filePath))) {
      res.writeHead(404).end('Not found');
      return;
    }

    fs.stat(filePath, (error, stats) => {
      if (error || !stats.isFile()) {
        res.writeHead(404).end('Not found');
        return;
      }
      const contentType = MIME[path.extname(filePath).toLowerCase()];
      if (!contentType) {
        res.writeHead(404).end('Not found');
        return;
      }
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Length', stats.size);
      res.setHeader('Cache-Control', filePath.endsWith('.html') ? 'no-cache' : 'public, max-age=3600');
      res.writeHead(200);
      if (req.method === 'HEAD') res.end();
      else fs.createReadStream(filePath).pipe(res);
    });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, '0.0.0.0', () => {
    console.log(`DV Track/XC Camp listening on 0.0.0.0:${port}`);
  });
}

module.exports = { createServer };
