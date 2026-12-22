(function (root) {
  'use strict';

  const Constants =
    typeof module !== 'undefined' && module.exports
      ? require('../shared/constants.js')
      : root.UBKConstants;

  /**
   * Resolve the deepest focused element, piercing open Shadow DOM trees.
   */
  function getDeepActiveElement(doc) {
    const rootDoc = doc || (typeof document !== 'undefined' ? document : null);
    if (!rootDoc) return null;
    let active = rootDoc.activeElement;
    while (active && active.shadowRoot && active.shadowRoot.activeElement) {
      active = active.shadowRoot.activeElement;
    }
    return active;
  }

  /**
   * Resolve the actual event target, piercing open Shadow DOM via composedPath().
   */
  function getEventTarget(event) {
    if (!event) return null;
    if (typeof event.composedPath === 'function') {
      const path = event.composedPath();
      if (path && path.length > 0 && path[0] && path[0].nodeType === 1) {
        return path[0];
      }
    }
    return event.target || null;
  }

  function isTextInputElement(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = (el.tagName || '').toUpperCase();
    if (tag === 'TEXTAREA') return true;
    if (tag === 'INPUT') {
      const type = (el.getAttribute('type') || el.type || 'text').toLowerCase();
      return !Constants.NON_TEXT_OR_SENSITIVE_INPUT_TYPES.has(type);
    }
    return false;
  }

  function isContentEditableElement(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.isContentEditable) return true;
    const attr = el.getAttribute && el.getAttribute('contenteditable');
    return attr === '' || attr === 'true' || attr === 'plaintext-only';
  }

  function isSensitiveField(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el.disabled || el.readOnly) return true;

    const tag = (el.tagName || '').toUpperCase();
    if (tag === 'INPUT') {
      const type = (el.getAttribute('type') || el.type || 'text').toLowerCase();
      if (Constants.NON_TEXT_OR_SENSITIVE_INPUT_TYPES.has(type)) {
        return true;
      }
    }

    const inputMode = (el.getAttribute && el.getAttribute('inputmode') || '').toLowerCase();
    if (inputMode === 'numeric' || inputMode === 'tel') {
      return true;
    }

    const autocomplete = (el.getAttribute && el.getAttribute('autocomplete') || '').toLowerCase();
    if (autocomplete) {
      const tokens = autocomplete.split(/\s+/);
      for (const tok of tokens) {
        if (Constants.SENSITIVE_AUTOCOMPLETE_TOKENS.has(tok)) {
          return true;
        }
      }
    }

    const descriptors = [
      el.name || '',
      el.id || '',
      (el.getAttribute && el.getAttribute('aria-label')) || '',
      (el.getAttribute && el.getAttribute('placeholder')) || '',
      (el.getAttribute && el.getAttribute('data-testid')) || ''
    ].join(' ');

    if (Constants.SENSITIVE_FIELD_NAME_REGEX.test(descriptors)) {
      return true;
    }

    return false;
  }

  function isEditableTarget(el) {
    if (!el || el.nodeType !== 1) return false;
    if (isSensitiveField(el)) return false;
    return isTextInputElement(el) || isContentEditableElement(el);
  }

  function getNativeValueSetter(el) {
    const tag = (el.tagName || '').toUpperCase();
    const proto =
      tag === 'TEXTAREA'
        ? (typeof HTMLTextAreaElement !== 'undefined' ? HTMLTextAreaElement.prototype : null)
        : (typeof HTMLInputElement !== 'undefined' ? HTMLInputElement.prototype : null);
    if (!proto) return null;
    const desc = Object.getOwnPropertyDescriptor(proto, 'value');
    return desc && typeof desc.set === 'function' ? desc.set : null;
  }

  function dispatchInputEvent(el, data, inputType) {
    try {
      const evt =
        typeof InputEvent === 'function'
          ? new InputEvent('input', {
              bubbles: true,
              composed: true,
              cancelable: false,
              data: data || '',
              inputType: inputType || 'insertText'
            })
          : new Event('input', { bubbles: true, composed: true });
      el.dispatchEvent(evt);
    } catch (_) {
      const fallback = new Event('input', { bubbles: true });
      el.dispatchEvent(fallback);
    }
  }

  /**
   * Read text immediately before the caret (up to maxLen chars) for context-aware engines.
   */
  function getTextBeforeCursor(el, maxLen) {
    const limit = maxLen || 64;
    if (isTextInputElement(el)) {
      const start = typeof el.selectionStart === 'number' ? el.selectionStart : el.value.length;
      const from = Math.max(0, start - limit);
      return el.value.slice(from, start);
    }

    if (isContentEditableElement(el)) {
      const doc = el.ownerDocument || document;
      const sel = doc.getSelection ? doc.getSelection() : window.getSelection();
      if (!sel || sel.rangeCount === 0) return '';
      const range = sel.getRangeAt(0);
      let container = range.startContainer;
      let offset = range.startOffset;
      if (container && container.nodeType === 1 && offset > 0) {
        const prevChild = container.childNodes[offset - 1];
        if (prevChild && prevChild.nodeType === 3) {
          container = prevChild;
          offset = (prevChild.nodeValue || '').length;
        }
      }
      if (container && container.nodeType === 3) {
        const text = container.nodeValue || '';
        const from = Math.max(0, offset - limit);
        return text.slice(from, offset);
      }
      return '';
    }

    return '';
  }

  /**
   * Replace `deleteCount` characters immediately before the cursor with `insertText`.
   * Works across standard inputs, React/Vue/Angular controlled inputs, and contenteditable editors.
   */
  function replaceTextBeforeCursor(el, deleteCount, insertText) {
    const del = Math.max(0, deleteCount || 0);
    const text = insertText || '';

    if (isTextInputElement(el)) {
      const val = el.value || '';
      const selStart = typeof el.selectionStart === 'number' ? el.selectionStart : val.length;
      const selEnd = typeof el.selectionEnd === 'number' ? el.selectionEnd : selStart;
      const replaceStart = Math.max(0, selStart - del);
      const nextVal = val.slice(0, replaceStart) + text + val.slice(selEnd);
      const nextCursor = replaceStart + text.length;

      const setter = getNativeValueSetter(el);
      if (setter) {
        setter.call(el, nextVal);
      } else {
        el.value = nextVal;
      }

      if (typeof el.setSelectionRange === 'function') {
        try {
          el.setSelectionRange(nextCursor, nextCursor);
        } catch (_) {
          // Some input types do not support setSelectionRange
        }
      }

      dispatchInputEvent(el, text, 'insertText');
      return true;
    }

    if (isContentEditableElement(el)) {
      const doc = el.ownerDocument || document;
      const sel = doc.getSelection ? doc.getSelection() : window.getSelection();
      if (!sel || sel.rangeCount === 0) return false;

      const range = sel.getRangeAt(0);

      // If there is an active selection, collapse/delete it first
      if (!range.collapsed) {
        range.deleteContents();
      }

      let inserted = false;
      if (typeof doc.execCommand === 'function') {
        try {
          // Delete `del` characters backward via native execCommand('delete') so rich editors
          // (ProseMirror/ChatGPT, Lexical/Facebook/WhatsApp) update their internal state cleanly.
          for (let i = 0; i < del; i++) {
            doc.execCommand('delete', false, null);
          }
          inserted = doc.execCommand('insertText', false, text);
        } catch (_) {
          inserted = false;
        }
      }

      if (!inserted) {
        if (del > 0) {
          let container = range.startContainer;
          let offset = range.startOffset;
          if (container && container.nodeType === 1 && offset > 0) {
            const prevChild = container.childNodes[offset - 1];
            if (prevChild && prevChild.nodeType === 3) {
              container = prevChild;
              offset = (prevChild.nodeValue || '').length;
            }
          }
          if (container && container.nodeType === 3 && offset >= del) {
            const delRange = doc.createRange();
            delRange.setStart(container, offset - del);
            delRange.setEnd(container, offset);
            sel.removeAllRanges();
            sel.addRange(delRange);
          } else if (typeof sel.modify === 'function') {
            for (let i = 0; i < del; i++) {
              sel.modify('extend', 'backward', 'character');
            }
          }
        }
        const activeRange = sel.rangeCount > 0 ? sel.getRangeAt(0) : range;
        activeRange.deleteContents();
        const textNode = doc.createTextNode(text);
        activeRange.insertNode(textNode);
        const afterRange = doc.createRange();
        afterRange.setStartAfter(textNode);
        afterRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(afterRange);
        dispatchInputEvent(el, text, 'insertText');
      }

      return true;
    }

    return false;
  }

  /**
   * Get viewport coordinates near the caret for positioning the suggestion bar.
   */
  function getCaretRect(el) {
    if (!el) return null;
    if (isContentEditableElement(el)) {
      const doc = el.ownerDocument || document;
      const sel = doc.getSelection ? doc.getSelection() : null;
      if (sel && sel.rangeCount > 0) {
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        if (rect && (rect.width > 0 || rect.height > 0 || rect.top > 0 || rect.left > 0)) {
          return rect;
        }
      }
    }
    if (typeof el.getBoundingClientRect === 'function') {
      return el.getBoundingClientRect();
    }
    return null;
  }

  const DomAdapter = {
    getDeepActiveElement,
    getEventTarget,
    isTextInputElement,
    isContentEditableElement,
    isSensitiveField,
    isEditableTarget,
    getTextBeforeCursor,
    replaceTextBeforeCursor,
    getCaretRect
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DomAdapter;
  }
  root.UBKDomAdapter = DomAdapter;
})(typeof globalThis !== 'undefined' ? globalThis : this);
