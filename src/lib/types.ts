export type Lang = 'ar' | 'en';
export type AnswerMode = 'mixed' | 'choice' | 'input';

export type TopicId =
  | 'mixed'
  | 'alphabet_sound'
  | 'letter_forms'
  | 'look_alikes'
  | 'harakat'
  | 'madd_long'
  | 'tanween'
  | 'shadda'
  | 'missing_letter'
  | 'build_word'
  | 'picture_word'
  | 'connect_letters'
  | 'syllables'
  | 'sun_moon'
  | 'taa_haa'
  | 'word_families'
  | 'pronouns'
  | 'opposite_words'
  | 'reading_match'
  | 'sentence_order'
  | 'arabic_numbers';

export interface BilingualText {
  ar: string;
  en: string;
}

export interface ArabicVisual {
  mode:
    | 'letter_card'
    | 'forms'
    | 'harakat'
    | 'emoji'
    | 'sun_moon'
    | 'connect'
    | 'number'
    | 'syllables'
    | 'syllable_chop'
    | 'word_highlight'
    | 'minimal_pair';
  emoji?: string;
  letter?: string;
  forms?: { isolated: string; initial: string; medial: string; final: string };
  highlightForm?: 'isolated' | 'initial' | 'medial' | 'final';
  parts?: string[];
  syllableTypes?: Array<'open' | 'sakin' | 'madd' | 'shadda'>;
  wordPlain?: string;
  highlightIndex?: number;
  pairA?: { ar: string; label?: string; emoji?: string };
  pairB?: { ar: string; label?: string; emoji?: string };
  label?: BilingualText;
  isSun?: boolean;
  harakaLabel?: BilingualText;
  color?: string;
}

export type InputKind = 'choice' | 'letters' | 'words_order' | 'text';

export interface Question {
  id: string;
  topic: Exclude<TopicId, 'mixed'>;
  level: 1 | 2 | 3 | 4 | 5;
  gameLevel?: number;
  prompt: BilingualText;
  /** Large focal Arabic letter, word, emoji, or prompt */
  display: string;
  /** Optional secondary line below display */
  displaySub?: BilingualText;
  /** Always RTL when showing Arabic target content */
  displayRtl?: boolean;
  /** Optional text to pronounce with Listen button */
  speakText?: string;
  speakLang?: 'ar' | 'en';
  /** Auto-speak prompt when question opens? */
  autoSpeak?: boolean;
  /** Rich visual card */
  visual?: ArabicVisual;
  inputKind: InputKind;
  /** Canonical answer string */
  answer: string;
  answerDisplay: BilingualText;
  acceptableAnswers?: string[];
  choices?: Array<{ value: string; label: BilingualText; rtl?: boolean; emoji?: string }>;
  /** Tile bank for word builder (`letters`) or sentence ordering (`words_order`) */
  tileBank?: string[];
  hint: BilingualText;
  explanation: BilingualText;
  /** Optional subtle tag (e.g., due SRS review or spiral mix) */
  metaBadge?: 'review' | 'spiral';
}

export interface TopicMeta {
  id: TopicId;
  title: BilingualText;
  shortTitle: BilingualText;
  description: BilingualText;
  color: string;
  accentBg: string;
  accentText: string;
  border: string;
  iconName: string;
  worldEmoji: string;
}

export interface MistakeItem {
  id: string;
  question: Question;
  userAnswer: string;
  timestamp: number;
  resolved: boolean;
}

export interface SrsItem {
  key: string;
  question: Question;
  box: 1 | 2 | 3 | 4 | 5;
  nextReviewAt: number;
  lastSeenAt: number;
  wrongCount: number;
}

export interface TopicStat {
  attempted: number;
  correct: number;
  bestStreak: number;
  lastLevel: number;
}

export interface SessionRecord {
  id: string;
  date: string;
  topic: TopicId;
  gameLevel?: number;
  total: number;
  correct: number;
  accuracy: number;
  durationSec: number;
}

export interface GameLevelProgress {
  stars: number; // 0..3
  bestAccuracy: number;
  completions: number;
}

export interface DailyQuestState {
  date: string;
  correctTotal: number;
  wordsBuilt: number;
  readingDone: number;
  chestClaimed: boolean;
}

export interface CustomVoiceClip {
  id: string;
  label: string;
  dataUrl: string;
  createdAt: number;
}

export interface BadgeDef {
  id: string;
  emoji: string;
  title: BilingualText;
  description: BilingualText;
  condition: (p: UserProgress) => boolean;
}

export interface UserProgress {
  childName: string;
  xp: number;
  coins: number;
  stars: number;
  activeAvatar: string;
  ownedAvatars: string[];
  worldLevels: Partial<Record<Exclude<TopicId, 'mixed'>, Record<number, GameLevelProgress>>>;
  unlockedAllWorlds?: Partial<Record<Exclude<TopicId, 'mixed'>, boolean>>;
  streakDays: number;
  lastActiveDate: string | null;
  todaySolved: number;
  totalSolved: number;
  totalCorrect: number;
  bestAnswerStreak: number;
  bestSpeedScore: number;
  tracedLettersCount: number;
  dailyQuests: DailyQuestState;
  customVoices: CustomVoiceClip[];
  topicStats: Partial<Record<Exclude<TopicId, 'mixed'>, TopicStat>>;
  unlockedBadges: string[];
  mistakes: MistakeItem[];
  srsQueue: SrsItem[];
  sessions: SessionRecord[];
  preferences: {
    lang: Lang;
    sound: boolean;
    langDefaultV2?: boolean;
  };
}
