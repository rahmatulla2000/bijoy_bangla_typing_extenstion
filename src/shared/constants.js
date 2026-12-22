(function (root) {
  'use strict';

  const TYPING_MODES = Object.freeze({
    ENGLISH: 'english',
    AVRO: 'avro',
    BIJOY: 'bijoy'
  });

  const DEFAULT_SHORTCUTS = Object.freeze({
    toggleBanglaEnglish: 'Alt+B',
    switchAvroBijoy: 'Alt+M',
    toggleExtension: 'Alt+Shift+B',
    toggleSuggestions: 'Alt+S'
  });

  const DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    mode: TYPING_MODES.AVRO,
    lastBanglaMode: TYPING_MODES.AVRO,
    showSuggestions: true,
    autoCorrect: true,
    floatingIndicator: true,
    theme: 'system', // 'light' | 'dark' | 'system'
    uiLanguage: 'en', // 'en' | 'bn'
    shortcuts: { ...DEFAULT_SHORTCUTS },
    siteRules: {}, // { [hostname]: 'enabled' | 'disabled' }
    customDictionary: {} // { [romanOrKey]: 'বাংলা' }
  });

  const STORAGE_KEY = 'ubk_settings_v1';

  // Input types that must never receive Bangla keystroke conversion
  const NON_TEXT_OR_SENSITIVE_INPUT_TYPES = new Set([
    'password',
    'hidden',
    'number',
    'tel',
    'email',
    'url',
    'date',
    'datetime-local',
    'month',
    'week',
    'time',
    'color',
    'range',
    'file',
    'checkbox',
    'radio',
    'submit',
    'button',
    'reset',
    'image'
  ]);

  const SENSITIVE_AUTOCOMPLETE_TOKENS = new Set([
    'current-password',
    'new-password',
    'one-time-code',
    'cc-number',
    'cc-exp',
    'cc-exp-month',
    'cc-exp-year',
    'cc-csc',
    'cc-name',
    'cc-type',
    'pin',
    'otp'
  ]);

  const SENSITIVE_FIELD_NAME_REGEX = /(?:pass(?:word|code|phrase)?|pwd|pin|otp|cvv|cvc|csc|card[-_]?num|credit[-_]?card|ssn|secret|auth[-_]?code|2fa|mfa|token)/i;

  const RESERVED_BROWSER_SHORTCUTS = new Set([
    'Ctrl+T',
    'Ctrl+W',
    'Ctrl+N',
    'Ctrl+Shift+N',
    'Ctrl+Shift+T',
    'Ctrl+Tab',
    'Ctrl+Shift+Tab',
    'Ctrl+L',
    'Ctrl+R',
    'Ctrl+Shift+R',
    'Ctrl+F',
    'Ctrl+H',
    'Ctrl+J',
    'Ctrl+P',
    'Ctrl+S',
    'Ctrl+O',
    'Ctrl+U',
    'Ctrl+C',
    'Ctrl+V',
    'Ctrl+X',
    'Ctrl+Z',
    'Ctrl+Y',
    'Ctrl+A',
    'Ctrl+Q',
    'Alt+F4',
    'F1',
    'F3',
    'F5',
    'F6',
    'F11',
    'F12'
  ]);

  const UBKConstants = {
    TYPING_MODES,
    DEFAULT_SHORTCUTS,
    DEFAULT_SETTINGS,
    STORAGE_KEY,
    NON_TEXT_OR_SENSITIVE_INPUT_TYPES,
    SENSITIVE_AUTOCOMPLETE_TOKENS,
    SENSITIVE_FIELD_NAME_REGEX,
    RESERVED_BROWSER_SHORTCUTS
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = UBKConstants;
  }
  root.UBKConstants = UBKConstants;
})(typeof globalThis !== 'undefined' ? globalThis : this);
