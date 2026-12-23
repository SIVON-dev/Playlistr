/** The language a song is sung in. The atlas knows it for listed artists; writing systems settle most of the rest. */

const NAMES: Record<string, string> = {
  en: 'English', es: 'Spanish', pt: 'Portuguese', fr: 'French', de: 'German', it: 'Italian', el: 'Greek', tr: 'Turkish', ru: 'Russian', uk: 'Ukrainian',
  pl: 'Polish', cs: 'Czech', sk: 'Slovak', hu: 'Hungarian', ro: 'Romanian', bg: 'Bulgarian', sr: 'Serbian', hr: 'Croatian', bs: 'Bosnian', sl: 'Slovenian',
  mk: 'Macedonian', sq: 'Albanian', nl: 'Dutch', sv: 'Swedish', da: 'Danish', no: 'Norwegian', nb: 'Norwegian', nn: 'Norwegian', fi: 'Finnish', is: 'Icelandic',
  et: 'Estonian', lv: 'Latvian', lt: 'Lithuanian', ja: 'Japanese', ko: 'Korean', zh: 'Chinese', vi: 'Vietnamese', th: 'Thai', id: 'Indonesian', ms: 'Malay',
  tl: 'Filipino', hi: 'Hindi', pa: 'Punjabi', ta: 'Tamil', te: 'Telugu', ml: 'Malayalam', kn: 'Kannada', mr: 'Marathi', gu: 'Gujarati', bn: 'Bengali',
  ur: 'Urdu', ne: 'Nepali', si: 'Sinhala', ar: 'Arabic', fa: 'Persian', he: 'Hebrew', ku: 'Kurdish', az: 'Azerbaijani', hy: 'Armenian', ka: 'Georgian',
  ca: 'Catalan', gl: 'Galician', eu: 'Basque', ga: 'Irish', cy: 'Welsh', gd: 'Gaelic', br: 'Breton', la: 'Latin', yi: 'Yiddish', af: 'Afrikaans', zu: 'Zulu',
  xh: 'Xhosa', sw: 'Swahili', yo: 'Yoruba', ha: 'Hausa', ig: 'Igbo', am: 'Amharic', so: 'Somali', mn: 'Mongolian', kk: 'Kazakh', uz: 'Uzbek', be: 'Belarusian',
  mt: 'Maltese', lb: 'Luxembourgish', ht: 'Haitian', km: 'Khmer', lo: 'Lao', my: 'Burmese', jv: 'Javanese', su: 'Sundanese', fo: 'Faroese', mi: 'Maori', haw: 'Hawaiian',
};

export const languageName = (code: string): string => NAMES[code] ?? '';

/** Genres never split by language: mostly no words, or the language says nothing about where a song belongs. */
export const WORDLESS = new Set(['clas', 'ost', 'amb', 'jazz', 'elec', 'talk', 'kids', 'xmas', 'afr']);

/** Genres named after their language once most of it is one: "Greek", "French", "Turkish" instead of World or Middle Eastern. */
export const NAMED_BY_LANGUAGE = new Set(['world', 'mena']);

/** A genre that already means a language: Latin is never split into "Spanish Latin". */
export const HOME: Record<string, string[]> = {
  lat: ['es'], bra: ['pt'], kpop: ['ko'], jpop: ['ja'], cpop: ['zh'], desi: ['hi', 'pa', 'ur', 'ta', 'te', 'bn', 'ml', 'kn', 'mr', 'gu'],
};

const SCRIPTS: [RegExp, string][] = [
  [/\p{Script=Hiragana}|\p{Script=Katakana}/u, 'ja'],
  [/\p{Script=Hangul}/u, 'ko'],
  [/\p{Script=Greek}/u, 'el'],
  [/\p{Script=Hebrew}/u, 'he'],
  [/\p{Script=Thai}/u, 'th'],
  [/\p{Script=Gurmukhi}/u, 'pa'],
  [/\p{Script=Tamil}/u, 'ta'],
  [/\p{Script=Telugu}/u, 'te'],
  [/\p{Script=Bengali}/u, 'bn'],
  [/\p{Script=Malayalam}/u, 'ml'],
  [/\p{Script=Kannada}/u, 'kn'],
  [/\p{Script=Gujarati}/u, 'gu'],
  [/\p{Script=Devanagari}/u, 'hi'],
  [/\p{Script=Armenian}/u, 'hy'],
  [/\p{Script=Georgian}/u, 'ka'],
  [/\p{Script=Ethiopic}/u, 'am'],
  [/\p{Script=Khmer}/u, 'km'],
  [/\p{Script=Lao}/u, 'lo'],
  [/\p{Script=Myanmar}/u, 'my'],
  [/\p{Script=Sinhala}/u, 'si'],
];

/** The language a piece of text is written in, when its alphabet gives it away. */
export function scriptLanguage(text: string): string {
  for (const [re, code] of SCRIPTS) {
    const m = text.match(new RegExp(re.source, 'gu'));
    // One stray Greek letter ("Σ", "ΔZ") is styling, not Greek.
    if (m && m.length >= 2) return code;
  }
  const cyr = text.match(/\p{Script=Cyrillic}/gu);
  if (cyr && cyr.length >= 2) {
    if (/[іїєґ]/i.test(text)) return 'uk';
    if (/[ђћљњџј]/i.test(text)) return /[ѓќѕ]/i.test(text) ? 'mk' : 'sr';
    if (/ў/i.test(text)) return 'be';
    if (/ъ(?![еёюя])/i.test(text) && !/[ыэё]/i.test(text)) return 'bg';
    return 'ru';
  }
  const ar = text.match(/\p{Script=Arabic}/gu);
  if (ar && ar.length >= 2) return /[ٹڈڑےں]/.test(text) ? 'ur' : /[پچژگ]/.test(text) ? 'fa' : 'ar';
  const han = text.match(/\p{Script=Han}/gu);
  return han && han.length >= 1 ? 'zh' : '';
}
