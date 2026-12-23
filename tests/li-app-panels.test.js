// Results, headlines, post workspace, gap check, checklist and saved sessions.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./li-harness');

const STRONG = `${'I architected and scaled AI and LLM platforms for enterprise teams. '.repeat(12)}Reach out via https://me.io`;
const click = (el) => el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent('click', { bubbles: true }));

test('the score ring, verdict tiers and dimension cards follow the profile', async () => {
  const { $, $$, input, charts, run } = await openApp();
  input('headlineAbout', STRONG);
  assert.equal($$('#dimensionBreakdown > div').length, 5);
  assert.ok(charts.length >= 2 && charts.at(-2).destroyed);
  assert.equal($('#verdictHeadline').textContent, $('#scoreLabel').textContent);
  const seen = new Set();
  [95, 80, 65, 45, 5].forEach((score) => {
    run('displayDiagnosticResults')(score, []);
    seen.add($('#scoreLabel').textContent);
  });
  assert.equal(seen.size, 5);
});

test('headline options, clipboard copy and the passive word audit', async () => {
  const { $, $$, input, window } = await openApp();
  assert.match($('#generatedHeadlinesWrapper').textContent, /will output dynamically/);
  assert.match($('#highlightedBioResult').textContent, /Type summary narrative/);
  input('liveBioInput', 'I managed the team and helped customers.');
  assert.equal($$('#generatedHeadlinesWrapper > div').length, 8);
  assert.match($('#highlightedBioResult').innerHTML, /Detected 2 Legacy/);
  input('liveBioInput', 'I architected systems.');
  assert.match($('#highlightedBioResult').textContent, /Perfect/);
  const copied = [];
  Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async (t) => copied.push(t) }, configurable: true });
  window.setTimeout = (fn) => fn();
  const button = $('#generatedHeadlinesWrapper button');
  click(button);
  click($$('#generatedHeadlinesWrapper button')[1]);
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(copied.length, 2);
  assert.equal(button.innerText, button.innerText.replace('✓ Copied!', 'Copy'));
});

test('post workspace: blueprints, analysis messages and the formatter', async () => {
  const { $, $$, input, alerts, run } = await openApp();
  assert.match($('#postFeedbackDetails').textContent, /Draft post to activate/);
  click($$('#blueprintsWrapper > div')[0]);
  assert.match($('#postDraftInput').value, /Unpopular opinion/);
  input('postDraftInput', 'Why do 90% of launches fail?\n\n🚀 Because teams skip basics.\n\nThoughts? Comment below.');
  assert.match($('#postFeedbackDetails').textContent, /Draft Evaluation: High Quality/);
  input('postDraftInput', '');
  run('improvePostFormat')();
  assert.match(alerts[0], /Provide a post draft/);
  input('postDraftInput', 'Plain hook line\n- item');
  run('improvePostFormat')();
  assert.match($('#postDraftInput').value, /^💡 Plain hook line/);
});

test('gap check shows gauges and skill tags, and clicking a tag edits the list', async () => {
  const { $, $$, input, run } = await openApp();
  assert.match($('#matchSkillsWrapper').textContent, /No alignments found/);
  assert.equal($$('#selectedCareersGaugesContainer > div').length, 1);
  input('skillsList', 'LLM, PyTorch, Excel');
  assert.match($('#matchSkillsWrapper').textContent, /LLM/);
  assert.ok($$('#missingSkillsWrapper button').length > 0);
  assert.match($('#legacySkillsWrapper').textContent, /Excel/);
  click($('#missingSkillsWrapper button'));
  assert.ok($('#skillsList').value.split(',').length >= 4);
  const before = $('#skillsList').value;
  run('addSkillFromGap')(before.split(',')[0].toUpperCase());
  assert.equal($('#skillsList').value, before);
  click($('#legacySkillsWrapper button'));
  assert.ok(!/Excel/.test($('#skillsList').value));
  assert.match($('#legacySkillsWrapper').textContent, /no dilution/);
  const required = require('./li-harness').dictionaries.roles.ai_ml_engineer.required;
  input('skillsList', required.join(', '));
  assert.match($('#missingSkillsWrapper').textContent, /Perfect target alignment/);
  input('skillsList', '');
  run('addSkillFromGap')('Rust');
  assert.equal($('#skillsList').value, 'Rust');
});

test('gauge labels cover excellent, moderate and mismatch scores', async () => {
  const { run } = await openApp();
  const label = run('matchLabelFor');
  assert.deepEqual([label(90).text, label(60).text, label(10).text], ['Excellent Match', 'Moderate Match', 'Mismatch']);
});
