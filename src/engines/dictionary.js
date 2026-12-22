(function (root) {
  'use strict';

  // Curated offline phonetic word list & autocorrect map (zero network, 100% local)
  const BUILTIN_AUTOCORRECT = Object.freeze({
    ami: 'আমি',
    tumi: 'তুমি',
    apni: 'আপনি',
    she: 'সে',
    amar: 'আমার',
    tomar: 'তোমার',
    apnar: 'আপনার',
    amader: 'আমাদের',
    tomader: 'তোমাদের',
    bangla: 'বাংলা',
    banglay: 'বাংলায়',
    bangladesh: 'বাংলাদেশ',
    bangladesher: 'বাংলাদেশের',
    sonar: 'সোনার',
    likhi: 'লিখি',
    likhchi: 'লিখছি',
    likhechi: 'লিখেছি',
    bhalo: 'ভালো',
    valo: 'ভালো',
    kemon: 'কেমন',
    achen: 'আছেন',
    acho: 'আছো',
    achi: 'আছি',
    dhonnobad: 'ধন্যবাদ',
    shagotom: 'স্বাগতম',
    shuvo: 'শুভ',
    sokal: 'সকাল',
    bikal: 'বিকাল',
    ratri: 'রাত্রি',
    ekhon: 'এখন',
    kokhon: 'কখন',
    kothay: 'কোথায়',
    keno: 'কেন',
    kivabe: 'কিভাবে',
    ki: 'কি',
    kono: 'কোনো',
    kichu: 'কিছু',
    sob: 'সব',
    sobai: 'সবাই',
    oneke: 'অনেকে',
    onek: 'অনেক',
    sundor: 'সুন্দর',
    shundor: 'সুন্দর',
    priyo: 'প্রিয়',
    bondhu: 'বন্ধু',
    manush: 'মানুষ',
    jibon: 'জীবন',
    somoy: 'সময়',
    shomoy: 'সময়',
    kaj: 'কাজ',
    kotha: 'কথা',
    boi: 'বই',
    khabar: 'খাবার',
    pani: 'পানি',
    jol: 'জল',
    akash: 'আকাশ',
    nodi: 'নদী',
    desh: 'দেশ',
    bhasha: 'ভাষা',
    vasa: 'ভাষা',
    shikkha: 'শিক্ষা',
    biggan: 'বিজ্ঞান',
    projukti: 'প্রযুক্তি',
    somossa: 'সমস্যা',
    somadhan: 'সমাধান',
    sahajjo: 'সাহায্য',
    onurodh: 'অনুরোধ',
    proyojon: 'প্রয়োজন',
    chomotkar: 'চমৎকার',
    hoyeche: 'হয়েছে',
    koreche: 'করেছে',
    korchi: 'করছি',
    korbo: 'করবো',
    jabo: 'যাবো',
    asbo: 'আসবো',
    ashbo: 'আসবো',
    dekha: 'দেখা',
    hobe: 'হবে',
    hoy: 'হয়',
    na: 'না',
    ha: 'হ্যাঁ',
    hyan: 'হ্যাঁ',
    ebong: 'এবং',
    kintu: 'কিন্তু',
    tobe: 'তবে',
    jodi: 'যদি',
    tahole: 'তাহলে',
    karon: 'কারণ',
    jonno: 'জন্য',
    theke: 'থেকে',
    sathe: 'সাথে',
    shathe: 'সাথে',
    por: 'পর',
    age: 'আগে',
    upor: 'উপর',
    niche: 'নিচে',
    vitore: 'ভিতরে',
    baire: 'বাইরে',
    aj: 'আজ',
    kal: 'কাল',
    goto: 'গত',
    agami: 'আগামী',
    bochor: 'বছর',
    mash: 'মাস',
    din: 'দিন',
    ghonta: 'ঘণ্টা',
    minit: 'মিনিট',
    dhaka: 'ঢাকা',
    chattogram: 'চট্টগ্রাম',
    rajshahi: 'রাজশাহী',
    sylhet: 'সিলেট',
    khulna: 'খুলনা',
    barishal: 'বরিশাল',
    rangpur: 'রংপুর',
    mymensingh: 'ময়মনসিংহ'
  });

  function getSuggestions(phoneticInput, customDict, phoneticResult, limit) {
    const maxResults = typeof limit === 'number' && limit > 0 ? limit : 5;
    if (!phoneticInput || typeof phoneticInput !== 'string') return [];

    const query = phoneticInput.toLowerCase();
    const seen = new Set();
    const results = [];

    const addCandidate = (word, source) => {
      if (!word || seen.has(word)) return;
      seen.add(word);
      results.push({ word, source });
    };

    // 1. Exact custom dictionary match
    if (customDict && Object.prototype.hasOwnProperty.call(customDict, query)) {
      addCandidate(customDict[query], 'custom');
    }

    // 2. Exact built-in autocorrect match
    if (Object.prototype.hasOwnProperty.call(BUILTIN_AUTOCORRECT, query)) {
      addCandidate(BUILTIN_AUTOCORRECT[query], 'dictionary');
    }

    // 3. Direct phonetic transliteration
    if (phoneticResult) {
      addCandidate(phoneticResult, 'phonetic');
    }

    // 4. Prefix matches from custom dictionary
    if (customDict && results.length < maxResults) {
      for (const [key, val] of Object.entries(customDict)) {
        if (key.startsWith(query) && key !== query) {
          addCandidate(val, 'custom');
          if (results.length >= maxResults) break;
        }
      }
    }

    // 5. Prefix matches from built-in dictionary
    if (results.length < maxResults) {
      for (const [key, val] of Object.entries(BUILTIN_AUTOCORRECT)) {
        if (key.startsWith(query) && key !== query) {
          addCandidate(val, 'dictionary');
          if (results.length >= maxResults) break;
        }
      }
    }

    return results.slice(0, maxResults);
  }

  function lookupAutocorrect(phoneticInput, customDict) {
    if (!phoneticInput || typeof phoneticInput !== 'string') return null;
    const query = phoneticInput.toLowerCase();
    if (customDict && Object.prototype.hasOwnProperty.call(customDict, query)) {
      return customDict[query];
    }
    if (Object.prototype.hasOwnProperty.call(BUILTIN_AUTOCORRECT, query)) {
      return BUILTIN_AUTOCORRECT[query];
    }
    return null;
  }

  const UBKDictionary = {
    BUILTIN_AUTOCORRECT,
    getSuggestions,
    lookupAutocorrect
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = UBKDictionary;
  }
  root.UBKDictionary = UBKDictionary;
})(typeof globalThis !== 'undefined' ? globalThis : this);
