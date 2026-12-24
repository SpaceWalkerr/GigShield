export const languageModes = {
  ENGLISH: "english",
  HINDI: "hindi",
  HINGLISH: "hinglish",
};

/*
 * Hinglish fallback.
 *
 * New copy passes a hand-written Hinglish line. Older copy only has Hindi, so
 * this turns Devanagari into the spelling people actually type: it drops the
 * silent "a" (kamai, not kamaaee), and uses everyday spellings for common words.
 */
const consonants = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n", च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", व: "v", श: "sh",
  ष: "sh", स: "s", ह: "h", क़: "q", ख़: "kh", ग़: "g", ज़: "z", फ़: "f", ड़: "d", ढ़: "dh",
};
const vowels = { अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo", ऋ: "ri", ए: "e", ऐ: "ai", ऑ: "o", ओ: "o", औ: "au" };
const signs = { "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "े": "e", "ै": "ai", "ॉ": "o", "ो": "o", "ौ": "au" };
const digits = { "०": "0", "१": "1", "२": "2", "३": "3", "४": "4", "५": "5", "६": "6", "७": "7", "८": "8", "९": "9" };
const nukta = "\u093c";
const virama = "\u094d";

const everyday = {
  में: "mein", मैं: "main", है: "hai", हैं: "hain", हूं: "hoon", यह: "yeh", ये: "yeh", वह: "woh", वे: "woh",
  और: "aur", नहीं: "nahin", पहले: "pehle", पहला: "pehla", पहली: "pehli", कहां: "kahan", यहां: "yahan", वहां: "wahan",
  वाला: "wala", वाली: "wali", वाले: "wale", शहर: "shehar", वजह: "wajah", लिए: "liye", लिये: "liye", गया: "gaya",
  गई: "gayi", गए: "gaye", हुआ: "hua", हुई: "hui", हुए: "hue", आप: "aap", आपका: "aapka", आपकी: "aapki", आपके: "aapke",
  आपको: "aapko", आज: "aaj", पैसा: "paisa", पैसे: "paise", काम: "kaam", समय: "time", बारिश: "baarish", भुगतान: "payout",
  सुरक्षा: "suraksha", जोखिम: "risk", राइडर: "rider", राइडर्स: "riders", प्लान: "plan", कवर: "cover", ऐप: "app",
  ज़ोन: "zone", जोन: "zone", हफ्ता: "hafta", हफ्ते: "hafte", डिलीवरी: "delivery", प्लेटफॉर्म: "platform", प्रोफ़ाइल: "profile",
  प्रोफाइल: "profile", साप्ताहिक: "weekly", डैशबोर्ड: "dashboard", मौसम: "mausam", हर: "har", कम: "kam", कर: "kar",
  पर: "par", से: "se", को: "ko", का: "ka", की: "ki", के: "ke", तक: "tak", जब: "jab", तब: "tab", सब: "sab",
};

function transliterateWord(word) {
  const letters = Array.from(word);
  const units = [];

  for (let i = 0; i < letters.length; i += 1) {
    let char = letters[i];
    if (letters[i + 1] === nukta) {
      char = (char + nukta).normalize("NFC");
      i += 1;
      if (!consonants[char] && !consonants[char.normalize("NFD")]) char = letters[i - 1];
    }
    const base = consonants[char] || consonants[char.normalize("NFD")];
    if (base) {
      const next = letters[i + 1];
      if (next === virama) {
        units.push({ c: base, v: "" });
        i += 1;
      } else if (signs[next]) {
        units.push({ c: base, v: signs[next] });
        i += 1;
      } else {
        units.push({ c: base, v: "a", silent: true });
      }
    } else if (vowels[char]) {
      units.push({ c: "", v: vowels[char] });
    } else if (char === "ं" || char === "ँ") {
      units.push({ c: "n", v: "", nasal: true });
    } else if (char === "ः") {
      units.push({ c: "h", v: "" });
    } else {
      units.push({ c: char, v: "" });
    }
  }

  // the inherent "a" falls silent at the end of a word, and between two sounded syllables
  const last = units.length - 1;
  if (last > 0 && units[last].silent) units[last].v = "";
  for (let i = last - 1; i > 0; i -= 1) {
    if (units[i].silent && units[i].v && units[i - 1].v && units[i + 1].v && !units[i + 1].nasal) units[i].v = "";
  }

  return units
    .map((unit, index) => {
      const atEnd = units.slice(index + 1).every((later) => later.nasal);
      let vowel = unit.v;
      if (vowel === "aa") vowel = "a";
      if (vowel === "ee" && atEnd) vowel = "i";
      if (vowel === "oo" && atEnd) vowel = "u";
      return unit.c + vowel;
    })
    .join("");
}

export function hindiToHinglish(text) {
  if (typeof text !== "string" || !text) return text;
  const plain = text
    .replace(/[\u0900-\u0963\u0970-\u097f]+/g, (word) => everyday[word] || everyday[word.normalize("NFC")] || transliterateWord(word))
    .replace(/[०-९]/g, (digit) => digits[digit])
    .replace(/\s*[।॥]/g, ".");
  return plain.replace(/(^|[.!?]\s+)([a-z])/g, (_match, lead, letter) => lead + letter.toUpperCase());
}

export function selectLabel(languageMode, english, hindi, hinglish) {
  if (languageMode === languageModes.HINDI) {
    return hindi ?? english;
  }
  if (languageMode === languageModes.HINGLISH) {
    return hinglish ?? hindiToHinglish(hindi) ?? english;
  }
  return english;
}
