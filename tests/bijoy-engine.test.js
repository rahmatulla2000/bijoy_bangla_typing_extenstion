'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Bijoy = require('../src/engines/bijoy-engine.js');

test('Bijoy converts basic consonants and kars', () => {
  assert.equal(Bijoy.convertSequence('j'), 'ক');
  assert.equal(Bijoy.convertSequence('jf'), 'কা');
  assert.equal(Bijoy.convertSequence('hfb'), 'বান');
  assert.equal(Bijoy.convertSequence('hfQVf'), 'বাংলা');
});

test('Bijoy reorders pre-base vowel signs (ি, ে, ৈ) after consonant and conjuncts', () => {
  assert.equal(Bijoy.convertSequence('dj'), 'কি');
  assert.equal(Bijoy.convertSequence('cj'), 'কে');
  assert.equal(Bijoy.convertSequence('Cj'), 'কৈ');
  // Conjunct: d (ি) + j (ক) + g (্) + k (ত) => ক্তি
  assert.equal(Bijoy.convertSequence('djgk'), 'ক্তি');
});

test('Bijoy combines ে + consonant + া into ো', () => {
  assert.equal(Bijoy.convertSequence('cjf'), 'কো');
  assert.equal(Bijoy.convertSequence('cmf'), 'মো');
});

test('Bijoy produces independent vowels with hasanta (g)', () => {
  assert.equal(Bijoy.convertSequence('F'), 'অ');
  assert.equal(Bijoy.convertSequence('gf'), 'আ');
  assert.equal(Bijoy.convertSequence('gd'), 'ই');
  assert.equal(Bijoy.convertSequence('gc'), 'এ');
});

test('Bijoy reorders reph (A) before consonant cluster', () => {
  // j (ক) + m (ম) + A (র্) => কর্ম
  assert.equal(Bijoy.convertSequence('jmA'), 'কর্ম');
});

test('Bijoy handles pholas and digits', () => {
  assert.equal(Bijoy.convertSequence('rz'), 'প্র');
  assert.equal(Bijoy.convertSequence('jZ'), 'ক্য');
  assert.equal(Bijoy.convertSequence('1971G'), '১৯৭১।');
});
