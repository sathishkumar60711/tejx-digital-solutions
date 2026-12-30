'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8080;
const ROOT = path.resolve(__dirname);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

const ALLOWED_FILES = new Set([
  '/index.html',
  '/about.html',
  '/services.html',
  '/contact.html',
  '/styles.css',
  '/script.js',
  '/tejx.png',
  '/hero-visual.webp',
  '/hero-visual.jpg',
  '/service-01-web.webp',
  '/service-02-google-ads.webp',
  '/service-03-meta-ads.webp',
  '/service-04-social.webp',
  '/service-05-video.webp',
  '/service-06-content.webp',
  '/service-07-branding.webp',
  '/service-08-strategy.webp',
  '/about-3d-workspace.webp',
  '/video-3d-studio.webp',
  '/contact-3d-workspace.webp',
  '/portfolio-kalaiva.webp',
  '/portfolio-shine.webp',
  '/portfolio-krishna.webp',
  '/portfolio-property360.webp',
  '/portfolio-quick2.webp',
  '/portfolio-lakshmi.webp',
  '/robots.txt',
  '/sitemap.xml',
]);

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  if (pathname === '/') pathname = '/index.html';
  else if (pathname === '/about' || pathname === '/about/') pathname = '/about.html';
  else if (pathname === '/services' || pathname === '/services/') pathname = '/services.html';
  else if (pathname === '/contact' || pathname === '/contact/') pathname = '/contact.html';
  else if (pathname === '/favicon.ico') pathname = '/tejx.png';

  if (!ALLOWED_FILES.has(pathname)) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Not Found</title></head><body style="font-family:sans-serif;text-align:center;padding:60px;"><h1>Page Not Found</h1><p><a href="/">Return to Tejx Digital Solutions</a></p></body></html>');
    return;
  }

  const filePath = path.join(ROOT, pathname.slice(1));
  if (!filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const isMutable = ext === '.html' || ext === '.css' || ext === '.js';

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'SAMEORIGIN',
      'Cache-Control': isMutable ? 'no-cache' : 'public, max-age=86400',
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Tejx Digital Solutions listening on port ${PORT}`);
});
