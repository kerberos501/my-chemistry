// Every working model in the book, by lesson, and the file it lives in.
// A model's code is downloaded only when its lesson is opened, not with every page.
// A lesson without an entry shows the description of its planned model.
// test/models.test.mjs checks that this list matches what each file actually provides.

export const FILES = {
  'model-1-1': () => import('./model-1-1.js').then(m => ({ '1.1': m.mountModel })),
  'model-u1a': () => import('./model-u1a.js').then(m => m.default),
  'model-u1b': () => import('./model-u1b.js').then(m => m.default),
  'model-u2a': () => import('./model-u2a.js').then(m => m.default),
  'model-u2b': () => import('./model-u2b.js').then(m => m.default),
  'model-u3a': () => import('./model-u3a.js').then(m => m.default),
  'model-u3b': () => import('./model-u3b.js').then(m => m.default),
  'model-u4a': () => import('./model-u4a.js').then(m => m.default),
  'model-u4b': () => import('./model-u4b.js').then(m => m.default),
  'model-u4c': () => import('./model-u4c.js').then(m => m.default),
  'model-u4d': () => import('./model-u4d.js').then(m => m.default),
  'model-u4e': () => import('./model-u4e.js').then(m => m.default),
  'model-u4f': () => import('./model-u4f.js').then(m => m.default),
  'model-u4g': () => import('./model-u4g.js').then(m => m.default),
  'model-u5a': () => import('./model-u5a.js').then(m => m.default),
  'model-u5b': () => import('./model-u5b.js').then(m => m.default),
  'model-u5c': () => import('./model-u5c.js').then(m => m.default),
  'model-u6a': () => import('./model-u6a.js').then(m => m.default),
  'model-u6b': () => import('./model-u6b.js').then(m => m.default),
  'model-u6c': () => import('./model-u6c.js').then(m => m.default),
  'model-u6d': () => import('./model-u6d.js').then(m => m.default),
  'model-u6e': () => import('./model-u6e.js').then(m => m.default),
  'model-u7a': () => import('./model-u7a.js').then(m => m.default),
  'model-u7b': () => import('./model-u7b.js').then(m => m.default),
  'model-u7c': () => import('./model-u7c.js').then(m => m.default),
  'model-u8a': () => import('./model-u8a.js').then(m => m.default),
  'model-u8b': () => import('./model-u8b.js').then(m => m.default),
  'model-u8c': () => import('./model-u8c.js').then(m => m.default),
  'model-u8d': () => import('./model-u8d.js').then(m => m.default),
  'model-u8e': () => import('./model-u8e.js').then(m => m.default),
  'model-u9a': () => import('./model-u9a.js').then(m => m.default),
  'model-u10a': () => import('./model-u10a.js').then(m => m.default),
  'model-u11a': () => import('./model-u11a.js').then(m => m.default),
  'model-u11b': () => import('./model-u11b.js').then(m => m.default),
  'model-u11c': () => import('./model-u11c.js').then(m => m.default),
};

const lessons = (file, ids) => Object.fromEntries(ids.map(id => [id, file]));

/** The lessons that have a built model, and the file each one is in. */
export const BUILT = {
  ...lessons('model-1-1', ['1.1']),
  ...lessons('model-u1a', ['1.2', '1.3', '1.4', '1.5', '1.6', '1.7']),
  ...lessons('model-u1b', ['1.8', '1.9', '1.10', '1.11', '1.12', '1.13']),
  ...lessons('model-u2a', ['2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7']),
  ...lessons('model-u2b', ['2.8', '2.9', '2.10', '2.11', '2.12', '2.13', '2.14']),
  ...lessons('model-u3a', ['3.1', '3.2', '3.3', '3.4', '3.5', '3.6', '3.7']),
  ...lessons('model-u3b', ['3.8', '3.9', '3.10', '3.11', '3.12', '3.13', '3.14']),
  ...lessons('model-u4e', ['4.1']),
  ...lessons('model-u4c', ['4.2', '4.3', '4.4']),
  ...lessons('model-u4d', ['4.5', '4.6']),
  ...lessons('model-u4f', ['4.7']),
  ...lessons('model-u4g', ['4.10']),
  ...lessons('model-u4b', ['4.8', '4.9']),
  ...lessons('model-u4a', ['4.11', '4.12', '4.13', '4.14', '4.15', '4.16']),
  ...lessons('model-u5a', ['5.1', '5.2', '5.3']),
  ...lessons('model-u5b', ['5.4', '5.5', '5.6']),
  ...lessons('model-u5c', ['5.7', '5.8', '5.9']),
  ...lessons('model-u6a', ['6.1', '6.2', '6.5']),
  ...lessons('model-u6b', ['6.3', '6.4']),
  ...lessons('model-u6c', ['6.7', '6.8']),
  ...lessons('model-u6d', ['6.9']),
  ...lessons('model-u6e', ['6.10', '6.11', '6.12']),
  ...lessons('model-u7a', ['7.1', '7.3']),
  ...lessons('model-u7b', ['7.2', '7.4', '7.6']),
  ...lessons('model-u7c', ['7.5']),
  ...lessons('model-u8a', ['8.1']),
  ...lessons('model-u8b', ['8.2']),
  ...lessons('model-u8c', ['8.3', '8.4']),
  ...lessons('model-u8d', ['8.5']),
  ...lessons('model-u8e', ['8.6']),
  ...lessons('model-u9a', ['9.1', '9.2', '9.3']),
  ...lessons('model-u10a', ['10.1', '10.2', '10.3']),
  ...lessons('model-u11a', ['11.1', '11.2']),
  ...lessons('model-u11b', ['11.3', '11.4', '11.5', '11.6']),
  ...lessons('model-u11c', ['11.7', '11.8', '11.9']),
};

/** The function that draws a lesson's model, or null if it has none. Each file is fetched once. */
export async function loadModel(id) {
  const file = BUILT[id];
  return file ? (await FILES[file]())[id] ?? null : null;
}
