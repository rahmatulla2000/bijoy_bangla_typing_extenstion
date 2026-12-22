(function (root) {
  'use strict';

  const Constants =
    typeof module !== 'undefined' && module.exports
      ? require('./constants.js')
      : root.UBKConstants;

  const MODIFIER_ORDER = ['Ctrl', 'Alt', 'Shift', 'Meta'];

  function normalizeKeyName(rawKey) {
    if (!rawKey || typeof rawKey !== 'string') return '';
    const trimmed = rawKey.trim();
    if (!trimmed) return '';
    const lower = trimmed.toLowerCase();
    if (lower === ' ') return 'Space';
    if (lower === 'spacebar') return 'Space';
    if (lower === 'escape') return 'Esc';
    if (lower.length === 1) return lower.toUpperCase();
    if (/^f\d{1,2}$/i.test(trimmed)) return trimmed.toUpperCase();
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  }

  function parseShortcut(shortcutStr) {
    if (!shortcutStr || typeof shortcutStr !== 'string') return null;
    const parts = shortcutStr
      .split('+')
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length === 0) return null;

    const mods = {
      ctrl: false,
      alt: false,
      shift: false,
      meta: false
    };
    let key = '';

    for (const part of parts) {
      const lower = part.toLowerCase();
      if (lower === 'ctrl' || lower === 'control') mods.ctrl = true;
      else if (lower === 'alt' || lower === 'option') mods.alt = true;
      else if (lower === 'shift') mods.shift = true;
      else if (lower === 'meta' || lower === 'cmd' || lower === 'command' || lower === 'win') mods.meta = true;
      else key = normalizeKeyName(part);
    }

    if (!key) return null;
    // Require at least one modifier unless it's a function key
    const hasModifier = mods.ctrl || mods.alt || mods.shift || mods.meta;
    if (!hasModifier && !/^F\d{1,2}$/.test(key)) return null;

    return { ...mods, key };
  }

  function formatShortcut(parsed) {
    if (!parsed || !parsed.key) return '';
    const tokens = [];
    if (parsed.ctrl) tokens.push('Ctrl');
    if (parsed.alt) tokens.push('Alt');
    if (parsed.shift) tokens.push('Shift');
    if (parsed.meta) tokens.push('Meta');
    tokens.push(normalizeKeyName(parsed.key));
    return tokens.join('+');
  }

  function normalizeShortcutString(shortcutStr) {
    const parsed = parseShortcut(shortcutStr);
    return parsed ? formatShortcut(parsed) : '';
  }

  function shortcutFromEvent(event) {
    if (!event) return '';
    const key = normalizeKeyName(event.key);
    if (!key || ['Control', 'Alt', 'Shift', 'Meta', 'OS'].includes(key)) {
      return '';
    }
    return formatShortcut({
      ctrl: Boolean(event.ctrlKey),
      alt: Boolean(event.altKey),
      shift: Boolean(event.shiftKey),
      meta: Boolean(event.metaKey),
      key
    });
  }

  function matchesShortcut(event, shortcutStr) {
    const parsed = parseShortcut(shortcutStr);
    if (!parsed || !event) return false;
    const eventKey = normalizeKeyName(event.key);
    return (
      Boolean(event.ctrlKey) === parsed.ctrl &&
      Boolean(event.altKey) === parsed.alt &&
      Boolean(event.shiftKey) === parsed.shift &&
      Boolean(event.metaKey) === parsed.meta &&
      eventKey === parsed.key
    );
  }

  function validateShortcut(shortcutStr, allShortcuts, currentActionKey) {
    const normalized = normalizeShortcutString(shortcutStr);
    if (!normalized) {
      return { valid: false, reason: 'invalid_format' };
    }
    const parsed = parseShortcut(normalized);
    // Avoid bare Shift+Letter which breaks uppercase typing
    if (parsed.shift && !parsed.ctrl && !parsed.alt && !parsed.meta && /^[A-Z0-9]$/.test(parsed.key)) {
      return { valid: false, reason: 'shift_only_conflict' };
    }
    if (Constants.RESERVED_BROWSER_SHORTCUTS.has(normalized)) {
      return { valid: false, reason: 'reserved_browser_shortcut' };
    }
    if (allShortcuts && typeof allShortcuts === 'object') {
      for (const [action, existing] of Object.entries(allShortcuts)) {
        if (action === currentActionKey) continue;
        if (normalizeShortcutString(existing) === normalized) {
          return { valid: false, reason: 'duplicate_shortcut', conflictWith: action };
        }
      }
    }
    return { valid: true, normalized };
  }

  const UBKShortcuts = {
    MODIFIER_ORDER,
    parseShortcut,
    formatShortcut,
    normalizeShortcutString,
    shortcutFromEvent,
    matchesShortcut,
    validateShortcut
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = UBKShortcuts;
  }
  root.UBKShortcuts = UBKShortcuts;
})(typeof globalThis !== 'undefined' ? globalThis : this);
