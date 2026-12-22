# Google Docs Compatibility Investigation

## Technical Architecture of Google Docs
Since 2021, Google Docs uses a **canvas-based rendering surface** rather than standard DOM `contenteditable` elements. Text input is routed through an internal hidden iframe (`.docs-texteventtarget-iframe`) and custom event/IME pipelines that do not expose standard DOM text nodes or `Selection`/`Range` offsets to third-party content scripts.

## What Works & What Does Not
1. **Standard Web Editors (Supported):**
   - `<input>`, `<textarea>`, `contenteditable` elements (Facebook, Messenger, WhatsApp Web, Gmail, Google Search, ChatGPT, YouTube comments, WordPress Gutenberg/Classic, government forms, React/Vue/Angular forms, open Shadow DOM, and accessible same-origin iframes).
2. **Google Docs Document Canvas (Limited / Not Natively Supported via Content Script DOM Injection):**
   - Because Google Docs renders text onto `<canvas>` and manages its own internal selection state inside `.docs-texteventtarget-iframe`, `getTextBeforeCursor()` and `replaceTextBeforeCursor()` cannot reliably read or replace previously committed Unicode characters on the canvas without risking cursor desynchronization or duplicate characters.
   - **Recommended Workaround for Google Docs:** Users can either use Chrome's native OS/IME input method for Google Docs, or type/draft in the extension popup's **Interactive Typing Preview** and paste into Google Docs.
3. **Browser-Controlled / Restricted Surfaces (Not Supported by Chrome Security Policy):**
   - `chrome://` pages, Chrome Web Store, New Tab search bar (omnibox), PDF viewer internal controls, and cross-origin `<iframe>` elements without `all_frames` access cannot be modified by extensions due to Chrome Manifest V3 security boundaries.
   - Password fields (`type="password"`), OTP/PIN fields, credit card fields, and `readonly`/`disabled` inputs are intentionally excluded for user privacy and security.
