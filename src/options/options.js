(function () {
  'use strict';

  const Constants = window.UBKConstants;
  const Shortcuts = window.UBKShortcuts;
  const Storage = window.UBKStorage;
  const I18n = window.UBKI18n;

  const AVRO_REF = [
    ['o', 'অ'], ['a', 'আ / া'], ['i', 'ই / ি'], ['I', 'ঈ / ী'], ['u', 'উ / ু'], ['U', 'ঊ / ূ'],
    ['rri', 'ঋ / ৃ'], ['e', 'এ / ে'], ['oi', 'ঐ / ৈ'], ['O', 'ও / ো'], ['ou', 'ঔ / ৌ'], ['k', 'ক'],
    ['kh', 'খ'], ['g', 'গ'], ['gh', 'ঘ'], ['Ng', 'ঙ'], ['ng', 'ং'], ['ch', 'চ'],
    ['chh', 'ছ'], ['j', 'জ'], ['jh', 'ঝ'], ['NG', 'ঞ'], ['T', 'ট'], ['Th', 'ঠ'],
    ['D', 'ড'], ['Dh', 'ঢ'], ['N', 'ণ'], ['t', 'ত'], ['th', 'থ'], ['d', 'দ'],
    ['dh', 'ধ'], ['n', 'ন'], ['p', 'প'], ['ph/f', 'ফ'], ['b', 'ব'], ['bh/v', 'ভ'],
    ['m', 'ম'], ['z', 'য'], ['r', 'র'], ['l', 'ল'], ['sh', 'শ'], ['Sh', 'ষ'],
    ['s', 'স'], ['h', 'হ'], ['R', 'ড়'], ['Rh', 'ঢ়'], ['y', 'য়'], ['kSh', 'ক্ষ']
  ];

  const BIJOY_REF = [
    ['F', 'অ'], ['f', 'া'], ['d', 'ি'], ['D', 'ী'], ['s', 'ু'], ['S', 'ূ'],
    ['a', 'ৃ'], ['c', 'ে'], ['C', 'ৈ'], ['x', 'ও'], ['X', 'ৌ'], ['j', 'ক'],
    ['J', 'খ'], ['o', 'গ'], ['O', 'ঘ'], ['q', 'ঙ'], ['Q', 'ং'], ['y', 'চ'],
    ['Y', 'ছ'], ['u', 'জ'], ['U', 'ঝ'], ['I', 'ঞ'], ['t', 'ট'], ['T', 'ঠ'],
    ['e', 'ড'], ['E', 'ঢ'], ['B', 'ণ'], ['k', 'ত'], ['K', 'থ'], ['l', 'দ'],
    ['L', 'ধ'], ['b', 'ন'], ['r', 'প'], ['R', 'ফ'], ['h', 'ব'], ['H', 'ভ'],
    ['m', 'ম'], ['w', 'য'], ['v', 'র'], ['V', 'ল'], ['M', 'শ'], ['N', 'ষ'],
    ['n', 'স'], ['i', 'হ'], ['p', 'ড়'], ['P', 'ঢ়'], ['W', 'য়'], ['g', '্'],
    ['A', 'র্'], ['z', '্র'], ['Z', '্য'], ['G', '।'], ['&', 'ঁ'], ['|', 'ঃ']
  ];

  let settings = Storage.sanitizeSettings(null);
  let toastTimer = null;

  const els = {
    settingsTitle: document.getElementById('settingsTitle'),
    settingsSubtitle: document.getElementById('settingsSubtitle'),
    privacyBadge: document.getElementById('privacyBadge'),
    secGeneral: document.getElementById('secGeneral'),
    defaultModeLabel: document.getElementById('defaultModeLabel'),
    defaultModeSelect: document.getElementById('defaultModeSelect'),
    showSuggestionsLabel: document.getElementById('showSuggestionsLabel'),
    showSuggestionsDesc: document.getElementById('showSuggestionsDesc'),
    showSuggestionsToggle: document.getElementById('showSuggestionsToggle'),
    autoCorrectLabel: document.getElementById('autoCorrectLabel'),
    autoCorrectDesc: document.getElementById('autoCorrectDesc'),
    autoCorrectToggle: document.getElementById('autoCorrectToggle'),
    floatingIndicatorLabel: document.getElementById('floatingIndicatorLabel'),
    floatingIndicatorDesc: document.getElementById('floatingIndicatorDesc'),
    floatingIndicatorToggle: document.getElementById('floatingIndicatorToggle'),
    secAppearance: document.getElementById('secAppearance'),
    themeLabel: document.getElementById('themeLabel'),
    themeSelect: document.getElementById('themeSelect'),
    uiLangLabel: document.getElementById('uiLangLabel'),
    uiLangSelect: document.getElementById('uiLangSelect'),
    secShortcuts: document.getElementById('secShortcuts'),
    shortcutsDesc: document.getElementById('shortcutsDesc'),
    scBnEnLabel: document.getElementById('scBnEnLabel'),
    scLayoutLabel: document.getElementById('scLayoutLabel'),
    scExtLabel: document.getElementById('scExtLabel'),
    scSugLabel: document.getElementById('scSugLabel'),
    shortcutInputs: Array.from(document.querySelectorAll('.shortcut-input')),
    shortcutStatus: document.getElementById('shortcutStatus'),
    secSiteRules: document.getElementById('secSiteRules'),
    siteRulesDesc: document.getElementById('siteRulesDesc'),
    siteInput: document.getElementById('siteInput'),
    blockSiteBtn: document.getElementById('blockSiteBtn'),
    siteRulesList: document.getElementById('siteRulesList'),
    secDictionary: document.getElementById('secDictionary'),
    dictionaryDesc: document.getElementById('dictionaryDesc'),
    dictKeyInput: document.getElementById('dictKeyInput'),
    dictValInput: document.getElementById('dictValInput'),
    addDictBtn: document.getElementById('addDictBtn'),
    dictList: document.getElementById('dictList'),
    secBackup: document.getElementById('secBackup'),
    exportBtn: document.getElementById('exportBtn'),
    importBtn: document.getElementById('importBtn'),
    importFileInput: document.getElementById('importFileInput'),
    resetBtn: document.getElementById('resetBtn'),
    secLayouts: document.getElementById('secLayouts'),
    avroRefGrid: document.getElementById('avroRefGrid'),
    bijoyRefGrid: document.getElementById('bijoyRefGrid'),
    toast: document.getElementById('toast')
  };

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('is-visible');
    }, 2000);
  }

  function applyTheme(theme) {
    let resolved = theme;
    if (theme === 'system') {
      resolved = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', resolved);
  }

  function renderRefGrid(container, items) {
    while (container.firstChild) container.removeChild(container.firstChild);
    items.forEach(([en, bn]) => {
      const cell = document.createElement('div');
      cell.className = 'ref-key';
      const enEl = document.createElement('span');
      enEl.className = 'ref-en';
      enEl.textContent = en;
      const bnEl = document.createElement('span');
      bnEl.className = 'ref-bn';
      bnEl.textContent = bn;
      cell.appendChild(enEl);
      cell.appendChild(bnEl);
      container.appendChild(cell);
    });
  }

  function renderSiteRules(t) {
    while (els.siteRulesList.firstChild) els.siteRulesList.removeChild(els.siteRulesList.firstChild);
    const entries = Object.entries(settings.siteRules || {});
    if (entries.length === 0) {
      const li = document.createElement('li');
      li.className = 'item-empty';
      li.textContent = t('noSiteRules');
      els.siteRulesList.appendChild(li);
      return;
    }

    entries.forEach(([host, rule]) => {
      const li = document.createElement('li');
      li.className = 'item-row';

      const text = document.createElement('span');
      text.textContent = `${host} (${rule})`;

      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn';
      rmBtn.textContent = t('removeBtn');
      rmBtn.addEventListener('click', async () => {
        const nextRules = { ...(settings.siteRules || {}) };
        delete nextRules[host];
        settings = await Storage.saveSettings({ siteRules: nextRules });
        render();
        showToast(t('savedToast'));
      });

      li.appendChild(text);
      li.appendChild(rmBtn);
      els.siteRulesList.appendChild(li);
    });
  }

  function renderDictionary(t) {
    while (els.dictList.firstChild) els.dictList.removeChild(els.dictList.firstChild);
    const entries = Object.entries(settings.customDictionary || {});
    if (entries.length === 0) {
      const li = document.createElement('li');
      li.className = 'item-empty';
      li.textContent = t('noDictEntries');
      els.dictList.appendChild(li);
      return;
    }

    entries.forEach(([key, val]) => {
      const li = document.createElement('li');
      li.className = 'item-row';

      const text = document.createElement('span');
      text.textContent = `${key} → ${val}`;

      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn';
      rmBtn.textContent = t('removeBtn');
      rmBtn.addEventListener('click', async () => {
        const nextDict = { ...(settings.customDictionary || {}) };
        delete nextDict[key];
        settings = await Storage.saveSettings({ customDictionary: nextDict });
        render();
        showToast(t('savedToast'));
      });

      li.appendChild(text);
      li.appendChild(rmBtn);
      els.dictList.appendChild(li);
    });
  }

  function render() {
    const lang = settings.uiLanguage || 'en';
    const t = (k) => I18n.t(lang, k);

    applyTheme(settings.theme);

    els.settingsTitle.textContent = t('settingsTitle');
    els.settingsSubtitle.textContent = t('settingsSubtitle');
    els.privacyBadge.textContent = t('privacyBadge');
    els.secGeneral.textContent = t('secGeneral');
    els.defaultModeLabel.textContent = t('defaultModeLabel');
    els.showSuggestionsLabel.textContent = t('showSuggestionsLabel');
    els.showSuggestionsDesc.textContent = t('showSuggestionsDesc');
    els.autoCorrectLabel.textContent = t('autoCorrectLabel');
    els.autoCorrectDesc.textContent = t('autoCorrectDesc');
    els.floatingIndicatorLabel.textContent = t('floatingIndicatorLabel');
    els.floatingIndicatorDesc.textContent = t('floatingIndicatorDesc');
    els.secAppearance.textContent = t('secAppearance');
    els.themeLabel.textContent = t('themeLabel');
    els.uiLangLabel.textContent = t('uiLangLabel');
    els.secShortcuts.textContent = t('secShortcuts');
    els.shortcutsDesc.textContent = t('shortcutsDesc');
    els.scBnEnLabel.textContent = t('shortcutToggleBnEn');
    els.scLayoutLabel.textContent = t('shortcutSwitchLayout');
    els.scExtLabel.textContent = t('shortcutToggleExt');
    els.scSugLabel.textContent = t('shortcutToggleSug');
    els.secSiteRules.textContent = t('secSiteRules');
    els.siteRulesDesc.textContent = t('siteRulesDesc');
    els.siteInput.placeholder = t('addSitePlaceholder');
    els.blockSiteBtn.textContent = t('addSiteBtn');
    els.secDictionary.textContent = t('secDictionary');
    els.dictionaryDesc.textContent = t('dictionaryDesc');
    els.dictKeyInput.placeholder = t('dictKeyPlaceholder');
    els.dictValInput.placeholder = t('dictValPlaceholder');
    els.addDictBtn.textContent = t('addDictBtn');
    els.secBackup.textContent = t('secBackup');
    els.exportBtn.textContent = t('exportBtn');
    els.importBtn.textContent = t('importBtn');
    els.resetBtn.textContent = t('resetBtn');
    els.secLayouts.textContent = t('secLayouts');

    els.defaultModeSelect.value = settings.mode;
    els.showSuggestionsToggle.checked = Boolean(settings.showSuggestions);
    els.autoCorrectToggle.checked = Boolean(settings.autoCorrect);
    els.floatingIndicatorToggle.checked = Boolean(settings.floatingIndicator);
    els.themeSelect.value = settings.theme;
    els.uiLangSelect.value = settings.uiLanguage;

    els.shortcutInputs.forEach((input) => {
      const action = input.dataset.action;
      input.value = settings.shortcuts[action] || '';
    });

    renderSiteRules(t);
    renderDictionary(t);
  }

  async function init() {
    settings = await Storage.getSettings();
    renderRefGrid(els.avroRefGrid, AVRO_REF);
    renderRefGrid(els.bijoyRefGrid, BIJOY_REF);
    render();

    const savePatch = async (patch) => {
      settings = await Storage.saveSettings(patch);
      render();
      showToast(I18n.t(settings.uiLanguage, 'savedToast'));
    };

    els.defaultModeSelect.addEventListener('change', () => {
      const mode = els.defaultModeSelect.value;
      const patch = { mode };
      if (mode === Constants.TYPING_MODES.AVRO || mode === Constants.TYPING_MODES.BIJOY) {
        patch.lastBanglaMode = mode;
      }
      savePatch(patch);
    });

    els.showSuggestionsToggle.addEventListener('change', () => savePatch({ showSuggestions: els.showSuggestionsToggle.checked }));
    els.autoCorrectToggle.addEventListener('change', () => savePatch({ autoCorrect: els.autoCorrectToggle.checked }));
    els.floatingIndicatorToggle.addEventListener('change', () => savePatch({ floatingIndicator: els.floatingIndicatorToggle.checked }));
    els.themeSelect.addEventListener('change', () => savePatch({ theme: els.themeSelect.value }));
    els.uiLangSelect.addEventListener('change', () => savePatch({ uiLanguage: els.uiLangSelect.value }));

    els.shortcutInputs.forEach((input) => {
      input.addEventListener('keydown', async (e) => {
        e.preventDefault();
        const combo = Shortcuts.shortcutFromEvent(e);
        if (!combo) return;
        const action = input.dataset.action;
        const check = Shortcuts.validateShortcut(combo, settings.shortcuts, action);
        if (!check.valid) {
          els.shortcutStatus.textContent = I18n.t(settings.uiLanguage, 'shortcutConflict');
          els.shortcutStatus.classList.add('is-error');
          return;
        }
        els.shortcutStatus.classList.remove('is-error');
        els.shortcutStatus.textContent = I18n.t(settings.uiLanguage, 'shortcutSaved');
        await savePatch({
          shortcuts: {
            ...settings.shortcuts,
            [action]: check.normalized
          }
        });
      });
    });

    els.blockSiteBtn.addEventListener('click', async () => {
      const raw = (els.siteInput.value || '').trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
      if (!raw) return;
      const nextRules = { ...(settings.siteRules || {}), [raw]: 'disabled' };
      els.siteInput.value = '';
      await savePatch({ siteRules: nextRules });
    });

    els.addDictBtn.addEventListener('click', async () => {
      const k = (els.dictKeyInput.value || '').trim().toLowerCase();
      const v = (els.dictValInput.value || '').trim();
      if (!k || !v) return;
      const nextDict = { ...(settings.customDictionary || {}), [k]: v };
      els.dictKeyInput.value = '';
      els.dictValInput.value = '';
      await savePatch({ customDictionary: nextDict });
    });

    els.exportBtn.addEventListener('click', () => {
      const json = Storage.exportSettingsJSON(settings);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'universal-bangla-keyboard-settings.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    els.importBtn.addEventListener('click', () => {
      els.importFileInput.click();
    });

    els.importFileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const imported = Storage.parseImportedSettingsJSON(text);
        settings = await Storage.saveSettings(imported);
        render();
        showToast(I18n.t(settings.uiLanguage, 'savedToast'));
      } catch (err) {
        showToast(err.message || 'Invalid JSON');
      } finally {
        els.importFileInput.value = '';
      }
    });

    els.resetBtn.addEventListener('click', async () => {
      const confirmed = window.confirm(I18n.t(settings.uiLanguage, 'resetConfirm'));
      if (!confirmed) return;
      settings = await Storage.resetSettings();
      render();
      showToast(I18n.t(settings.uiLanguage, 'savedToast'));
    });
  }

  init();
})();
