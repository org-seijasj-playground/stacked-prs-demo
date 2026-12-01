import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTaskStore, seedTasks } from '../src/tasks.js';

test('seeds the launch checklist in order', () => {
  const store = createTaskStore();
  assert.deepEqual(store.list().map((task) => task.title), seedTasks.map((task) => task.title));
  assert.deepEqual(store.progress(), { done: 1, total: 3 });
});

test('completes and reopens a task', () => {
  const store = createTaskStore();
  assert.deepEqual(store.complete('sequence'), { id: 'sequence', title: 'Build the launch sequence', done: true });
  assert.deepEqual(store.progress(), { done: 2, total: 3 });
  assert.equal(store.setDone('sequence', false).done, false);
});

test('returns undefined for unknown tasks and rejects non-boolean state', () => {
  const store = createTaskStore();
  assert.equal(store.get('missing'), undefined);
  assert.equal(store.complete('missing'), undefined);
  assert.throws(() => store.setDone('crew', 'yes'), TypeError);
});

test('keeps stores isolated and returns copies', () => {
  const first = createTaskStore();
  const second = createTaskStore();
  first.list()[0].done = false;
  first.complete('crew');
  assert.equal(first.get('mission').done, true);
  assert.equal(second.get('crew').done, false);
  assert.equal(seedTasks[2].done, false);
});

test('rejects invalid seed data', () => {
  assert.throws(() => createTaskStore([{ id: 'a', title: 'A' }, { id: 'a', title: 'B' }]), TypeError);
  assert.throws(() => createTaskStore([{ id: 'a', title: ' ' }]), TypeError);
});
