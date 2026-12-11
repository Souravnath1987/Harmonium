export type SoundMode = 'harmonium' | 'nature';

export type SaptakId = 'madhya' | 'tara';

export type CreatureKey = 'peacock' | 'cow' | 'goat' | 'curlew' | 'koel' | 'horse' | 'elephant';

export interface ScaleOption {
  semitone: number; // 0 = C, 1 = C#, ..., 11 = B
  western: string;
  bengali: string;
  label: string;
  isBlack: boolean;
}

export interface SaptakOption {
  id: SaptakId;
  bengali: string;
  english: string;
  octaveShift: number; // 0 = Madhya (C4 base), +1 = Tara (C5 base)
}

export type SwaraVariant = 'shuddha' | 'komal' | 'tivra';

export interface SwaraInfo {
  index: number; // 0..12 (chromatic semitone offset from Sa to Upper Sa)
  semitoneOffset: number; // 0..12 chromatic intervals
  referenceOffset: number; // Parent Shuddha Swara offset (0, 2, 4, 5, 7, 9, 11) for nature pitch reference
  variant: SwaraVariant;
  bengali: string;
  variantLabelBengali?: string; // 'কোমল' for Komal, 'কড়ি' for Kari/Tivra
  fullBengali: string;
  latin: string;
  creatureKey: CreatureKey;
  creatureBengali: string;
  creatureShortBengali: string;
  creatureEnglish: string;
}

export interface KeyboardKey {
  midiOffset: number; // 0..23 across two octaves (C..B, C..B)
  noteName: string;
  isBlack: boolean;
  whiteIndex: number; // 0..13 for white keys, or preceding white index for black keys
}

export const SCALES: ScaleOption[] = [
  { semitone: 0, western: 'C', bengali: 'সাদা ১', label: 'C / সাদা ১', isBlack: false },
  { semitone: 1, western: 'C#', bengali: 'কালো ১', label: 'C# / কালো ১', isBlack: true },
  { semitone: 2, western: 'D', bengali: 'সাদা ২', label: 'D / সাদা ২', isBlack: false },
  { semitone: 3, western: 'D#', bengali: 'কালো ২', label: 'D# / কালো ২', isBlack: true },
  { semitone: 4, western: 'E', bengali: 'সাদা ৩', label: 'E / সাদা ৩', isBlack: false },
  { semitone: 5, western: 'F', bengali: 'সাদা ৪', label: 'F / সাদা ৪', isBlack: false },
  { semitone: 6, western: 'F#', bengali: 'কালো ৩', label: 'F# / কালো ৩', isBlack: true },
  { semitone: 7, western: 'G', bengali: 'সাদা ৫', label: 'G / সাদা ৫', isBlack: false },
  { semitone: 8, western: 'G#', bengali: 'কালো ৪', label: 'G# / কালো ৪', isBlack: true },
  { semitone: 9, western: 'A', bengali: 'সাদা ৬', label: 'A / সাদা ৬', isBlack: false },
  { semitone: 10, western: 'A#', bengali: 'কালো ৫', label: 'A# / কালো ৫', isBlack: true },
  { semitone: 11, western: 'B', bengali: 'সাদা ৭', label: 'B / সাদা ৭', isBlack: false },
];

export const SAPTAKS: SaptakOption[] = [
  { id: 'madhya', bengali: 'মধ্য', english: 'Madhya', octaveShift: 0 },
  { id: 'tara', bengali: 'তার', english: 'Tara', octaveShift: 1 },
];

// All 12 Swaras per Saptak (7 Shuddha + 4 Komal + 1 Kari/Tivra) plus Upper Sa (সা̇)
export const SWARAS: SwaraInfo[] = [
  {
    index: 0,
    semitoneOffset: 0,
    referenceOffset: 0,
    variant: 'shuddha',
    bengali: 'সা',
    fullBengali: 'ষড়জ',
    latin: 'Sa',
    creatureKey: 'peacock',
    creatureBengali: 'ময়ূর',
    creatureShortBengali: 'ময়ূর',
    creatureEnglish: 'Peacock',
  },
  {
    index: 1,
    semitoneOffset: 1,
    referenceOffset: 2,
    variant: 'komal',
    bengali: 'রে',
    variantLabelBengali: 'কোমল',
    fullBengali: 'কোমল ঋষভ',
    latin: 'Komal Re',
    creatureKey: 'cow',
    creatureBengali: 'গরু / ষাঁড়',
    creatureShortBengali: 'গরু',
    creatureEnglish: 'Cow / Bull',
  },
  {
    index: 2,
    semitoneOffset: 2,
    referenceOffset: 2,
    variant: 'shuddha',
    bengali: 'রে',
    fullBengali: 'শুদ্ধ ঋষভ',
    latin: 'Re',
    creatureKey: 'cow',
    creatureBengali: 'গরু / ষাঁড়',
    creatureShortBengali: 'গরু',
    creatureEnglish: 'Cow / Bull',
  },
  {
    index: 3,
    semitoneOffset: 3,
    referenceOffset: 4,
    variant: 'komal',
    bengali: 'গা',
    variantLabelBengali: 'কোমল',
    fullBengali: 'কোমল গান্ধার',
    latin: 'Komal Ga',
    creatureKey: 'goat',
    creatureBengali: 'ছাগল / ভেড়া',
    creatureShortBengali: 'ছাগল',
    creatureEnglish: 'Goat / Sheep',
  },
  {
    index: 4,
    semitoneOffset: 4,
    referenceOffset: 4,
    variant: 'shuddha',
    bengali: 'গা',
    fullBengali: 'শুদ্ধ গান্ধার',
    latin: 'Ga',
    creatureKey: 'goat',
    creatureBengali: 'ছাগল / ভেড়া',
    creatureShortBengali: 'ছাগল',
    creatureEnglish: 'Goat / Sheep',
  },
  {
    index: 5,
    semitoneOffset: 5,
    referenceOffset: 5,
    variant: 'shuddha',
    bengali: 'মা',
    fullBengali: 'শুদ্ধ মধ্যম',
    latin: 'Ma',
    creatureKey: 'curlew',
    creatureBengali: 'ক্রৌঞ্চ পাখি',
    creatureShortBengali: 'ক্রৌঞ্চ',
    creatureEnglish: 'Curlew / Heron',
  },
  {
    index: 6,
    semitoneOffset: 6,
    referenceOffset: 5,
    variant: 'tivra',
    bengali: 'মা',
    variantLabelBengali: 'কড়ি',
    fullBengali: 'কড়ি / তীব্র মধ্যম',
    latin: 'Kari Ma (Tivra)',
    creatureKey: 'curlew',
    creatureBengali: 'ক্রৌঞ্চ পাখি',
    creatureShortBengali: 'ক্রৌঞ্চ',
    creatureEnglish: 'Curlew / Heron',
  },
  {
    index: 7,
    semitoneOffset: 7,
    referenceOffset: 7,
    variant: 'shuddha',
    bengali: 'পা',
    fullBengali: 'পঞ্চম',
    latin: 'Pa',
    creatureKey: 'koel',
    creatureBengali: 'কোকিল',
    creatureShortBengali: 'কোকিল',
    creatureEnglish: 'Koel / Cuckoo',
  },
  {
    index: 8,
    semitoneOffset: 8,
    referenceOffset: 9,
    variant: 'komal',
    bengali: 'ধা',
    variantLabelBengali: 'কোমল',
    fullBengali: 'কোমল ধৈবত',
    latin: 'Komal Dha',
    creatureKey: 'horse',
    creatureBengali: 'ঘোড়া',
    creatureShortBengali: 'ঘোড়া',
    creatureEnglish: 'Horse',
  },
  {
    index: 9,
    semitoneOffset: 9,
    referenceOffset: 9,
    variant: 'shuddha',
    bengali: 'ধা',
    fullBengali: 'শুদ্ধ ধৈবত',
    latin: 'Dha',
    creatureKey: 'horse',
    creatureBengali: 'ঘোড়া',
    creatureShortBengali: 'ঘোড়া',
    creatureEnglish: 'Horse',
  },
  {
    index: 10,
    semitoneOffset: 10,
    referenceOffset: 11,
    variant: 'komal',
    bengali: 'নি',
    variantLabelBengali: 'কোমল',
    fullBengali: 'কোমল নিষাদ',
    latin: 'Komal Ni',
    creatureKey: 'elephant',
    creatureBengali: 'হাতি',
    creatureShortBengali: 'হাতি',
    creatureEnglish: 'Elephant',
  },
  {
    index: 11,
    semitoneOffset: 11,
    referenceOffset: 11,
    variant: 'shuddha',
    bengali: 'নি',
    fullBengali: 'শুদ্ধ নিষাদ',
    latin: 'Ni',
    creatureKey: 'elephant',
    creatureBengali: 'হাতি',
    creatureShortBengali: 'হাতি',
    creatureEnglish: 'Elephant',
  },
  {
    index: 12,
    semitoneOffset: 12,
    referenceOffset: 0,
    variant: 'shuddha',
    bengali: 'সা̇',
    fullBengali: 'তার ষড়জ',
    latin: "Sa'",
    creatureKey: 'peacock',
    creatureBengali: 'ময়ূর',
    creatureShortBengali: 'ময়ূর',
    creatureEnglish: 'Peacock',
  },
];

const OCTAVE_PATTERN: Array<{ name: string; isBlack: boolean }> = [
  { name: 'C', isBlack: false },
  { name: 'C#', isBlack: true },
  { name: 'D', isBlack: false },
  { name: 'D#', isBlack: true },
  { name: 'E', isBlack: false },
  { name: 'F', isBlack: false },
  { name: 'F#', isBlack: true },
  { name: 'G', isBlack: false },
  { name: 'G#', isBlack: true },
  { name: 'A', isBlack: false },
  { name: 'A#', isBlack: true },
  { name: 'B', isBlack: false },
];

export const KEYBOARD_KEYS: KeyboardKey[] = (() => {
  const keys: KeyboardKey[] = [];
  let whiteCounter = 0;
  for (let octave = 0; octave < 2; octave++) {
    for (let step = 0; step < 12; step++) {
      const def = OCTAVE_PATTERN[step];
      const midiOffset = octave * 12 + step;
      if (!def.isBlack) {
        keys.push({
          midiOffset,
          noteName: def.name,
          isBlack: false,
          whiteIndex: whiteCounter,
        });
        whiteCounter++;
      } else {
        keys.push({
          midiOffset,
          noteName: def.name,
          isBlack: true,
          whiteIndex: whiteCounter - 1,
        });
      }
    }
  }
  return keys;
})();

export const TOTAL_WHITE_KEYS = 14;

/**
 * Returns a focused single-octave keyboard window tailored to the active scale
 * (8 white keys for white-key tonics, 9 white keys for black-key tonics)
 * so every key is wide, comfortable to tap, and spans Sa..Upper Sa cleanly.
 */
export function getWindowedKeyboardKeys(scaleSemitone: number): {
  whiteKeys: KeyboardKey[];
  blackKeys: KeyboardKey[];
  whiteCount: number;
} {
  const isBlackTonic = OCTAVE_PATTERN[scaleSemitone % 12].isBlack;
  const startMidi = isBlackTonic ? Math.max(0, scaleSemitone - 1) : scaleSemitone;
  const endMidi = isBlackTonic ? Math.min(23, scaleSemitone + 13) : Math.min(23, scaleSemitone + 12);

  const windowKeys = KEYBOARD_KEYS.filter(
    (k) => k.midiOffset >= startMidi && k.midiOffset <= endMidi
  );

  const whiteKeys: KeyboardKey[] = [];
  const blackKeys: KeyboardKey[] = [];
  let localWhiteIdx = 0;

  for (const k of windowKeys) {
    if (!k.isBlack) {
      whiteKeys.push({ ...k, whiteIndex: localWhiteIdx });
      localWhiteIdx++;
    } else {
      blackKeys.push({ ...k, whiteIndex: localWhiteIdx - 1 });
    }
  }

  return {
    whiteKeys,
    blackKeys,
    whiteCount: whiteKeys.length,
  };
}

/**
 * Returns exact 12-TET frequency in Hz (A4 = 440 Hz) matching a real physical
 * Indian Harmonium across all 12 scales and all 12 chromatic Swaras (0..12).
 *
 * Authentic Kolkata harmonium Madhya Saptak register:
 * - C .. F# (semitones 0..6): C4 (MIDI 60, 261.63 Hz) .. F#4 (MIDI 66, 369.99 Hz)
 * - G .. B  (semitones 7..11): G3 (MIDI 55, 196.00 Hz) .. B3 (MIDI 59, 246.94 Hz)
 * This keeps every scale in true harmonium & vocal range (G3..F#4 Madhya, G4..F#5 Tara)
 * without shrill upper-register screeching on G, G#, A, A#, and B scales.
 */
export function getSwaraFrequency(
  scaleSemitone: number,
  saptak: SaptakId,
  semitoneOffset: number
): number {
  const saptakDef = SAPTAKS.find((s) => s.id === saptak) ?? SAPTAKS[0];
  const baseMidi = scaleSemitone >= 7 ? 48 + scaleSemitone : 60 + scaleSemitone;
  const midiNote = baseMidi + saptakDef.octaveShift * 12 + semitoneOffset;
  return 440 * Math.pow(2, (midiNote - 69) / 12);
}
