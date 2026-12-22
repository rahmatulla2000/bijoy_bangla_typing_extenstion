'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Shortcuts = require('../src/shared/shortcuts.js');
const Storage = require('../src/shared/storage.js');
const Constants = require('../src/shared/constants.js');

test('Shortcuts validates and detects reserved and duplicate conflicts', () => {
  const defaults = { ...Constants.DEFAULT_SHORTCUTS };

  const reserved = Shortcuts.validateShortcut('Ctrl+T', defaults, 'toggleBanglaEnglish');
  assert.equal(reserved.valid, false);
  assert.equal(reserved.reason, 'reserved_browser_shortcut');

  const duplicate = Shortcuts.validateShortcut('Alt+M', defaults, 'toggleBanglaEnglish');
  assert.equal(duplicate.valid, false);
  assert.equal(duplicate.reason, 'duplicate_shortcut');

  const shiftOnly = Shortcuts.validateShortcut('Shift+A', defaults, 'toggleBanglaEnglish');
  assert.equal(shiftOnly.valid, false);

  const valid = Shortcuts.validateShortcut('Alt+K', defaults, 'toggleBanglaEnglish');
  assert.equal(valid.valid, true);
  assert.equal(valid.normalized, 'Alt+K');
});

test('Shortcuts matches KeyboardEvent-like objects', () => {
  const evt = { ctrlKey: false, altKey: true, shiftKey: false, metaKey: false, key: 'b' };
  assert.equal(Shortcuts.matchesShortcut(evt, 'Alt+B'), true);
  assert.equal(Shortcuts.matchesShortcut(evt, 'Alt+M'), false);
});

test('Storage sanitizes settings, prevents prototype pollution, and roundtrips JSON', () => {
  const dirty = {
    mode: 'invalid_mode',
    theme: 'dark',
    siteRules: {
      'Example.COM': 'disabled',
      bad: 'unknown',
      __proto__: 'disabled'
    },
    customDictionary: {
      ' Bdesh ': ' বাংলাদেশ '
    }
  };

  const clean = Storage.sanitizeSettings(dirty);
  assert.equal(clean.mode, Constants.TYPING_MODES.AVRO);
  assert.equal(clean.theme, 'dark');
  assert.equal(clean.siteRules['example.com'], 'disabled');
  assert.equal(clean.siteRules.bad, undefined);
  assert.equal(clean.customDictionary.bdesh, 'বাংলাদেশ');

  const json = Storage.exportSettingsJSON(clean);
  const reimported = Storage.parseImportedSettingsJSON(json);
  assert.deepEqual(reimported, clean);

  assert.equal(Storage.isSiteEnabled(clean, 'example.com'), false);
  assert.equal(Storage.isSiteEnabled(clean, 'google.com'), true);
});
