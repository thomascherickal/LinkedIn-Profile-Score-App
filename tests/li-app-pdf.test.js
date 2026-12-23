// PDF import: text reconstruction, two-column pages, file readers, and every failure message.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./li-harness');

const item = (str, x, y) => ({ str, transform: [1, 0, 0, 1, x, y] });
const wait = (ms = 20) => new Promise((resolve) => setTimeout(resolve, ms));
const page = (items) => ({ getTextContent: async () => ({ items }) });
const BODY = ['Jane Doe', 'AI Architect building agentic systems', 'About', 'I architected platforms at scale for years'];

async function withPdf(pages, { rejectLoad, readerError } = {}) {
  const app = await openApp();
  const { window } = app;
  window.pdfjsLib.getDocument = () => ({ promise: rejectLoad ? Promise.reject(new Error('bad pdf')) : Promise.resolve({ numPages: pages.length, getPage: async (n) => pages[n - 1] }) });
  window.FileReader = class { readAsArrayBuffer() { (readerError ? this.onerror : () => this.onload({ target: { result: new ArrayBuffer(4) } }))(); } };
  return app;
}

test('reconstructTextWithLines orders items into lines and ignores blanks', async () => {
  const { run } = await openApp();
  const fn = run('reconstructTextWithLines');
  assert.equal(fn([]), '');
  assert.equal(fn(null), '');
  const items = [item('world', 50, 100), item('Second', 10, 80), item('hello', 10, 101), item(' ', 5, 100), { str: '', transform: [1, 0, 0, 1, 0, 0] }, item('line', 90, 80)];
  assert.equal(fn(items), 'hello world\nSecond line');
});

test('a two-column PDF fills the importer fields, logs the heuristics and scrolls to the results', async () => {
  const left = [item('Contact', 10, 700), item('Top Skills', 10, 650), item('Python, LLM', 10, 630), item('Honors & Awards', 10, 500)];
  const right = BODY.map((text, i) => item(text, 250, 700 - i * 20));
  const { $, window, alerts } = await withPdf([page([...left, ...right]), page([item('Right side Education words', 300, 10), item('Page two text goes on and on and on', 250, 600)]), page([item('No sidebar here at all', 250, 100)]), page([{ str: 'x' }, item(undefined, 400, 10), item('Education', 20, 700), item('Languages', 20, 700), item('English', 20, 680)])]);
  const picker = window.document.getElementById('pdfFileInput');
  Object.defineProperty(picker, 'files', { value: [{}] });
  picker.dispatchEvent(new window.Event('change'));
  await wait();
  assert.match($('#headlineAbout').value, /Jane Doe/);
  assert.match($('#skillsList').value, /Python/);
  assert.match($('#parserFeedbackLog').innerHTML, /Pages: 4/);
  assert.match($('#parserFeedbackLog').innerHTML, /Heuristic: Detected Section/);
  assert.match(alerts.at(-1), /^Success!/);
  assert.equal($('#diagnostic-section').scrolled, 1);
  assert.equal($('#pdfLoadingSpinner').classList.contains('hidden'), true);
});

test('a PDF with too little text, a load failure, a page failure and a read failure each explain themselves', async () => {
  const quiet = console.error;
  console.error = () => {};
  try {
    const sparse = await withPdf([page([item('tiny', 250, 100)])]);
    sparse.run('parsePDFFile')({});
    await wait();
    assert.match(sparse.alerts.at(-1), /Text extraction failed/);
    const broken = await withPdf([], { rejectLoad: true });
    broken.run('parsePDFFile')({});
    await wait();
    assert.match(broken.alerts.at(-1), /failed to load PDF buffer: bad pdf/);
    const failing = await withPdf([{ getTextContent: async () => { throw new Error('boom'); } }]);
    failing.run('parsePDFFile')({});
    await wait();
    assert.match(failing.alerts.at(-1), /Error parsing PDF page items: boom/);
    const unreadable = await withPdf([], { readerError: true });
    unreadable.run('parsePDFFile')({});
    assert.match(unreadable.alerts.at(-1), /Error reading PDF file/);
    assert.equal(unreadable.$('#pdfLoadingSpinner').classList.contains('hidden'), true);
    unreadable.run('parsePDFFile')(null);
    assert.equal(unreadable.alerts.length, 1);
  } finally {
    console.error = quiet;
  }
});
