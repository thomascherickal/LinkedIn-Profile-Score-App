// parseRawProfile: section detection, routing of each line, and the assembled result.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadExpert } = require('./li-harness');

const { system } = loadExpert();
const profile = [
  'Jane Doe', 'AI Architect', 'https://jane.dev', '', 'Contact', 'https://x.io/a https://x.io/a', 'Top Skills', 'Python, Go',
  'Rust', 'has 12 digits', 'a'.repeat(45), 'shared by 3', 'Endorsements', '5 people', 'none', 'Honors & Awards', '2020',
  'March 2021', '2019 - 2020', 'May 2020 - June 2021', 'Page 1', 'Big Award', 'x', 'Languages', 'ignored', 'About',
  'I architected systems', 'Experience', 'Acme https://acme.io', 'Activity', 'My post', 'Publications', 'A paper',
  'Organizations', 'Education', 'Work History', 'Summary', 'Recommendations', 'Posts', 'Personal Info',
].join('\n');

test('empty input returns null', () => {
  assert.equal(system.parseRawProfile(''), null);
  assert.equal(system.parseRawProfile('   \n '), null);
  assert.equal(system.parseRawProfile(undefined), null);
});

test('a full profile is split into headline/about, skills, endorsements, links and posts', () => {
  const result = system.parseRawProfile(profile);
  assert.match(result.ha, /^Jane Doe\nAI Architect\nhttps:\/\/jane\.dev/);
  assert.equal(result.skills, 'Python, Rust');
  assert.match(result.ends, /5 skill endorsements registered\. Honors & Awards: Big Award\./);
  assert.equal(result.port, 'https://jane.dev, https://x.io/a, https://acme.io');
  assert.equal(result.arts, 'My post\nA paper');
  assert.ok(result.log.some((l) => l.startsWith("Detected Section: 'Honors & Awards' on line")));
  assert.ok(result.log.some((l) => l.startsWith("Closing sidebar parse target: encountered 'Languages'")));
  assert.match(result.log.at(-1), /^Extraction Summary:/);
});

test('every header alias is recognised', () => {
  const headers = ['Contact Info', 'Personal Details', 'Professional Summary', 'Profile', 'Employment History', 'Skills & Endorsements', 'Skills &amp; Endorsements', 'Articles & Activity', 'Honors-Awards', 'Awards', 'Honors-Prizes', 'Honors &amp; Awards', 'Certifications', 'Projects'];
  const result = system.parseRawProfile(['Name', ...headers].join('\n'));
  assert.equal(result.log.length, headers.length + 1);
});

test('after five headline lines the rest of the opening goes to the about text', () => {
  const result = system.parseRawProfile('1\n2\n3\n4\n5\n6\n7');
  assert.equal(result.ha, '1\n2\n3\n4\n5\n\n6\n7');
});

test('with no endorsements the experience text stands in, trimmed to 300 characters', () => {
  const result = system.parseRawProfile(`Experience\n${'e'.repeat(400)}`);
  assert.equal(result.ends.length, 300);
});

test('skills shorter than three characters are dropped and awards are capped at eight', () => {
  const awards = Array.from({ length: 12 }, (_, i) => `Award number ${i}`).join('\n');
  const result = system.parseRawProfile(`Skills\nab, abc\nHonors & Awards\n${awards}`);
  assert.equal(result.skills, 'abc');
  assert.equal(result.ends.split(', ').length, 8);
  assert.match(result.ends, /^ Honors & Awards:/);
});
