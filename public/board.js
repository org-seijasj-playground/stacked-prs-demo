export const filters = Object.freeze(['all', 'open', 'done']);

export function filterTasks(tasks, filter) {
  if (filter === 'open') {
    return tasks.filter((task) => !task.done);
  }
  if (filter === 'done') {
    return tasks.filter((task) => task.done);
  }
  return tasks;
}

export function progressOf(tasks) {
  return { done: tasks.filter((task) => task.done).length, total: tasks.length };
}

export function progressLabel({ done, total }) {
  return `${done} of ${total} ${total === 1 ? 'task' : 'tasks'} done`;
}
