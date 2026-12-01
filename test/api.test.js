import assert from 'node:assert/strict';
import { once } from 'node:events';
import { afterEach, beforeEach, test } from 'node:test';
import { createApp } from '../src/server.js';
import { createTaskStore } from '../src/tasks.js';

let server;
let base;
let store;

beforeEach(async () => {
  store = createTaskStore();
  server = createApp({ store });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});

afterEach(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

function patch(id, body, headers = { 'Content-Type': 'application/json' }) {
  return fetch(`${base}/api/tasks/${id}`, {
    method: 'PATCH',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

test('lists tasks with progress', async () => {
  const response = await fetch(`${base}/api/tasks`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /application\/json/);
  const { tasks, progress } = await response.json();
  assert.deepEqual(tasks.map((task) => task.id), ['mission', 'sequence', 'crew']);
  assert.deepEqual(progress, { done: 1, total: 3 });
});

test('reads a single task and 404s for unknown ids', async () => {
  const response = await fetch(`${base}/api/tasks/crew`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { id: 'crew', title: 'Share with the crew', done: false });
  assert.equal((await fetch(`${base}/api/tasks/missing`)).status, 404);
  assert.equal((await fetch(`${base}/api/tasks/%E0%A4%A`)).status, 404);
});

test('PATCH completes and reopens a task through the model', async () => {
  const completed = await patch('sequence', { done: true });
  assert.equal(completed.status, 200);
  assert.deepEqual(await completed.json(), { id: 'sequence', title: 'Build the launch sequence', done: true });
  assert.deepEqual(store.progress(), { done: 2, total: 3 });

  const reopened = await patch('sequence', { done: false });
  assert.equal((await reopened.json()).done, false);
});

test('PATCH validates content type, body shape, and task id', async () => {
  assert.equal((await patch('crew', { done: true }, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await patch('crew', '{not json')).status, 400);
  assert.equal((await patch('crew', { done: 'yes' })).status, 400);
  assert.equal((await patch('crew', { done: true, title: 'Renamed' })).status, 400);
  assert.equal((await patch('crew', `{"done":true,"pad":"${'x'.repeat(2000)}"}`)).status, 400);
  assert.equal((await patch('missing', { done: true })).status, 404);
  assert.equal(store.get('crew').done, false);
});

test('rejects unsupported task methods with an Allow header', async () => {
  const collection = await fetch(`${base}/api/tasks`, { method: 'POST' });
  assert.equal(collection.status, 405);
  assert.equal(collection.headers.get('allow'), 'GET, HEAD');
  const item = await fetch(`${base}/api/tasks/crew`, { method: 'DELETE' });
  assert.equal(item.status, 405);
  assert.equal(item.headers.get('allow'), 'GET, HEAD, PATCH');
});
