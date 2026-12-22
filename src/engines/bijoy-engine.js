(function (root) {
  'use strict';

  const U =
    typeof module !== 'undefined' && module.exports
      ? require('./bangla-unicode.js')
      : root.UBKBanglaUnicode;

  const C = U.CHARS;

  // Standard Bijoy-compatible Unicode keymap (no proprietary fonts; pure Unicode output)
  const BIJOY_KEYMAP = Object.freeze({
    // Top row
    q: { type: 'cons', char: C.NGA },
    Q: { type: 'mod', char: C.ANUSVARA },
    w: { type: 'cons', char: C.ZHA },
    W: { type: 'cons', char: C.YYA },
    e: { type: 'cons', char: C.DDA },
    E: { type: 'cons', char: C.DDHA },
    r: { type: 'cons', char: C.PA },
    R: { type: 'cons', char: C.PHA },
    t: { type: 'cons', char: C.TTA },
    T: { type: 'cons', char: C.TTHA },
    y: { type: 'cons', char: C.CHA },
    Y: { type: 'cons', char: C.CHHA },
    u: { type: 'cons', char: C.JA },
    U: { type: 'cons', char: C.JHA },
    i: { type: 'cons', char: C.HA },
    I: { type: 'cons', char: C.NYA },
    o: { type: 'cons', char: C.GA },
    O: { type: 'cons', char: C.GHA },
    p: { type: 'cons', char: C.RRA },
    P: { type: 'cons', char: C.RRHA },

    // Home row
    a: { type: 'kar', char: C.RI_KAR, indep: C.RI },
    A: { type: 'reph', char: C.RA + C.HASANTA },
    s: { type: 'kar', char: C.U_KAR, indep: C.U },
    S: { type: 'kar', char: C.UU_KAR, indep: C.UU },
    d: { type: 'pre_kar', char: C.I_KAR, indep: C.I },
    D: { type: 'kar', char: C.II_KAR, indep: C.II },
    f: { type: 'kar', char: C.AA_KAR, indep: C.AA },
    F: { type: 'vowel', char: C.A },
    g: { type: 'hasanta', char: C.HASANTA },
    G: { type: 'punct', char: C.DARI },
    h: { type: 'cons', char: C.BA },
    H: { type: 'cons', char: C.BHA },
    j: { type: 'cons', char: C.KA },
    J: { type: 'cons', char: C.KHA },
    k: { type: 'cons', char: C.TA },
    K: { type: 'cons', char: C.THA },
    l: { type: 'cons', char: C.DA },
    L: { type: 'cons', char: C.DHA },

    // Bottom row
    z: { type: 'phola', char: C.HASANTA + C.RA },
    Z: { type: 'phola', char: C.HASANTA + C.ZHA },
    x: { type: 'vowel', char: C.O },
    X: { type: 'kar', char: C.OU_KAR, indep: C.OU },
    c: { type: 'pre_kar', char: C.E_KAR, indep: C.E },
    C: { type: 'pre_kar', char: C.OI_KAR, indep: C.OI },
    v: { type: 'cons', char: C.RA },
    V: { type: 'cons', char: C.LA },
    b: { type: 'cons', char: C.NA },
    B: { type: 'cons', char: C.NNA },
    n: { type: 'cons', char: C.SA },
    N: { type: 'cons', char: C.SSA },
    m: { type: 'cons', char: C.MA },
    M: { type: 'cons', char: C.SHA },

    // Special & digits
    '\\': { type: 'cons', char: C.KHANDA_TA },
    '|': { type: 'mod', char: C.VISARGA },
    '&': { type: 'mod', char: C.CHANDRABINDU },
    '$': { type: 'punct', char: C.TAKA },
    '0': { type: 'digit', char: '০' },
    '1': { type: 'digit', char: '১' },
    '2': { type: 'digit', char: '২' },
    '3': { type: 'digit', char: '৩' },
    '4': { type: 'digit', char: '৪' },
    '5': { type: 'digit', char: '৫' },
    '6': { type: 'digit', char: '৬' },
    '7': { type: 'digit', char: '৭' },
    '8': { type: 'digit', char: '৮' },
    '9': { type: 'digit', char: '৯' }
  });

  function isMappedKey(key) {
    return Object.prototype.hasOwnProperty.call(BIJOY_KEYMAP, key);
  }

  /**
   * Process a single Bijoy keystroke given the text immediately preceding the cursor.
   * Returns { deleteCount, insertText } or null if key is not mapped.
   */
  function processKey(textBeforeCursor, key) {
    const entry = BIJOY_KEYMAP[key];
    if (!entry) return null;

    const prev = textBeforeCursor || '';
    const lastChar = prev.length > 0 ? prev[prev.length - 1] : '';
    const secondLastChar = prev.length > 1 ? prev[prev.length - 2] : '';

    // 1. If previous char was HASANTA (g), and user types a kar/pre_kar -> independent vowel!
    if (lastChar === C.HASANTA && (entry.type === 'kar' || entry.type === 'pre_kar')) {
      return {
        deleteCount: 1,
        insertText: entry.indep
      };
    }

    // 2. If user types a consonant:
    if (entry.type === 'cons') {
      // Case 2a: Pending pre_kar at the end (user typed ি / ে / ৈ before consonant)
      if (U.isPreKar(lastChar)) {
        return {
          deleteCount: 1,
          insertText: entry.char + lastChar
        };
      }
      // Case 2b: Previous was consonant + pre_kar, Wait: if user typed ক + ি + গ(্) + ত,
      // when গ(্) was typed, we want ত to move before ি!
      // Let's check: if prev ends with (pre_kar + HASANTA), shift pre_kar after new consonant!
      if (lastChar === C.HASANTA && U.isPreKar(secondLastChar)) {
        return {
          deleteCount: 2,
          insertText: C.HASANTA + entry.char + secondLastChar
        };
      }

      return {
        deleteCount: 0,
        insertText: entry.char
      };
    }

    // 3. If user types HASANTA (g) while a pre_kar is right at the end after a consonant:
    // e.g. কি + ্ -> ক্ি (so next consonant ত produces ক্তি!)
    if (entry.type === 'hasanta') {
      if (U.isPreKar(lastChar) && U.isConsonant(secondLastChar)) {
        return {
          deleteCount: 1,
          insertText: C.HASANTA + lastChar
        };
      }
      return {
        deleteCount: 0,
        insertText: C.HASANTA
      };
    }

    // 4. If user types AA_KAR (f = া) after E_KAR (ে): combine into O_KAR (ো)!
    if (entry.char === C.AA_KAR && lastChar === C.E_KAR && U.isConsonant(secondLastChar)) {
      return {
        deleteCount: 1,
        insertText: C.O_KAR
      };
    }

    // 5. If user types OU_KAR (X = ৌ) after E_KAR (ে): combine into OU_KAR (ৌ)!
    if (entry.char === C.OU_KAR && lastChar === C.E_KAR && U.isConsonant(secondLastChar)) {
      return {
        deleteCount: 1,
        insertText: C.OU_KAR
      };
    }

    // 6. Reph (A = র্): in Bijoy, typed AFTER the consonant cluster
    // Find the start of the trailing consonant cluster (including any trailing kar)
    if (entry.type === 'reph') {
      let idx = prev.length;
      // Skip trailing kar if any
      if (idx > 0 && U.isKar(prev[idx - 1])) {
        idx -= 1;
      }
      // Walk back through consonant + (hasanta + consonant)*
      if (idx > 0 && U.isConsonant(prev[idx - 1])) {
        idx -= 1;
        while (idx >= 2 && prev[idx - 1] === C.HASANTA && U.isConsonant(prev[idx - 2])) {
          idx -= 2;
        }
        const tail = prev.slice(idx);
        return {
          deleteCount: tail.length,
          insertText: entry.char + tail
        };
      }
      return {
        deleteCount: 0,
        insertText: entry.char
      };
    }

    // 7. Phola (z = ্র, Z = ্য): if there is a trailing pre_kar after consonant, keep pre_kar at end
    if (entry.type === 'phola') {
      if (U.isPreKar(lastChar) && U.isConsonant(secondLastChar)) {
        return {
          deleteCount: 1,
          insertText: entry.char + lastChar
        };
      }
      return {
        deleteCount: 0,
        insertText: entry.char
      };
    }

    // Default: insert mapped character
    return {
      deleteCount: 0,
      insertText: entry.char
    };
  }

  /**
   * Convenience helper: convert an entire Bijoy keystroke sequence string to Unicode Bangla.
   */
  function convertSequence(sequence) {
    if (!sequence || typeof sequence !== 'string') return '';
    let result = '';
    for (let i = 0; i < sequence.length; i++) {
      const ch = sequence[i];
      const action = processKey(result, ch);
      if (!action) {
        result += ch;
      } else {
        if (action.deleteCount > 0) {
          result = result.slice(0, result.length - action.deleteCount);
        }
        result += action.insertText;
      }
    }
    return result;
  }

  const BijoyEngine = {
    BIJOY_KEYMAP,
    isMappedKey,
    processKey,
    convertSequence
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BijoyEngine;
  }
  root.UBKBijoyEngine = BijoyEngine;
})(typeof globalThis !== 'undefined' ? globalThis : this);
