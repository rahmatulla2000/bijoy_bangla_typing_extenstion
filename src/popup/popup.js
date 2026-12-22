(function () {
  'use strict';

  const Constants = window.UBKConstants;
  const Storage = window.UBKStorage;
  const I18n = window.UBKI18n;
  const AvroEngine = window.UBKAvroEngine;
  const BijoyEngine = window.UBKBijoyEngine;

  const AVRO_PREVIEW_KEYS = [
    ['a', 'আ / া'], ['i', 'ই / ি'], ['u', 'উ / ু'], ['e', 'এ / ে'], ['O', 'ও / ো'],
    ['k', 'ক'], ['kh', 'খ'], ['g', 'গ'], ['ng', 'ং'], ['ch', 'চ'],
    ['t', 'ত'], ['th', 'থ'], ['d', 'দ'], ['n', 'ন'], ['b', 'ব'],
    ['m', 'ম'], ['r', 'র'], ['l', 'ল'], ['sh', 'শ'], ['h', 'হ']
  ];

  const BIJOY_PREVIEW_KEYS = [
    ['j', 'ক'], ['J', 'খ'], ['o', 'গ'], ['O', 'ঘ'], ['q', 'ঙ'],
    ['y', 'চ'], ['Y', 'ছ'], ['u', 'জ'], ['U', 'ঝ'], ['I', 'ঞ'],
    ['k', 'ত'], ['l', 'দ'], ['b', 'ন'], ['r', 'প'], ['h', 'ব'],
    ['m', 'ম'], ['v', 'র'], ['V', 'ল'], ['n', 'স'], ['g', '্']
  ];

  let settings = Storage.sanitizeSettings(null);
  let currentHost = '';
  let previewBuffer = '';
  let previewOutput = '';

  const els = {
    appName: document.getElementById('appName'),
    appSubtitle: document.getElementById('appSubtitle'),
    langBtn: document.getElementById('langBtn'),
    themeBtn: document.getElementById('themeBtn'),
    settingsBtn: document.getElementById('settingsBtn'),
    statusDot: document.getElementById('statusDot'),
    statusLabel: document.getElementById('statusLabel'),
    enableToggle: document.getElementById('enableToggle'),
    siteRow: document.getElementById('siteRow'),
    siteHostname: document.getElementById('siteHostname'),
    siteToggleBtn: document.getElementById('siteToggleBtn'),
    typingModeLabel: document.getElementById('typingModeLabel'),
    modeBtns: Array.from(document.querySelectorAll('.mode-btn')),
    modeEnglish: document.getElementById('modeEnglish'),
    modeAvro: document.getElementById('modeAvro'),
    modeBijoy: document.getElementById('modeBijoy'),
    previewTitleLabel: document.getElementById('previewTitleLabel'),
    previewInput: document.getElementById('previewInput'),
    layoutPreviewLabel: document.getElementById('layoutPreviewLabel'),
    layoutBadge: document.getElementById('layoutBadge'),
    layoutGrid: document.getElementById('layoutGrid'),
    shortcutsTitleLabel: document.getElementById('shortcutsTitleLabel'),
    scBnEnLabel: document.getElementById('scBnEnLabel'),
    scLayoutLabel: document.getElementById('scLayoutLabel'),
    scExtLabel: document.getElementById('scExtLabel'),
    scSugLabel: document.getElementById('scSugLabel'),
    scBnEnVal: document.getElementById('scBnEnVal'),
    scLayoutVal: document.getElementById('scLayoutVal'),
    scExtVal: document.getElementById('scExtVal'),
    scSugVal: document.getElementById('scSugVal'),
    privacyText: document.getElementById('privacyText')
  };

  function applyTheme(theme) {
    let resolved = theme;
    if (theme === 'system') {
      resolved = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', resolved);
  }

  function renderLayoutGrid() {
    const isBijoy = settings.mode === Constants.TYPING_MODES.BIJOY;
    const keys = isBijoy ? BIJOY_PREVIEW_KEYS : AVRO_PREVIEW_KEYS;
    els.layoutBadge.textContent = isBijoy ? 'Bijoy' : 'Avro';

    while (els.layoutGrid.firstChild) {
      els.layoutGrid.removeChild(els.layoutGrid.firstChild);
    }

    keys.forEach(([en, bn]) => {
      const cap = document.createElement('div');
      cap.className = 'keycap';

      const enEl = document.createElement('span');
      enEl.className = 'keycap-en';
      enEl.textContent = en;

      const bnEl = document.createElement('span');
      bnEl.className = 'keycap-bn';
      bnEl.textContent = bn;

      cap.appendChild(enEl);
      cap.appendChild(bnEl);
      els.layoutGrid.appendChild(cap);
    });
  }

  function render() {
    const lang = settings.uiLanguage || 'en';
    const t = (k) => I18n.t(lang, k);

    applyTheme(settings.theme);

    els.appName.textContent = t('appName');
    els.appSubtitle.textContent = t('appSubtitle');
    els.langBtn.textContent = lang === 'en' ? 'বাং' : 'EN';
    els.typingModeLabel.textContent = t('typingMode');
    els.modeEnglish.textContent = t('modeEnglish');
    els.modeAvro.textContent = t('modeAvro');
    els.modeBijoy.textContent = t('modeBijoy');
    els.previewTitleLabel.textContent = t('previewTitle');
    els.layoutPreviewLabel.textContent = t('layoutPreviewTitle');
    els.shortcutsTitleLabel.textContent = t('shortcutsTitle');
    els.scBnEnLabel.textContent = t('shortcutToggleBnEn');
    els.scLayoutLabel.textContent = t('shortcutSwitchLayout');
    els.scExtLabel.textContent = t('shortcutToggleExt');
    els.scSugLabel.textContent = t('shortcutToggleSug');
    els.privacyText.textContent = t('privacyBadge');

    els.scBnEnVal.textContent = settings.shortcuts.toggleBanglaEnglish;
    els.scLayoutVal.textContent = settings.shortcuts.switchAvroBijoy;
    els.scExtVal.textContent = settings.shortcuts.toggleExtension;
    els.scSugVal.textContent = settings.shortcuts.toggleSuggestions;

    els.enableToggle.checked = Boolean(settings.enabled);

    const siteAllowed = Storage.isSiteEnabled(settings, currentHost);
    const active = settings.enabled && siteAllowed && settings.mode !== Constants.TYPING_MODES.ENGLISH;
    els.statusDot.classList.toggle('is-paused', !active);
    if (!siteAllowed && settings.enabled) {
      els.statusLabel.textContent = t('statusSiteDisabled');
    } else {
      els.statusLabel.textContent = settings.enabled ? t('statusActive') : t('statusInactive');
    }

    if (currentHost) {
      els.siteRow.hidden = false;
      els.siteHostname.textContent = currentHost;
      const isBlocked = settings.siteRules && settings.siteRules[currentHost] === 'disabled';
      els.siteToggleBtn.textContent = isBlocked ? t('siteToggleEnable') : t('siteToggleDisable');
    } else {
      els.siteRow.hidden = true;
    }

    els.modeBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.mode === settings.mode);
    });

    if (settings.mode === Constants.TYPING_MODES.AVRO) {
      els.previewInput.placeholder = t('previewPlaceholderAvro');
    } else if (settings.mode === Constants.TYPING_MODES.BIJOY) {
      els.previewInput.placeholder = t('previewPlaceholderBijoy');
    } else {
      els.previewInput.placeholder = t('previewPlaceholderEn');
    }

    renderLayoutGrid();
  }

  function handlePreviewKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (settings.mode === Constants.TYPING_MODES.ENGLISH || !settings.enabled) return;

    const el = els.previewInput;
    if (settings.mode === Constants.TYPING_MODES.AVRO) {
      if (e.key === 'Backspace' && previewBuffer.length > 0) {
        e.preventDefault();
        previewBuffer = previewBuffer.slice(0, -1);
        const start = el.selectionStart;
        const replaceStart = Math.max(0, start - previewOutput.length);
        const nextOut = previewBuffer
          ? AvroEngine.transliterateWord(previewBuffer, {
              autoCorrect: settings.autoCorrect,
              customDictionary: settings.customDictionary
            })
          : '';
        el.setRangeText(nextOut, replaceStart, start, 'end');
        previewOutput = nextOut;
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        previewBuffer = '';
        previewOutput = '';
        return;
      }
      if (e.key.length === 1 && /^[a-zA-Z0-9^:`,.$]$/.test(e.key)) {
        e.preventDefault();
        previewBuffer += e.key;
        const start = el.selectionStart;
        const replaceStart = Math.max(0, start - previewOutput.length);
        const nextOut = AvroEngine.transliterateWord(previewBuffer, {
          autoCorrect: settings.autoCorrect,
          customDictionary: settings.customDictionary
        });
        el.setRangeText(nextOut, replaceStart, start, 'end');
        previewOutput = nextOut;
      }
    } else if (settings.mode === Constants.TYPING_MODES.BIJOY) {
      if (e.key.length === 1 && BijoyEngine.isMappedKey(e.key)) {
        e.preventDefault();
        const start = el.selectionStart;
        const before = el.value.slice(Math.max(0, start - 16), start);
        const action = BijoyEngine.processKey(before, e.key);
        if (action) {
          el.setRangeText(action.insertText, Math.max(0, start - action.deleteCount), start, 'end');
        }
      }
    }
  }

  async function init() {
    settings = await Storage.getSettings();

    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
      try {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tabs && tabs[0] && tabs[0].url) {
          const url = new URL(tabs[0].url);
          if (url.protocol === 'http:' || url.protocol === 'https:') {
            currentHost = url.hostname.toLowerCase();
          }
        }
      } catch (_) {
        // Ignore non-web URLs (chrome://, etc.)
      }
    }

    render();

    els.enableToggle.addEventListener('change', async () => {
      settings = await Storage.saveSettings({ enabled: els.enableToggle.checked });
      render();
    });

    els.modeBtns.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const mode = btn.dataset.mode;
        const patch = { mode, enabled: true };
        if (mode === Constants.TYPING_MODES.AVRO || mode === Constants.TYPING_MODES.BIJOY) {
          patch.lastBanglaMode = mode;
        }
        previewBuffer = '';
        previewOutput = '';
        settings = await Storage.saveSettings(patch);
        render();
      });
    });

    els.langBtn.addEventListener('click', async () => {
      const nextLang = settings.uiLanguage === 'en' ? 'bn' : 'en';
      settings = await Storage.saveSettings({ uiLanguage: nextLang });
      render();
    });

    els.themeBtn.addEventListener('click', async () => {
      const order = ['system', 'light', 'dark'];
      const nextTheme = order[(order.indexOf(settings.theme) + 1) % order.length];
      settings = await Storage.saveSettings({ theme: nextTheme });
      render();
    });

    els.siteToggleBtn.addEventListener('click', async () => {
      if (!currentHost) return;
      const rules = { ...(settings.siteRules || {}) };
      if (rules[currentHost] === 'disabled') {
        delete rules[currentHost];
      } else {
        rules[currentHost] = 'disabled';
      }
      settings = await Storage.saveSettings({ siteRules: rules });
      render();
    });

    els.settingsBtn.addEventListener('click', () => {
      if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.openOptionsPage) {
        chrome.runtime.openOptionsPage();
      }
    });

    els.previewInput.addEventListener('keydown', handlePreviewKeyDown);
  }

  init();
})();
