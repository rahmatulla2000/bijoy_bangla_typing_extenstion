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

## How to Download & Install (Simple Step-by-Step Guide)

You do **not** need any coding knowledge or Chrome Web Store account. Follow these easy steps:

### Step 1: Download from GitHub
1. Open the repository page: https://github.com/rahmatulla2000/bijoy_bangla_typing_extenstion
2. Click the green **`<> Code`** button near the top-right.
3. Click **`Download ZIP`**.

### Step 2: Extract the ZIP File
1. Go to your **Downloads** folder and find `bijoy_bangla_typing_extenstion-main.zip`.
2. Right-click the ZIP file and select **`Extract All...`** (or **Extract Here**).
3. You will get a folder named `bijoy_bangla_typing_extenstion-main` (make sure the folder you select in the next step contains `manifest.json`).

### Step 3: Install in Google Chrome
1. Open **Google Chrome** and type `chrome://extensions/` in the address bar, then press **Enter**.
2. Turn **ON** the **`Developer mode`** switch in the top-right corner.
3. Click the **`Load unpacked`** button in the top-left corner.
4. Select the extracted **`bijoy_bangla_typing_extenstion-main`** folder and click **`Select Folder`**.
5. Click the **Extensions (puzzle piece)** icon in Chrome's top-right toolbar and **Pin** **Universal Bangla Keyboard**.

---

## সহজে ডাউনলোড ও ইনস্টল করার নিয়ম (বাংলা গাইড)

১. উপরের সবুজ **`<> Code`** বাটনে ক্লিক করে **`Download ZIP`** এ ক্লিক করুন।
২. ডাউনলোড হওয়া `.zip` ফাইলটির উপর রাইট-ক্লিক করে **`Extract All...`** দিয়ে আনজিপ করুন।
৩. Google Chrome খুলে অ্যাড্রেস বারে লিখুন: `chrome://extensions/` এবং **Enter** চাপুন।
৪. পেজটির উপরে ডান কোণায় **`Developer mode`** সুইচটি **ON** করুন।
৫. বাম দিকে **`Load unpacked`** বাটনে ক্লিক করে আনজিপ করা ফোল্ডারটি (`bijoy_bangla_typing_extenstion-main`) সিলেক্ট করুন।
৬. ব্রাউজারের উপরে ডান কোণায় পাজল আইকন থেকে **Universal Bangla Keyboard** পিন করে ব্যবহার শুরু করুন!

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
