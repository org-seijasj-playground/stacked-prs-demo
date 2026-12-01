export const seedTasks = Object.freeze([
  Object.freeze({ id: 'mission', title: 'Define the mission', done: true }),
  Object.freeze({ id: 'sequence', title: 'Build the launch sequence', done: false }),
  Object.freeze({ id: 'crew', title: 'Share with the crew', done: false }),
]);

function copy(task) {
  return { ...task };
}

export function createTaskStore(seed = seedTasks) {
  const tasks = new Map();
  for (const task of seed) {
    if (typeof task.id !== 'string' || task.id === '' || tasks.has(task.id)) {
      throw new TypeError('Each task needs a unique, non-empty string id');
    }
    if (typeof task.title !== 'string' || task.title.trim() === '') {
      throw new TypeError(`Task ${task.id} needs a title`);
    }
    tasks.set(task.id, { id: task.id, title: task.title, done: task.done === true });
  }

  return {
    list() {
      return [...tasks.values()].map(copy);
    },

    get(id) {
      const task = tasks.get(id);
      return task ? copy(task) : undefined;
    },

    setDone(id, done) {
      if (typeof done !== 'boolean') {
        throw new TypeError('done must be a boolean');
      }
      const task = tasks.get(id);
      if (!task) {
        return undefined;
      }
      task.done = done;
      return copy(task);
    },

    complete(id) {
      return this.setDone(id, true);
    },

    progress() {
      const total = tasks.size;
      const done = [...tasks.values()].filter((task) => task.done).length;
      return { done, total };
    },
  };
}
