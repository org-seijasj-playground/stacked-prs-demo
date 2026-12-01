import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const assets = new Map([
  ['/', {
    type: 'text/html; charset=utf-8',
    body: readFileSync(new URL('../public/index.html', import.meta.url)),
  }],
  ['/styles.css', {
    type: 'text/css; charset=utf-8',
    body: readFileSync(new URL('../public/styles.css', import.meta.url)),
  }],
]);

export function createApp() {
  return createServer((request, response) => {
    const path = request.url.split('?')[0];

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Method not allowed\n');
      return;
    }

    if (path === '/health') {
      response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      response.end(request.method === 'HEAD' ? undefined : JSON.stringify({ status: 'ok' }));
      return;
    }

    const asset = assets.get(path);
    if (asset) {
      response.writeHead(200, { 'Content-Type': asset.type });
      response.end(request.method === 'HEAD' ? undefined : asset.body);
      return;
    }

    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(request.method === 'HEAD' ? undefined : 'Not found\n');
  });
}
