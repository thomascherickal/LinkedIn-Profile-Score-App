// Career role gap analysis, role checklists and the plain-text roles database.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { loadExpert, dictionaries } = require('./li-harness');

const { system } = loadExpert();
const rolesText = readFileSync(join(__dirname, '..', 'roles_db.txt'), 'utf8');

const own = { roles: { r: { title: 'R', required: ['alpha', 'beta', 'gamma', 'delta'], legacy: ['old'], marketDescription: 'M' } } };

test('gap analysis scores matches, lists the missing skills and penalises legacy tags', () => {
  const sys = loadExpert(own).system;
  const clean = sys.runGapAnalysis('Alpha, beta', 'r');
  assert.deepEqual([clean.score, clean.roleTitle, clean.description], [50, 'R', 'M']);
  assert.deepEqual([clean.matching, clean.missing], [['alpha', 'beta'], ['gamma', 'delta']]);
  const diluted = sys.runGapAnalysis('alpha, beta, old school', 'r');
  assert.deepEqual([diluted.score, diluted.legacyToPrune], [42, ['old']]);
  assert.equal(sys.runGapAnalysis('', 'r').score, 0);
  assert.equal(sys.runGapAnalysis('old', 'r').score, 10);
});

test('an unknown role returns an empty analysis', () => {
  const result = system.runGapAnalysis('x', 'nope');
  assert.deepEqual([result.score, result.roleTitle, result.matching], [0, 'Unknown Role', []]);
});

test('every role has a checklist, and unknown roles have none', () => {
  Object.keys(dictionaries.roles).forEach((key) => {
    const items = system.getRoleSpecificChecklist(key);
    assert.ok(items.length > 0, key);
    assert.ok(items.every((i) => i.dimension.startsWith('Career Track: ') && i.weight > 0), key);
  });
  assert.deepEqual(system.getRoleSpecificChecklist('nope'), []);
});

test('the roles database parser reads titles, skills and weighted tasks', () => {
  const parsed = system.parseRolesDatabaseText(rolesText);
  assert.ok(Object.keys(parsed).length >= 80);
  const sample = [
    '# ROLE_START: demo', '## TITLE: Demo Role', '## MARKET_DESCRIPTION: Desc', '## REQUIRED_SKILLS: A, B, ,',
    '## LEGACY_SKILLS: X', '- Task: ignored before the heading | Weight: 3', '## ROADMAP_TASKS:', '- Task: Do one | Weight: 7',
    '- Task: Do two', '- Task:   ', '', 'stray line', '# ROLE_END', 'outside role', '# ROLE_END',
  ].join('\n');
  const demo = system.parseRolesDatabaseText(sample).demo;
  assert.deepEqual([demo.title, demo.required, demo.legacy], ['Demo Role', ['A', 'B'], ['X']]);
  assert.deepEqual(demo.customChecklist, [{ text: 'Do one', weight: 7 }, { text: 'Do two', weight: 10 }]);
  assert.deepEqual(system.parseRolesDatabaseText('# ROLE_START: open\n## TITLE: T'), {});
});

test('loading the database merges known roles, adds new ones and tolerates failures', async () => {
  const fresh = (fetchImpl) => {
    const { system: s, context } = loadExpert(JSON.parse(JSON.stringify(dictionaries)));
    context.fetch = fetchImpl;
    return s;
  };
  const merged = fresh(async () => ({ ok: true, text: async () => `${rolesText}\n# ROLE_START: brand_new\n## TITLE: New\n# ROLE_END` }));
  await merged.loadRolesDatabase();
  assert.equal(merged.dictionaries.roles.brand_new.title, 'New');
  const custom = merged.getRoleSpecificChecklist(Object.keys(merged.dictionaries.roles).find((k) => merged.dictionaries.roles[k].customChecklist?.length));
  assert.ok(custom.length > 0 && custom[0].dimension.startsWith('Career Track: '));
  const warn = console.warn;
  const log = console.log;
  console.warn = console.log = () => {};
  try {
    for (const impl of [async () => ({ ok: false }), async () => ({ ok: true, text: async () => '' }), async () => { throw new Error('offline'); }]) {
      const s = fresh(impl);
      await s.loadRolesDatabase();
      assert.equal(Object.keys(s.dictionaries.roles).length, 80);
    }
  } finally {
    console.warn = warn;
    console.log = log;
  }
});
