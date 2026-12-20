'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, Star, Unlock } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { TopicIcon } from '@/components/TopicIcon';
import { playTapSound } from '@/lib/audio';
import { getGameLevelTier, getWorldTotalStars } from '@/lib/rewards';
import { GAME_WORLD_IDS, TOPICS, TOTAL_GAME_LEVELS } from '@/lib/topics';
import { TopicId } from '@/lib/types';

function LevelsContent() {
  const params = useSearchParams();
  const { lang, sound, progress, toggleUnlockAllLevels } = useApp();
  const [showParentUnlock, setShowParentUnlock] = useState(false);
  const rawTopic = (params.get('topic') || 'alphabet_sound') as TopicId;
  const topicId: Exclude<TopicId, 'mixed'> =
    rawTopic !== 'mixed' && GAME_WORLD_IDS.includes(rawTopic) ? rawTopic : 'alphabet_sound';
  const meta = TOPICS[topicId];
  const worldMap = progress.worldLevels[topicId] || {};
  const stats = getWorldTotalStars(progress.worldLevels, topicId);
  const allUnlocked = Boolean(progress.unlockedAllWorlds?.[topicId]);

  const levels = Array.from({ length: TOTAL_GAME_LEVELS }, (_, i) => i + 1);
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className={`rounded-3xl bg-gradient-to-br ${meta.color} p-4 sm:p-5 text-white shadow-card`}>
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            onClick={() => playTapSound(sound)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white backdrop-blur-sm active:scale-95 transition"
            aria-label="Back"
          >
            <BackIcon className="h-5 w-5" />
          </Link>
          <div className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold">
            <Star className="h-3.5 w-3.5 fill-sunny-300 text-sunny-300" />
            {stats.stars}/{TOTAL_GAME_LEVELS * 3}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl shadow-sm">
            <TopicIcon name={meta.iconName} className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black leading-tight">
              {meta.worldEmoji} {meta.title[lang]}
            </h1>
            <p className="text-xs sm:text-sm text-white/90 font-semibold">{meta.description[lang]}</p>
          </div>
        </div>
      </div>

      {/* Quick Continue Button */}
      <Link
        href={`/practice?topic=${topicId}&level=${stats.highestUnlocked}`}
        onClick={() => playTapSound(sound)}
        className="btn-primary w-full py-3 text-sm sm:text-base"
      >
        {lang === 'ar'
          ? `متابعة المستوى ${stats.highestUnlocked} ▶`
          : `Play Level ${stats.highestUnlocked} ▶`}
      </Link>

      {/* 50-Level Grid */}
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {levels.map((gl) => {
          const rec = worldMap[gl];
          const stars = rec?.stars ?? 0;
          const unlocked = allUnlocked || gl <= stats.highestUnlocked || gl <= 3;
          const isCurrent = gl === stats.highestUnlocked;
          const tier = getGameLevelTier(gl);

          if (!unlocked) {
            return (
              <div
                key={gl}
                className="flex flex-col items-center justify-center h-16 rounded-2xl border border-slate-200 bg-slate-100/80 text-slate-400"
              >
                <Lock className="h-3.5 w-3.5" />
                <span className="text-[11px] font-bold mt-0.5">{gl}</span>
              </div>
            );
          }

          return (
            <Link
              key={gl}
              href={`/practice?topic=${topicId}&level=${gl}`}
              onClick={() => playTapSound(sound)}
              className={`flex flex-col items-center justify-center h-16 rounded-2xl border-2 transition active:scale-[0.94] ${
                isCurrent
                  ? 'border-sunny-400 bg-sunny-50 shadow-sm ring-2 ring-sunny-200'
                  : stars === 3
                  ? 'border-brand-300 bg-brand-50'
                  : stars > 0
                  ? 'border-skyfun-200 bg-white'
                  : 'border-slate-200 bg-white'
              }`}
              title={`${tier.emoji} ${tier.label[lang]}`}
            >
              <span className="text-base font-black text-slate-900 leading-none">{gl}</span>
              <div className="mt-1 flex items-center gap-0.5">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`h-2.5 w-2.5 ${
                      s <= stars ? 'fill-sunny-400 text-sunny-500' : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Parent helper to unlock OR re-lock all 50 levels (preserves earned stars!) */}
      <div className="flex justify-center pt-1 pb-2">
        {showParentUnlock ? (
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-brand-50 border border-brand-200 px-3 py-2 text-xs font-bold">
            <span className="text-brand-800">
              {allUnlocked
                ? lang === 'ar'
                  ? 'إعادة قفل المستويات غير المكتملة؟ (النجوم محفوظة)'
                  : 'Re-lock unplayed levels? (Stars stay safe)'
                : lang === 'ar'
                ? 'فتح كل الـ 50 مستوى لهذا العالم؟'
                : 'Unlock all 50 levels?'}
            </span>
            <button
              type="button"
              onClick={() => {
                toggleUnlockAllLevels(topicId, !allUnlocked);
                setShowParentUnlock(false);
              }}
              className={`rounded-xl px-3 py-1 text-white font-extrabold ${
                allUnlocked ? 'bg-slate-700' : 'bg-brand-600'
              }`}
            >
              {lang === 'ar' ? 'نعم' : 'Yes'}
            </button>
            <button
              type="button"
              onClick={() => setShowParentUnlock(false)}
              className="rounded-xl bg-white border border-slate-200 px-2.5 py-1 text-slate-600 font-extrabold"
            >
              {lang === 'ar' ? 'إلغاء' : 'No'}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowParentUnlock(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-brand-600 transition"
          >
            {allUnlocked ? (
              <>
                <Lock className="h-3.5 w-3.5" />
                {lang === 'ar'
                  ? 'إعادة قفل المستويات غير المكتملة (لولي الأمر)'
                  : 'Re-lock unplayed levels (Parent)'}
              </>
            ) : (
              <>
                <Unlock className="h-3.5 w-3.5" />
                {lang === 'ar' ? 'فتح كل المستويات (لولي الأمر)' : 'Unlock all levels (Parent)'}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export default function LevelsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm font-bold text-slate-400">Loading...</div>}>
      <LevelsContent />
    </Suspense>
  );
}
