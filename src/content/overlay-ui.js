(function (root) {
  'use strict';

  const Constants =
    typeof module !== 'undefined' && module.exports
      ? require('../shared/constants.js')
      : root.UBKConstants;

  class OverlayUI {
    constructor(handlers) {
      this.handlers = handlers || {};
      this.host = null;
      this.shadow = null;
      this.badgeEl = null;
      this.badgeTextEl = null;
      this.sugBoxEl = null;
      this.selectedIndex = 0;
      this.currentSuggestions = [];
    }

    ensureMounted() {
      if (this.host && this.host.isConnected) return;
      if (!document.body && !document.documentElement) return;

      this.host = document.createElement('div');
      this.host.setAttribute('data-ubk-overlay', 'true');
      this.host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
      this.shadow = this.host.attachShadow({ mode: 'open' });

      const style = document.createElement('style');
      style.textContent = `
        :host {
          all: initial;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Nirmala UI", sans-serif;
        }
        .ubk-badge {
          position: fixed;
          right: 18px;
          bottom: 18px;
          display: none;
          align-items: center;
          gap: 7px;
          padding: 6px 12px;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.9);
          color: #f8fafc;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.01em;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
          border: 1px solid rgba(255, 255, 255, 0.14);
          backdrop-filter: blur(8px);
          pointer-events: auto;
          cursor: pointer;
          user-select: none;
          transition: transform 0.15s ease, opacity 0.15s ease;
        }
        .ubk-badge:hover {
          transform: translateY(-1px);
        }
        .ubk-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #10b981;
          flex-shrink: 0;
        }
        .ubk-badge.is-english .ubk-dot {
          background: #94a3b8;
        }
        .ubk-badge.is-paused .ubk-dot {
          background: #f59e0b;
        }
        .ubk-suggestions {
          position: fixed;
          display: none;
          flex-direction: column;
          min-width: 170px;
          max-width: 280px;
          background: #ffffff;
          color: #0f172a;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          box-shadow: 0 12px 30px rgba(15, 23, 42, 0.18);
          padding: 4px;
          pointer-events: auto;
          font-size: 14px;
        }
        .ubk-sug-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 6px 10px;
          border-radius: 7px;
          cursor: pointer;
          border: none;
          background: transparent;
          color: inherit;
          text-align: left;
          font-family: inherit;
          font-size: 14px;
        }
        .ubk-sug-item:hover,
        .ubk-sug-item.is-active {
          background: #ecfdf5;
          color: #065f46;
        }
        .ubk-sug-num {
          font-size: 11px;
          color: #64748b;
          font-weight: 600;
        }
      `;

      this.badgeEl = document.createElement('button');
      this.badgeEl.type = 'button';
      this.badgeEl.className = 'ubk-badge';
      this.badgeEl.title = 'Click to switch Bangla / English';

      const dot = document.createElement('span');
      dot.className = 'ubk-dot';
      this.badgeTextEl = document.createElement('span');
      this.badgeEl.appendChild(dot);
      this.badgeEl.appendChild(this.badgeTextEl);

      this.badgeEl.addEventListener('mousedown', (e) => {
        e.preventDefault(); // Keep focus in the editable field
      });
      this.badgeEl.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof this.handlers.onToggleMode === 'function') {
          this.handlers.onToggleMode();
        }
      });

      this.sugBoxEl = document.createElement('div');
      this.sugBoxEl.className = 'ubk-suggestions';

      this.shadow.appendChild(style);
      this.shadow.appendChild(this.badgeEl);
      this.shadow.appendChild(this.sugBoxEl);
      (document.body || document.documentElement).appendChild(this.host);
    }

    updateIndicator(settings, siteEnabled) {
      if (!settings || !settings.floatingIndicator) {
        if (this.badgeEl) this.badgeEl.style.display = 'none';
        return;
      }
      this.ensureMounted();
      if (!this.badgeEl) return;

      this.badgeEl.classList.remove('is-english', 'is-paused');
      if (!siteEnabled) {
        this.badgeEl.classList.add('is-paused');
        this.badgeTextEl.textContent = 'BN: Paused';
      } else if (settings.mode === Constants.TYPING_MODES.AVRO) {
        this.badgeTextEl.textContent = 'বাংলা • Avro';
      } else if (settings.mode === Constants.TYPING_MODES.BIJOY) {
        this.badgeTextEl.textContent = 'বাংলা • Bijoy';
      } else {
        this.badgeEl.classList.add('is-english');
        this.badgeTextEl.textContent = 'EN';
      }
      this.badgeEl.style.display = 'inline-flex';
    }

    hideIndicator() {
      if (this.badgeEl) {
        this.badgeEl.style.display = 'none';
      }
    }

    showSuggestions(items, caretRect) {
      if (!items || items.length === 0) {
        this.hideSuggestions();
        return;
      }
      this.ensureMounted();
      if (!this.sugBoxEl) return;

      this.currentSuggestions = items;
      this.selectedIndex = 0;

      while (this.sugBoxEl.firstChild) {
        this.sugBoxEl.removeChild(this.sugBoxEl.firstChild);
      }

      items.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = idx === 0 ? 'ubk-sug-item is-active' : 'ubk-sug-item';

        const wordSpan = document.createElement('span');
        wordSpan.textContent = item.word;

        const numSpan = document.createElement('span');
        numSpan.className = 'ubk-sug-num';
        numSpan.textContent = String(idx + 1);

        btn.appendChild(wordSpan);
        btn.appendChild(numSpan);

        btn.addEventListener('mousedown', (e) => {
          e.preventDefault();
        });
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          if (typeof this.handlers.onPickSuggestion === 'function') {
            this.handlers.onPickSuggestion(item.word);
          }
        });

        this.sugBoxEl.appendChild(btn);
      });

      const vw = window.innerWidth || 1024;
      const vh = window.innerHeight || 768;
      let left = caretRect ? Math.max(8, Math.min(caretRect.left, vw - 220)) : 24;
      let top = caretRect ? caretRect.bottom + 6 : vh - 200;
      if (top + 180 > vh && caretRect) {
        top = Math.max(8, caretRect.top - 160);
      }

      this.sugBoxEl.style.left = `${Math.round(left)}px`;
      this.sugBoxEl.style.top = `${Math.round(top)}px`;
      this.sugBoxEl.style.display = 'flex';
    }

    moveSelection(delta) {
      if (!this.currentSuggestions.length || !this.sugBoxEl) return;
      const count = this.currentSuggestions.length;
      this.selectedIndex = (this.selectedIndex + delta + count) % count;
      const children = this.sugBoxEl.children;
      for (let i = 0; i < children.length; i++) {
        children[i].classList.toggle('is-active', i === this.selectedIndex);
      }
    }

    getSelectedSuggestion() {
      if (!this.currentSuggestions.length) return null;
      return this.currentSuggestions[this.selectedIndex] || this.currentSuggestions[0];
    }

    hideSuggestions() {
      this.currentSuggestions = [];
      this.selectedIndex = 0;
      if (this.sugBoxEl) {
        this.sugBoxEl.style.display = 'none';
      }
    }

    isSuggestionsVisible() {
      return Boolean(this.sugBoxEl && this.sugBoxEl.style.display === 'flex' && this.currentSuggestions.length > 0);
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = OverlayUI;
  }
  root.UBKOverlayUI = OverlayUI;
})(typeof globalThis !== 'undefined' ? globalThis : this);
