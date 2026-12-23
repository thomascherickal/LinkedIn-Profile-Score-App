// Identity, skills, social proof, portfolio, thought leadership, headlines and the diagnostic runner.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadExpert } = require('./li-harness');

const { system } = loadExpert();
const long = (extra) => `${extra} ${'word '.repeat(130)}`;

test('identity: blank input scores zero with a rewrite hint', () => {
  const result = system.analyzeIdentity('  ');
  assert.equal(result.score, 0);
  assert.equal(result.edits.length, 1);
  assert.equal(system.analyzeIdentity(undefined).score, 0);
});

test('identity: length tiers, keywords, verbs and call to action', () => {
  const strong = system.analyzeIdentity(long('I architected AI and LLM platforms. Reach out via http://x.io'));
  assert.equal(strong.score, 100);
  assert.deepEqual(strong.edits, []);
  const passive = system.analyzeIdentity(`${'x'.repeat(350)} I managed things and was responsible for work`);
  assert.ok(passive.edits.some((e) => e.includes('Replace the weak phrase')));
  assert.ok(passive.edits.some((e) => e.includes('Expand your About')));
  const neutral = system.analyzeIdentity('Short neutral text');
  assert.ok(neutral.edits.some((e) => e.includes('too short')));
  assert.ok(neutral.edits.some((e) => e.includes('Audit your achievements')));
  assert.ok(neutral.edits.some((e) => e.includes('Call To Action')));
});

test('skills: blank, sparse, medium and rich lists, with legacy and futuristic tags', () => {
  assert.equal(system.analyzeSkills('').score, 0);
  const sparse = system.analyzeSkills('Excel, Teamwork');
  assert.ok(sparse.score < 30);
  assert.ok(sparse.edits.some((e) => e.includes('Remove the legacy skill')));
  assert.ok(sparse.edits.some((e) => e.includes("lacks 'Tier-1'")));
  const medium = system.analyzeSkills(Array.from({ length: 12 }, (_, i) => `Skill${i}`).join(', ') + ', LLM');
  assert.equal(medium.score, 70);
  assert.ok(medium.edits.some((e) => e.includes('Ensure your top 3 pinned')));
  assert.equal(system.analyzeSkills(Array.from({ length: 25 }, (_, i) => `Skill${i}`).join(', ')).score, 100);
});

test('social proof, portfolio and articles scale with what is supplied', () => {
  for (const method of ['analyzeSocialProof', 'analyzePortfolio', 'analyzeArticles']) {
    const blank = system[method]('');
    assert.ok(blank.score <= 20, method);
    assert.ok(blank.edits.length > 0, method);
    assert.equal(system[method](undefined).score, blank.score);
  }
  const samples = ['120 skill endorsements registered.', '3 recommendations', 'https://a.io, https://b.io, https://c.io, https://d.io', 'https://github.com/me', 'Article one\nArticle two\nArticle three\nArticle four', 'one post', 'x'.repeat(900), 'Honors & Awards: Big Award.'];
  for (const method of ['analyzeSocialProof', 'analyzePortfolio', 'analyzeArticles']) {
    const scores = samples.map((s) => system[method](s).score);
    assert.ok(new Set(scores).size > 1, `${method} varies: ${scores}`);
  }
});

test('social proof praises high scores with or without awards', () => {
  const plain = system.analyzeSocialProof('90 skill endorsements registered.');
  const awarded = system.analyzeSocialProof('90 skill endorsements registered. Honors & Awards: Big.');
  assert.ok(plain.score >= 80 && awarded.score >= 80);
  assert.ok(awarded.analysis.includes('Honors & Awards') && !plain.analysis.includes('Honors & Awards'));
});

test('headline options use the first three skills and pick a role from the headline', () => {
  const roles = [['Senior Engineer', 'AI & Product Engineer'], ['Product guru', 'Product Leader'], ['Consultant', 'Strategy Consultant'], ['Manager', 'Product Lead'], ['Founder', 'Tech Founder & Builder'], ['Poet', 'Expert Architect'], ['', 'Expert Architect']];
  roles.forEach(([headline, role]) => assert.ok(system.generateHeadlineOptions(headline, 'bio', 'A, B, C')[0].headline.includes(role), headline));
  const options = system.generateHeadlineOptions('x', 'bio', 'A, B, C');
  assert.equal(options.length, 8);
  assert.ok(options[2].headline.includes('A, B, C'));
  assert.ok(system.generateHeadlineOptions('x', 'bio', '')[0].headline.includes('Modern Technologies'));
});

test('runDiagnostic returns the five dimensions in order', () => {
  const dims = system.runDiagnostic({ ha: 'a', skills: 'b', ends: 'c', port: 'd', arts: 'e' });
  assert.deepEqual(dims.map((d) => d.name), ['Identity & Narrative', 'Skill Architecture', 'Social Proof Engine', 'Proof of Work (Portfolio)', 'Thought Leadership']);
});
