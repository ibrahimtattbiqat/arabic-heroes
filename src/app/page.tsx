'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Gamepad2,
  Gift,
  Grid,
  Play,
  Star,
  Timer,
  Trophy,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { PwaInstallBanner } from '@/components/PwaInstallBanner';
import { TopicIcon } from '@/components/TopicIcon';
import { getFirstName, playCelebrateSound, playTapSound } from '@/lib/audio';
import {
  AVATARS,
  getPlayerLevelFromXp,
  getWorldTotalStars,
} from '@/lib/rewards';
import { getDueSrsItems } from '@/lib/storage';
import {
  FEATURED_WORLD_IDS,
  GAME_WORLD_IDS,
  TOPICS,
  TOTAL_GAME_LEVELS,
} from '@/lib/topics';
import { TopicId } from '@/lib/types';

export default function HomePage() {
  const { lang, sound, progress, claimDailyChest } = useApp();
  const [showMoreWorlds, setShowMoreWorlds] = useState(false);
  const [showQuests, setShowQuests] = useState(false);
  const [chestJustClaimed, setChestJustClaimed] = useState(false);

  const firstName = getFirstName(progress.childName, lang);
  const avatar = AVATARS.find((a) => a.id === progress.activeAvatar) || AVATARS[0];
  const levelInfo = getPlayerLevelFromXp(progress.xp);

  const dq = progress.dailyQuests;
  const q1Done = dq.correctTotal >= 10;
  const q2Done = dq.wordsBuilt >= 3;
  const q3Done = dq.readingDone >= 2;
  const allQuestsDone = q1Done && q2Done && q3Done;
  const doneCount = [q1Done, q2Done, q3Done].filter(Boolean).length;

  const extraWorlds = GAME_WORLD_IDS.filter((id) => !FEATURED_WORLD_IDS.includes(id));
  const visibleWorlds = showMoreWorlds ? GAME_WORLD_IDS : FEATURED_WORLD_IDS;
  const dueCount = getDueSrsItems(progress).length;

  const handleClaim = () => {
    const urls = progress.customVoices.map((v) => v.dataUrl);
    if (claimDailyChest()) {
      setChestJustClaimed(true);
      playCelebrateSound(sound, lang, firstName, urls);
      window.setTimeout(() => setChestJustClaimed(false), 3000);
    }
  };

  return (
    <div className="space-y-4">
      <PwaInstallBanner />

      {/* Compact Calm Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-mint-500 p-4 sm:p-6 text-white shadow-card">
        <div className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full bg-sunny-300/20" />

        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/progress"
              className={`flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${avatar.bg} text-3xl sm:text-4xl shadow-md border-2 border-white/80 active:scale-95 transition`}
            >
              {avatar.emoji}
            </Link>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-white/85">
                {lang === 'ar'
                  ? `المستوى ${levelInfo.level} • ${levelInfo.rank.ar}`
                  : `Level ${levelInfo.level} • ${levelInfo.rank.en}`}
              </div>
              <h1 className="text-xl sm:text-2xl font-black leading-tight truncate">
                {lang === 'ar' ? `أهلاً يا ${firstName}! 👋` : `Hi, ${firstName}! 👋`}
              </h1>
              <div className="mt-1.5 flex items-center gap-2 max-w-[200px]">
                <div className="h-2 flex-1 rounded-full bg-white/25 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-sunny-300 transition-all duration-500"
                    style={{ width: `${levelInfo.progressPct}%` }}
                  />
                </div>
                <span className="text-[10px] font-extrabold text-white/90">{progress.xp} XP</span>
              </div>
            </div>
          </div>

          <Link
            href="/practice?topic=mixed&level=1"
            onClick={() => playTapSound(sound)}
            className="btn-sunny shrink-0 px-4 py-3 text-sm sm:text-base rounded-2xl shadow-md"
          >
            <Play className="h-4 w-4 fill-slate-900" />
            <span>{lang === 'ar' ? 'العب!' : 'Play!'}</span>
          </Link>
        </div>
      </section>

      {/* Sleek 4-Pill Quick Tools Row */}
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => {
            playTapSound(sound);
            setShowQuests((v) => !v);
          }}
          className={`flex flex-col items-center justify-center gap-1 rounded-2xl border p-2 text-center transition active:scale-[0.96] ${
            allQuestsDone && !dq.chestClaimed
              ? 'border-sunny-400 bg-sunny-50 text-amber-800 shadow-sm'
              : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          <Gift className={`h-5 w-5 ${allQuestsDone && !dq.chestClaimed ? 'text-amber-500 animate-wiggle' : 'text-brand-600'}`} />
          <span className="text-[11px] font-extrabold leading-tight">
            {allQuestsDone && !dq.chestClaimed
              ? lang === 'ar'
                ? 'الكنز!'
                : 'Claim!'
              : `${doneCount}/3`}
          </span>
        </button>

        <Link
          href="/games"
          onClick={() => playTapSound(sound)}
          className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 to-skyfun-50 p-2 text-center text-brand-700 transition active:scale-[0.96]"
        >
          <Gamepad2 className="h-5 w-5" />
          <span className="text-[11px] font-extrabold leading-tight">
            {lang === 'ar' ? 'ألعاب' : 'Games'}
          </span>
        </Link>

        <Link
          href="/alphabet"
          onClick={() => playTapSound(sound)}
          className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-slate-200 bg-white p-2 text-center text-slate-700 transition active:scale-[0.96]"
        >
          <Grid className="h-5 w-5 text-skyfun-600" />
          <span className="text-[11px] font-extrabold leading-tight">
            {lang === 'ar' ? 'الحروف' : 'Alphabet'}
          </span>
        </Link>

        <Link
          href="/practice?mode=speed&topic=mixed"
          onClick={() => playTapSound(sound)}
          className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-slate-200 bg-white p-2 text-center text-slate-700 transition active:scale-[0.96]"
        >
          <Timer className="h-5 w-5 text-coral-500" />
          <span className="text-[11px] font-extrabold leading-tight">
            {lang === 'ar' ? '60 ث' : '60s'}
          </span>
        </Link>
      </div>

      {/* Collapsible Daily Quests Chest */}
      {showQuests && (
        <section className="hero-card p-3.5 space-y-2.5 animate-pop-in">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-sunny-500" />
              {lang === 'ar' ? 'مهام اليوم' : 'Daily Quests'}
            </h2>
            <span className="text-[11px] font-bold text-slate-500">
              {lang === 'ar' ? '+60 عملة • +50 XP' : '+60 coins • +50 XP'}
            </span>
          </div>
          {[
            { label: lang === 'ar' ? '10 إجابات صحيحة' : '10 correct answers', val: dq.correctTotal, max: 10 },
            { label: lang === 'ar' ? '3 كلمات صحيحة' : '3 word games', val: dq.wordsBuilt, max: 3 },
            { label: lang === 'ar' ? '2 قراءة أو شمسية/قمرية' : '2 reading/Al- games', val: dq.readingDone, max: 2 },
          ].map((q, i) => {
            const pct = Math.min(100, Math.round((q.val / q.max) * 100));
            return (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className={q.val >= q.max ? 'text-brand-700' : 'text-slate-600'}>
                    {q.val >= q.max ? '✅ ' : ''}
                    {q.label}
                  </span>
                  <span className="text-slate-500">
                    {Math.min(q.val, q.max)}/{q.max}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${q.val >= q.max ? 'bg-brand-500' : 'bg-sunny-400'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
          {dq.chestClaimed ? (
            <div className="rounded-xl bg-brand-50 py-2 text-center text-xs font-extrabold text-brand-700">
              {chestJustClaimed
                ? lang === 'ar'
                  ? `🎉 مبروك يا ${firstName}! استلمت كنز اليوم!`
                  : `🎉 Yay ${firstName}! Treasure claimed!`
                : lang === 'ar'
                ? 'تم استلام كنز اليوم ✅'
                : 'Daily treasure claimed ✅'}
            </div>
          ) : (
            <button
              type="button"
              disabled={!allQuestsDone}
              onClick={handleClaim}
              className="btn-sunny w-full py-2.5 text-sm"
            >
              <Gift className="h-4 w-4" />
              {allQuestsDone
                ? lang === 'ar'
                  ? 'افتح صندوق الكنز!'
                  : 'Open Treasure Chest!'
                : lang === 'ar'
                ? 'أكمل المهام لفتح الكنز'
                : 'Finish quests to unlock chest'}
            </button>
          )}
        </section>
      )}

      {/* Main Worlds Grid */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-base font-black text-slate-900">
            {lang === 'ar' ? 'عوالم اللعب (50 مستوى لكل عالم)' : 'Play Worlds (50 Levels Each)'}
          </h2>
          <div className="flex items-center gap-2 shrink-0">
            {dueCount > 0 && (
              <Link
                href="/practice?mode=review&topic=mixed"
                onClick={() => playTapSound(sound)}
                className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-black text-amber-800 shadow-sm active:scale-95 transition"
              >
                <span>🔄</span>
                <span>{lang === 'ar' ? `مراجعة (${dueCount})` : `Due Review (${dueCount})`}</span>
              </Link>
            )}
            <Link href="/trace" className="text-xs font-extrabold text-brand-700 hover:underline">
              {lang === 'ar' ? 'كتابة الحروف ✍️' : 'Tracepad ✍️'}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
          {visibleWorlds.map((topicId: Exclude<TopicId, 'mixed'>) => {
            const meta = TOPICS[topicId];
            const stats = getWorldTotalStars(progress.worldLevels, topicId);
            return (
              <Link
                key={topicId}
                href={`/levels?topic=${topicId}`}
                onClick={() => playTapSound(sound)}
                className="group relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-3.5 shadow-card transition active:scale-[0.96] flex flex-col justify-between min-h-[118px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${meta.color} text-white shadow-sm`}
                  >
                    <TopicIcon name={meta.iconName} className="h-5 w-5" />
                  </div>
                  <span className="text-2xl leading-none">{meta.worldEmoji}</span>
                </div>

                <div className="mt-2.5">
                  <div className="text-sm font-black text-slate-900 leading-tight">
                    {meta.title[lang]}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span>
                      {lang === 'ar'
                        ? `مستوى ${stats.highestUnlocked}/${TOTAL_GAME_LEVELS}`
                        : `Lv ${stats.highestUnlocked}/${TOTAL_GAME_LEVELS}`}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-amber-600">
                      <Star className="h-3 w-3 fill-sunny-400 text-sunny-500" />
                      {stats.stars}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Expandable More Worlds */}
        <button
          type="button"
          onClick={() => {
            playTapSound(sound);
            setShowMoreWorlds((v) => !v);
          }}
          className="btn-soft w-full py-2.5 text-xs sm:text-sm"
        >
          {showMoreWorlds ? (
            <>
              <ChevronUp className="h-4 w-4" />
              {lang === 'ar' ? 'إخفاء العوالم الإضافية' : 'Show fewer worlds'}
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              {lang === 'ar'
                ? `المزيد من العوالم (${extraWorlds.length})`
                : `More worlds (${extraWorlds.length})`}
            </>
          )}
        </button>
      </section>
    </div>
  );
}
