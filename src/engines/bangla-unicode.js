(function (root) {
  'use strict';

  const CHARS = Object.freeze({
    CHANDRABINDU: '\u0981',
    ANUSVARA: '\u0982',
    VISARGA: '\u0983',
    A: '\u0985',
    AA: '\u0986',
    I: '\u0987',
    II: '\u0988',
    U: '\u0989',
    UU: '\u098A',
    RI: '\u098B',
    E: '\u098F',
    OI: '\u0990',
    O: '\u0993',
    OU: '\u0994',
    KA: '\u0995',
    KHA: '\u0996',
    GA: '\u0997',
    GHA: '\u0998',
    NGA: '\u0999',
    CHA: '\u099A',
    CHHA: '\u099B',
    JA: '\u099C',
    JHA: '\u099D',
    NYA: '\u099E',
    TTA: '\u099F',
    TTHA: '\u09A0',
    DDA: '\u09A1',
    DDHA: '\u09A2',
    NNA: '\u09A3',
    TA: '\u09A4',
    THA: '\u09A5',
    DA: '\u09A6',
    DHA: '\u09A7',
    NA: '\u09A8',
    PA: '\u09AA',
    PHA: '\u09AB',
    BA: '\u09AC',
    BHA: '\u09AD',
    MA: '\u09AE',
    ZHA: '\u09AF',
    RA: '\u09B0',
    LA: '\u09B2',
    SHA: '\u09B6',
    SSA: '\u09B7',
    SA: '\u09B8',
    HA: '\u09B9',
    RRA: '\u09DC',
    RRHA: '\u09DD',
    YYA: '\u09DF',
    KHANDA_TA: '\u09CE',
    AA_KAR: '\u09BE',
    I_KAR: '\u09BF',
    II_KAR: '\u09C0',
    U_KAR: '\u09C1',
    UU_KAR: '\u09C2',
    RI_KAR: '\u09C3',
    E_KAR: '\u09C7',
    OI_KAR: '\u09C8',
    O_KAR: '\u09CB',
    OU_KAR: '\u09CC',
    HASANTA: '\u09CD',
    OU_LENGTH: '\u09D7',
    DARI: '\u0964',
    DOUBLE_DARI: '\u0965',
    TAKA: '\u09F3'
  });

  const VOWELS = new Set([
    CHARS.A, CHARS.AA, CHARS.I, CHARS.II, CHARS.U,
    CHARS.UU, CHARS.RI, CHARS.E, CHARS.OI, CHARS.O, CHARS.OU
  ]);

  const KARS = new Set([
    CHARS.AA_KAR, CHARS.I_KAR, CHARS.II_KAR, CHARS.U_KAR,
    CHARS.UU_KAR, CHARS.RI_KAR, CHARS.E_KAR, CHARS.OI_KAR,
    CHARS.O_KAR, CHARS.OU_KAR
  ]);

  const PRE_KARS = new Set([CHARS.I_KAR, CHARS.E_KAR, CHARS.OI_KAR]);

  const CONSONANTS = new Set([
    CHARS.KA, CHARS.KHA, CHARS.GA, CHARS.GHA, CHARS.NGA,
    CHARS.CHA, CHARS.CHHA, CHARS.JA, CHARS.JHA, CHARS.NYA,
    CHARS.TTA, CHARS.TTHA, CHARS.DDA, CHARS.DDHA, CHARS.NNA,
    CHARS.TA, CHARS.THA, CHARS.DA, CHARS.DHA, CHARS.NA,
    CHARS.PA, CHARS.PHA, CHARS.BA, CHARS.BHA, CHARS.MA,
    CHARS.ZHA, CHARS.RA, CHARS.LA, CHARS.SHA, CHARS.SSA,
    CHARS.SA, CHARS.HA, CHARS.RRA, CHARS.RRHA, CHARS.YYA
  ]);

  const DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

  function isVowel(ch) {
    return VOWELS.has(ch);
  }

  function isKar(ch) {
    return KARS.has(ch);
  }

  function isPreKar(ch) {
    return PRE_KARS.has(ch);
  }

  function isConsonant(ch) {
    return CONSONANTS.has(ch);
  }

  function isBanglaChar(ch) {
    if (!ch) return false;
    const code = ch.charCodeAt(0);
    return (code >= 0x0980 && code <= 0x09ff) || code === 0x0964 || code === 0x0965;
  }

  function convertDigits(str) {
    return str.replace(/[0-9]/g, (d) => DIGITS[Number(d)]);
  }

  const BanglaUnicode = {
    CHARS,
    VOWELS,
    KARS,
    PRE_KARS,
    CONSONANTS,
    DIGITS,
    isVowel,
    isKar,
    isPreKar,
    isConsonant,
    isBanglaChar,
    convertDigits
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BanglaUnicode;
  }
  root.UBKBanglaUnicode = BanglaUnicode;
})(typeof globalThis !== 'undefined' ? globalThis : this);
