// Importer handlers (drag and drop, file picker, live typing), navigation and local storage.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./li-harness');

const fire = (el, type, extra = {}) => {
  const event = Object.assign(new el.ownerDocument.defaultView.Event(type, { bubbles: true, cancelable: true }), extra);
  el.dispatchEvent(event);
  return event;
};

test('drag events highlight the drop zone and only PDFs are parsed', async () => {
  const { $, run } = await openApp();
  run('window.parsePDFFile = (f) => (globalThis.__parsed = [...(globalThis.__parsed || []), f.name])');
  run('parsePDFFile = window.parsePDFFile');
  const dump = $('#rawProfileDump');
  fire(dump, 'dragenter');
  assert.ok($('#dropZone').classList.contains('dragover'));
  assert.equal(fire(dump, 'dragover').defaultPrevented, true);
  fire(dump, 'dragleave');
  assert.equal($('#dropZone').classList.contains('dragover'), false);
  fire(dump, 'drop', { dataTransfer: { files: [{ name: 'a.PDF', type: '' }] } });
  fire(dump, 'drop', { dataTransfer: { files: [{ name: 'b.txt', type: 'application/pdf' }] } });
  fire(dump, 'drop', { dataTransfer: { files: [{ name: 'c.txt', type: 'text/plain' }] } });
  fire(dump, 'drop', { dataTransfer: { files: [] } });
  Object.defineProperty($('#pdfFileInput'), 'files', { value: [{ name: 'd.pdf' }], configurable: true });
  fire($('#pdfFileInput'), 'change');
  Object.defineProperty($('#pdfFileInput'), 'files', { value: [], configurable: true });
  fire($('#pdfFileInput'), 'change');
  assert.deepEqual([...run('globalThis.__parsed')], ['a.PDF', 'b.txt', 'd.pdf']);
});

test('typing keeps the two bio boxes in step, recalculates and saves the session', async () => {
  const { $, input, window } = await openApp();
  input('headlineAbout', 'I architected AI platforms. Reach out anytime. '.repeat(15));
  assert.equal($('#liveBioInput').value, $('#headlineAbout').value);
  input('liveBioInput', 'Changed from the other box');
  assert.equal($('#headlineAbout').value, 'Changed from the other box');
  input('skillsList', 'Python, LLM');
  input('postDraftInput', 'Why do 90% fail?');
  const saved = JSON.parse(window.localStorage.getItem('authority_suite_session_v4'));
  assert.equal(saved.skills, 'Python, LLM');
  assert.notEqual($('#scoreText').textContent, '0%');
});

test('an empty profile shows the waiting state again', async () => {
  const { $, input } = await openApp();
  input('headlineAbout', 'Some text here');
  input('headlineAbout', '  ');
  assert.equal($('#scoreLabel').textContent, 'AWAITING DATA');
  assert.equal($('#scoreText').textContent, '0%');
});

test('scrolling highlights the section nearest the top, and the nav buttons scroll', async () => {
  const { $, $$, window, run } = await openApp();
  const sections = $$('.section-panel');
  sections.forEach((s, i) => { s.getBoundingClientRect = () => ({ top: i === 2 ? 120 : 900 + i, bottom: i === 1 ? 100 : 1000 }); });
  window.dispatchEvent(new window.Event('scroll'));
  assert.equal($$('.tab-btn.active').length, 1);
  assert.equal($$('.tab-btn.active')[0].id, `nav-${sections[2].id}`);
  run('scrollToSection')('gaps-section');
  assert.equal($('#gaps-section').scrolled, 1);
  assert.equal($$('.tab-btn.active')[0].id, 'nav-gaps-section');
  run('scrollToSection')('missing-section');
});
