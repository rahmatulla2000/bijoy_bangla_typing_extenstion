(function (root) {
  'use strict';

  const Constants =
    typeof module !== 'undefined' && module.exports
      ? require('./constants.js')
      : root.UBKConstants;

  const Shortcuts =
    typeof module !== 'undefined' && module.exports
      ? require('./shortcuts.js')
      : root.UBKShortcuts;

  const VALID_MODES = new Set(Object.values(Constants.TYPING_MODES));
  const VALID_THEMES = new Set(['light', 'dark', 'system']);
  const VALID_LANGS = new Set(['en', 'bn']);

  function sanitizeDictionary(raw) {
    const clean = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
    for (const [k, v] of Object.entries(raw)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      if (typeof k === 'string' && typeof v === 'string') {
        const key = k.trim().toLowerCase().slice(0, 48);
        const val = v.trim().slice(0, 128);
        if (key && val) {
          clean[key] = val;
        }
      }
    }
    return clean;
  }

  function sanitizeSiteRules(raw) {
    const clean = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
    for (const [host, rule] of Object.entries(raw)) {
      if (host === '__proto__' || host === 'constructor' || host === 'prototype') continue;
      if (typeof host === 'string' && (rule === 'enabled' || rule === 'disabled')) {
        const normalizedHost = host.trim().toLowerCase().slice(0, 253);
        if (normalizedHost) {
          clean[normalizedHost] = rule;
        }
      }
    }
    return clean;
  }

  function sanitizeSettings(raw) {
    const base = {
      ...Constants.DEFAULT_SETTINGS,
      shortcuts: { ...Constants.DEFAULT_SHORTCUTS },
      siteRules: {},
      customDictionary: {}
    };
    if (!raw || typeof raw !== 'object') return base;

    if (typeof raw.enabled === 'boolean') base.enabled = raw.enabled;
    if (VALID_MODES.has(raw.mode)) base.mode = raw.mode;
    if (raw.lastBanglaMode === Constants.TYPING_MODES.AVRO || raw.lastBanglaMode === Constants.TYPING_MODES.BIJOY) {
      base.lastBanglaMode = raw.lastBanglaMode;
    }
    if (typeof raw.showSuggestions === 'boolean') base.showSuggestions = raw.showSuggestions;
    if (typeof raw.autoCorrect === 'boolean') base.autoCorrect = raw.autoCorrect;
    if (typeof raw.floatingIndicator === 'boolean') base.floatingIndicator = raw.floatingIndicator;
    if (VALID_THEMES.has(raw.theme)) base.theme = raw.theme;
    if (VALID_LANGS.has(raw.uiLanguage)) base.uiLanguage = raw.uiLanguage;

    if (raw.shortcuts && typeof raw.shortcuts === 'object') {
      for (const action of Object.keys(Constants.DEFAULT_SHORTCUTS)) {
        const candidate = raw.shortcuts[action];
        if (typeof candidate === 'string') {
          const check = Shortcuts.validateShortcut(candidate, base.shortcuts, action);
          if (check.valid) {
            base.shortcuts[action] = check.normalized;
          }
        }
      }
    }

    base.siteRules = sanitizeSiteRules(raw.siteRules);
    base.customDictionary = sanitizeDictionary(raw.customDictionary);

    return base;
  }

  function getChromeStorageArea() {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      return chrome.storage.sync || chrome.storage.local;
    }
    return null;
  }

  async function getSettings() {
    const area = getChromeStorageArea();
    if (!area) {
      return sanitizeSettings(null);
    }
    return new Promise((resolve) => {
      area.get([Constants.STORAGE_KEY], (result) => {
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.lastError) {
          resolve(sanitizeSettings(null));
          return;
        }
        resolve(sanitizeSettings(result ? result[Constants.STORAGE_KEY] : null));
      });
    });
  }

  async function saveSettings(partialOrFull) {
    const current = await getSettings();
    const merged = sanitizeSettings({
      ...current,
      ...partialOrFull,
      shortcuts: partialOrFull && partialOrFull.shortcuts
        ? { ...current.shortcuts, ...partialOrFull.shortcuts }
        : current.shortcuts,
      siteRules: partialOrFull && partialOrFull.siteRules !== undefined
        ? partialOrFull.siteRules
        : current.siteRules,
      customDictionary: partialOrFull && partialOrFull.customDictionary !== undefined
        ? partialOrFull.customDictionary
        : current.customDictionary
    });

    const area = getChromeStorageArea();
    if (!area) return merged;

    return new Promise((resolve, reject) => {
      area.set({ [Constants.STORAGE_KEY]: merged }, () => {
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve(merged);
      });
    });
  }

  async function resetSettings() {
    const defaults = sanitizeSettings(null);
    const area = getChromeStorageArea();
    if (!area) return defaults;
    return new Promise((resolve, reject) => {
      area.set({ [Constants.STORAGE_KEY]: defaults }, () => {
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve(defaults);
      });
    });
  }

  function exportSettingsJSON(settings) {
    const clean = sanitizeSettings(settings);
    return JSON.stringify(
      {
        schema: 'universal-bangla-keyboard-v1',
        exportedAt: new Date().toISOString(),
        settings: clean
      },
      null,
      2
    );
  }

  function parseImportedSettingsJSON(jsonText) {
    if (typeof jsonText !== 'string' || !jsonText.trim()) {
      throw new Error('Empty settings JSON');
    }
    const parsed = JSON.parse(jsonText);
    const payload = parsed && parsed.settings ? parsed.settings : parsed;
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new Error('Invalid settings structure');
    }
    return sanitizeSettings(payload);
  }

  function isSiteEnabled(settings, hostname) {
    if (!settings || !settings.enabled) return false;
    if (!hostname) return true;
    const rule = settings.siteRules && settings.siteRules[hostname.toLowerCase()];
    if (rule === 'disabled') return false;
    return true;
  }

  const UBKStorage = {
    sanitizeSettings,
    sanitizeDictionary,
    sanitizeSiteRules,
    getSettings,
    saveSettings,
    resetSettings,
    exportSettingsJSON,
    parseImportedSettingsJSON,
    isSiteEnabled
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = UBKStorage;
  }
  root.UBKStorage = UBKStorage;
})(typeof globalThis !== 'undefined' ? globalThis : this);
