'use strict';

importScripts(
  '../shared/constants.js',
  '../shared/shortcuts.js',
  '../shared/storage.js'
);

const Constants = self.UBKConstants;
const Storage = self.UBKStorage;

async function updateBadge(settings) {
  if (!chrome.action) return;
  const s = settings || (await Storage.getSettings());
  if (!s.enabled) {
    chrome.action.setBadgeText({ text: 'OFF' });
    chrome.action.setBadgeBackgroundColor({ color: '#64748b' });
    return;
  }
  if (s.mode === Constants.TYPING_MODES.AVRO) {
    chrome.action.setBadgeText({ text: 'অভ্র' });
    chrome.action.setBadgeBackgroundColor({ color: '#0d7a5f' });
  } else if (s.mode === Constants.TYPING_MODES.BIJOY) {
    chrome.action.setBadgeText({ text: 'বিজয়' });
    chrome.action.setBadgeBackgroundColor({ color: '#0284c7' });
  } else {
    chrome.action.setBadgeText({ text: 'EN' });
    chrome.action.setBadgeBackgroundColor({ color: '#475569' });
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const current = await Storage.getSettings();
  await Storage.saveSettings(current);
  await updateBadge(current);
});

chrome.runtime.onStartup.addListener(async () => {
  await updateBadge();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if ((areaName === 'sync' || areaName === 'local') && changes[Constants.STORAGE_KEY]) {
    const next = Storage.sanitizeSettings(changes[Constants.STORAGE_KEY].newValue);
    updateBadge(next);
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  const settings = await Storage.getSettings();
  let updated = settings;

  if (command === 'toggle-bangla-english') {
    const nextMode =
      settings.mode === Constants.TYPING_MODES.ENGLISH
        ? settings.lastBanglaMode || Constants.TYPING_MODES.AVRO
        : Constants.TYPING_MODES.ENGLISH;
    updated = await Storage.saveSettings({ mode: nextMode, enabled: true });
  } else if (command === 'switch-avro-bijoy') {
    const nextBangla =
      settings.mode === Constants.TYPING_MODES.BIJOY
        ? Constants.TYPING_MODES.AVRO
        : Constants.TYPING_MODES.BIJOY;
    updated = await Storage.saveSettings({
      mode: nextBangla,
      lastBanglaMode: nextBangla,
      enabled: true
    });
  } else if (command === 'toggle-extension') {
    updated = await Storage.saveSettings({ enabled: !settings.enabled });
  } else if (command === 'toggle-suggestions') {
    updated = await Storage.saveSettings({ showSuggestions: !settings.showSuggestions });
  }

  await updateBadge(updated);
});
