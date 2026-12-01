import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createTaskStore } from './tasks.js';

const assetTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

const assets = new Map([
  ['/', 'index.html'],
  ['/styles.css', 'styles.css'],
  ['/app.js', 'app.js'],
  ['/board.js', 'board.js'],
].map(([path, file]) => [path, {
  type: assetTypes[file.slice(file.lastIndexOf('.'))],
  body: readFileSync(new URL(`../public/${file}`, import.meta.url)),
}]));

const MAX_BODY_BYTES = 1024;

function send(response, status, body, headers = {}) {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', ...headers });
  response.end(body);
}

function sendJson(response, status, value, method = 'GET') {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(method === 'HEAD' ? undefined : JSON.stringify(value));
}

async function readJson(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      throw new Error('Body too large');
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

async function handleTasks(request, response, path, store) {
  if (path === '/api/tasks') {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      send(response, 405, 'Method not allowed\n', { Allow: 'GET, HEAD' });
      return;
    }
    sendJson(response, 200, { tasks: store.list(), progress: store.progress() }, request.method);
    return;
  }

  let id;
  try {
    id = decodeURIComponent(path.slice('/api/tasks/'.length));
  } catch {
    id = '';
  }
  if (id === '' || id.includes('/')) {
    sendJson(response, 404, { error: 'Task not found' }, request.method);
    return;
  }

  if (request.method === 'GET' || request.method === 'HEAD') {
    const task = store.get(id);
    if (!task) {
      sendJson(response, 404, { error: 'Task not found' }, request.method);
      return;
    }
    sendJson(response, 200, task, request.method);
    return;
  }

  if (request.method !== 'PATCH') {
    send(response, 405, 'Method not allowed\n', { Allow: 'GET, HEAD, PATCH' });
    return;
  }

  if (!/^application\/json\b/i.test(request.headers['content-type'] ?? '')) {
    sendJson(response, 415, { error: 'Content-Type must be application/json' });
    return;
  }

  let body;
  try {
    body = await readJson(request);
  } catch {
    sendJson(response, 400, { error: 'Body must be JSON up to 1 KB' });
    return;
  }

  if (body === null || typeof body !== 'object' || Array.isArray(body)
    || Object.keys(body).length !== 1 || typeof body.done !== 'boolean') {
    sendJson(response, 400, { error: 'Body must be {"done": true|false}' });
    return;
  }

  const task = store.setDone(id, body.done);
  if (!task) {
    sendJson(response, 404, { error: 'Task not found' });
    return;
  }
  sendJson(response, 200, task);
}

export function createApp({ store = createTaskStore() } = {}) {
  return createServer((request, response) => {
    const path = request.url.split('?')[0];

    if (path === '/api/tasks' || path.startsWith('/api/tasks/')) {
      handleTasks(request, response, path, store).catch(() => {
        if (!response.headersSent) {
          sendJson(response, 500, { error: 'Unexpected error' });
        } else {
          response.destroy();
        }
      });
      return;
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      send(response, 405, 'Method not allowed\n', { Allow: 'GET, HEAD' });
      return;
    }

    if (path === '/health') {
      sendJson(response, 200, { status: 'ok' }, request.method);
      return;
    }

    const asset = assets.get(path);
    if (asset) {
      response.writeHead(200, { 'Content-Type': asset.type });
      response.end(request.method === 'HEAD' ? undefined : asset.body);
      return;
    }

    send(response, 404, request.method === 'HEAD' ? undefined : 'Not found\n');
  });
}
