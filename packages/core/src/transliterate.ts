/**
 * Romanized Nepali to Devanagari, for typing Nepali on an English keyboard: `namaste` → नमस्ते,
 * `kaaThamaaDauM` → काठमाडौं.
 *
 * The scheme is deterministic, so people can learn it and get the same result every time:
 *
 * | Type | Get | Type | Get | Type | Get |
 * | --- | --- | --- | --- | --- | --- |
 * | a | अ / (no sign) | aa, A | आ / ा | i | इ / ि |
 * | ee, I | ई / ी | u | उ / ु | oo, U | ऊ / ू |
 * | e | ए / े | ai | ऐ / ै | o | ओ / ो |
 * | au | औ / ौ | ri, R | ऋ / ृ | M | ं (anusvara) |
 * | ~ | ँ (chandrabindu) | H | ः (visarga) | . | । (purnabiram) |
 * | k kh g gh ng | क ख ग घ ङ | ch chh j jh NY | च छ ज झ ञ | T Th D Dh N | ट ठ ड ढ ण |
 * | t th d dh n | त थ द ध न | p ph/f b bh m | प फ ब भ म | y r l w/v | य र ल व |
 * | sh Sh s h | श ष स ह | ksh tr gy | क्ष त्र ज्ञ | x | ् (explicit halant) |
 *
 * A consonant before another consonant joins it (`namaste` → नमस्ते). A consonant at the end of a
 * word keeps its inherent vowel, as Nepali is written (`raam` → राम); type `x` after it for a
 * visible halant (`bidwaanx` → बिद्वान्).
 */

const CONSONANTS: ReadonlyArray<readonly [string, string]> = [
  ["ksh", "क्ष"],
  ["chh", "छ"],
  ["kh", "ख"],
  ["gh", "घ"],
  ["ng", "ङ"],
  ["ch", "च"],
  ["jh", "झ"],
  ["NY", "ञ"],
  ["Th", "ठ"],
  ["Dh", "ढ"],
  ["th", "थ"],
  ["dh", "ध"],
  ["ph", "फ"],
  ["bh", "भ"],
  ["sh", "श"],
  ["Sh", "ष"],
  ["tr", "त्र"],
  ["gy", "ज्ञ"],
  ["k", "क"],
  ["g", "ग"],
  ["c", "च"],
  ["j", "ज"],
  ["T", "ट"],
  ["D", "ड"],
  ["N", "ण"],
  ["t", "त"],
  ["d", "द"],
  ["n", "न"],
  ["p", "प"],
  ["f", "फ"],
  ["b", "ब"],
  ["m", "म"],
  ["y", "य"],
  ["r", "र"],
  ["l", "ल"],
  ["w", "व"],
  ["v", "व"],
  ["s", "स"],
  ["h", "ह"],
  ["q", "क"],
  ["z", "ज"],
]

/** Vowels: the letter on its own, and the sign after a consonant. */
const VOWELS: ReadonlyArray<readonly [string, string, string]> = [
  ["aa", "आ", "ा"],
  ["ai", "ऐ", "ै"],
  ["au", "औ", "ौ"],
  ["ee", "ई", "ी"],
  ["oo", "ऊ", "ू"],
  ["ri", "ऋ", "ृ"],
  ["A", "आ", "ा"],
  ["I", "ई", "ी"],
  ["U", "ऊ", "ू"],
  ["R", "ऋ", "ृ"],
  ["a", "अ", ""],
  ["i", "इ", "ि"],
  ["u", "उ", "ु"],
  ["e", "ए", "े"],
  ["o", "ओ", "ो"],
]

const MARKS: ReadonlyArray<readonly [string, string]> = [
  ["M", "ं"],
  ["~", "ँ"],
  ["H", "ः"],
]

const HALANT = "्"

function match<T extends readonly [string, ...string[]]>(
  table: ReadonlyArray<T>,
  text: string,
  at: number,
): T | undefined {
  return table.find(([roman]) => text.startsWith(roman, at))
}

export interface TransliterateOptions {
  /** Turn ASCII digits into Nepali digits. Default `true`. */
  digits?: boolean
  /** Turn `.` into `।`. Default `true`. */
  purnabiram?: boolean
}

/**
 * Turns romanized Nepali into Devanagari. Characters outside the scheme, like spaces, punctuation
 * and Devanagari already there, pass through.
 */
export function transliterate(text: string, options: TransliterateOptions = {}): string {
  const { digits = true, purnabiram = true } = options
  let out = ""
  let i = 0
  // Whether the last thing written is a consonant still waiting for its vowel.
  let pending = false
  while (i < text.length) {
    const consonant = match(CONSONANTS, text, i)
    if (consonant) {
      if (pending) out += HALANT
      out += consonant[1]
      pending = true
      i += consonant[0].length
      continue
    }
    const vowel = match(VOWELS, text, i)
    if (vowel) {
      out += pending ? vowel[2] : vowel[1]
      pending = false
      i += vowel[0].length
      continue
    }
    const mark = match(MARKS, text, i)
    if (mark) {
      out += mark[1]
      pending = false
      i += mark[0].length
      continue
    }
    const char = text[i] ?? ""
    pending = false
    if (char === "x") out += HALANT
    else if (purnabiram && char === ".") out += "।"
    else if (digits && /\d/.test(char)) out += "०१२३४५६७८९"[Number(char)]
    else out += char
    i++
  }
  return out
}

/** Whether a character is part of the romanized scheme, so a text field knows to keep buffering it. */
export function isRomanKey(char: string): boolean {
  return /^[A-Za-z~]$/.test(char)
}
