'use client';

import confetti from 'canvas-confetti';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  RotateCcw,
  Star,
  Timer,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { ArabicVisualCard } from '@/components/ArabicVisuals';
import { CelebrationOverlay } from '@/components/CelebrationOverlay';
import { checkAnswer, generateGameLevelSession, generateQuestion } from '@/lib/arabic-engine';
import {
  getFirstName,
  pickCheerPhrase,
  playCelebrateSound,
  playCorrectSound,
  playTapSound,
  playWrongSound,
  speakArabic,
} from '@/lib/audio';
import { AVATARS } from '@/lib/rewards';
import { getDueSrsItems } from '@/lib/storage';
import { GAME_WORLD_IDS, TOPICS, TOTAL_GAME_LEVELS } from '@/lib/topics';
import { Question, TopicId } from '@/lib/types';

function PracticeContent() {
  const router = useRouter();
  const params = useSearchParams();
  const {
    lang,
    sound,
    progress,
    setFocusMode,
    recordAnswer,
    recordSession,
    recordSpeedScore,
    resolveMistake,
  } = useApp();

  const rawTopic = (params.get('topic') || 'mixed') as TopicId;
  const topicId: TopicId =
    rawTopic === 'mixed' || GAME_WORLD_IDS.includes(rawTopic) ? rawTopic : 'mixed';
  const isSpeedMode = params.get('mode') === 'speed';
  const isReviewMode = params.get('mode') === 'review';
  const initialLevel = Math.max(1, Math.min(TOTAL_GAME_LEVELS, Number(params.get('level') || 1)));

  const [activeLevel, setActiveLevel] = useState(initialLevel);
  const [phase, setPhase] = useState<'playing' | 'summary'>('playing');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [reviewIds, setReviewIds] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [selectedChoice, setSelectedChoice] = useState<string>('');
  const [tilePicks, setTilePicks] = useState<Array<{ tileIdx: number; value: string }>>([]);
  const [showHint, setShowHint] = useState(false);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [cheerPhrase, setCheerPhrase] = useState('');
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [summaryData, setSummaryData] = useState({ earnedStars: 0, earnedCoins: 0, newRecord: false });
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  const firstName = getFirstName(progress.childName, lang);
  const avatar = AVATARS.find((a) => a.id === progress.activeAvatar) || AVATARS[0];
  const customVoiceUrls = useMemo(
    () => (progress.customVoices ?? []).map((v) => v.dataUrl),
    [progress.customVoices]
  );

  // Enable distraction-free Focus Mode while playing/summarizing
  useEffect(() => {
    setFocusMode(true);
    return () => setFocusMode(false);
  }, [setFocusMode]);

  // Screen Wake Lock during active play so phone screen doesn't sleep
  useEffect(() => {
    let active = true;
    const reqLock = async () => {
      try {
        if (phase !== 'playing') return;
        const nav = navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } };
        if (nav.wakeLock) {
          const lock = await nav.wakeLock.request('screen');
          if (!active) {
            lock.release().catch(() => {});
          } else {
            wakeLockRef.current = lock;
          }
        }
      } catch {
        // unsupported or denied
      }
    };
    reqLock();
    const onVis = () => {
      if (document.visibilityState === 'visible' && phase === 'playing') reqLock();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVis);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
  }, [phase]);

  const startSession = useCallback(
    (levelToPlay: number) => {
      setActiveLevel(levelToPlay);
      setIndex(0);
      setScore(0);
      setAnsweredCount(0);
      setStreak(0);
      setFeedback('idle');
      setSelectedChoice('');
      setTilePicks([]);
      setShowHint(false);
      setStartTime(Date.now());
      setPhase('playing');
      setSummaryData({ earnedStars: 0, earnedCoins: 0, newRecord: false });

      if (isReviewMode) {
        const dueSrs = getDueSrsItems(progress).slice(0, 8);
        const pending = progress.mistakes.filter((m) => !m.resolved).slice(0, 8);
        if (dueSrs.length > 0) {
          setReviewIds([]);
          setQuestions(dueSrs.map((item) => ({ ...item.question, metaBadge: 'review' as const })));
        } else {
          setReviewIds(pending.map((m) => m.id));
          setQuestions(
            pending.length > 0
              ? pending.map((m) => ({ ...m.question, metaBadge: 'review' as const }))
              : generateGameLevelSession('mixed', 1)
          );
        }
      } else if (isSpeedMode) {
        setSecondsLeft(60);
        setQuestions(Array.from({ length: 40 }, () => generateQuestion(topicId, 5)));
      } else {
        setQuestions(generateGameLevelSession(topicId, levelToPlay, progress.srsQueue));
      }
    },
    [isReviewMode, isSpeedMode, progress, topicId]
  );

  useEffect(() => {
    startSession(initialLevel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId, initialLevel, isSpeedMode, isReviewMode]);

  const finishSession = useCallback(
    (finalScore: number, totalAnswered: number) => {
      const dur = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      let newRecord = false;
      if (isSpeedMode) {
        newRecord = recordSpeedScore(finalScore);
      }
      const res = recordSession({
        topic: topicId,
        gameLevel: isSpeedMode || isReviewMode ? undefined : activeLevel,
        total: Math.max(1, totalAnswered),
        correct: finalScore,
        durationSec: dur,
      });
      setSummaryData({ ...res, newRecord });
      setPhase('summary');
      const phrase = lang === 'ar' ? `يا بطل يا ${firstName}!` : `Awesome job, ${firstName}!`;
      setCheerPhrase(phrase);
      setCelebrateKey((k) => k + 1);
      playCelebrateSound(sound, lang, firstName, customVoiceUrls);
      confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });
    },
    [activeLevel, customVoiceUrls, firstName, isReviewMode, isSpeedMode, lang, recordSession, recordSpeedScore, sound, startTime, topicId]
  );

  // 60s countdown timer
  useEffect(() => {
    if (!isSpeedMode || phase !== 'playing') return;
    if (secondsLeft <= 0) {
      finishSession(score, answeredCount);
      return;
    }
    const t = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [answeredCount, finishSession, isSpeedMode, phase, score, secondsLeft]);

  const currentQ = questions[index];

  const handleSubmit = (rawAnswer: string) => {
    if (!currentQ || feedback !== 'idle') return;
    const isCorrect = checkAnswer(currentQ, rawAnswer);
    setSelectedChoice(rawAnswer);
    setAnsweredCount((c) => c + 1);

    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setScore((s) => s + 1);
      setFeedback('correct');
      const phrase = pickCheerPhrase(lang, firstName);
      setCheerPhrase(phrase);
      setCelebrateKey((k) => k + 1);
      // Synchronous speech/sound inside gesture so mobile browsers allow audio!
      playCorrectSound(sound, nextStreak, lang, phrase, customVoiceUrls);
      recordAnswer(currentQ, true, rawAnswer, nextStreak);
      if (isReviewMode && reviewIds[index]) {
        resolveMistake(reviewIds[index]);
      }
      if (nextStreak % 3 === 0) {
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
      }
    } else {
      setStreak(0);
      setFeedback('wrong');
      playWrongSound(sound);
      recordAnswer(currentQ, false, rawAnswer, 0);
    }
  };

  const handleRetrySame = () => {
    playTapSound(sound);
    setFeedback('idle');
    setSelectedChoice('');
    setTilePicks([]);
  };

  const handleNext = () => {
    playTapSound(sound);
    if (!isSpeedMode && index + 1 >= questions.length) {
      finishSession(score, answeredCount);
      return;
    }
    if (isSpeedMode && index + 1 >= questions.length) {
      setQuestions((prev) => [...prev, ...Array.from({ length: 15 }, () => generateQuestion(topicId, 5))]);
    }
    setIndex((i) => i + 1);
    setFeedback('idle');
    setSelectedChoice('');
    setTilePicks([]);
    setShowHint(false);
  };

  const handleTileTap = (tileIdx: number, value: string) => {
    if (feedback !== 'idle' || !currentQ) return;
    playTapSound(sound);
    if (currentQ.inputKind === 'letters') speakArabic(value, 0.9);
    if (tilePicks.some((t) => t.tileIdx === tileIdx)) {
      setTilePicks((prev) => prev.filter((t) => t.tileIdx !== tileIdx));
    } else {
      setTilePicks((prev) => [...prev, { tileIdx, value }]);
    }
  };

  const handleRemovePick = (pos: number) => {
    if (feedback !== 'idle') return;
    playTapSound(sound);
    setTilePicks((prev) => prev.filter((_, i) => i !== pos));
  };

  const meta = TOPICS[topicId];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const backHref = topicId === 'mixed' || isSpeedMode || isReviewMode ? '/' : `/levels?topic=${topicId}`;

  if (phase === 'summary') {
    const acc = answeredCount > 0 ? Math.round((score / answeredCount) * 100) : 0;
    return (
      <div className="w-full space-y-4 py-4">
        <CelebrationOverlay triggerKey={celebrateKey} phrase={cheerPhrase} big lang={lang} />
        <div className="hero-card p-6 text-center space-y-4">
          <div className="text-6xl animate-wiggle">{avatar.emoji}</div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              {lang === 'ar' ? `عاش يا بطل يا ${firstName}!` : `Awesome job, ${firstName}!`}
            </h1>
            <p className="text-sm font-bold text-slate-500 mt-1">
              {isSpeedMode
                ? lang === 'ar'
                  ? `نتيجة تحدي الـ 60 ثانية`
                  : `60s Rush Complete!`
                : `${meta.worldEmoji} ${meta.title[lang]} • ${lang === 'ar' ? `المستوى ${activeLevel}` : `Level ${activeLevel}`}`}
            </p>
            {isSpeedMode && summaryData.newRecord && (
              <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-sunny-100 border border-sunny-300 px-3 py-1 text-xs font-black text-amber-700">
                🏆 {lang === 'ar' ? 'رقم قياسي جديد!' : 'New High Score!'}
              </div>
            )}
          </div>

          <div className="flex justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`h-10 w-10 ${
                  s <= summaryData.earnedStars
                    ? 'fill-sunny-400 text-sunny-500 drop-shadow-sm'
                    : 'text-slate-200'
                }`}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-3">
            <div>
              <div className="text-xl font-black text-brand-700">{score}/{answeredCount}</div>
              <div className="text-[11px] font-bold text-slate-500">{lang === 'ar' ? 'صحيحة' : 'Score'}</div>
            </div>
            <div>
              <div className="text-xl font-black text-skyfun-600">{acc}%</div>
              <div className="text-[11px] font-bold text-slate-500">{lang === 'ar' ? 'الدقة' : 'Accuracy'}</div>
            </div>
            <div>
              <div className="text-xl font-black text-amber-600">+{summaryData.earnedCoins}</div>
              <div className="text-[11px] font-bold text-slate-500">{lang === 'ar' ? 'عملات' : 'Coins'}</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            {!isSpeedMode && !isReviewMode && activeLevel < TOTAL_GAME_LEVELS && (
              <button
                type="button"
                onClick={() => {
                  const nextLv = activeLevel + 1;
                  router.replace(`/practice?topic=${topicId}&level=${nextLv}`);
                  startSession(nextLv);
                }}
                className="btn-primary flex-1 py-3.5 text-base"
              >
                {lang === 'ar' ? `المستوى ${activeLevel + 1} ◀` : `Next Level ${activeLevel + 1} ▶`}
              </button>
            )}
            <button
              type="button"
              onClick={() => startSession(activeLevel)}
              className="btn-sunny flex-1 py-3.5 text-base"
            >
              <RotateCcw className="h-4 w-4" />
              {lang === 'ar' ? 'العب تاني' : 'Play Again'}
            </button>
            <Link href={backHref} className="btn-soft flex-1 py-3.5 text-base">
              {lang === 'ar' ? 'رجوع' : 'Back'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQ) {
    return <div className="p-10 text-center font-bold text-slate-400">Loading...</div>;
  }

  const pct = isSpeedMode
    ? Math.max(0, Math.min(100, (secondsLeft / 60) * 100))
    : Math.min(100, Math.round(((index + (feedback !== 'idle' ? 1 : 0)) / Math.max(1, questions.length)) * 100));

  const builtAnswer =
    currentQ.inputKind === 'letters'
      ? tilePicks.map((t) => t.value).join('')
      : tilePicks.map((t) => t.value).join(' ');

  return (
    <div className="w-full space-y-2.5 pb-3">
      <CelebrationOverlay triggerKey={celebrateKey} phrase={cheerPhrase} big={streak >= 5} lang={lang} />

      {/* Minimal Distraction-Free Top Bar */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <Link
          href={backHref}
          onClick={() => playTapSound(sound)}
          className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 active:scale-95 transition shrink-0"
          aria-label="Back"
        >
          <BackIcon className="h-5 w-5" />
        </Link>

        {/* Progress Bar */}
        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-600 px-1">
            <span>
              {isSpeedMode ? (
                <span className={`inline-flex items-center gap-1 ${secondsLeft <= 10 ? 'text-coral-600 animate-pulse' : 'text-brand-700'}`}>
                  <Timer className="h-3.5 w-3.5" />
                  {secondsLeft}s
                </span>
              ) : (
                `${index + 1}/${questions.length}`
              )}
            </span>
            <span className="inline-flex items-center gap-1 text-amber-600">
              ⭐ {score} {streak >= 2 ? `• 🔥${streak}` : ''}
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-200/80 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${isSpeedMode && secondsLeft <= 10 ? 'bg-coral-500' : 'bg-brand-500'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Quick Level Switcher (non-speed) */}
        {!isSpeedMode && !isReviewMode && topicId !== 'mixed' ? (
          <div className="flex items-center gap-1 rounded-2xl border border-slate-200 bg-white px-1.5 py-1 shrink-0">
            <button
              type="button"
              disabled={activeLevel <= 1}
              onClick={() => startSession(activeLevel - 1)}
              className="rounded-lg p-1 text-slate-600 disabled:opacity-30 active:scale-90"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-black text-brand-700 min-w-[2.2rem] text-center">
              Lv {activeLevel}
            </span>
            <button
              type="button"
              disabled={activeLevel >= TOTAL_GAME_LEVELS}
              onClick={() => startSession(activeLevel + 1)}
              className="rounded-lg p-1 text-slate-600 disabled:opacity-30 active:scale-90"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-sunny-300 bg-sunny-50 text-amber-600 active:scale-95 transition shrink-0"
            aria-label="Hint"
          >
            <Lightbulb className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Main Question Card — Full Width, Rock-Steady */}
      <section className="hero-card w-full p-4 sm:p-6 space-y-3.5">
        {/* Card Header: Mascot Buddy + Listen Button + Hint */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`text-3xl leading-none inline-block transition-transform ${
                feedback === 'correct' ? 'scale-125 animate-wiggle' : feedback === 'wrong' ? 'opacity-80' : ''
              }`}
            >
              {avatar.emoji}
            </span>
            <span className="text-xs sm:text-sm font-black text-slate-600 flex flex-wrap items-center gap-1.5">
              {currentQ.metaBadge === 'review' && (
                <span className="inline-flex items-center rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-black text-amber-800">
                  {lang === 'ar' ? '🔄 مراجعة' : '🔄 Review'}
                </span>
              )}
              {currentQ.metaBadge === 'spiral' && (
                <span className="inline-flex items-center rounded-full bg-skyfun-100 border border-skyfun-300 px-2 py-0.5 text-[10px] font-black text-skyfun-800">
                  {lang === 'ar' ? '🎲 مزيج' : '🎲 Mix'}
                </span>
              )}
              <span>{currentQ.prompt[lang]}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {currentQ.speakText && (
              <button
                type="button"
                onClick={() => speakArabic(currentQ.speakText!, 0.85)}
                className="inline-flex h-10 items-center gap-1.5 rounded-2xl border-2 border-brand-200 bg-brand-50 px-3 text-xs font-extrabold text-brand-700 active:scale-[0.95] transition"
                aria-label="Listen"
              >
                <Volume2 className="h-4 w-4" />
                <span>{lang === 'ar' ? 'استمع' : 'Listen'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playTapSound(sound);
                setShowHint((v) => !v);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-sunny-300 bg-sunny-50 text-amber-600 active:scale-[0.95] transition"
              aria-label="Hint"
            >
              <Lightbulb className="h-4 w-4" />
            </button>
          </div>
        </div>

        {showHint && (
          <div className="rounded-2xl border border-sunny-300 bg-sunny-50 px-3.5 py-2 text-xs sm:text-sm font-bold text-amber-800">
            💡 {currentQ.hint[lang]}
          </div>
        )}

        {/* Focal Display / Visual Aid */}
        <div className="flex flex-col items-center justify-center gap-2 py-2 min-h-[120px]">
          {currentQ.visual ? (
            <ArabicVisualCard visual={currentQ.visual} lang={lang} />
          ) : (
            <div
              dir={currentQ.displayRtl ? 'rtl' : 'ltr'}
              className="text-center font-arabic text-4xl sm:text-5xl font-black text-slate-900 leading-snug"
            >
              {currentQ.display}
            </div>
          )}

          {currentQ.visual &&
            !['letter_card', 'harakat', 'emoji', 'word_highlight', 'syllable_chop', 'minimal_pair'].includes(
              currentQ.visual.mode
            ) && (
            <div
              dir={currentQ.displayRtl ? 'rtl' : 'ltr'}
              className="text-center font-arabic text-3xl sm:text-4xl font-black text-slate-900 leading-snug"
            >
              {currentQ.display}
            </div>
          )}

          {currentQ.displaySub && (
            <div className="text-sm font-bold text-slate-500 text-center">
              {currentQ.displaySub[lang]}
            </div>
          )}
        </div>

        {/* Choice Mode */}
        {currentQ.inputKind === 'choice' && currentQ.choices && (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {currentQ.choices.map((c) => {
              const isSelected = selectedChoice === c.value;
              const isRight = c.value === currentQ.answer;
              let style =
                'border-slate-200 bg-white text-slate-900 hover:border-brand-300 hover:bg-brand-50/40';
              if (feedback === 'correct' && isRight) {
                style = 'border-brand-500 bg-brand-100 text-brand-900 ring-2 ring-brand-300';
              } else if (feedback === 'wrong') {
                if (isRight) {
                  style = 'border-brand-500 bg-brand-100 text-brand-900 ring-2 ring-brand-300';
                } else if (isSelected) {
                  style = 'border-coral-400 bg-coral-50 text-coral-800';
                } else {
                  style = 'border-slate-100 bg-slate-50 text-slate-400';
                }
              }

              return (
                <button
                  key={c.value}
                  type="button"
                  disabled={feedback !== 'idle'}
                  onClick={() => handleSubmit(c.value)}
                  dir={c.rtl ? 'rtl' : undefined}
                  className={`min-h-[68px] rounded-2xl border-2 border-b-4 px-3 py-3 text-center transition-transform duration-75 active:scale-[0.96] disabled:cursor-default ${style} ${
                    c.emoji ? 'text-4xl' : c.rtl ? 'font-arabic text-2xl sm:text-3xl font-black' : 'text-base sm:text-lg font-extrabold'
                  }`}
                >
                  {c.label[lang]}
                </button>
              );
            })}
          </div>
        )}

        {/* Interactive Tile Builder (`letters` or `words_order`) */}
        {(currentQ.inputKind === 'letters' || currentQ.inputKind === 'words_order') && currentQ.tileBank && (
          <div className="space-y-3">
            {/* Built Slots */}
            <div
              dir="rtl"
              className="min-h-[64px] rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50/60 px-3 py-2.5 flex flex-wrap items-center justify-center gap-2"
            >
              {tilePicks.length === 0 ? (
                <span className="text-xs font-bold text-brand-400">
                  {currentQ.inputKind === 'letters'
                    ? lang === 'ar'
                      ? 'اضغط الحروف بالترتيب من هنا ↓'
                      : 'Tap letters below to build the word ↓'
                    : lang === 'ar'
                    ? 'اضغط الكلمات بالترتيب ↓'
                    : 'Tap words below in order ↓'}
                </span>
              ) : (
                tilePicks.map((p, idx) => (
                  <button
                    key={`${p.tileIdx}-${idx}`}
                    type="button"
                    onClick={() => handleRemovePick(idx)}
                    className={`rounded-2xl border-2 border-brand-500 bg-white font-arabic font-black text-brand-800 shadow-sm active:scale-[0.95] transition ${
                      currentQ.inputKind === 'letters' ? 'h-12 w-12 text-2xl' : 'px-3.5 py-2 text-lg'
                    }`}
                  >
                    {p.value}
                  </button>
                ))
              )}
            </div>

            {/* Tile Bank */}
            <div dir="rtl" className="flex flex-wrap items-center justify-center gap-2">
              {currentQ.tileBank.map((tile, idx) => {
                const used = tilePicks.some((t) => t.tileIdx === idx);
                return (
                  <button
                    key={`${tile}-${idx}`}
                    type="button"
                    disabled={feedback !== 'idle'}
                    onClick={() => handleTileTap(idx, tile)}
                    className={`rounded-2xl border-2 border-b-4 font-arabic font-black transition-transform duration-75 active:scale-[0.95] ${
                      currentQ.inputKind === 'letters' ? 'h-14 w-14 text-3xl' : 'px-4 py-2.5 text-xl'
                    } ${
                      used
                        ? 'border-slate-200 bg-slate-100 text-slate-300'
                        : 'border-slate-200 bg-white text-slate-900 hover:border-brand-300'
                    }`}
                  >
                    {tile}
                  </button>
                );
              })}
            </div>

            {/* Check / Clear Buttons */}
            {feedback === 'idle' && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTilePicks([])}
                  disabled={tilePicks.length === 0}
                  className="btn-soft px-4 py-3 text-sm"
                >
                  {lang === 'ar' ? 'مسح' : 'Clear'}
                </button>
                <button
                  type="button"
                  disabled={tilePicks.length === 0}
                  onClick={() => handleSubmit(builtAnswer)}
                  className="btn-primary flex-1 py-3 text-base"
                >
                  {lang === 'ar' ? 'تأكد من الإجابة ✓' : 'Check Answer ✓'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Clear Feedback Box (Correct Green OR Wrong + Right Answer + Try Again) */}
        {feedback === 'correct' && (
          <div className="rounded-2xl border-2 border-brand-400 bg-brand-50 p-3.5 space-y-2.5 animate-pop-in">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-6 w-6 text-brand-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-base font-black text-brand-800">{cheerPhrase}</div>
                <div className="text-xs sm:text-sm font-bold text-brand-700 mt-0.5">
                  {currentQ.explanation[lang]}
                </div>
              </div>
            </div>
            <button type="button" onClick={handleNext} className="btn-primary w-full py-3 text-base">
              {!isSpeedMode && index + 1 >= questions.length
                ? lang === 'ar'
                  ? 'عرض النتيجة 🏆'
                  : 'See Results 🏆'
                : lang === 'ar'
                ? 'السؤال التالي ◀'
                : 'Next Question ▶'}
            </button>
          </div>
        )}

        {feedback === 'wrong' && (
          <div className="rounded-2xl border-2 border-coral-300 bg-coral-50 p-3.5 space-y-2.5 animate-shake">
            <div className="flex items-start gap-2.5">
              <XCircle className="h-6 w-6 text-coral-600 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-black text-coral-800">
                  {lang === 'ar' ? `محاولة قريبة يا ${firstName}! الإجابة الصحيحة هي:` : `Nice try, ${firstName}! The right answer is:`}
                </div>
                <div
                  dir="rtl"
                  className="mt-1.5 inline-block rounded-xl border-2 border-brand-400 bg-brand-100 px-3.5 py-1 font-arabic text-xl font-black text-brand-900"
                >
                  {currentQ.answerDisplay[lang]}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1.5">{currentQ.explanation[lang]}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={handleRetrySame} className="btn-sunny flex-1 py-3 text-sm">
                <RotateCcw className="h-4 w-4" />
                {lang === 'ar' ? 'حاول تاني' : 'Try Again'}
              </button>
              <button type="button" onClick={handleNext} className="btn-primary flex-1 py-3 text-sm">
                {lang === 'ar' ? 'التالي ◀' : 'Next ▶'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="p-10 text-center font-bold text-slate-400">Loading...</div>}>
      <PracticeContent />
    </Suspense>
  );
}
