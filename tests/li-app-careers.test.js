// Page start-up and the career pickers: header list, section pickers, pills, filter and menus.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./li-harness');

const click = (el) => el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent('click', { bubbles: true }));
const check = (el, value) => { el.checked = value; el.dispatchEvent(new el.ownerDocument.defaultView.Event('change', { bubbles: true })); };

test('the page starts with 80 roles in four groups, a default pill and rendered results', async () => {
  const { $, $$ } = await openApp();
  assert.equal($$('#careersListContainer input').length, 80);
  assert.equal($$('#careersListContainer h4').length, 4);
  assert.match($('#selectedPillsWrapper').textContent, /AI\/ML Engineer/);
  assert.equal($('#scoreText').textContent, '0%');
  assert.equal($$('#blueprintsWrapper > div').length, 5);
  assert.ok($$('.section-career-picker').length > 0);
});

test('a data file that fails to load shows an alert instead of a half-built page', async () => {
  const { alerts } = await openApp({ files: { 'data/blueprints.json': null } });
  assert.match(alerts[0], /Could not start the app: Could not load data\/blueprints\.json \(404\)\./);
});

test('ticking and unticking roles updates the pills, and the last one cannot be removed', async () => {
  const { $, $$, alerts, run } = await openApp();
  const boxes = $$('#careersListContainer input');
  check(boxes[1], true);
  check(boxes[1], true);
  assert.equal($$('#selectedPillsWrapper > span').length, 2);
  check(boxes[1], false);
  assert.equal(run('selectedCareerKeys.length'), 1);
  check($$('#careersListContainer input').find((b) => b.checked), false);
  assert.equal(alerts.length, 1);
  assert.equal(run('selectedCareerKeys.length'), 1);
});

test('section pickers stay in sync with the header and show the selected titles', async () => {
  const { $, $$ } = await openApp();
  const mini = $('#menu-importer-section input[value="full_stack_dev"]');
  check(mini, true);
  assert.ok($$('#careersListContainer input').find((b) => b.value === 'full_stack_dev').checked);
  assert.match($('#text-importer-section').textContent, /Senior Full-Stack Developer/);
  check($('#menu-importer-section input[value="ai_ml_engineer"]'), false);
  check(mini, false);
  assert.equal($('#menu-importer-section input[value="full_stack_dev"]').checked, true);
});

test('pills can be removed with their button, except the last one', async () => {
  const { $, $$, alerts, run } = await openApp();
  check($$('#careersListContainer input')[1], true);
  run('removeCareerPill')(run('selectedCareerKeys[0]'));
  assert.equal(run('selectedCareerKeys.length'), 1);
  run('removeCareerPill')(run('selectedCareerKeys[0]'));
  assert.equal(alerts.length, 1);
  run('removeCareerPill')('not_a_role_key');
});

test('section menus open on their button and close on a click elsewhere', async () => {
  const { $, document } = await openApp();
  const button = (id) => $(`#menu-${id}`).previousElementSibling;
  const hidden = (id) => $(`#menu-${id}`).classList.contains('hidden');
  click(button('importer-section'));
  assert.equal(hidden('importer-section'), false);
  click($('#menu-importer-section'));
  assert.equal(hidden('importer-section'), false, 'a click inside the menu keeps it open');
  click(button('diagnostic-section'));
  assert.equal(hidden('importer-section'), true, 'opening another menu closes the first');
  click(button('diagnostic-section'));
  assert.equal(hidden('diagnostic-section'), true, 'the button toggles');
  click(button('diagnostic-section'));
  click(document.body);
  assert.equal(hidden('diagnostic-section'), true);
});
