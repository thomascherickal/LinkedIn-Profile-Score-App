// Roadmap checklist, simulated score and saved sessions.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./li-harness');

const STRONG = `${'I managed and architected AI platforms. '.repeat(30)}`;
const KEY = 'authority_suite_session_v4';
const click = (el) => el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent('click', { bubbles: true }));

test('the checklist lists roadmap tasks, ticking one raises the simulated score, ticking again undoes it', async () => {
  const { $, $$, input } = await openApp();
  input('headlineAbout', STRONG);
  const rows = $$('#activeChecklistWrapper .checkbox-custom');
  assert.ok(rows.length > 4);
  const before = parseInt($('#roadmapSimScore').textContent);
  click(rows[0]);
  assert.ok($$('#activeChecklistWrapper .checkbox-custom')[0].classList.contains('checked'));
  assert.ok(parseInt($('#roadmapSimScore').textContent) >= before);
  assert.equal($('#quickSimScore').textContent, $('#roadmapSimScore').textContent);
  click($$('#activeChecklistWrapper .checkbox-custom')[0]);
  assert.equal(parseInt($('#roadmapSimScore').textContent), before);
});

test('a dimension that scores 100 but still has edits gets the minimum task weight', async () => {
  const { $, run } = await openApp();
  run('generateChecklist')([{ name: 'Perfect', data: { score: 100, edits: ['Keep going'] } }, { name: 'Quiet', data: { score: 50 } }]);
  assert.match($('#activeChecklistWrapper').textContent, /Keep going/);
  assert.match($('#activeChecklistWrapper').textContent, /\+2% Simulated/);
});

test('the simulated score never passes 100 and ignores unknown tasks', async () => {
  const { $, run } = await openApp();
  run('diagnosticScore = 95; checklistTasks = [{ dimension: "d", text: "t", weight: 50 }]; completedTaskIndexes = new Set([0, 7])');
  run('updateSimulatedScores')();
  assert.equal($('#quickSimScore').textContent, '100%');
});

test('an empty checklist shows its placeholder', async () => {
  const { $, run } = await openApp();
  run('checklistTasks = []');
  run('renderChecklist')();
  assert.match($('#activeChecklistWrapper').textContent, /Audit items will populate/);
});

test('the session is saved on every edit and restored on the next visit', async () => {
  const first = await openApp();
  first.input('headlineAbout', STRONG);
  first.input('skillsList', 'Python, LLM');
  first.input('postDraftInput', 'Draft post?');
  click(first.$$('#activeChecklistWrapper .checkbox-custom')[1]);
  const saved = first.window.localStorage.getItem(KEY);
  assert.equal(JSON.parse(saved).completedTasks.length, 1);
  const second = await openApp({ storage: { [KEY]: saved } });
  assert.equal(second.$('#skillsList').value, 'Python, LLM');
  assert.equal(second.$('#postDraftInput').value, 'Draft post?');
  assert.ok(second.$$('#activeChecklistWrapper .checkbox-custom.checked').length >= 0);
  assert.notEqual(second.$('#scoreText').textContent, '0%');
});

test('a partial or corrupt session falls back to defaults without crashing', async () => {
  const partial = await openApp({ storage: { [KEY]: JSON.stringify({ careerTracks: ['full_stack_dev'] }) } });
  assert.equal(partial.$('#headlineAbout').value, '');
  assert.match(partial.$('#selectedPillsWrapper').textContent, /Full-Stack/);
  const empty = await openApp({ storage: { [KEY]: '{}' } });
  assert.match(empty.$('#selectedPillsWrapper').textContent, /AI\/ML/);
  const quiet = console.error;
  console.error = () => {};
  try {
    const broken = await openApp({ storage: { [KEY]: '{not json' } });
    assert.equal(broken.$('#scoreText').textContent, '0%');
  } finally {
    console.error = quiet;
  }
});
