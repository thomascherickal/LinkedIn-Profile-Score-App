// Test helpers: the expert system on its own, and the whole page in jsdom with stubbed CDN libraries.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');

const root = join(__dirname, '..');
const read = (file) => readFileSync(join(root, file), 'utf8');
const scripts = [...read('index.html').matchAll(/<script src="((?:expert|app)\/[^"]+)"/g)].map((m) => m[1]);
const compiled = scripts.map((file) => new vm.Script(read(file), { filename: join(root, file) }));
const dictionaries = JSON.parse(read('data/dictionaries.json'));
const html = read('index.html').replace(/<script[\s\S]*?<\/script>/g, '');

const async_free = (target, name) => (...args) => {
  const result = target[name](...args);
  return result === undefined || typeof result?.then === 'function' ? result : JSON.parse(JSON.stringify(result));
};

/** The expert system with the real dictionaries, without a page. */
function loadExpert(custom = dictionaries) {
  const context = vm.createContext({ window: {}, console, fetch: () => { throw new Error('no network'); } });
  compiled.filter((_, i) => scripts[i].startsWith('expert/')).forEach((s) => s.runInContext(context));
  const inner = new context.window.LinkedInExpertSystem(custom);
  // Results come from another realm, so round-trip them through JSON to compare with plain values.
  const system = new Proxy(inner, { get: (target, name) => (typeof target[name] === 'function'
    ? async_free(target, name) : target[name]) });
  return { system, context };
}

/** Opens the page. `files` maps a fetched path to its body; */
async function openApp({ files = {}, storage = {} } = {}) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://localhost/' });
  const { window } = dom;
  const proto = window.HTMLElement.prototype;
  Object.defineProperty(proto, 'innerText', { get() { return this.textContent; }, set(v) { this.textContent = v; }, configurable: true });
  window.Element.prototype.scrollIntoView = function scrollIntoView() { this.scrolled = (this.scrolled || 0) + 1; };
  window.HTMLCanvasElement.prototype.getContext = () => ({ createLinearGradient: () => ({ addColorStop() {} }) });
  const alerts = [];
  const charts = [];
  window.alert = (message) => alerts.push(message);
  window.Chart = class { constructor(ctx, config) { this.config = config; charts.push(this); } destroy() { this.destroyed = true; } };
  window.pdfjsLib = { GlobalWorkerOptions: {} };
  Object.entries(storage).forEach(([key, value]) => window.localStorage.setItem(key, value));
  const served = { 'data/dictionaries.json': JSON.stringify(dictionaries), 'data/blueprints.json': read('data/blueprints.json'), 'roles_db.txt': read('roles_db.txt'), ...files };
  window.fetch = async (path) => {
    const body = served[path];
    return { ok: body != null, status: body == null ? 404 : 200, json: async () => JSON.parse(body), text: async () => body };
  };
  const context = dom.getInternalVMContext();
  compiled.forEach((script) => script.runInContext(context));
  await new Promise((resolve) => window.setTimeout(resolve, 60)); // jsdom fires the load event itself
  const $ = (selector) => window.document.querySelector(selector);
  const $$ = (selector) => [...window.document.querySelectorAll(selector)];
  const run = (code) => vm.runInContext(code, context);
  const input = (id, value) => { $(`#${id}`).value = value; $(`#${id}`).dispatchEvent(new window.Event('input', { bubbles: true })); };
  return { window, document: window.document, $, $$, run, alerts, charts, input };
}

module.exports = { loadExpert, openApp, dictionaries };
