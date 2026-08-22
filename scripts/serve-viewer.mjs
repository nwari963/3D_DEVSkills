#!/usr/bin/env node

import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';

const root = join(new URL('.', import.meta.url).pathname.replace(/\/[^/]*$/, ''), '..');
const viewer = join(root, 'examples', 'vanilla-three-viewer');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.ktx2': 'image/ktx2',
  '.wasm': 'application/wasm',
};

function safePath(base, relative) {
  const path = normalize(join(base, relative));
  return path.startsWith(base) ? path : null;
}

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (urlPath === '/favicon.ico') return res.writeHead(204).end();

  let path;
  if (urlPath.startsWith('/vendor/three/')) {
    path = safePath(join(root, 'node_modules', 'three'), urlPath.slice('/vendor/three/'.length));
  } else if (urlPath.startsWith('/fixtures/')) {
    path = safePath(root, urlPath.slice(1));
  } else {
    path = safePath(viewer, urlPath === '/' ? 'index.html' : urlPath.slice(1));
  }
  if (!path || !existsSync(path)) return res.writeHead(404).end('Not found');

  const extension = extname(path);
  const headers = { 'Content-Type': mime[extension] || 'application/octet-stream' };
  let body = readFileSync(path);
  const accepts = req.headers['accept-encoding'] || '';
  if (!['.glb', '.ktx2', '.wasm'].includes(extension)) {
    if (accepts.includes('br')) {
      body = brotliCompressSync(body);
      headers['Content-Encoding'] = 'br';
    } else if (accepts.includes('gzip')) {
      body = gzipSync(body);
      headers['Content-Encoding'] = 'gzip';
    }
    headers.Vary = 'Accept-Encoding';
  }
  res.writeHead(200, headers);
  res.end(body);
});

server.listen(8765, '127.0.0.1', () => console.log('Viewer server listening on 127.0.0.1:8765'));
