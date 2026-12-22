# Universal Bangla Keyboard — Avro & Bijoy (Chrome Extension)

A **100% offline, privacy-first** Google Chrome Extension (Manifest V3) that lets you type Unicode Bangla directly inside website input fields using **Avro Phonetic** and **Bijoy-compatible** keyboard layouts — without installing any external desktop software.

## Features

- **Three Typing Modes:**
  - **English:** Standard keyboard input.
  - **Avro Phonetic:** Real-time English-to-Bangla phonetic transliteration (`ami` → `আমি`, `bangladesh` → `বাংলাদেশ`, `ami banglay likhi` → `আমি বাংলায় লিখি`, `amar sonar bangla` → `আমার সোনার বাংলা`).
  - **Bijoy Unicode:** Traditional Bijoy-compatible layout with automatic Unicode reordering for pre-base vowel signs (`ি`, `ে`, `ৈ`), `ে + consonant + া` → `ো`, independent vowels (`g + kar`), and post-consonant `র্` (রেফ).
- **Advanced Bangla Engine:** Supports vowels, consonants, কার, ফলা, রেফ, হসন্ত, খণ্ড ত (`ৎ`), চন্দ্রবিন্দু (`ঁ`), যুক্তাক্ষর, Bangla digits (`০-৯`), and punctuation (`।`, `৳`).
- **Offline Suggestions & Custom Dictionary:** Local phonetic word suggestions (`Tab` or click to accept) and customizable dictionary entries.
- **Universal Website Compatibility:** Works on `<input>`, `<textarea>`, `contenteditable` editors (ChatGPT, Facebook, Messenger, WhatsApp Web, Gmail, YouTube comments, WordPress), React/Vue/Angular forms, open Shadow DOM, and accessible same-origin iframes.
- **Modern UI & Settings:**
  - Popup with live **Interactive Typing Preview**, **Keyboard Layout Preview**, per-site toggle, and Light/Dark/System themes in both **English** and **বাংলা**.
  - Dedicated Settings page with custom shortcuts (conflict-checked), website blocklist, custom dictionary, and JSON import/export.
- **Privacy & Security First:**
  - Zero network requests, zero telemetry/analytics, zero external dependencies.
  - Automatically disabled in `password`, `number`, `tel`, `email`, `otp`/`pin`/`cvv`, and `readonly`/`disabled` fields.

## Installation (Free — Load Unpacked in Chrome)

1. Download or clone this repository.
2. Open `chrome://extensions/` in Google Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the project folder.
5. Pin **Universal Bangla Keyboard** to your Chrome toolbar.

## Default Keyboard Shortcuts

| Action | Shortcut |
| --- | --- |
| Switch Bangla / English | `Alt + B` |
| Switch Avro / Bijoy | `Alt + M` |
| Enable / Disable Extension | `Alt + Shift + B` |
| Show / Hide Word Suggestions | `Alt + S` |

## Testing

Run the offline unit & integration test suite (requires Node.js 18+):

```bash
node --test tests/*.test.js
```

## Google Docs & Browser Limitations

See [docs/GOOGLE_DOCS_COMPATIBILITY.md](docs/GOOGLE_DOCS_COMPATIBILITY.md) for technical details on Google Docs' canvas renderer and Chrome security boundaries.
