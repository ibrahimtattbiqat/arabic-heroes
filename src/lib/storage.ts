import { BADGES } from './badges';
import { getCoinsForLevelComplete, getStarsForAccuracy } from './rewards';
import { MistakeItem, Question, SessionRecord, TopicId, UserProgress } from './types';

export const STORAGE_KEY = 'arabic_heroes_progress_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const dt = new Date();
  dt.setDate(dt.getDate() - 1);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultProgress(): UserProgress {
  return {
    childName: 'Ahmed',
    xp: 0,
    coins: 20,
    stars: 0,
    activeAvatar: 'lion',
    ownedAvatars: ['lion'],
    worldLevels: {},
    streakDays: 0,
    lastActiveDate: null,
    todaySolved: 0,
    totalSolved: 0,
    totalCorrect: 0,
    bestAnswerStreak: 0,
    bestSpeedScore: 0,
    tracedLettersCount: 0,
    dailyQuests: {
      date: getTodayKey(),
      correctTotal: 0,
      wordsBuilt: 0,
      readingDone: 0,
      chestClaimed: false,
    },
    customVoices: [],
    topicStats: {},
    unlockedBadges: [],
    mistakes: [],
    sessions: [],
    preferences: {
      lang: 'en',
      sound: true,
      langDefaultV2: true,
    },
  };
}

export function loadProgress(): UserProgress {
  const def = createDefaultProgress();
  if (typeof window === 'undefined') return def;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const today = getTodayKey();
    const isToday = parsed.lastActiveDate === today;
    const prefs = {
      ...def.preferences,
      ...(parsed.preferences || {}),
    };
    if (!prefs.langDefaultV2) {
      prefs.lang = 'en';
      prefs.langDefaultV2 = true;
    }
    const dq =
      parsed.dailyQuests && parsed.dailyQuests.date === today
        ? parsed.dailyQuests
        : {
            date: today,
            correctTotal: 0,
            wordsBuilt: 0,
            readingDone: 0,
            chestClaimed: false,
          };

    return {
      ...def,
      ...parsed,
      todaySolved: isToday ? parsed.todaySolved ?? 0 : 0,
      worldLevels: parsed.worldLevels ?? {},
      ownedAvatars:
        Array.isArray(parsed.ownedAvatars) && parsed.ownedAvatars.length > 0
          ? parsed.ownedAvatars
          : ['lion'],
      dailyQuests: dq,
      customVoices: Array.isArray(parsed.customVoices) ? parsed.customVoices.slice(0, 3) : [],
      topicStats: parsed.topicStats ?? {},
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      preferences: prefs,
    };
  } catch {
    return def;
  }
}

export function saveProgress(progress: UserProgress) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota errors gracefully
  }
}

export function evaluateNewBadges(progress: UserProgress): string[] {
  const existing = new Set(progress.unlockedBadges);
  const newlyUnlocked: string[] = [];
  for (const badge of BADGES) {
    if (!existing.has(badge.id) && badge.condition(progress)) {
      newlyUnlocked.push(badge.id);
    }
  }
  return newlyUnlocked;
}

export function applyAnswerToProgress(
  prev: UserProgress,
  question: Question,
  isCorrect: boolean,
  userAnswer: string,
  currentStreak: number
): { next: UserProgress; newlyUnlocked: string[] } {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  const isFirstToday = prev.lastActiveDate !== today;
  const streakDays = isFirstToday
    ? prev.lastActiveDate === yesterday
      ? prev.streakDays + 1
      : 1
    : Math.max(1, prev.streakDays);

  const prevTopic = prev.topicStats[question.topic] ?? {
    attempted: 0,
    correct: 0,
    bestStreak: 0,
    lastLevel: question.level,
  };
  const nextTopic = {
    attempted: prevTopic.attempted + 1,
    correct: prevTopic.correct + (isCorrect ? 1 : 0),
    bestStreak: Math.max(prevTopic.bestStreak, currentStreak),
    lastLevel: question.level,
  };

  let mistakes = [...prev.mistakes];
  if (!isCorrect) {
    const newMistake: MistakeItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      question,
      userAnswer,
      timestamp: Date.now(),
      resolved: false,
    };
    mistakes = [
      newMistake,
      ...mistakes.filter((m) => m.question.display !== question.display || m.question.topic !== question.topic),
    ].slice(0, 40);
  }

  const xpGain = isCorrect ? 8 + question.level * 2 : 2;
  const coinGain = isCorrect ? 4 + (currentStreak >= 3 ? 3 : 0) : 0;

  const curQuests =
    prev.dailyQuests?.date === today
      ? prev.dailyQuests
      : { date: today, correctTotal: 0, wordsBuilt: 0, readingDone: 0, chestClaimed: false };
  const isWordQ =
    question.topic === 'build_word' ||
    question.topic === 'missing_letter' ||
    question.topic === 'connect_letters' ||
    question.topic === 'picture_word';
  const isReadingQ =
    question.topic === 'reading_match' ||
    question.topic === 'sentence_order' ||
    question.topic === 'sun_moon' ||
    question.topic === 'opposite_words';

  const nextQuests = isCorrect
    ? {
        ...curQuests,
        correctTotal: curQuests.correctTotal + 1,
        wordsBuilt: curQuests.wordsBuilt + (isWordQ ? 1 : 0),
        readingDone: curQuests.readingDone + (isReadingQ ? 1 : 0),
      }
    : curQuests;

  const nextBase: UserProgress = {
    ...prev,
    xp: prev.xp + xpGain,
    coins: prev.coins + coinGain,
    dailyQuests: nextQuests,
    streakDays,
    lastActiveDate: today,
    todaySolved: (isFirstToday ? 0 : prev.todaySolved) + 1,
    totalSolved: prev.totalSolved + 1,
    totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
    bestAnswerStreak: Math.max(prev.bestAnswerStreak, currentStreak),
    topicStats: {
      ...prev.topicStats,
      [question.topic]: nextTopic,
    },
    mistakes,
  };

  const newlyUnlocked = evaluateNewBadges(nextBase);
  return {
    next: {
      ...nextBase,
      unlockedBadges: [...nextBase.unlockedBadges, ...newlyUnlocked],
    },
    newlyUnlocked,
  };
}

export function applySessionToProgress(
  prev: UserProgress,
  input: {
    topic: TopicId;
    gameLevel?: number;
    total: number;
    correct: number;
    durationSec: number;
  }
): { next: UserProgress; newlyUnlocked: string[]; earnedStars: number; earnedCoins: number } {
  const accuracy = input.total > 0 ? Math.round((input.correct / input.total) * 100) : 0;
  const earnedStars = getStarsForAccuracy(accuracy);
  let earnedCoins = earnedStars * 6;
  const worldLevels = { ...prev.worldLevels };
  let totalStarsGain = earnedStars;

  if (input.topic !== 'mixed' && input.gameLevel) {
    const tMap = { ...(worldLevels[input.topic] || {}) };
    const existing = tMap[input.gameLevel];
    const prevStars = existing?.stars ?? 0;
    const bestStars = Math.max(prevStars, earnedStars);
    totalStarsGain = Math.max(0, bestStars - prevStars);
    tMap[input.gameLevel] = {
      stars: bestStars,
      bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, accuracy),
      completions: (existing?.completions ?? 0) + 1,
    };
    worldLevels[input.topic] = tMap;
    earnedCoins = earnedStars > 0 ? getCoinsForLevelComplete(earnedStars, input.gameLevel) : 4;
  }

  const record: SessionRecord = {
    id: `s_${Date.now()}`,
    date: new Date().toISOString(),
    topic: input.topic,
    gameLevel: input.gameLevel,
    total: input.total,
    correct: input.correct,
    accuracy,
    durationSec: input.durationSec,
  };

  const nextBase: UserProgress = {
    ...prev,
    stars: prev.stars + totalStarsGain,
    coins: prev.coins + earnedCoins,
    xp: prev.xp + earnedStars * 15,
    worldLevels,
    sessions: [record, ...prev.sessions].slice(0, 40),
  };

  const newlyUnlocked = evaluateNewBadges(nextBase);
  return {
    next: {
      ...nextBase,
      unlockedBadges: [...nextBase.unlockedBadges, ...newlyUnlocked],
    },
    newlyUnlocked,
    earnedStars,
    earnedCoins,
  };
}
