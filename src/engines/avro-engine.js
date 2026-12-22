(function (root) {
  'use strict';

  const U =
    typeof module !== 'undefined' && module.exports
      ? require('./bangla-unicode.js')
      : root.UBKBanglaUnicode;

  const Dict =
    typeof module !== 'undefined' && module.exports
      ? require('./dictionary.js')
      : root.UBKDictionary;

  const C = U.CHARS;

  // Multi-character consonant patterns (matched longest-first)
  const CONSONANT_PATTERNS = [
    ['kSh', C.KA + C.HASANTA + C.SSA],
    ['ksh', C.KA + C.HASANTA + C.SSA],
    ['chh', C.CHHA],
    ['ngg', C.NGA + C.HASANTA + C.GA],
    ['ngk', C.NGA + C.HASANTA + C.KA],
    ['ngkh', C.NGA + C.HASANTA + C.KHA],
    ['nggh', C.NGA + C.HASANTA + C.GHA],
    ['ngm', C.NGA + C.HASANTA + C.MA],
    ['nchh', C.NYA + C.HASANTA + C.CHHA],
    ['nch', C.NYA + C.HASANTA + C.CHA],
    ['njh', C.NYA + C.HASANTA + C.JHA],
    ['jNG', C.JA + C.HASANTA + C.NYA],
    ['t``', C.KHANDA_TA],
    ['ch', C.CHA],
    ['sh', C.SHA],
    ['Sh', C.SSA],
    ['th', C.THA],
    ['Th', C.TTHA],
    ['dh', C.DHA],
    ['Dh', C.DDHA],
    ['ph', C.PHA],
    ['bh', C.BHA],
    ['kh', C.KHA],
    ['gh', C.GHA],
    ['jh', C.JHA],
    ['Ng', C.NGA],
    ['nG', C.NGA],
    ['NG', C.NYA],
    ['nj', C.NYA + C.HASANTA + C.JA],
    ['Rh', C.RRHA],
    ['k', C.KA],
    ['g', C.GA],
    ['c', C.CHA],
    ['j', C.JA],
    ['T', C.TTA],
    ['D', C.DDA],
    ['N', C.NNA],
    ['t', C.TA],
    ['d', C.DA],
    ['n', C.NA],
    ['p', C.PA],
    ['f', C.PHA],
    ['b', C.BA],
    ['v', C.BHA],
    ['m', C.MA],
    ['z', C.ZHA],
    ['r', C.RA],
    ['l', C.LA],
    ['S', C.SHA],
    ['s', C.SA],
    ['h', C.HA],
    ['R', C.RRA],
    ['Y', C.YYA],
    ['x', C.KA + C.HASANTA + C.SA]
  ];

  // Vowel patterns: [latin, standalone, kar]
  const VOWEL_PATTERNS = [
    ['rri', C.RI, C.RI_KAR],
    ['oo', C.U, C.U_KAR],
    ['oi', C.OI, C.OI_KAR],
    ['OI', C.OI, C.OI_KAR],
    ['ou', C.OU, C.OU_KAR],
    ['OU', C.OU, C.OU_KAR],
    ['aa', C.AA, C.AA_KAR],
    ['ee', C.II, C.II_KAR],
    ['uu', C.UU, C.UU_KAR],
    ['a', C.AA, C.AA_KAR],
    ['A', C.AA, C.AA_KAR],
    ['i', C.I, C.I_KAR],
    ['I', C.II, C.II_KAR],
    ['u', C.U, C.U_KAR],
    ['U', C.UU, C.UU_KAR],
    ['e', C.E, C.E_KAR],
    ['E', C.E, C.E_KAR],
    ['O', C.O, C.O_KAR],
    ['o', C.A, ''] // inherent vowel after consonant
  ];

  // Sort by key length descending for greedy longest-match
  CONSONANT_PATTERNS.sort((a, b) => b[0].length - a[0].length);
  VOWEL_PATTERNS.sort((a, b) => b[0].length - a[0].length);

  const DIGIT_MAP = {
    '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
    '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯'
  };

  function matchPrefix(str, index, patterns) {
    for (let i = 0; i < patterns.length; i++) {
      const key = patterns[i][0];
      if (str.startsWith(key, index)) {
        return patterns[i];
      }
    }
    return null;
  }

  /**
   * Convert a single phonetic word (no whitespace) to Unicode Bangla.
   */
  function transliterateWord(word, options) {
    if (!word) return '';
    const opts = options || {};

    if (opts.autoCorrect && /^[a-zA-Z]+$/.test(word)) {
      const corrected = Dict.lookupAutocorrect(word, opts.customDictionary);
      if (corrected) return corrected;
    }

    let out = '';
    let i = 0;
    // prevType: 'none' | 'consonant' | 'vowel' | 'kar' | 'modifier' | 'hasanta'
    let prevType = 'none';

    while (i < word.length) {
      const ch = word[i];

      // Explicit conjunct / syllable breaker
      if (ch === '`') {
        prevType = 'vowel';
        i += 1;
        continue;
      }

      // Explicit hasanta
      if (word.startsWith(',,', i)) {
        out += C.HASANTA;
        prevType = 'hasanta';
        i += 2;
        continue;
      }

      // Punctuation
      if (word.startsWith('...', i)) {
        out += '...';
        prevType = 'none';
        i += 3;
        continue;
      }
      if (word.startsWith('..', i)) {
        out += '.';
        prevType = 'none';
        i += 2;
        continue;
      }
      if (ch === '.') {
        out += C.DARI;
        prevType = 'none';
        i += 1;
        continue;
      }
      if (ch === '$') {
        out += C.TAKA;
        prevType = 'none';
        i += 1;
        continue;
      }
      if (ch === '^') {
        out += C.CHANDRABINDU;
        prevType = 'modifier';
        i += 1;
        continue;
      }
      if (ch === ':') {
        out += C.VISARGA;
        prevType = 'modifier';
        i += 1;
        continue;
      }

      // Digits
      if (DIGIT_MAP[ch]) {
        out += DIGIT_MAP[ch];
        prevType = 'none';
        i += 1;
        continue;
      }

      // Check consonant patterns first (so ngk, ngg, etc. win over standalone ng)
      const consMatch = matchPrefix(word, i, CONSONANT_PATTERNS);
      if (consMatch && (consMatch[0].length >= 2 || !word.startsWith('ng', i))) {
        const [latin, bangla] = consMatch;
        if (prevType === 'consonant') {
          out += C.HASANTA + bangla;
        } else {
          out += bangla;
        }
        prevType = bangla === C.KHANDA_TA ? 'modifier' : 'consonant';
        i += latin.length;
        continue;
      }

      // Standalone 'ng' -> anusvara (ং)
      if (word.startsWith('ng', i)) {
        out += C.ANUSVARA;
        prevType = 'modifier';
        i += 2;
        continue;
      }

      // Special: 'Z' (explicit য-ফলা)
      if (ch === 'Z') {
        if (prevType === 'consonant') {
          out += C.HASANTA + C.ZHA;
        } else {
          out += C.ZHA;
        }
        prevType = 'consonant';
        i += 1;
        continue;
      }

      // Special: 'y'
      if (ch === 'y') {
        if (prevType === 'consonant') {
          out += C.HASANTA + C.ZHA;
          prevType = 'consonant';
        } else {
          out += C.YYA;
          prevType = 'consonant';
        }
        i += 1;
        continue;
      }

      // Special: 'w'
      if (ch === 'w') {
        if (prevType === 'consonant') {
          out += C.HASANTA + C.BA;
          prevType = 'consonant';
        } else {
          out += C.O;
          prevType = 'vowel';
        }
        i += 1;
        continue;
      }

      // Check vowel patterns
      const vowelMatch = matchPrefix(word, i, VOWEL_PATTERNS);
      if (vowelMatch) {
        const [, standalone, kar] = vowelMatch;
        if (prevType === 'consonant') {
          out += kar;
          prevType = kar ? 'kar' : 'vowel';
        } else {
          out += standalone;
          prevType = 'vowel';
        }
        i += vowelMatch[0].length;
        continue;
      }

      // Fallback: keep character as-is (punctuation, symbols, etc.)
      out += ch;
      prevType = 'none';
      i += 1;
    }

    return out;
  }

  /**
   * Transliterate a full sentence/phrase preserving whitespace and non-phonetic tokens.
   */
  function transliterate(text, options) {
    if (!text || typeof text !== 'string') return '';
    // Split preserving whitespace tokens
    const tokens = text.split(/(\s+)/);
    return tokens
      .map((tok) => {
        if (!tok || /^\s+$/.test(tok)) return tok;
        return transliterateWord(tok, options);
      })
      .join('');
  }

  function getWordSuggestions(phoneticWord, options) {
    const opts = options || {};
    const phonetic = transliterateWord(phoneticWord, { ...opts, autoCorrect: false });
    return Dict.getSuggestions(phoneticWord, opts.customDictionary, phonetic, opts.limit || 5);
  }

  const AvroEngine = {
    transliterateWord,
    transliterate,
    getWordSuggestions
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = AvroEngine;
  }
  root.UBKAvroEngine = AvroEngine;
})(typeof globalThis !== 'undefined' ? globalThis : this);
