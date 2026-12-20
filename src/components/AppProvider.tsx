'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BADGES } from '@/lib/badges';
import { AVATARS } from '@/lib/rewards';
import {
  applyAnswerToProgress,
  applySessionToProgress,
  createDefaultProgress,
  getTodayKey,
  loadProgress,
  saveProgress,
} from '@/lib/storage';
import { BadgeDef, CustomVoiceClip, Lang, Question, TopicId, UserProgress } from '@/lib/types';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface AppContextValue {
  hydrated: boolean;
  progress: UserProgress;
  lang: Lang;
  sound: boolean;
  isOnline: boolean;
  canInstall: boolean;
  isIos: boolean;
  isStandalone: boolean;
  focusMode: boolean;
  setFocusMode: (value: boolean) => void;
  activeBadgeToast: BadgeDef | null;
  dismissBadgeToast: () => void;
  updatePreferences: (patch: Partial<UserProgress['preferences']>) => void;
  setChildName: (name: string) => void;
  recordAnswer: (question: Question, isCorrect: boolean, userAnswer: string, streak: number) => void;
  recordSession: (input: {
    topic: TopicId;
    gameLevel?: number;
    total: number;
    correct: number;
    durationSec: number;
  }) => { earnedStars: number; earnedCoins: number };
  buyOrEquipAvatar: (avatarId: string) => boolean;
  toggleUnlockAllLevels: (topic: Exclude<TopicId, 'mixed'>, unlock: boolean) => void;
  incrementTracedLetters: () => void;
  resolveMistake: (mistakeId: string) => void;
  claimDailyChest: () => boolean;
  recordSpeedScore: (score: number) => boolean;
  addCustomVoice: (clip: CustomVoiceClip) => void;
  deleteCustomVoice: (id: string) => void;
  importProgressData: (rawJson: string) => boolean;
  resetAllProgress: () => void;
  installApp: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [progress, setProgress] = useState<UserProgress>(() => createDefaultProgress());
  const [isOnline, setIsOnline] = useState(true);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [badgeQueue, setBadgeQueue] = useState<BadgeDef[]>([]);

  useEffect(() => {
    const loaded = loadProgress();
    setProgress(loaded);
    setHydrated(true);

    setIsOnline(navigator.onLine);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const ua = window.navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(ua);
    setIsIos(ios);
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    // Register offline Service Worker
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
      navigator.serviceWorker.register(`${basePath}/sw.js`).catch(() => {});
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const html = document.documentElement;
    html.lang = progress.preferences.lang;
    html.dir = progress.preferences.lang === 'ar' ? 'rtl' : 'ltr';
    document.body.className = progress.preferences.lang === 'ar' ? 'font-arabic' : 'font-latin';
  }, [hydrated, progress.preferences.lang]);

  const queueBadges = useCallback((ids: string[]) => {
    if (!ids.length) return;
    const defs = ids.map((id) => BADGES.find((b) => b.id === id)).filter(Boolean) as BadgeDef[];
    if (defs.length) setBadgeQueue((prev) => [...prev, ...defs]);
  }, []);

  const dismissBadgeToast = useCallback(() => {
    setBadgeQueue((q) => q.slice(1));
  }, []);

  const activeBadgeId = badgeQueue[0]?.id;
  useEffect(() => {
    if (!activeBadgeId) return;
    const timer = window.setTimeout(() => {
      dismissBadgeToast();
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [activeBadgeId, dismissBadgeToast]);

  const commit = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  const updatePreferences = useCallback(
    (patch: Partial<UserProgress['preferences']>) => {
      commit((prev) => ({ ...prev, preferences: { ...prev.preferences, ...patch } }));
    },
    [commit]
  );

  const setChildName = useCallback(
    (name: string) => {
      commit((prev) => ({ ...prev, childName: name.trim() || 'Ahmed' }));
    },
    [commit]
  );

  const recordAnswer = useCallback(
    (question: Question, isCorrect: boolean, userAnswer: string, streak: number) => {
      setProgress((prev) => {
        const { next, newlyUnlocked } = applyAnswerToProgress(prev, question, isCorrect, userAnswer, streak);
        saveProgress(next);
        if (newlyUnlocked.length) queueBadges(newlyUnlocked);
        return next;
      });
    },
    [queueBadges]
  );

  const recordSession = useCallback(
    (input: { topic: TopicId; gameLevel?: number; total: number; correct: number; durationSec: number }) => {
      let result = { earnedStars: 0, earnedCoins: 0 };
      setProgress((prev) => {
        const { next, newlyUnlocked, earnedStars, earnedCoins } = applySessionToProgress(prev, input);
        result = { earnedStars, earnedCoins };
        saveProgress(next);
        if (newlyUnlocked.length) queueBadges(newlyUnlocked);
        return next;
      });
      return result;
    },
    [queueBadges]
  );

  const buyOrEquipAvatar = useCallback((avatarId: string): boolean => {
    const av = AVATARS.find((a) => a.id === avatarId);
    if (!av) return false;
    let ok = false;
    setProgress((prev) => {
      if (prev.ownedAvatars.includes(avatarId)) {
        ok = true;
        const next = { ...prev, activeAvatar: avatarId };
        saveProgress(next);
        return next;
      }
      if (prev.coins < av.cost) return prev;
      ok = true;
      const next = {
        ...prev,
        coins: prev.coins - av.cost,
        ownedAvatars: [...prev.ownedAvatars, avatarId],
        activeAvatar: avatarId,
      };
      saveProgress(next);
      return next;
    });
    return ok;
  }, []);

  const toggleUnlockAllLevels = useCallback(
    (topic: Exclude<TopicId, 'mixed'>, unlock: boolean) => {
      commit((prev) => ({
        ...prev,
        unlockedAllWorlds: {
          ...(prev.unlockedAllWorlds || {}),
          [topic]: unlock,
        },
      }));
    },
    [commit]
  );

  const incrementTracedLetters = useCallback(() => {
    setProgress((prev) => {
      const base: UserProgress = {
        ...prev,
        tracedLettersCount: prev.tracedLettersCount + 1,
        xp: prev.xp + 6,
        coins: prev.coins + 3,
      };
      const newIds = BADGES.filter((b) => !base.unlockedBadges.includes(b.id) && b.condition(base)).map((b) => b.id);
      const next = { ...base, unlockedBadges: [...base.unlockedBadges, ...newIds] };
      saveProgress(next);
      if (newIds.length) queueBadges(newIds);
      return next;
    });
  }, [queueBadges]);

  const resolveMistake = useCallback(
    (mistakeId: string) => {
      commit((prev) => ({
        ...prev,
        mistakes: prev.mistakes.map((m) => (m.id === mistakeId ? { ...m, resolved: true } : m)),
      }));
    },
    [commit]
  );

  const claimDailyChest = useCallback((): boolean => {
    let claimed = false;
    setProgress((prev) => {
      const today = getTodayKey();
      const dq = prev.dailyQuests;
      if (!dq || dq.date !== today || dq.chestClaimed) return prev;
      if (dq.correctTotal < 10 || dq.wordsBuilt < 3 || dq.readingDone < 2) return prev;
      claimed = true;
      const next: UserProgress = {
        ...prev,
        coins: prev.coins + 60,
        xp: prev.xp + 50,
        dailyQuests: { ...dq, chestClaimed: true },
      };
      saveProgress(next);
      return next;
    });
    return claimed;
  }, []);

  const recordSpeedScore = useCallback(
    (score: number): boolean => {
      let isRecord = false;
      setProgress((prev) => {
        if (score <= prev.bestSpeedScore) return prev;
        isRecord = true;
        const base: UserProgress = { ...prev, bestSpeedScore: score };
        const newIds = BADGES.filter((b) => !base.unlockedBadges.includes(b.id) && b.condition(base)).map((b) => b.id);
        const next = { ...base, unlockedBadges: [...base.unlockedBadges, ...newIds] };
        saveProgress(next);
        if (newIds.length) queueBadges(newIds);
        return next;
      });
      return isRecord;
    },
    [queueBadges]
  );

  const addCustomVoice = useCallback(
    (clip: CustomVoiceClip) => {
      commit((prev) => ({
        ...prev,
        customVoices: [clip, ...prev.customVoices].slice(0, 3),
      }));
    },
    [commit]
  );

  const deleteCustomVoice = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        customVoices: prev.customVoices.filter((v) => v.id !== id),
      }));
    },
    [commit]
  );

  const importProgressData = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<UserProgress>;
      if (typeof parsed !== 'object' || parsed === null) return false;
      const def = createDefaultProgress();
      const merged: UserProgress = {
        ...def,
        ...parsed,
        preferences: { ...def.preferences, ...(parsed.preferences || {}), langDefaultV2: true },
        worldLevels: parsed.worldLevels ?? {},
        topicStats: parsed.topicStats ?? {},
        srsQueue: Array.isArray(parsed.srsQueue) ? parsed.srsQueue : [],
        customVoices: Array.isArray(parsed.customVoices) ? parsed.customVoices.slice(0, 3) : [],
      };
      setProgress(merged);
      saveProgress(merged);
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetAllProgress = useCallback(() => {
    const fresh = createDefaultProgress();
    setProgress(fresh);
    saveProgress(fresh);
  }, []);

  const installApp = useCallback(async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') setInstallPrompt(null);
  }, [installPrompt]);

  return (
    <AppContext.Provider
      value={{
        hydrated,
        progress,
        lang: progress.preferences.lang,
        sound: progress.preferences.sound,
        isOnline,
        canInstall: Boolean(installPrompt),
        isIos,
        isStandalone,
        focusMode,
        setFocusMode,
        activeBadgeToast: badgeQueue[0] || null,
        dismissBadgeToast,
        updatePreferences,
        setChildName,
        recordAnswer,
        recordSession,
        buyOrEquipAvatar,
        toggleUnlockAllLevels,
        incrementTracedLetters,
        resolveMistake,
        claimDailyChest,
        recordSpeedScore,
        addCustomVoice,
        deleteCustomVoice,
        importProgressData,
        resetAllProgress,
        installApp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
