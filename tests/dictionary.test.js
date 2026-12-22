'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Dict = require('../src/engines/dictionary.js');

test('Dictionary returns custom, built-in, and phonetic suggestions', () => {
  const custom = { bangla: 'বাঙলা', banglaboi: 'বাংলা বই' };
  const results = Dict.getSuggestions('bangla', custom, 'বাংলা', 5);
  assert.ok(results.length >= 2);
  assert.equal(results[0].word, 'বাঙলা');
  assert.equal(results[0].source, 'custom');
  assert.ok(results.some((r) => r.word === 'বাংলা'));
});

test('Dictionary respects limit parameter', () => {
  const results = Dict.getSuggestions('ba', {}, 'বা', 3);
  assert.equal(results.length, 3);
});
