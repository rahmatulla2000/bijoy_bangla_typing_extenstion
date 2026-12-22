'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Avro = require('../src/engines/avro-engine.js');

test('Avro Phonetic converts prompt examples accurately', () => {
  assert.equal(Avro.transliterate('ami', { autoCorrect: true }), 'আমি');
  assert.equal(Avro.transliterate('bangladesh', { autoCorrect: true }), 'বাংলাদেশ');
  assert.equal(Avro.transliterate('ami banglay likhi', { autoCorrect: true }), 'আমি বাংলায় লিখি');
  assert.equal(Avro.transliterate('amar sonar bangla', { autoCorrect: true }), 'আমার সোনার বাংলা');
});

test('Avro Phonetic handles pure phonetic mode without autocorrect', () => {
  assert.equal(Avro.transliterate('ami', { autoCorrect: false }), 'আমি');
  assert.equal(Avro.transliterate('sOnar', { autoCorrect: false }), 'সোনার');
  assert.equal(Avro.transliterate('banglay', { autoCorrect: false }).normalize('NFD'), 'বাংলায়'.normalize('NFD'));
});

test('Avro Phonetic handles conjuncts, reph, pholas, and special signs', () => {
  assert.equal(Avro.transliterateWord('kShoma'), 'ক্ষমা');
  assert.equal(Avro.transliterateWord('kormo'), 'কর্ম');
  assert.equal(Avro.transliterateWord('sotyo'), 'সত্য');
  assert.equal(Avro.transliterateWord('swadhIn'), 'স্বাধীন');
  assert.equal(Avro.transliterateWord('ongko'), 'অঙ্ক');
  assert.equal(Avro.transliterateWord('onggo'), 'অঙ্গ');
  assert.equal(Avro.transliterateWord('cha^d'), 'চাঁদ');
  assert.equal(Avro.transliterateWord('du:kho'), 'দুঃখ');
  assert.equal(Avro.transliterateWord('ut``sob'), 'উৎসব');
});

test('Avro Phonetic handles digits and punctuation', () => {
  assert.equal(Avro.transliterateWord('2026.'), '২০২৬।');
  assert.equal(Avro.transliterateWord('100$'), '১০০৳');
  assert.equal(Avro.transliterateWord('a..b'), 'আ.ব');
});

test('Avro Phonetic respects custom dictionary when autoCorrect is enabled', () => {
  const custom = { bdesh: 'বাংলাদেশ' };
  assert.equal(
    Avro.transliterateWord('bdesh', { autoCorrect: true, customDictionary: custom }),
    'বাংলাদেশ'
  );
});
