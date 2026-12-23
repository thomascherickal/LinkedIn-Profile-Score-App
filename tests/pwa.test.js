// Checks that the app is an installable, offline-capable PWA. Run with: node --test tests/
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const root = join(__dirname, '..');
const read = (file) => readFileSync(join(root, file), 'utf8');

/** Runs sw.js in a sandbox with fake caches and fetch, and returns its event handlers. */
function loadWorker(fetchImpl) {
  const store = new Map();
  const key = (req) => String(req.url ?? req).replace(/^\.\//, '');
  const cache = { addAll: async (list) => list.forEach((u) => store.set(key(u), `shell:${key(u)}`)), put: async (req, res) => store.set(key(req), res), match: async (req) => store.get(key(req)) };
  const handlers = {};
  const self = { location: { origin: 'https://app.test' }, skipWaiting: () => (self.skipped = true), clients: { claim: () => (self.claimed = true) }, addEventListener: (type, fn) => (handlers[type] = fn) };
  const caches = { open: async () => cache, keys: async () => ['old', 'current'], delete: async (key) => (self.deleted = key) };
  vm.runInNewContext(read('sw.js'), { self, caches, fetch: fetchImpl, URL, Response: { error: () => 'error' }, Promise }, { filename: join(root, 'sw.js') });
  const fire = async (type, request) => {
    let result;
    handlers[type]({ request, waitUntil: (p) => (result = p), respondWith: (p) => (result = p) });
    return result;
  };
  return { fire, self, store };
}
const ok = (body) => ({ ok: true, type: 'basic', body, clone() { return this; } });

test('index.html links the manifest, theme colour, icons and the worker', () => {
  const html = read('index.html');
  for (const tag of ['rel="manifest"', 'name="theme-color"', 'rel="apple-touch-icon"', 'src="pwa-register.js"']) assert.ok(html.includes(tag), tag);
});

test('the manifest is installable and its icons exist', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.name && manifest.short_name && manifest.start_url);
  for (const size of ['192x192', '512x512']) assert.ok(manifest.icons.some((i) => i.sizes === size), size);
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'));
  for (const icon of manifest.icons) assert.ok(existsSync(join(root, icon.src)), icon.src);
});

test('every file the worker precaches exists', () => {
  const shell = JSON.parse(/const SHELL = (\[.*\]);/.exec(read('sw.js'))[1]);
  for (const file of shell.filter((f) => f !== './')) assert.ok(existsSync(join(root, file)), file);
});

test('install precaches the shell and activate clears old caches', async () => {
  const { fire, self, store } = loadWorker(async () => ok('x'));
  await fire('install');
  assert.ok(self.skipped && store.has('index.html'));
  await fire('activate');
  assert.equal(self.deleted, 'current');
  assert.ok(self.claimed);
});

test('pages load fresh online and from the cache offline', async () => {
  let online = true;
  const { fire } = loadWorker(async () => (online ? ok('fresh') : Promise.reject(new Error('offline'))));
  const page = { url: 'https://app.test/', method: 'GET', mode: 'navigate' };
  assert.equal((await fire('fetch', page)).body, 'fresh');
  online = false;
  assert.equal((await fire('fetch', page)).body, 'fresh');
  await fire('install');
  assert.equal(await fire('fetch', { ...page, url: 'https://app.test/other' }), 'shell:index.html');
  assert.equal(await loadWorker(() => Promise.reject(new Error('x'))).fire('fetch', page), 'error');
  assert.equal((await loadWorker(async () => ({ ok: false })).fire('fetch', page)).ok, false);
});

test('assets are served stale-while-revalidate; API calls and POSTs pass through', async () => {
  const { fire } = loadWorker(async () => ok('asset'));
  const asset = { url: 'https://fonts.gstatic.com/a.woff2', method: 'GET', mode: 'cors' };
  assert.equal((await fire('fetch', asset)).body, 'asset');
  assert.equal((await fire('fetch', asset)).body, 'asset');
  assert.equal(await fire('fetch', { url: 'https://api.example.com/v1', method: 'GET', mode: 'cors' }), undefined);
  assert.equal(await fire('fetch', { url: 'https://app.test/x', method: 'POST', mode: 'cors' }), undefined);
  const offline = loadWorker(() => Promise.reject(new Error('x')));
  assert.equal(await offline.fire('fetch', { url: 'https://app.test/y.js', method: 'GET', mode: 'no-cors' }), 'error');
  assert.equal((await loadWorker(async () => ({ ok: false, type: 'basic' })).fire('fetch', asset)).ok, false);
});

test('pwa-register.js registers sw.js when supported', () => {
  const calls = [];
  const navigator = { serviceWorker: { register: (url) => (calls.push(url), Promise.resolve()) } };
  const window = { addEventListener: (_type, fn) => fn() };
  vm.runInNewContext(read('pwa-register.js'), { navigator, window }, { filename: join(root, 'pwa-register.js') });
  vm.runInNewContext(read('pwa-register.js'), { navigator: {}, window }, { filename: join(root, 'pwa-register.js') });
  assert.deepEqual(calls, ['sw.js']);
  const failing = { serviceWorker: { register: () => Promise.reject(new Error('blocked')) } };
  assert.doesNotThrow(() => vm.runInNewContext(read('pwa-register.js'), { navigator: failing, window }, { filename: join(root, 'pwa-register.js') }));
});
