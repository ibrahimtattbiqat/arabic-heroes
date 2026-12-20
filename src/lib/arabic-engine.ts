import {
  ARABIC_LETTERS,
  HARAKAT_META,
  LOOK_ALIKE_FAMILIES,
  MINIMAL_PAIRS,
  OPPOSITE_PAIRS,
  PRONOUN_ITEMS,
  PRONOUN_META,
  PronounKey,
  READING_PHRASES,
  ROOT_FAMILIES,
  SENTENCE_ITEMS,
  SUN_MOON_WORDS,
  SYLLABLE_WORDS,
  TAA_HAA_WORDS,
  VOCAB_WORDS,
  fadeTashkeel,
  getContextualForm,
  getLetterByChar,
  getPositionKeyInWord,
  normalizeArabic,
  numberToArabicWord,
  splitVowelizedClusters,
  splitWordToLetters,
  stripHarakat,
  toArabicIndicDigits,
} from './arabic-data';
import { getGameLevelTier, getQuestionsPerGameLevel } from './rewards';
import { BilingualText, Question, SrsItem, TopicId } from './types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function uid(): string {
  return `aq_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

function pickDistractors<T>(pool: readonly T[], correct: T, count: number, keyFn: (x: T) => string): T[] {
  const seen = new Set<string>([keyFn(correct)]);
  const out: T[] = [];
  for (const item of shuffle([...pool])) {
    if (out.length >= count) break;
    const k = keyFn(item);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  return out;
}

/** 1. Letter Sounds (all 28 letters) */
function genAlphabetSound(gl: number): Question {
  const poolSize = gl <= 10 ? 8 : gl <= 20 ? 15 : gl <= 30 ? 22 : 28;
  const pool = ARABIC_LETTERS.slice(0, poolSize);
  const target = pick(pool);
  const variant = gl <= 8 ? 0 : randInt(0, 2);

  if (variant === 0) {
    // Listen & pick the letter (no word spoiler in displaySub — clue stays in collapsible hint only!)
    const options = shuffle([target, ...pickDistractors(ARABIC_LETTERS, target, 3, (l) => l.letter)]);
    return {
      id: uid(),
      topic: 'alphabet_sound',
      level: getGameLevelTier(gl).level,
      gameLevel: gl,
      prompt: { ar: 'اسمع الصوت واختر الحرف الصحيح', en: 'Listen and tap the right letter' },
      display: '🔊',
      speakText: target.nameAr,
      speakLang: 'ar',
      autoSpeak: true,
      visual: { mode: 'letter_card', letter: '؟', color: target.color },
      inputKind: 'choice',
      answer: target.letter,
      answerDisplay: { ar: `${target.letter} (${target.nameAr})`, en: `${target.letter} (${target.nameEn})` },
      choices: options.map((l) => ({
        value: l.letter,
        label: { ar: l.letter, en: l.letter },
        rtl: true,
      })),
      hint: {
        ar: `تلميح: يبدأ به ${target.exampleEmoji} ${target.exampleAr}`,
        en: `Starts the word ${target.exampleEmoji} "${target.exampleEn}" (${target.exampleAr})`,
      },
      explanation: {
        ar: `هذا هو حرف «${target.nameAr}» (${target.letter}) مثل ${target.exampleEmoji} ${target.exampleAr}.`,
        en: `That's "${target.nameEn}" (${target.letter}) as in ${target.exampleEmoji} ${target.exampleAr}.`,
      },
    };
  }

  if (variant === 1) {
    // First letter of emoji word
    const options = shuffle([target, ...pickDistractors(ARABIC_LETTERS, target, 3, (l) => l.letter)]);
    return {
      id: uid(),
      topic: 'alphabet_sound',
      level: getGameLevelTier(gl).level,
      gameLevel: gl,
      prompt: { ar: 'بأي حرف تبدأ هذه الكلمة؟', en: 'Which letter starts this word?' },
      display: target.exampleEmoji,
      displaySub: { ar: target.exampleAr, en: `${target.exampleEn}` },
      speakText: target.exampleAr,
      speakLang: 'ar',
      autoSpeak: true,
      visual: { mode: 'emoji', emoji: target.exampleEmoji, label: { ar: target.exampleAr, en: target.exampleEn } },
      inputKind: 'choice',
      answer: target.letter,
      answerDisplay: { ar: `${target.letter} — ${target.nameAr}`, en: `${target.letter} — ${target.nameEn}` },
      choices: options.map((l) => ({
        value: l.letter,
        label: { ar: l.letter, en: `${l.letter} (${l.nameEn})` },
        rtl: true,
      })),
      hint: { ar: `انطق «${target.exampleAr}» وركز على أول صوت`, en: `Say "${target.exampleAr}" and hear the first sound` },
      explanation: {
        ar: `كلمة ${target.exampleAr} تبدأ بحرف ${target.letter} (${target.nameAr}).`,
        en: `${target.exampleAr} (${target.exampleEn}) starts with ${target.letter} (${target.nameEn}).`,
      },
    };
  }

  // How many dots does this letter have?
  const dotChoices = shuffle([0, 1, 2, 3]);
  return {
    id: uid(),
    topic: 'alphabet_sound',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'كم نقطة على هذا الحرف؟', en: 'How many dots does this letter have?' },
    display: target.letter,
    displayRtl: true,
    speakText: target.nameAr,
    speakLang: 'ar',
    visual: { mode: 'letter_card', letter: target.letter, color: target.color },
    inputKind: 'choice',
    answer: String(target.dots),
    answerDisplay: {
      ar: target.dots === 0 ? 'بدون نقاط (0)' : `${toArabicIndicDigits(target.dots)} نقطة`,
      en: `${target.dots} ${target.dots === 1 ? 'dot' : 'dots'}`,
    },
    choices: dotChoices.map((d) => ({
      value: String(d),
      label: {
        ar: d === 0 ? 'بدون نقاط (٠)' : `${toArabicIndicDigits(d)}`,
        en: d === 0 ? 'No dots (0)' : `${d} ${d === 1 ? 'dot' : 'dots'}`,
      },
    })),
    hint: { ar: 'انظر فوق الحرف وتحته وداخله!', en: 'Look above, below, and inside the letter!' },
    explanation: {
      ar:
        target.dots === 0
          ? `حرف ${target.letter} (${target.nameAr}) ليس له نقاط.`
          : `حرف ${target.letter} (${target.nameAr}) له ${toArabicIndicDigits(target.dots)} ${
              target.dotPos === 'below' ? 'تحته' : target.dotPos === 'inside' ? 'داخله' : 'فوقه'
            }.`,
      en: `The letter ${target.letter} (${target.nameEn}) has ${target.dots} ${target.dots === 1 ? 'dot' : 'dots'}.`,
    },
  };
}

/** 2. Letter Forms (isolated / initial / medial / final) */
function genLetterForms(gl: number): Question {
  const joiningPool = ARABIC_LETTERS.filter((l) => !l.nonJoining);
  const target = pick(gl <= 15 ? joiningPool.slice(0, 12) : gl <= 30 ? joiningPool : ARABIC_LETTERS);
  const positions: Array<'initial' | 'medial' | 'final'> = ['initial', 'medial', 'final'];
  const pos = pick(positions);
  const posLabel: Record<'initial' | 'medial' | 'final', BilingualText> = {
    initial: { ar: 'في أول الكلمة', en: 'at the START of a word' },
    medial: { ar: 'في وسط الكلمة', en: 'in the MIDDLE of a word' },
    final: { ar: 'في آخر الكلمة', en: 'at the END of a word' },
  };
  const variant = gl <= 8 ? randInt(0, 1) : randInt(0, 2);

  if (variant === 1) {
    // Highlight a target letter inside a REAL Arabic word!
    const maxLvl = gl <= 15 ? 1 : gl <= 32 ? 2 : 3;
    const wordPool = VOCAB_WORDS.filter((w) => w.level <= maxLvl && splitWordToLetters(w.plain).length >= 3);
    const word = pick(wordPool);
    const plainLetters = splitWordToLetters(word.plain);
    const clusters = splitVowelizedClusters(word.ar);
    if (clusters.length === plainLetters.length && plainLetters.length >= 2) {
      const targetIdx = randInt(0, plainLetters.length - 1);
      const rawChar = plainLetters[targetIdx];
      const info = getLetterByChar(rawChar);
      if (info) {
        const posKey = getPositionKeyInWord(plainLetters, targetIdx);
        const allLabels: Record<'isolated' | 'initial' | 'medial' | 'final', BilingualText> = {
          isolated: { ar: 'منفصل (لوحده)', en: 'Alone (isolated)' },
          initial: { ar: 'أول الكلمة', en: 'Start (initial)' },
          medial: { ar: 'وسط الكلمة', en: 'Middle (medial)' },
          final: { ar: 'آخر الكلمة', en: 'End (final)' },
        };
        return {
          id: uid(),
          topic: 'letter_forms',
          level: getGameLevelTier(gl).level,
          gameLevel: gl,
          prompt: {
            ar: `أين مكان حرف «${info.letter}» في هذه الكلمة؟`,
            en: `Which shape is "${info.letter}" using in this word?`,
          },
          display: word.ar,
          displayRtl: true,
          speakText: word.ar,
          speakLang: 'ar',
          autoSpeak: true,
          visual: {
            mode: 'word_highlight',
            parts: clusters,
            highlightIndex: targetIdx,
            emoji: word.emoji,
            label: { ar: `ركّز على الحرف الملوّن`, en: `Focus on the highlighted letter` },
          },
          inputKind: 'choice',
          answer: posKey,
          answerDisplay: allLabels[posKey],
          choices: shuffle(['isolated', 'initial', 'medial', 'final'] as const).map((k) => ({
            value: k,
            label: allLabels[k],
          })),
          hint: {
            ar: `انظر هل الحرف متصل من اليمين أو من اليسار داخل كلمة «${word.ar}»`,
            en: `Check if the highlighted letter connects on the right, left, both, or neither!`,
          },
          explanation: {
            ar: `في كلمة «${word.ar}»، حرف «${info.letter}» جاء ${allLabels[posKey].ar}: ${getContextualForm(plainLetters, targetIdx)}.`,
            en: `In "${word.ar}" (${word.en}), "${info.letter}" is in ${allLabels[posKey].en} form: ${getContextualForm(plainLetters, targetIdx)}.`,
          },
        };
      }
    }
  }

  if (variant === 0) {
    // Given letter + position, pick the right connected form
    const answerForm = target.forms[pos];
    const allPosForms = [target.forms.initial, target.forms.medial, target.forms.final];
    const distractors = pickDistractors(ARABIC_LETTERS, target, 3, (l) => l.letter).map((l) => l.forms[pos]);
    const uniqueChoices = new Set<string>([answerForm]);
    for (const d of [...allPosForms, ...distractors]) {
      if (uniqueChoices.size >= 4) break;
      if (d !== answerForm) uniqueChoices.add(d);
    }
    const choiceList = shuffle(Array.from(uniqueChoices));
    return {
      id: uid(),
      topic: 'letter_forms',
      level: getGameLevelTier(gl).level,
      gameLevel: gl,
      prompt: {
        ar: `اختر شكل حرف «${target.letter}» ${posLabel[pos].ar}`,
        en: `Pick "${target.letter}" ${posLabel[pos].en}`,
      },
      display: target.letter,
      displayRtl: true,
      displaySub: posLabel[pos],
      speakText: target.nameAr,
      speakLang: 'ar',
      visual: {
        mode: 'forms',
        letter: target.letter,
        forms: target.forms,
        highlightForm: pos,
        label: posLabel[pos],
      },
      inputKind: 'choice',
      answer: answerForm,
      answerDisplay: { ar: answerForm, en: answerForm },
      choices: choiceList.map((f) => ({ value: f, label: { ar: f, en: f }, rtl: true })),
      hint: {
        ar: target.nonJoining
          ? `حرف ${target.letter} لا يتصل بما بعده!`
          : `انظر للشرطة الصغيرة (ـ) لتعرف أين يتصل الحرف.`,
        en: target.nonJoining
          ? `${target.nameEn} is a non-joining letter on its left!`
          : `Look for the connector line (ـ) to see where it joins.`,
      },
      explanation: {
        ar: `أشكال «${target.nameAr}»: ${target.forms.isolated} | ${target.forms.initial} | ${target.forms.medial} | ${target.forms.final}`,
        en: `Forms of ${target.nameEn}: ${target.forms.isolated} | ${target.forms.initial} | ${target.forms.medial} | ${target.forms.final}`,
      },
    };
  }

  // Ask: is this letter non-joining (حرف رافس)?
  const isNonJoining = target.nonJoining;
  return {
    id: uid(),
    topic: 'letter_forms',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: {
      ar: `هل حرف «${target.letter}» يتصل بالحرف الذي بعده؟`,
      en: `Does "${target.letter}" connect to the letter AFTER it?`,
    },
    display: target.letter,
    displayRtl: true,
    speakText: target.nameAr,
    speakLang: 'ar',
    visual: { mode: 'letter_card', letter: target.letter, color: target.color },
    inputKind: 'choice',
    answer: isNonJoining ? 'no' : 'yes',
    answerDisplay: {
      ar: isNonJoining ? 'لا يتصل (حرف رافس)' : 'نعم يتصل',
      en: isNonJoining ? 'No (non-joining letter)' : 'Yes, it connects',
    },
    choices: [
      { value: 'yes', label: { ar: '✅ نعم، يمسك يده', en: '✅ Yes, it joins' } },
      { value: 'no', label: { ar: '✋ لا، لا يمسك بعده', en: '✋ No, kicks forward' } },
    ],
    hint: {
      ar: 'الحروف الرافسة الستة: أ، د، ذ، ر، ز، و',
      en: 'The 6 non-joining letters are: أ د ذ ر ز و',
    },
    explanation: {
      ar: isNonJoining
        ? `صحيح! ${target.letter} من الحروف الستة التي لا تتصل بما بعدها (أ د ذ ر ز و).`
        : `حرف ${target.letter} حرف متصل ويمسك بالحرف الذي بعده.`,
      en: isNonJoining
        ? `${target.letter} (${target.nameEn}) only joins from the right side.`
        : `${target.letter} (${target.nameEn}) joins on both sides!`,
    },
  };
}

/** 3. Short Vowels — Harakat (فَتْحَة / كَسْرَة / ضَمَّة / سُكُون) */
function genHarakat(gl: number): Question {
  const poolSize = gl <= 10 ? 10 : gl <= 25 ? 20 : 28;
  const letter = pick(ARABIC_LETTERS.slice(0, poolSize));
  const keys: Array<'fatha' | 'kasra' | 'damma' | 'sukun'> =
    gl <= 8 ? ['fatha', 'kasra', 'damma'] : ['fatha', 'kasra', 'damma', 'sukun'];
  const key = pick(keys);
  const meta = HARAKAT_META[key];
  const vowelized = `${letter.letter}${meta.mark}`;
  const variant = gl <= 15 ? 0 : randInt(0, 1);

  if (variant === 0) {
    // Identify the haraka on this letter
    return {
      id: uid(),
      topic: 'harakat',
      level: getGameLevelTier(gl).level,
      gameLevel: gl,
      prompt: { ar: 'ما هي الحركة على هذا الحرف؟', en: 'Which vowel mark is on this letter?' },
      display: vowelized,
      displayRtl: true,
      speakText: vowelized,
      speakLang: 'ar',
      autoSpeak: true,
      visual: { mode: 'harakat', letter: vowelized, harakaLabel: { ar: 'انطقها بصوت عالٍ', en: 'Say it out loud!' }, color: meta.color },
      inputKind: 'choice',
      answer: key,
      answerDisplay: { ar: `${meta.nameAr} (${vowelized})`, en: `${meta.nameEn} (${vowelized})` },
      choices: shuffle(keys).map((k) => ({
        value: k,
        label: { ar: HARAKAT_META[k].nameAr, en: HARAKAT_META[k].nameEn },
      })),
      hint: {
        ar:
          key === 'kasra'
            ? 'انظر تحت الحرف!'
            : key === 'damma'
            ? 'شكلها مثل الواو الصغيرة فوق الحرف!'
            : key === 'sukun'
            ? 'دائرة صغيرة فوق الحرف!'
            : 'شرطة مائلة فوق الحرف!',
        en:
          key === 'kasra'
            ? 'Look UNDER the letter!'
            : key === 'damma'
            ? 'It looks like a tiny waw above!'
            : key === 'sukun'
            ? 'A tiny circle above the letter!'
            : 'A slanted dash above the letter!',
      },
      explanation: {
        ar: `هذه «${meta.nameAr}» ونقرأ الحرف: ${vowelized}`,
        en: `That mark is ${meta.nameEn}, making the sound "${vowelized}".`,
      },
    };
  }

  // Pick the letter with the requested vowel mark
  return {
    id: uid(),
    topic: 'harakat',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: {
      ar: `اختر حرف «${letter.letter}» وعليه ${meta.nameAr}`,
      en: `Pick "${letter.letter}" with ${meta.nameEn}`,
    },
    display: meta.nameAr,
    displayRtl: true,
    displaySub: { ar: `مع حرف ${letter.letter}`, en: `For letter ${letter.letter} (${letter.nameEn})` },
    speakText: vowelized,
    speakLang: 'ar',
    autoSpeak: true,
    inputKind: 'choice',
    answer: vowelized,
    answerDisplay: { ar: vowelized, en: vowelized },
    choices: shuffle(['fatha', 'kasra', 'damma', 'sukun'] as const).map((k) => {
      const v = `${letter.letter}${HARAKAT_META[k].mark}`;
      return { value: v, label: { ar: v, en: v }, rtl: true };
    }),
    hint: {
      ar: meta.position === 'below' ? 'الكسرة دائماً تحت الحرف' : 'هذه الحركة فوق الحرف',
      en: meta.position === 'below' ? 'Kasra always sits BELOW the letter' : 'This mark sits ABOVE the letter',
    },
    explanation: {
      ar: `${letter.letter} مع ${meta.nameAr} = ${vowelized}`,
      en: `${letter.letter} + ${meta.nameEn} = ${vowelized}`,
    },
  };
}

/** 4. Long Vowels — Madd (مد بالألف / الواو / الياء) + Contrastive Minimal Pairs */
function genMaddLong(gl: number): Question {
  const maddWords = VOCAB_WORDS.filter((w) => Boolean(w.madd));
  const labels: Record<'alif' | 'waw' | 'ya', BilingualText> = {
    alif: { ar: 'مد بالألف (ا)', en: 'Madd Alif (ا)' },
    waw: { ar: 'مد بالواو (و)', en: 'Madd Waw (و)' },
    ya: { ar: 'مد بالياء (ي)', en: 'Madd Ya (ي)' },
  };
  const variant = gl <= 8 ? randInt(0, 1) : randInt(0, 2);

  if (variant === 2) {
    // Contrastive Minimal Pair drill: short vs long vowel!
    const pair = pick(MINIMAL_PAIRS);
    const askLong = Math.random() < 0.7;
    const targetWord = askLong ? pair.longWord : pair.shortWord;
    const targetPlain = stripHarakat(targetWord);
    const shortPlain = stripHarakat(pair.shortWord);
    const longPlain = stripHarakat(pair.longWord);

    return {
      id: uid(),
      topic: 'madd_long',
      level: getGameLevelTier(gl).level,
      gameLevel: gl,
      prompt: askLong
        ? { ar: 'أي كلمة فيها مد طويل (حركة طويلة)؟', en: 'Which word has the LONG vowel (Madd)?' }
        : { ar: 'أي كلمة فيها حركات قصيرة فقط (بدون مد)؟', en: 'Which word has SHORT vowels only (no Madd)?' },
      display: `${pair.shortWord}  /  ${pair.longWord}`,
      displayRtl: true,
      speakText: pair.longWord,
      speakLang: 'ar',
      autoSpeak: true,
      visual: {
        mode: 'minimal_pair',
        pairA: { ar: pair.shortWord, label: pair.shortEn, emoji: pair.shortEmoji },
        pairB: { ar: pair.longWord, label: pair.longEn, emoji: pair.longEmoji },
      },
      inputKind: 'choice',
      answer: targetPlain,
      answerDisplay: { ar: targetWord, en: `${targetWord} (${askLong ? pair.longEn : pair.shortEn})` },
      choices: shuffle([
        { value: shortPlain, label: { ar: `${pair.shortEmoji} ${pair.shortWord}`, en: `${pair.shortEmoji} ${pair.shortWord}` }, rtl: true },
        { value: longPlain, label: { ar: `${pair.longEmoji} ${pair.longWord}`, en: `${pair.longEmoji} ${pair.longWord}` }, rtl: true },
      ]),
      hint: {
        ar: `استمع للفرق بين الصوت القصير «${pair.shortWord}» والممدود «${pair.longWord}»!`,
        en: `Compare short "${pair.shortWord}" vs stretched "${pair.longWord}" (${labels[pair.madd].en})!`,
      },
      explanation: {
        ar: `«${pair.longWord}» (${pair.longEn}) بها ${labels[pair.madd].ar}، أما «${pair.shortWord}» (${pair.shortEn}) فحركاتها قصيرة.`,
        en: `"${pair.longWord}" (${pair.longEn}) has ${labels[pair.madd].en}, while "${pair.shortWord}" (${pair.shortEn}) uses short vowels only.`,
      },
    };
  }

  const w = pick(maddWords);
  const maddType = w.madd!;

  if (variant === 0) {
    return {
      id: uid(),
      topic: 'madd_long',
      level: getGameLevelTier(gl).level,
      gameLevel: gl,
      prompt: { ar: 'ما نوع المد في هذه الكلمة؟', en: 'Which long vowel (Madd) is in this word?' },
      display: w.ar,
      displayRtl: true,
      displaySub: { ar: w.en, en: w.en },
      speakText: w.ar,
      speakLang: 'ar',
      autoSpeak: true,
      visual: { mode: 'emoji', emoji: w.emoji, label: { ar: w.ar, en: w.en } },
      inputKind: 'choice',
      answer: maddType,
      answerDisplay: labels[maddType],
      choices: shuffle(['alif', 'waw', 'ya'] as const).map((m) => ({
        value: m,
        label: labels[m],
      })),
      hint: {
        ar: 'حروف المد ثلاثة: ا ، و ، ي',
        en: 'The 3 long vowel letters are: ا (aa), و (oo), ي (ee)',
      },
      explanation: {
        ar: `كلمة «${w.ar}» بها ${labels[maddType].ar}.`,
        en: `"${w.ar}" (${w.en}) contains ${labels[maddType].en}.`,
      },
    };
  }

  // Pick a word that contains the target madd
  const others = shuffle(maddWords.filter((x) => x.madd !== maddType && x.plain !== w.plain)).slice(0, 3);
  const options = shuffle([w, ...others]);
  return {
    id: uid(),
    topic: 'madd_long',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: `اختر كلمة بها ${labels[maddType].ar}`, en: `Pick a word with ${labels[maddType].en}` },
    display: labels[maddType].ar,
    displayRtl: true,
    displaySub: { ar: 'حروف المد تطيل الصوت', en: 'Long vowels stretch the sound' },
    inputKind: 'choice',
    answer: w.plain,
    answerDisplay: { ar: w.ar, en: `${w.ar} (${w.en})` },
    choices: options.map((opt) => ({
      value: opt.plain,
      label: { ar: `${opt.emoji} ${opt.ar}`, en: `${opt.emoji} ${opt.ar}` },
      rtl: true,
    })),
    hint: {
      ar: `ابحث عن الحرف ${maddType === 'alif' ? 'ا' : maddType === 'waw' ? 'و' : 'ي'} يمد الصوت!`,
      en: `Look for the letter ${maddType === 'alif' ? 'ا' : maddType === 'waw' ? 'و' : 'ي'} stretching the sound!`,
    },
    explanation: {
      ar: `ممتاز! «${w.ar}» بها ${labels[maddType].ar}.`,
      en: `Great! "${w.ar}" (${w.en}) has ${labels[maddType].en}.`,
    },
  };
}

/** 5. Tanween (تنوين فتح / كسر / ضم) */
function genTanween(gl: number): Question {
  const pool = ARABIC_LETTERS.filter((l) => !['أ', 'ا'].includes(l.letter));
  const l = pick(gl <= 15 ? pool.slice(0, 12) : pool);
  const kinds = [
    { key: 'fath', mark: 'ً', ar: 'تنوين بالفتح (ـً)', en: 'Fathatan (-an)', suffix: 'ًا' },
    { key: 'kasr', mark: 'ٍ', ar: 'تنوين بالكسر (ـٍ)', en: 'Kasratan (-in)', suffix: 'ٍ' },
    { key: 'damm', mark: 'ٌ', ar: 'تنوين بالضم (ـٌ)', en: 'Dammatan (-un)', suffix: 'ٌ' },
  ] as const;
  const target = pick(kinds);
  const shown = target.key === 'fath' ? `${l.letter}ًا` : `${l.letter}${target.mark}`;

  return {
    id: uid(),
    topic: 'tanween',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'ما نوع التنوين هنا؟', en: 'Which Tanween sound is this?' },
    display: shown,
    displayRtl: true,
    speakText: shown,
    speakLang: 'ar',
    autoSpeak: true,
    visual: { mode: 'harakat', letter: shown, harakaLabel: { ar: 'صوت نون ساكنة في الآخر', en: 'Ends with a gentle "n" sound' }, color: '#8B5CF6' },
    inputKind: 'choice',
    answer: target.key,
    answerDisplay: { ar: target.ar, en: target.en },
    choices: shuffle([...kinds]).map((k) => ({
      value: k.key,
      label: { ar: k.ar, en: k.en },
    })),
    hint: {
      ar: 'فتحتان = فتح، كسرتان = كسر، ضمتان = ضم!',
      en: 'Two fathas = -an, two kasras = -in, two dammas = -un!',
    },
    explanation: {
      ar: `«${shown}» هو ${target.ar}.`,
      en: `"${shown}" is ${target.en}.`,
    },
  };
}

/** 6. Shadda (الشدة) */
function genShadda(gl: number): Question {
  const shaddaWords = VOCAB_WORDS.filter((w) => w.shadda);
  const nonShaddaWords = VOCAB_WORDS.filter((w) => !w.shadda);
  const w = pick(shaddaWords);
  const distractors = pickDistractors(nonShaddaWords, w, 3, (x) => x.plain);
  const options = shuffle([w, ...distractors]);

  return {
    id: uid(),
    topic: 'shadda',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'أي كلمة تحتوي على شدّة (ّ)؟', en: 'Which word has a Shadda (ّ)?' },
    display: 'ّ',
    displayRtl: true,
    displaySub: { ar: 'حرف مشدد = حرفان معاً', en: 'Doubled consonant sound' },
    inputKind: 'choice',
    answer: w.plain,
    answerDisplay: { ar: w.ar, en: `${w.ar} (${w.en})` },
    choices: options.map((opt) => ({
      value: opt.plain,
      label: { ar: `${opt.emoji} ${opt.ar}`, en: `${opt.emoji} ${opt.ar}` },
      rtl: true,
    })),
    hint: {
      ar: 'الشدة شكلها مثل حرف (w) صغير فوق الحرف!',
      en: 'Shadda looks like a tiny "w" sitting above the letter!',
    },
    explanation: {
      ar: `كلمة «${w.ar}» فيها حرف مشدد يُنطق بقوة كأنه حرفان.`,
      en: `"${w.ar}" (${w.en}) has a doubled letter marked with Shadda (ّ).`,
    },
  };
}

/** 7. Picture & Word (140+ vowelized words!) */
function genPictureWord(gl: number): Question {
  const maxLen = gl <= 12 ? 1 : gl <= 28 ? 2 : 3;
  const pool = VOCAB_WORDS.filter((w) => w.level <= maxLen);
  const target = pick(pool);
  const variant = gl <= 15 ? 0 : randInt(0, 1);

  if (variant === 0) {
    // Show emoji, pick Arabic word
    const distractors = pickDistractors(VOCAB_WORDS, target, 3, (x) => x.plain);
    const options = shuffle([target, ...distractors]);
    return {
      id: uid(),
      topic: 'picture_word',
      level: getGameLevelTier(gl).level,
      gameLevel: gl,
      prompt: { ar: 'اختر الكلمة الصحيحة للصورة', en: 'Pick the Arabic word for this picture' },
      display: target.emoji,
      displaySub: { ar: 'اضغط استماع لسماع النطق', en: target.en },
      speakText: target.ar,
      speakLang: 'ar',
      autoSpeak: gl <= 20,
      visual: { mode: 'emoji', emoji: target.emoji },
      inputKind: 'choice',
      answer: target.plain,
      answerDisplay: { ar: `${target.emoji} ${target.ar}`, en: `${target.ar} (${target.en})` },
      choices: options.map((opt) => ({
        value: opt.plain,
        label: { ar: opt.ar, en: opt.ar },
        rtl: true,
      })),
      hint: { ar: `تبدأ بحرف ${splitWordToLetters(target.plain)[0]}`, en: `Starts with ${splitWordToLetters(target.plain)[0]}` },
      explanation: {
        ar: `${target.emoji} تُكتب: «${target.ar}».`,
        en: `${target.emoji} "${target.en}" is written "${target.ar}".`,
      },
    };
  }

  // Show Arabic word, pick the matching emoji!
  const distractors = pickDistractors(
    VOCAB_WORDS.filter((x) => x.emoji !== target.emoji),
    target,
    3,
    (x) => x.emoji
  );
  const options = shuffle([target, ...distractors]);
  return {
    id: uid(),
    topic: 'picture_word',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'اقرأ الكلمة واختر الصورة الصحيحة', en: 'Read the word and pick the picture' },
    display: target.ar,
    displayRtl: true,
    speakText: target.ar,
    speakLang: 'ar',
    autoSpeak: true,
    inputKind: 'choice',
    answer: target.plain,
    answerDisplay: { ar: `${target.emoji} ${target.ar}`, en: `${target.emoji} ${target.en}` },
    choices: options.map((opt) => ({
      value: opt.plain,
      label: { ar: opt.emoji, en: `${opt.emoji} ${opt.en}` },
      emoji: opt.emoji,
    })),
    hint: { ar: 'اقرأ كل حرف مع حركته!', en: 'Tap Listen to hear it spoken!' },
    explanation: {
      ar: `«${target.ar}» معناها ${target.emoji} ${target.en}.`,
      en: `"${target.ar}" means ${target.emoji} ${target.en}.`,
    },
  };
}

/** 8. Missing Letter */
function genMissingLetter(gl: number): Question {
  const maxLen = gl <= 15 ? 1 : gl <= 32 ? 2 : 3;
  const pool = VOCAB_WORDS.filter((w) => w.level <= maxLen && splitWordToLetters(w.plain).length >= 2);
  const target = pick(pool);
  const letters = splitWordToLetters(target.plain);
  const missIdx = gl <= 10 ? 0 : randInt(0, letters.length - 1);
  const missing = letters[missIdx];
  const masked = letters.map((ch, i) => (i === missIdx ? '＿' : ch)).join(' ');
  const distractors = pickDistractors(
    ARABIC_LETTERS.map((l) => l.letter).filter((ch) => ch !== missing && !(missing === 'ا' && ch === 'أ')),
    missing,
    3,
    (ch) => ch
  );
  const options = shuffle([missing, ...distractors]);

  return {
    id: uid(),
    topic: 'missing_letter',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'أكمل الحرف الناقص في الكلمة', en: 'Pick the missing letter' },
    display: masked,
    displayRtl: true,
    displaySub: { ar: target.emoji, en: `${target.emoji} ${target.en}` },
    speakText: target.ar,
    speakLang: 'ar',
    autoSpeak: true,
    visual: { mode: 'emoji', emoji: target.emoji, label: { ar: target.en, en: target.en } },
    inputKind: 'choice',
    answer: missing,
    answerDisplay: { ar: `${target.ar} (${missing})`, en: `${target.ar} (${missing})` },
    choices: options.map((ch) => ({ value: ch, label: { ar: ch, en: ch }, rtl: true })),
    hint: {
      ar: `استمع إلى «${target.ar}» لتعرف الصوت الناقص`,
      en: `Listen to "${target.ar}" to hear the missing sound!`,
    },
    explanation: {
      ar: `الحرف الناقص هو «${missing}» فتصبح الكلمة: ${target.ar}`,
      en: `The missing letter is "${missing}" → ${target.ar} (${target.en}).`,
    },
  };
}

/** 9. Word Builder (interactive Arabic letter tiles!) */
function genBuildWord(gl: number): Question {
  const maxLen = gl <= 12 ? 3 : gl <= 28 ? 4 : 6;
  const pool = VOCAB_WORDS.filter((w) => splitWordToLetters(w.plain).length <= maxLen && splitWordToLetters(w.plain).length >= 2);
  const target = pick(pool);
  const letters = splitWordToLetters(target.plain);
  const extraCount = gl <= 10 ? 1 : gl <= 25 ? 2 : 3;
  const extras = pickDistractors(
    ARABIC_LETTERS.map((l) => l.letter).filter((ch) => !letters.includes(ch) && ch !== 'أ'),
    letters[0],
    extraCount,
    (x) => x
  );
  const tileBank = shuffle([...letters, ...extras]);

  return {
    id: uid(),
    topic: 'build_word',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'ركّب حروف الكلمة بالترتيب!', en: 'Tap the letters in order to build the word!' },
    display: target.emoji,
    displaySub: { ar: `اضغط ${letters.length} حروف`, en: `${target.en} • ${letters.length} letters` },
    speakText: target.ar,
    speakLang: 'ar',
    autoSpeak: true,
    visual: { mode: 'emoji', emoji: target.emoji, label: { ar: `${target.en}`, en: `${target.en}` } },
    inputKind: 'letters',
    answer: target.plain,
    answerDisplay: { ar: target.ar, en: `${target.ar} (${target.en})` },
    tileBank,
    hint: {
      ar: `تبدأ بحرف «${letters[0]}»`,
      en: `Starts with "${letters[0]}"`,
    },
    explanation: {
      ar: `رائع! ${letters.join(' + ')} = ${target.ar}`,
      en: `Awesome! ${letters.join(' + ')} = ${target.ar} (${target.en}).`,
    },
  };
}

/** 10. Connect Letters (وصّل الحروف) */
function genConnectLetters(gl: number): Question {
  const maxLen = gl <= 14 ? 1 : gl <= 30 ? 2 : 3;
  const pool = VOCAB_WORDS.filter((w) => w.level <= maxLen && splitWordToLetters(w.plain).length >= 3);
  const target = pick(pool);
  const letters = splitWordToLetters(target.plain);
  const distractors = pickDistractors(VOCAB_WORDS, target, 3, (x) => x.plain);
  const options = shuffle([target, ...distractors]);

  return {
    id: uid(),
    topic: 'connect_letters',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'وصّل هذه الحروف واختر الكلمة الصحيحة', en: 'Join these letters into a word' },
    display: letters.join(' + '),
    displayRtl: true,
    speakText: target.ar,
    speakLang: 'ar',
    visual: { mode: 'connect', parts: letters, emoji: target.emoji },
    inputKind: 'choice',
    answer: target.plain,
    answerDisplay: { ar: `${target.emoji} ${target.ar}`, en: `${target.emoji} ${target.ar}` },
    choices: options.map((opt) => ({
      value: opt.plain,
      label: { ar: opt.plain, en: opt.plain },
      rtl: true,
    })),
    hint: { ar: `هذه الكلمة تعني: ${target.emoji}`, en: `Picture clue: ${target.emoji} ${target.en}` },
    explanation: {
      ar: `${letters.join(' + ')} = «${target.ar}» (${target.emoji})`,
      en: `${letters.join(' + ')} joins into "${target.ar}" (${target.en}).`,
    },
  };
}

/** 11. Syllables & Word Chop (التحليل الصوتي: مقطع ساكن + مد وممدود + عدّ الحروف) */
function genSyllables(gl: number): Question {
  const maxLen = gl <= 15 ? 1 : gl <= 30 ? 2 : 3;
  // Blend true Arabic syllable chopping (~67% of questions) with letter counting (~33%)
  const variant = gl <= 10 ? randInt(0, 1) : randInt(0, 2);

  if (variant === 0 || variant === 1) {
    const sylPool = SYLLABLE_WORDS.filter((w) => w.level <= maxLen);
    const target = pick(sylPool);
    const sylCount = target.syllables.length;

    if (variant === 0) {
      // Pick the correct Arabic syllable chop (Al-Maqta Al-Sakin / Madd+Mamdood)!
      const correctStr = target.syllables.join(' / ');
      const letters = splitWordToLetters(target.plain);
      const wrongSplits = new Set<string>();
      // Plausible wrong split 1: split every letter separately (common kid error — breaking sukun or madd!)
      const rawLettersSplit = letters.join(' / ');
      if (rawLettersSplit !== correctStr) wrongSplits.add(rawLettersSplit);
      // Plausible wrong split 2: merge first two or last two syllables together if >= 3
      if (target.syllables.length >= 3) {
        const merged = [target.syllables[0] + target.syllables[1], ...target.syllables.slice(2)].join(' / ');
        if (merged !== correctStr) wrongSplits.add(merged);
        const mergedEnd = [...target.syllables.slice(0, -2), target.syllables[target.syllables.length - 2] + target.syllables[target.syllables.length - 1]].join(' / ');
        if (mergedEnd !== correctStr) wrongSplits.add(mergedEnd);
      }
      // Plausible wrong split 3: shift break inside 2-syllable words
      if (target.syllables.length === 2 && letters.length >= 3) {
        const clusters = splitVowelizedClusters(target.ar);
        if (clusters.length >= 3) {
          const wrongShift = [clusters[0], clusters.slice(1).join('')].join(' / ');
          if (wrongShift !== correctStr) wrongSplits.add(wrongShift);
          const wrongShift2 = [clusters.slice(0, clusters.length - 1).join(''), clusters[clusters.length - 1]].join(' / ');
          if (wrongShift2 !== correctStr && wrongShift2 !== rawLettersSplit) wrongSplits.add(wrongShift2);
        }
      }
      // Pad with distractor words' splits if needed
      const fallbackPool = shuffle(SYLLABLE_WORDS.filter((w) => w.plain !== target.plain));
      for (const fw of fallbackPool) {
        if (wrongSplits.size >= 2) break;
        const s = fw.syllables.join(' / ');
        if (s !== correctStr) wrongSplits.add(s);
      }
      const options = shuffle([correctStr, ...Array.from(wrongSplits).slice(0, 2)]);
      const hasSakin = target.types.includes('sakin');
      const hasMadd = target.types.includes('madd');
      const ruleTip =
        hasSakin && hasMadd
          ? { ar: 'الساكن مع اللي قبله، والمد مع الممدود!', en: 'Sukun stays with the letter before it, and Madd stays with its vowel letter!' }
          : hasSakin
          ? { ar: 'الساكن مع الحرف الذي قبله (مقطع ساكن)!', en: 'Keep the Sukun (ْ) glued to the letter before it!' }
          : hasMadd
          ? { ar: 'حرف المد (ا/و/ي) يبقى مع الممدود!', en: 'Keep the long vowel (ا/و/ي) glued to the letter before it!' }
          : { ar: 'كل حرف متحرك وحده مقطع!', en: 'Each vowelized consonant makes its own beat!' };

      return {
        id: uid(),
        topic: 'syllables',
        level: getGameLevelTier(gl).level,
        gameLevel: gl,
        prompt: { ar: 'اختر التقطيع الصوتي الصحيح للكلمة!', en: 'Pick the right Arabic syllable chop!' },
        display: target.ar,
        displayRtl: true,
        displaySub: { ar: `${target.emoji} ${target.en}`, en: `${target.emoji} ${target.en}` },
        speakText: target.ar,
        speakLang: 'ar',
        autoSpeak: true,
        visual: { mode: 'emoji', emoji: target.emoji, label: { ar: target.ar, en: target.en } },
        inputKind: 'choice',
        answer: correctStr,
        answerDisplay: { ar: correctStr, en: correctStr },
        choices: options.map((opt) => ({
          value: opt,
          label: { ar: opt, en: opt },
          rtl: true,
        })),
        hint: ruleTip,
        explanation: {
          ar: `نحلل «${target.ar}» هكذا: ${correctStr} (${toArabicIndicDigits(sylCount)} مقاطع).`,
          en: `"${target.ar}" (${target.en}) chops into ${sylCount} beats: ${correctStr}`,
        },
      };
    }

    // Variant 1: See crisp visual syllable pills and count the syllable beats!
    const countChoices = new Set<number>([sylCount]);
    for (const off of [1, -1, 2, 3]) {
      if (countChoices.size >= 4) break;
      if (sylCount + off >= 1 && sylCount + off <= 5) countChoices.add(sylCount + off);
    }
    return {
      id: uid(),
      topic: 'syllables',
      level: getGameLevelTier(gl).level,
      gameLevel: gl,
      prompt: { ar: 'كم مقطعاً صوتياً في هذه الكلمة؟', en: 'How many syllable beats are in this word?' },
      display: target.ar,
      displayRtl: true,
      displaySub: { ar: `${target.en}`, en: `${target.en}` },
      speakText: target.ar,
      speakLang: 'ar',
      autoSpeak: true,
      visual: {
        mode: 'syllable_chop',
        emoji: target.emoji,
        parts: target.syllables,
        syllableTypes: target.types,
      },
      inputKind: 'choice',
      answer: String(sylCount),
      answerDisplay: {
        ar: `${toArabicIndicDigits(sylCount)} مقاطع (${target.syllables.join(' / ')})`,
        en: `${sylCount} syllables (${target.syllables.join(' / ')})`,
      },
      choices: shuffle(Array.from(countChoices)).map((n) => ({
        value: String(n),
        label: { ar: `${toArabicIndicDigits(n)}`, en: `${n} ${n === 1 ? 'beat' : 'beats'}` },
      })),
      hint: { ar: 'صفّق مع كل مقطع ملوّن!', en: 'Clap once for each colored syllable pill!' },
      explanation: {
        ar: `كلمة «${target.ar}» بها ${toArabicIndicDigits(sylCount)} مقاطع: ${target.syllables.join(' / ')}`,
        en: `"${target.ar}" has ${sylCount} syllable beats: ${target.syllables.join(' / ')}`,
      },
    };
  }

  // Variant 2: Count individual letters
  const target = pick(VOCAB_WORDS.filter((w) => w.level <= maxLen));
  const letters = splitWordToLetters(target.plain);
  const count = letters.length;
  const choicesSet = new Set<number>([count]);
  for (const off of [1, -1, 2, -2, 3]) {
    if (choicesSet.size >= 4) break;
    if (count + off >= 2 && count + off <= 8) choicesSet.add(count + off);
  }
  const choiceNums = shuffle(Array.from(choicesSet));
  const contextual = letters.map((_, i) => getContextualForm(letters, i));

  return {
    id: uid(),
    topic: 'syllables',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'كم حرفاً في هذه الكلمة؟', en: 'How many letters are in this word?' },
    display: target.ar,
    displayRtl: true,
    displaySub: { ar: target.emoji, en: `${target.emoji} ${target.en}` },
    speakText: target.ar,
    speakLang: 'ar',
    visual: { mode: 'syllables', emoji: target.emoji, parts: target.plain.split('').map(() => '؟') },
    inputKind: 'choice',
    answer: String(count),
    answerDisplay: { ar: `${toArabicIndicDigits(count)} حروف (${contextual.join(' - ')})`, en: `${count} letters (${letters.join(' - ')})` },
    choices: choiceNums.map((n) => ({
      value: String(n),
      label: { ar: `${toArabicIndicDigits(n)}`, en: `${n} letters` },
    })),
    hint: { ar: 'عُدّ الحروف واحداً واحداً من اليمين!', en: 'Count the letters one by one from right to left!' },
    explanation: {
      ar: `كلمة «${target.plain}» فيها ${toArabicIndicDigits(count)} حروف: ${letters.join(' · ')}`,
      en: `"${target.plain}" has ${count} letters: ${letters.join(' · ')}`,
    },
  };
}

/** 12. Sun & Moon Letters (اللام الشمسية والقمرية) */
function genSunMoon(gl: number): Question {
  const item = pick(SUN_MOON_WORDS);
  return {
    id: uid(),
    topic: 'sun_moon',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'هل اللام هنا شمسية ☀️ أم قمرية 🌙؟', en: 'Is "Al-" Sun ☀️ or Moon 🌙 here?' },
    display: item.word,
    displayRtl: true,
    displaySub: { ar: `${item.emoji} ${item.en}`, en: `${item.emoji} ${item.en}` },
    speakText: item.word,
    speakLang: 'ar',
    autoSpeak: true,
    visual: { mode: 'sun_moon', emoji: item.emoji, isSun: item.isSun },
    inputKind: 'choice',
    answer: item.isSun ? 'sun' : 'moon',
    answerDisplay: {
      ar: item.isSun ? '☀️ لام شمسية' : '🌙 لام قمرية',
      en: item.isSun ? '☀️ Sun Lam (silent L)' : '🌙 Moon Lam (clear L)',
    },
    choices: [
      { value: 'sun', label: { ar: '☀️ شمسية (تُكتب ولا تُنطق)', en: '☀️ Sun (silent L)' } },
      { value: 'moon', label: { ar: '🌙 قمرية (تُنطق بوضوح)', en: '🌙 Moon (clear L)' } },
    ],
    hint: {
      ar: 'لو نطقت الـ «ل» بوضوح فهي قمرية، ولو مشددة بعدها فهي شمسية!',
      en: 'If you hear the "L" clearly → Moon 🌙. If it blends silently → Sun ☀️!',
    },
    explanation: {
      ar: item.isSun
        ? `«${item.word}» لام شمسية ☀️ — نكتب اللام ولا ننطقها.`
        : `«${item.word}» لام قمرية 🌙 — ننطق اللام بوضوح.`,
      en: item.isSun
        ? `"${item.word}" is a Sun word ☀️ — the L is silent and the next letter doubles.`
        : `"${item.word}" is a Moon word 🌙 — you hear the L clearly!`,
    },
  };
}

/** 13. Opposite Words (المتضادات) */
function genOpposites(gl: number): Question {
  const poolSize = gl <= 15 ? 10 : gl <= 30 ? 18 : OPPOSITE_PAIRS.length;
  const pair = pick(OPPOSITE_PAIRS.slice(0, poolSize));
  const flip = Math.random() < 0.5;
  const word = flip ? pair.a : pair.b;
  const wordEn = flip ? pair.aEn : pair.bEn;
  const wordEmoji = flip ? pair.aEmoji : pair.bEmoji;
  const opp = flip ? pair.b : pair.a;
  const oppEn = flip ? pair.bEn : pair.aEn;
  const oppEmoji = flip ? pair.bEmoji : pair.aEmoji;

  const wrongWords = pickDistractors(
    OPPOSITE_PAIRS.flatMap((p) => [
      { ar: p.a, en: p.aEn, emoji: p.aEmoji },
      { ar: p.b, en: p.bEn, emoji: p.bEmoji },
    ]).filter((x) => x.ar !== word && x.ar !== opp),
    { ar: opp, en: oppEn, emoji: oppEmoji },
    3,
    (x) => x.ar
  );
  const options = shuffle([{ ar: opp, en: oppEn, emoji: oppEmoji }, ...wrongWords]);

  return {
    id: uid(),
    topic: 'opposite_words',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: `ما عكس كلمة «${word}»؟`, en: `What is the opposite of "${word}"?` },
    display: `${wordEmoji} ${word}`,
    displayRtl: true,
    displaySub: { ar: wordEn, en: wordEn },
    speakText: word,
    speakLang: 'ar',
    autoSpeak: true,
    inputKind: 'choice',
    answer: opp,
    answerDisplay: { ar: `${oppEmoji} ${opp}`, en: `${oppEmoji} ${opp} (${oppEn})` },
    choices: options.map((o) => ({
      value: o.ar,
      label: { ar: `${o.emoji} ${o.ar}`, en: `${o.emoji} ${o.ar}` },
      rtl: true,
    })),
    hint: { ar: `فكّر في عكس ${wordEmoji} ${wordEn}`, en: `Think of the opposite of ${wordEmoji} ${wordEn}!` },
    explanation: {
      ar: `عكس «${word}» هو «${opp}» ${oppEmoji}.`,
      en: `The opposite of "${word}" (${wordEn}) is "${opp}" (${oppEn}).`,
    },
  };
}

/** 14. Read & Match (اقرأ واختر) — with Gradual Tashkeel Fading! */
function genReadingMatch(gl: number): Question {
  const maxLvl = gl <= 15 ? 1 : gl <= 32 ? 2 : 3;
  const pool = READING_PHRASES.filter((p) => p.level <= maxLvl);
  const item = pick(pool);
  const distractors = pickDistractors(READING_PHRASES, item, 3, (p) => p.ar);
  const options = shuffle([item, ...distractors]);
  const shownText = fadeTashkeel(item.ar, gl);
  const fadeLabel: BilingualText | undefined =
    gl >= 39
      ? { ar: 'تحدي القراءة بدون تشكيل! 🚀', en: 'Unvoweled fluency challenge! 🚀' }
      : gl >= 26
      ? { ar: 'تشكيل خفيف للتدريب ✨', en: 'Light vowels mode ✨' }
      : undefined;

  return {
    id: uid(),
    topic: 'reading_match',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'اقرأ الجملة واختر المعنى الصحيح', en: 'Read the Arabic phrase & pick the match' },
    display: shownText,
    displayRtl: true,
    displaySub: fadeLabel,
    speakText: item.ar, // always speak full vowelized Arabic!
    speakLang: 'ar',
    autoSpeak: gl <= 15,
    inputKind: 'choice',
    answer: item.ar,
    answerDisplay: { ar: `${item.emoji} ${item.ar}`, en: `${item.emoji} ${item.en}` },
    choices: options.map((opt) => ({
      value: opt.ar,
      label: { ar: `${opt.emoji} ${opt.en}`, en: `${opt.emoji} ${opt.en}` },
    })),
    hint: { ar: `بالتشكيل الكامل: ${item.ar}`, en: `With full vowels: ${item.ar}` },
    explanation: {
      ar: `«${item.ar}» معناها: ${item.emoji} ${item.en}`,
      en: `"${item.ar}" means ${item.emoji} ${item.en}.`,
    },
  };
}

/** 15. Sentence Order (رتّب الجملة) */
function genSentenceOrder(gl: number): Question {
  const maxLvl = gl <= 15 ? 1 : gl <= 32 ? 2 : 3;
  const pool = SENTENCE_ITEMS.filter((s) => s.level <= maxLvl);
  const item = pick(pool);
  const correctSentence = item.words.join(' ');
  const shuffledWords = shuffle([...item.words]);
  // Ensure it's not accidentally already in order when length >= 3
  if (shuffledWords.join(' ') === correctSentence && item.words.length >= 2) {
    [shuffledWords[0], shuffledWords[1]] = [shuffledWords[1], shuffledWords[0]];
  }

  return {
    id: uid(),
    topic: 'sentence_order',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'رتّب الكلمات لتكوين جملة صحيحة!', en: 'Tap the words in order to make a sentence!' },
    display: item.emoji,
    displaySub: { ar: item.en, en: item.en },
    speakText: correctSentence,
    speakLang: 'ar',
    autoSpeak: false,
    visual: { mode: 'emoji', emoji: item.emoji, label: { ar: item.en, en: item.en } },
    inputKind: 'words_order',
    answer: correctSentence,
    answerDisplay: { ar: correctSentence, en: `${correctSentence} (${item.en})` },
    tileBank: shuffledWords,
    hint: { ar: `الجملة تبدأ بكلمة «${item.words[0]}»`, en: `Starts with "${item.words[0]}"` },
    explanation: {
      ar: `أحسنت! الجملة الصحيحة: ${correctSentence}`,
      en: `Nice! "${correctSentence}" means "${item.en}".`,
    },
  };
}

/** 16. Arabic Numbers 1–100 */
function genArabicNumbers(gl: number): Question {
  const maxN = gl <= 10 ? 10 : gl <= 20 ? 20 : gl <= 35 ? 50 : 100;
  const n = randInt(1, maxN);
  const word = numberToArabicWord(n);
  const wrongNums = new Set<number>([n]);
  for (const off of shuffle([1, -1, 2, -2, 3, 5, 10, -10])) {
    if (wrongNums.size >= 4) break;
    const c = n + off;
    if (c >= 1 && c <= 100) wrongNums.add(c);
  }
  while (wrongNums.size < 4) wrongNums.add(randInt(1, Math.max(10, maxN)));
  const nums = shuffle(Array.from(wrongNums));
  const variant = gl <= 12 ? 0 : randInt(0, 1);

  if (variant === 0) {
    // Show Arabic number word → pick numeral
    return {
      id: uid(),
      topic: 'arabic_numbers',
      level: getGameLevelTier(gl).level,
      gameLevel: gl,
      prompt: { ar: 'ما هو هذا الرقم؟', en: 'Which number is this Arabic word?' },
      display: word,
      displayRtl: true,
      speakText: word,
      speakLang: 'ar',
      autoSpeak: true,
      visual: { mode: 'number', letter: word },
      inputKind: 'choice',
      answer: String(n),
      answerDisplay: { ar: `${toArabicIndicDigits(n)} (${word})`, en: `${n} — ${word}` },
      choices: nums.map((x) => ({
        value: String(x),
        label: { ar: `${toArabicIndicDigits(x)} (${x})`, en: `${x}  (${toArabicIndicDigits(x)})` },
      })),
      hint: { ar: 'استمع إلى اسم الرقم بالعربية!', en: 'Tap Listen to hear the Arabic number!' },
      explanation: {
        ar: `«${word}» هو الرقم ${toArabicIndicDigits(n)} (${n}).`,
        en: `"${word}" is ${n} (${toArabicIndicDigits(n)}).`,
      },
    };
  }

  // Show numeral → pick Arabic word
  return {
    id: uid(),
    topic: 'arabic_numbers',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'كيف نكتب هذا الرقم بالعربية؟', en: 'How do you read this number in Arabic?' },
    display: `${n}  (${toArabicIndicDigits(n)})`,
    speakText: word,
    speakLang: 'ar',
    autoSpeak: true,
    inputKind: 'choice',
    answer: word,
    answerDisplay: { ar: word, en: word },
    choices: nums.map((x) => {
      const w = numberToArabicWord(x);
      return { value: w, label: { ar: w, en: w }, rtl: true };
    }),
    hint: { ar: `اقرأ الآحاد ثم العشرات!`, en: 'In Arabic, read the ones digit first!' },
    explanation: {
      ar: `الرقم ${n} يُكتب بالعربية: «${word}».`,
      en: `${n} is written "${word}" in Arabic.`,
    },
  };
}

/** 17. Dot Twins / Look-Alike Letter Families (الحروف المتشابهة) */
function genLookAlikes(gl: number): Question {
  const familyPoolSize = gl <= 12 ? 3 : gl <= 25 ? 6 : LOOK_ALIKE_FAMILIES.length;
  const family = pick(LOOK_ALIKE_FAMILIES.slice(0, familyPoolSize));
  const familyLetters = family.letters;
  const targetChar = pick(familyLetters);
  const targetInfo = getLetterByChar(targetChar)!;
  const variant = gl <= 10 ? 0 : randInt(0, 2);

  if (variant === 0) {
    // Listen to the sound and pick strictly from the same-shape dotted family!
    const options = shuffle([...familyLetters]);
    return {
      id: uid(),
      topic: 'look_alikes',
      level: getGameLevelTier(gl).level,
      gameLevel: gl,
      prompt: { ar: 'اسمع الصوت واختر التوأم الصحيح!', en: 'Listen & pick the right Dot Twin!' },
      display: familyLetters.join('  •  '),
      displayRtl: true,
      displaySub: family.title,
      speakText: targetInfo.nameAr,
      speakLang: 'ar',
      autoSpeak: true,
      visual: { mode: 'letter_card', letter: '؟', color: family.color },
      inputKind: 'choice',
      answer: targetInfo.letter,
      answerDisplay: { ar: `${targetInfo.letter} (${targetInfo.nameAr})`, en: `${targetInfo.letter} (${targetInfo.nameEn})` },
      choices: options.map((ch) => ({
        value: ch,
        label: { ar: ch, en: ch },
        rtl: true,
      })),
      hint: family.tip,
      explanation: {
        ar: `هذا حرف «${targetInfo.nameAr}» (${targetInfo.letter}). ${family.tip.ar}`,
        en: `That's "${targetInfo.nameEn}" (${targetInfo.letter}). ${family.tip.en}`,
      },
    };
  }

  if (variant === 1) {
    // Pick the missing twin letter inside a real Arabic word starting with this letter!
    const candidates = VOCAB_WORDS.filter((w) => {
      const first = splitWordToLetters(w.plain)[0];
      return familyLetters.includes(first);
    });
    const word = candidates.length > 0 ? pick(candidates) : undefined;
    if (word) {
      const letters = splitWordToLetters(word.plain);
      const first = letters[0];
      const info = getLetterByChar(first)!;
      const masked = ['＿', ...letters.slice(1)].join(' ');
      return {
        id: uid(),
        topic: 'look_alikes',
        level: getGameLevelTier(gl).level,
        gameLevel: gl,
        prompt: { ar: 'اختر الحرف المتشابه الصحيح لتكملة الكلمة!', en: 'Pick the right look-alike letter to complete the word!' },
        display: masked,
        displayRtl: true,
        displaySub: { ar: `${word.emoji}`, en: `${word.emoji} ${word.en}` },
        speakText: word.ar,
        speakLang: 'ar',
        autoSpeak: true,
        visual: { mode: 'emoji', emoji: word.emoji, label: { ar: word.en, en: word.en } },
        inputKind: 'choice',
        answer: info.letter,
        answerDisplay: { ar: `${word.ar} (${info.letter})`, en: `${word.ar} (${info.letter})` },
        choices: shuffle([...familyLetters]).map((ch) => ({
          value: ch,
          label: { ar: ch, en: ch },
          rtl: true,
        })),
        hint: family.tip,
        explanation: {
          ar: `كلمة «${word.ar}» تبدأ بحرف «${info.letter}» (${info.nameAr}). ${family.tip.ar}`,
          en: `"${word.ar}" (${word.en}) starts with "${info.letter}" (${info.nameEn}). ${family.tip.en}`,
        },
      };
    }
  }

  // Variant 2: Identify the twin letter by its dot rule!
  const dotDesc =
    targetInfo.dots === 0
      ? { ar: 'أي حرف بدون نقاط؟', en: 'Which twin has NO dots?' }
      : {
          ar: `أي حرف له ${toArabicIndicDigits(targetInfo.dots)} ${
            targetInfo.dots === 1 ? 'نقطة' : 'نقاط'
          } ${targetInfo.dotPos === 'below' ? 'تحته' : targetInfo.dotPos === 'inside' ? 'في بطنه' : 'فوقه'}؟`,
          en: `Which twin has ${targetInfo.dots} ${targetInfo.dots === 1 ? 'dot' : 'dots'} ${targetInfo.dotPos.toUpperCase()}?`,
        };
  return {
    id: uid(),
    topic: 'look_alikes',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: dotDesc,
    display: familyLetters.join('  /  '),
    displayRtl: true,
    displaySub: family.title,
    speakText: targetInfo.nameAr,
    speakLang: 'ar',
    inputKind: 'choice',
    answer: targetInfo.letter,
    answerDisplay: { ar: `${targetInfo.letter} (${targetInfo.nameAr})`, en: `${targetInfo.letter} (${targetInfo.nameEn})` },
    choices: shuffle([...familyLetters]).map((ch) => ({
      value: ch,
      label: { ar: ch, en: ch },
      rtl: true,
    })),
    hint: family.tip,
    explanation: {
      ar: `الإجابة: «${targetInfo.letter}» (${targetInfo.nameAr}). ${family.tip.ar}`,
      en: `Answer: "${targetInfo.letter}" (${targetInfo.nameEn}). ${family.tip.en}`,
    },
  };
}

/** 18. Taa Marbuta (ة) vs Haa (ه) vs Taa Maftuha (ت) */
function genTaaHaa(gl: number): Question {
  const maxLvl = gl <= 12 ? 1 : gl <= 28 ? 2 : 3;
  const pool = TAA_HAA_WORDS.filter((w) => w.level <= maxLvl);
  const target = pick(pool);
  const endingMeta: Record<'ة' | 'ه' | 'ت', { label: BilingualText; rule: BilingualText }> = {
    'ة': {
      label: { ar: 'ة (تاء مربوطة)', en: 'ة (Taa Marbuta)' },
      rule: { ar: 'تُنطق هاءً عند الوقف وتاءً مع الحركة، وعليها نقطتان!', en: 'Sounds soft "a/h" when stopping, "t" with a vowel — 2 dots!' },
    },
    'ه': {
      label: { ar: 'ه (هاء)', en: 'ه (Haa)' },
      rule: { ar: 'تُنطق دائماً هاءً خفيفة، وبدون نقاط!', en: 'Always sounds like soft "h" — NO dots!' },
    },
    'ت': {
      label: { ar: 'ت (تاء مفتوحة)', en: 'ت (Taa Maftuha)' },
      rule: { ar: 'تُنطق دائماً تاءً واضحة حتى عند الوقف!', en: 'Always sounds like crisp "t" even when stopping!' },
    },
  };
  const variant = gl <= 10 ? 0 : randInt(0, 1);

  return {
    id: uid(),
    topic: 'taa_haa',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt:
      variant === 0
        ? { ar: 'بأي حرف تنتهي هذه الكلمة؟ (ة / ه / ت)', en: 'Which ending finishes this word? (ة / ه / ت)' }
        : { ar: 'استمع جيداً واختر النهاية الصحيحة!', en: 'Listen carefully & pick the right ending!' },
    display: `${target.stem}＿`,
    displayRtl: true,
    displaySub: { ar: `${target.emoji} ${target.en}`, en: `${target.emoji} ${target.en}` },
    speakText: target.ar,
    speakLang: 'ar',
    autoSpeak: true,
    visual: { mode: 'emoji', emoji: target.emoji, label: { ar: target.en, en: target.en } },
    inputKind: 'choice',
    answer: target.ending,
    answerDisplay: { ar: `${target.ar} (${target.ending})`, en: `${target.ar} — ${endingMeta[target.ending].label.en}` },
    choices: shuffle(['ة', 'ه', 'ت'] as const).map((end) => ({
      value: end,
      label: endingMeta[end].label,
      rtl: true,
    })),
    hint: endingMeta[target.ending].rule,
    explanation: {
      ar: `كلمة «${target.ar}» تنتهي بـ ${endingMeta[target.ending].label.ar}. ${endingMeta[target.ending].rule.ar}`,
      en: `"${target.ar}" (${target.en}) ends with ${endingMeta[target.ending].label.en}. ${endingMeta[target.ending].rule.en}`,
    },
  };
}

/** 19. Arabic Root & Word Families (عائلة الكلمة والجذر الثلاثي) */
function genWordFamilies(gl: number): Question {
  const maxLvl = gl <= 12 ? 1 : gl <= 28 ? 2 : 3;
  const pool = ROOT_FAMILIES.filter((r) => r.level <= maxLvl);
  const family = pick(pool);
  const otherFamilies = ROOT_FAMILIES.filter((r) => r.root !== family.root);
  const variant = gl <= 10 ? 0 : randInt(0, 1);

  if (variant === 0) {
    // Given a root + 2 example words, pick which word belongs to the SAME family!
    const shuffledWords = shuffle([...family.words]);
    const clue = shuffledWords[0];
    const target = shuffledWords[1];
    const distractors = shuffle(otherFamilies.flatMap((f) => f.words)).slice(0, 3);
    const options = shuffle([target, ...distractors]);

    return {
      id: uid(),
      topic: 'word_families',
      level: getGameLevelTier(gl).level,
      gameLevel: gl,
      prompt: { ar: 'أي كلمة من نفس عائلة الجذر؟', en: 'Which word belongs to the same root family?' },
      display: `${family.root}`,
      displayRtl: true,
      displaySub: {
        ar: `مثل: ${clue.emoji} ${clue.ar} (${family.meaning.ar})`,
        en: `Clue: ${clue.emoji} ${clue.ar} (${family.meaning.en})`,
      },
      speakText: clue.ar,
      speakLang: 'ar',
      autoSpeak: true,
      inputKind: 'choice',
      answer: target.plain,
      answerDisplay: { ar: `${target.emoji} ${target.ar}`, en: `${target.emoji} ${target.ar} (${target.en})` },
      choices: options.map((opt) => ({
        value: opt.plain,
        label: { ar: `${opt.emoji} ${opt.ar}`, en: `${opt.emoji} ${opt.ar}` },
        rtl: true,
      })),
      hint: {
        ar: `ابحث عن الحروف الثلاثة: ${family.letters.join(' ، ')}`,
        en: `Look for the 3 root letters: ${family.letters.join(' , ')}`,
      },
      explanation: {
        ar: `كلمة «${target.ar}» (${target.en}) من عائلة الجذر (${family.root}) مثل «${clue.ar}»!`,
        en: `"${target.ar}" (${target.en}) shares the root (${family.root}) with "${clue.ar}"!`,
      },
    };
  }

  // Variant 1: Given 2 sibling words from the same family, pick the 3-letter root!
  const pair = shuffle([...family.words]).slice(0, 2);
  const wrongRoots = pickDistractors(otherFamilies, family, 3, (r) => r.root);
  const options = shuffle([family, ...wrongRoots]);

  return {
    id: uid(),
    topic: 'word_families',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'ما هو الجذر الثلاثي المشترك بين الكلمتين؟', en: 'Which 3-letter root do these words share?' },
    display: `${pair[0].ar}  •  ${pair[1].ar}`,
    displayRtl: true,
    displaySub: {
      ar: `${pair[0].emoji} ${pair[0].en} • ${pair[1].emoji} ${pair[1].en}`,
      en: `${pair[0].emoji} ${pair[0].en} • ${pair[1].emoji} ${pair[1].en}`,
    },
    speakText: `${pair[0].ar} ${pair[1].ar}`,
    speakLang: 'ar',
    inputKind: 'choice',
    answer: family.root,
    answerDisplay: { ar: family.root, en: `${family.root} (${family.meaning.en})` },
    choices: options.map((r) => ({
      value: r.root,
      label: { ar: r.root, en: r.root },
      rtl: true,
    })),
    hint: {
      ar: 'احذف الحروف الزائدة في الأول أو الوسط لتجد الحروف الثلاثة المشتركة!',
      en: 'Find the 3 letters that appear in the SAME order in both words!',
    },
    explanation: {
      ar: `«${pair[0].ar}» و«${pair[1].ar}» يشتركان في الجذر (${family.root}) — معنى: ${family.meaning.ar}.`,
      en: `"${pair[0].ar}" and "${pair[1].ar}" both grow from root (${family.root}): ${family.meaning.en}.`,
    },
  };
}

/** 20. Demonstratives & Pronouns (هذا / هذه / أنا / نحن / هو / هي) */
function genPronouns(gl: number): Question {
  const maxLvl = gl <= 12 ? 1 : gl <= 25 ? 2 : 3;
  const pool =
    gl <= 12
      ? PRONOUN_ITEMS.filter((p) => p.category === 'demonstrative')
      : PRONOUN_ITEMS.filter((p) => p.level <= maxLvl);
  const item = pick(pool);
  const meta = PRONOUN_META[item.answer];

  const choiceKeys: PronounKey[] =
    item.category === 'demonstrative' && gl <= 18
      ? ['هَذَا', 'هَذِهِ']
      : item.category === 'demonstrative'
      ? ['هَذَا', 'هَذِهِ', 'هُوَ', 'هِيَ']
      : ['أَنَا', 'نَحْنُ', 'هُوَ', 'هِيَ'];

  return {
    id: uid(),
    topic: 'pronouns',
    level: getGameLevelTier(gl).level,
    gameLevel: gl,
    prompt: { ar: 'اختر الكلمة المناسبة لإكمال الجملة!', en: 'Pick the right word to start the sentence!' },
    display: `＿＿＿ ${item.rest}`,
    displayRtl: true,
    displaySub: { ar: `${item.emoji} ${item.en}`, en: `${item.emoji} ${item.en}` },
    speakText: item.full,
    speakLang: 'ar',
    autoSpeak: gl <= 18,
    visual: { mode: 'emoji', emoji: item.emoji, label: { ar: item.en, en: item.en } },
    inputKind: 'choice',
    answer: item.answer,
    answerDisplay: { ar: `${item.answer} (${item.full})`, en: `${item.answer} (${meta.en})` },
    choices: shuffle(choiceKeys).map((k) => ({
      value: k,
      label: { ar: k, en: `${k} (${PRONOUN_META[k].en})` },
      rtl: true,
    })),
    hint: meta.rule,
    explanation: {
      ar: `نقول: «${item.full}». ${meta.rule.ar}.`,
      en: `We say: "${item.full}" (${item.en}). ${meta.rule.en}.`,
    },
  };
}

export function generateQuestion(topic: TopicId, gameLevel = 1): Question {
  const gl = Math.max(1, Math.min(50, gameLevel));
  if (topic === 'mixed') {
    const easyPool: Array<Exclude<TopicId, 'mixed'>> = [
      'alphabet_sound',
      'look_alikes',
      'harakat',
      'picture_word',
      'build_word',
      'missing_letter',
      'letter_forms',
      'sun_moon',
      'taa_haa',
      'pronouns',
      'arabic_numbers',
    ];
    const fullPool: Array<Exclude<TopicId, 'mixed'>> = [
      ...easyPool,
      'connect_letters',
      'madd_long',
      'tanween',
      'shadda',
      'syllables',
      'word_families',
      'opposite_words',
      'reading_match',
      'sentence_order',
    ];
    return generateQuestion(pick(gl <= 10 ? easyPool : fullPool), gl);
  }

  switch (topic) {
    case 'alphabet_sound':
      return genAlphabetSound(gl);
    case 'letter_forms':
      return genLetterForms(gl);
    case 'look_alikes':
      return genLookAlikes(gl);
    case 'harakat':
      return genHarakat(gl);
    case 'madd_long':
      return genMaddLong(gl);
    case 'tanween':
      return genTanween(gl);
    case 'shadda':
      return genShadda(gl);
    case 'picture_word':
      return genPictureWord(gl);
    case 'missing_letter':
      return genMissingLetter(gl);
    case 'build_word':
      return genBuildWord(gl);
    case 'connect_letters':
      return genConnectLetters(gl);
    case 'syllables':
      return genSyllables(gl);
    case 'sun_moon':
      return genSunMoon(gl);
    case 'taa_haa':
      return genTaaHaa(gl);
    case 'word_families':
      return genWordFamilies(gl);
    case 'pronouns':
      return genPronouns(gl);
    case 'opposite_words':
      return genOpposites(gl);
    case 'reading_match':
      return genReadingMatch(gl);
    case 'sentence_order':
      return genSentenceOrder(gl);
    case 'arabic_numbers':
      return genArabicNumbers(gl);
  }
}

const ALL_WORLD_LIST: Array<Exclude<TopicId, 'mixed'>> = [
  'alphabet_sound',
  'letter_forms',
  'look_alikes',
  'harakat',
  'madd_long',
  'tanween',
  'shadda',
  'picture_word',
  'missing_letter',
  'build_word',
  'connect_letters',
  'syllables',
  'sun_moon',
  'taa_haa',
  'word_families',
  'pronouns',
  'opposite_words',
  'reading_match',
  'sentence_order',
  'arabic_numbers',
];

export function generateGameLevelSession(
  topic: TopicId,
  gameLevel: number,
  srsQueue: SrsItem[] = []
): Question[] {
  const count = getQuestionsPerGameLevel(gameLevel);
  const qs: Question[] = [];
  const usedDisplays = new Set<string>();
  const shouldInject = gameLevel >= 4 && topic !== 'mixed' && count >= 5;
  const targetMainCount = shouldInject ? count - 1 : count;
  let attempts = 0;

  while (qs.length < targetMainCount && attempts < count * 5) {
    attempts++;
    const q = generateQuestion(topic, gameLevel);
    const sig = `${q.topic}:${q.display}:${q.answer}`;
    if (usedDisplays.has(sig) && attempts < count * 4) continue;
    usedDisplays.add(sig);
    qs.push(q);
  }

  // Inject 1 due Leitner SRS review item OR 1 interleaved spiral question from another world (levels >= 4)
  if (shouldInject) {
    const now = Date.now();
    const due = srsQueue
      .filter((item) => item.nextReviewAt <= now)
      .sort((a, b) => a.box - b.box || a.nextReviewAt - b.nextReviewAt);
    const insertAt = Math.max(1, Math.min(qs.length, qs.length - 1));

    if (due.length > 0) {
      const reviewQ: Question = {
        ...due[0].question,
        id: uid(),
        metaBadge: 'review',
      };
      qs.splice(insertAt, 0, reviewQ);
    } else {
      const otherTopics = ALL_WORLD_LIST.filter((t) => t !== topic);
      const spiralTopic = pick(otherTopics);
      const spiralLevel = Math.max(1, gameLevel - 2);
      const spiralQ: Question = {
        ...generateQuestion(spiralTopic, spiralLevel),
        metaBadge: 'spiral',
      };
      qs.splice(insertAt, 0, spiralQ);
    }
  }

  return qs;
}

export function checkAnswer(question: Question, rawAnswer: string): boolean {
  const input = rawAnswer.trim();
  if (!input) return false;
  if (question.inputKind === 'choice') {
    return input === question.answer || normalizeArabic(input) === normalizeArabic(question.answer);
  }
  if (question.inputKind === 'letters') {
    return (
      normalizeArabic(input.replace(/\s+/g, '')) ===
      normalizeArabic(stripHarakat(question.answer).replace(/\s+/g, ''))
    );
  }
  if (question.inputKind === 'words_order') {
    return normalizeArabic(input) === normalizeArabic(question.answer);
  }
  return normalizeArabic(input) === normalizeArabic(question.answer);
}
