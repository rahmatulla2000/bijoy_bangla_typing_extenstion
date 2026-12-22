(function (root) {
  'use strict';

  const Constants = root.UBKConstants;
  const Shortcuts = root.UBKShortcuts;
  const Storage = root.UBKStorage;
  const AvroEngine = root.UBKAvroEngine;
  const BijoyEngine = root.UBKBijoyEngine;
  const DomAdapter = root.UBKDomAdapter;
  const OverlayUI = root.UBKOverlayUI;

  if (!Constants || !Shortcuts || !Storage || !AvroEngine || !BijoyEngine || !DomAdapter || !OverlayUI) {
    return;
  }

  let settings = Storage.sanitizeSettings(null);
  let activeEl = null;
  let avroBuffer = '';
  let avroOutput = '';

  const AVRO_CHAR_REGEX = /^[a-zA-Z0-9^:`,.$]$/;

  const overlay = new OverlayUI({
    onToggleMode: () => {
      toggleBanglaEnglish();
    },
    onPickSuggestion: (word) => {
      applySuggestion(word);
    }
  });

  function isSiteActive() {
    const hostname = typeof location !== 'undefined' ? location.hostname : '';
    return Storage.isSiteEnabled(settings, hostname);
  }

  function resetAvroBuffer() {
    avroBuffer = '';
    avroOutput = '';
    overlay.hideSuggestions();
  }

  function refreshIndicator() {
    if (activeEl && DomAdapter.isEditableTarget(activeEl)) {
      overlay.updateIndicator(settings, isSiteActive());
    } else {
      overlay.hideIndicator();
    }
  }

  function applySuggestion(word) {
    if (!word || !activeEl || !DomAdapter.isEditableTarget(activeEl)) return;
    DomAdapter.replaceTextBeforeCursor(activeEl, avroOutput.length, word);
    resetAvroBuffer();
  }

  async function toggleBanglaEnglish() {
    const nextMode =
      settings.mode === Constants.TYPING_MODES.ENGLISH
        ? settings.lastBanglaMode || Constants.TYPING_MODES.AVRO
        : Constants.TYPING_MODES.ENGLISH;
    settings = await Storage.saveSettings({
      mode: nextMode,
      enabled: true
    });
    resetAvroBuffer();
    refreshIndicator();
  }

  async function switchAvroBijoy() {
    const nextBangla =
      settings.mode === Constants.TYPING_MODES.BIJOY
        ? Constants.TYPING_MODES.AVRO
        : Constants.TYPING_MODES.BIJOY;
    settings = await Storage.saveSettings({
      mode: nextBangla,
      lastBanglaMode: nextBangla,
      enabled: true
    });
    resetAvroBuffer();
    refreshIndicator();
  }

  async function toggleExtension() {
    settings = await Storage.saveSettings({
      enabled: !settings.enabled
    });
    resetAvroBuffer();
    refreshIndicator();
  }

  async function toggleSuggestions() {
    settings = await Storage.saveSettings({
      showSuggestions: !settings.showSuggestions
    });
    if (!settings.showSuggestions) {
      overlay.hideSuggestions();
    }
  }

  function handleShortcutIfMatched(event) {
    if (Shortcuts.matchesShortcut(event, settings.shortcuts.toggleBanglaEnglish)) {
      event.preventDefault();
      event.stopPropagation();
      toggleBanglaEnglish();
      return true;
    }
    if (Shortcuts.matchesShortcut(event, settings.shortcuts.switchAvroBijoy)) {
      event.preventDefault();
      event.stopPropagation();
      switchAvroBijoy();
      return true;
    }
    if (Shortcuts.matchesShortcut(event, settings.shortcuts.toggleExtension)) {
      event.preventDefault();
      event.stopPropagation();
      toggleExtension();
      return true;
    }
    if (Shortcuts.matchesShortcut(event, settings.shortcuts.toggleSuggestions)) {
      event.preventDefault();
      event.stopPropagation();
      toggleSuggestions();
      return true;
    }
    return false;
  }

  function handleAvroKeyDown(event, target) {
    // Suggestion navigation
    if (overlay.isSuggestionsVisible()) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        overlay.moveSelection(1);
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        overlay.moveSelection(-1);
        return;
      }
      if (event.key === 'Tab') {
        const picked = overlay.getSelectedSuggestion();
        if (picked) {
          event.preventDefault();
          applySuggestion(picked.word);
          return;
        }
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        overlay.hideSuggestions();
        return;
      }
    }

    if (event.key === 'Backspace') {
      if (avroBuffer.length > 0) {
        event.preventDefault();
        event.stopPropagation();
        avroBuffer = avroBuffer.slice(0, -1);
        if (avroBuffer.length === 0) {
          DomAdapter.replaceTextBeforeCursor(target, avroOutput.length, '');
          avroOutput = '';
          overlay.hideSuggestions();
        } else {
          const nextOut = AvroEngine.transliterateWord(avroBuffer, {
            autoCorrect: settings.autoCorrect,
            customDictionary: settings.customDictionary
          });
          DomAdapter.replaceTextBeforeCursor(target, avroOutput.length, nextOut);
          avroOutput = nextOut;
          if (settings.showSuggestions) {
            const items = AvroEngine.getWordSuggestions(avroBuffer, {
              customDictionary: settings.customDictionary,
              limit: 5
            });
            overlay.showSuggestions(items, DomAdapter.getCaretRect(target));
          }
        }
      }
      return;
    }

    // Navigation / commit keys
    if (
      event.key === 'Enter' ||
      event.key === ' ' ||
      event.key === 'Tab' ||
      event.key === 'Delete' ||
      event.key.startsWith('Arrow') ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      resetAvroBuffer();
      return;
    }

    if (event.key && event.key.length === 1 && AVRO_CHAR_REGEX.test(event.key)) {
      event.preventDefault();
      event.stopPropagation();
      avroBuffer += event.key;
      const nextOut = AvroEngine.transliterateWord(avroBuffer, {
        autoCorrect: settings.autoCorrect,
        customDictionary: settings.customDictionary
      });
      DomAdapter.replaceTextBeforeCursor(target, avroOutput.length, nextOut);
      avroOutput = nextOut;

      if (settings.showSuggestions) {
        const items = AvroEngine.getWordSuggestions(avroBuffer, {
          customDictionary: settings.customDictionary,
          limit: 5
        });
        overlay.showSuggestions(items, DomAdapter.getCaretRect(target));
      } else {
        overlay.hideSuggestions();
      }
      return;
    }

    // Any other printable punctuation commits current word
    if (event.key && event.key.length === 1) {
      resetAvroBuffer();
    }
  }

  function handleBijoyKeyDown(event, target) {
    if (event.key && event.key.length === 1 && BijoyEngine.isMappedKey(event.key)) {
      event.preventDefault();
      event.stopPropagation();
      const before = DomAdapter.getTextBeforeCursor(target, 16);
      const action = BijoyEngine.processKey(before, event.key);
      if (action) {
        DomAdapter.replaceTextBeforeCursor(target, action.deleteCount, action.insertText);
      }
    }
  }

  function onKeyDown(event) {
    if (event.isComposing || event.keyCode === 229) return;

    if (handleShortcutIfMatched(event)) {
      return;
    }

    if (!isSiteActive()) return;
    if (settings.mode === Constants.TYPING_MODES.ENGLISH) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const target = DomAdapter.getEventTarget(event) || DomAdapter.getDeepActiveElement(document);
    if (!target || !DomAdapter.isEditableTarget(target)) return;

    if (activeEl !== target) {
      activeEl = target;
      resetAvroBuffer();
      refreshIndicator();
    }

    if (settings.mode === Constants.TYPING_MODES.AVRO) {
      handleAvroKeyDown(event, target);
    } else if (settings.mode === Constants.TYPING_MODES.BIJOY) {
      handleBijoyKeyDown(event, target);
    }
  }

  function onFocusIn(event) {
    const target = DomAdapter.getEventTarget(event) || DomAdapter.getDeepActiveElement(document);
    if (target && DomAdapter.isEditableTarget(target)) {
      if (activeEl !== target) {
        resetAvroBuffer();
      }
      activeEl = target;
      refreshIndicator();
    } else {
      activeEl = null;
      resetAvroBuffer();
      overlay.hideIndicator();
    }
  }

  function onFocusOut() {
    setTimeout(() => {
      const current = DomAdapter.getDeepActiveElement(document);
      if (!current || !DomAdapter.isEditableTarget(current)) {
        activeEl = null;
        resetAvroBuffer();
        overlay.hideIndicator();
      }
    }, 120);
  }

  function onMouseDown() {
    if (avroBuffer.length > 0) {
      resetAvroBuffer();
    }
  }

  async function init() {
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('focusout', onFocusOut, true);
    document.addEventListener('mousedown', onMouseDown, true);

    settings = await Storage.getSettings();

    const current = DomAdapter.getDeepActiveElement(document);
    if (current && DomAdapter.isEditableTarget(current)) {
      activeEl = current;
      refreshIndicator();
    }

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, areaName) => {
        if ((areaName === 'sync' || areaName === 'local') && changes[Constants.STORAGE_KEY]) {
          settings = Storage.sanitizeSettings(changes[Constants.STORAGE_KEY].newValue);
          resetAvroBuffer();
          refreshIndicator();
        }
      });
    }

    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
      chrome.runtime.onMessage.addListener((msg) => {
        if (!msg || !msg.type) return;
        if (msg.type === 'UBK_COMMAND') {
          if (msg.command === 'toggle-bangla-english') toggleBanglaEnglish();
          else if (msg.command === 'switch-avro-bijoy') switchAvroBijoy();
          else if (msg.command === 'toggle-extension') toggleExtension();
          else if (msg.command === 'toggle-suggestions') toggleSuggestions();
        }
      });
    }
  }

  init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
