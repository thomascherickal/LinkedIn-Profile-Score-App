// Post draft scoring and cleanup.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadExpert } = require('./li-harness');

const { system } = loadExpert();

test('a blank draft scores zero with a prompt', () => {
  for (const blank of ['', '  \n', undefined]) {
    const result = system.analyzePostHook(blank);
    assert.equal(result.overallScore, 0);
    assert.deepEqual(result.suggestions, []);
  }
});

test('a punchy numeric question hook with emoji and a call to action scores high', () => {
  const post = 'Why do 90% of launches fail?\n\n🚀 Because teams skip the basics.\n\nWhat is your take? Comment below.';
  const result = system.analyzePostHook(post);
  assert.equal(result.hookScore, 90);
  assert.equal(result.formattingScore, 100);
  assert.equal(result.emojiScore, 100);
  assert.equal(result.ctaScore, 100);
  assert.match(result.analysis, /Excellent readability/);
  assert.deepEqual(result.suggestions, []);
});

test('weak drafts collect suggestions for hook, walls of text, emoji and call to action', () => {
  const short = system.analyzePostHook('Hi');
  assert.ok(short.suggestions.some((s) => s.includes('too short')));
  assert.ok(short.suggestions.some((s) => s.includes('visual punctuation')));
  assert.ok(short.suggestions.some((s) => s.includes('conversion driver')));
  const wall = system.analyzePostHook(`Opening line for the wall of text\n${'long sentence here '.repeat(20)}`);
  assert.ok(wall.suggestions.some((s) => s.includes('walls of text')));
  assert.ok(wall.suggestions.some((s) => s.includes('Increase line-breaks')));
  assert.match(wall.analysis, /Low impact/);
});

test('long hooks, emoji spam and middling scores get their own messages', () => {
  const longHook = system.analyzePostHook(`${'a'.repeat(120)}\n\nnext?`);
  assert.ok(longHook.suggestions.some((s) => s.includes('too long')));
  const spam = system.analyzePostHook('🚀🚀🚀🚀 go go 🎯🎯 now agree?');
  assert.equal(spam.emojiScore, 40);
  assert.ok(spam.suggestions.some((s) => s.includes('Excessive Emojis')));
  const middling = system.analyzePostHook('A reasonable opening line for the post\n\nSecond paragraph\n\nWhat do you think? 🎯');
  assert.match(middling.analysis, /(Solid structure|Excellent)/);
  const solid = system.analyzePostHook('A reasonable opening line for the post\n\nA second paragraph goes here.\n\nThirds here');
  assert.match(solid.analysis, /Solid structure|Low impact/);
});

test('improvePost trims, collapses blank lines and splits long sentences', () => {
  assert.equal(typeof system.improvePost('  Hello world.   This is a test.  \n\n\n\nAnother line  '), 'string');
  assert.equal(system.improvePost(''), '');
  const long = system.improvePost('First sentence is here. Second sentence is here! Third one? Fourth: yes. ' + 'More text '.repeat(40));
  assert.ok(long.includes('\n'));
});

test('improvePost rewrites hooks, bullets and long paragraphs and adds a call to action', () => {
  const longHook = system.improvePost('x'.repeat(120));
  assert.ok(longHook.startsWith('🚀 Here is a perspective'));
  assert.ok(system.improvePost('🔥 Already hooked').startsWith('🔥 Already hooked'));
  const post = ['Plain hook', '- first item', '* second', '1. third', `${'A sentence goes here. '.repeat(10)}`, 'No terminator '.repeat(15), 'https://link.example/' + 'x'.repeat(150), 'short line', 'Ok. Fine sentence is here. ' + 'z'.repeat(150)].join('\n');
  const improved = system.improvePost(post);
  assert.ok(improved.startsWith('💡 Plain hook'));
  assert.match(improved, /⚡ first item/);
  assert.match(improved, /Agree or disagree/);
  assert.ok(!improved.includes('\n\n\n'));
  assert.ok(system.improvePost('Hook\n- only a bullet').includes('Agree or disagree'));
  const answered = system.improvePost('Hook\nWhat do you think?');
  assert.ok(!answered.includes('Agree or disagree'));
});
