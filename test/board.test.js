import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterTasks, progressLabel, progressOf } from '../public/board.js';

const tasks = [
  { id: 'a', title: 'A', done: true },
  { id: 'b', title: 'B', done: false },
  { id: 'c', title: 'C', done: false },
];

test('filters tasks by completion state', () => {
  assert.deepEqual(filterTasks(tasks, 'all').map((task) => task.id), ['a', 'b', 'c']);
  assert.deepEqual(filterTasks(tasks, 'open').map((task) => task.id), ['b', 'c']);
  assert.deepEqual(filterTasks(tasks, 'done').map((task) => task.id), ['a']);
});

test('summarizes progress in words', () => {
  assert.deepEqual(progressOf(tasks), { done: 1, total: 3 });
  assert.equal(progressLabel(progressOf(tasks)), '1 of 3 tasks done');
  assert.equal(progressLabel({ done: 0, total: 1 }), '0 of 1 task done');
});
