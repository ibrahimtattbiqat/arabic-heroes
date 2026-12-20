'use client';

import confetti from 'canvas-confetti';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Car, RotateCcw, Star, Volume2 } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { ArabicVisualCard } from '@/components/ArabicVisuals';
import { CelebrationOverlay } from '@/components/CelebrationOverlay';
import { generateQuestion } from '@/lib/arabic-engine';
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
import { Question, TopicId } from '@/lib/types';

type GameKind = 'menu' | 'racer' | 'bridge';
type PackId = 'mixed' | 'letters' | 'words' | 'reading';

const PACKS: Array<{
  id: PackId;
  emoji: string;
  label: { ar: string; en: string };
  topics: Array<Exclude<TopicId, 'mixed'>>;
}> = [
  {
    id: 'mixed',
    emoji: '🎲',
    label: { ar: 'عشوائي ممتع', en: 'Fun Mix' },
    topics: ['alphabet_sound', 'harakat', 'look_alikes', 'picture_word', 'missing_letter', 'opposite_words', 'arabic_numbers'],
  },
  {
    id: 'letters',
    emoji: '🔊',
    label: { ar: 'حروف وحركات', en: 'Letters & Vowels' },
    topics: ['alphabet_sound', 'harakat', 'look_alikes', 'letter_forms'],
  },
  {
    id: 'words',
    emoji: '🦁',
    label: { ar: 'كلمات ومقاطع', en: 'Words & Twins' },
    topics: ['picture_word', 'missing_letter', 'connect_letters', 'syllables', 'taa_haa'],
  },
  {
    id: 'reading',
    emoji: '📖',
    label: { ar: 'قراءة وأضداد', en: 'Read & Opposites' },
    topics: ['reading_match', 'opposite_words', 'word_families', 'pronouns'],
  },
];

function makeChoiceRound(packId: PackId): {
  q: Question;
  gates: Array<{ value: string; label: string; rtl?: boolean }>;
} {
  const pack = PACKS.find((p) => p.id === packId) || PACKS[0];
  for (let tries = 0; tries < 25; tries++) {
    const t = pack.topics[Math.floor(Math.random() * pack.topics.length)];
    const lvl = 1 + Math.floor(Math.random() * 18);
    const q = generateQuestion(t, lvl);
    if (q.inputKind === 'choice' && q.choices && q.choices.length >= 3) {
      const right = q.choices.find((c) => c.value === q.answer);
      const wrongs = q.choices.filter((c) => c.value !== q.answer);
      if (right && wrongs.length >= 2) {
        const picked = [right, wrongs[0], wrongs[1]].sort(() => Math.random() - 0.5);
        return {
          q,
          gates: picked.map((c) => ({ value: c.value, label: c.label.ar, rtl: c.rtl })),
        };
      }
    }
  }
  const q = generateQuestion('alphabet_sound', 1);
  const gates = (q.choices || []).slice(0, 3).map((c) => ({ value: c.value, label: c.label.ar, rtl: c.rtl }));
  return { q, gates };
}

export default function GamesPage() {
  const { lang, sound, progress, setFocusMode, recordAnswer } = useApp();
  const [game, setGame] = useState<GameKind>('menu');
  const [pack, setPack] = useState<PackId>('mixed');
  const [current, setCurrent] = useState<{
    q: Question;
    gates: Array<{ value: string; label: string; rtl?: boolean }>;
  } | null>(null);
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const [status, setStatus] = useState<'idle' | 'zoom' | 'bump' | 'done'>('idle');
  const [wrongVal, setWrongVal] = useState('');
  const [planks, setPlanks] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [cheerPhrase, setCheerPhrase] = useState('');
  const [truckCrossed, setTruckCrossed] = useState(false);
  const wakeRef = useRef<{ release: () => Promise<void> } | null>(null);

  const firstName = getFirstName(progress.childName, lang);
  const avatar = AVATARS.find((a) => a.id === progress.activeAvatar) || AVATARS[0];
  const customVoiceUrls = useMemo(
    () => (progress.customVoices ?? []).map((v) => v.dataUrl),
    [progress.customVoices]
  );

  useEffect(() => {
    setFocusMode(game !== 'menu');
    return () => setFocusMode(false);
  }, [game, setFocusMode]);

  useEffect(() => {
    if (game === 'menu') return;
    let alive = true;
    const lock = async () => {
      try {
        const nav = navigator as unknown as {
          wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> };
        };
        if (nav.wakeLock) {
          const l = await nav.wakeLock.request('screen');
          if (!alive) l.release().catch(() => {});
          else wakeRef.current = l;
        }
      } catch {
        // unsupported
      }
    };
    lock();
    return () => {
      alive = false;
      if (wakeRef.current) {
        wakeRef.current.release().catch(() => {});
        wakeRef.current = null;
      }
    };
  }, [game]);

  const nextRound = useCallback((p: PackId) => {
    setCurrent(makeChoiceRound(p));
    setStatus('idle');
    setWrongVal('');
  }, []);

  const startGame = (kind: 'racer' | 'bridge') => {
    playTapSound(sound);
    setGame(kind);
    setScore(0);
    setStreak(0);
    setPlanks(0);
    setLane(1);
    setTruckCrossed(false);
    nextRound(pack);
  };

  const handlePick = (idx: 0 | 1 | 2, value: string) => {
    if (!current || status !== 'idle') return;
    setLane(idx);
    const isRight = value === current.q.answer;

    if (isRight) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setScore((s) => s + 1);
      setStatus('zoom');
      const phrase = pickCheerPhrase(lang, firstName);
      setCheerPhrase(phrase);
      setCelebrateKey((k) => k + 1);
      playCorrectSound(sound, nextStreak, lang, phrase, customVoiceUrls);
      recordAnswer(current.q, true, value, nextStreak);

      if (game === 'bridge') {
        const nextPlanks = Math.min(5, planks + 1);
        setPlanks(nextPlanks);
        if (nextPlanks >= 5) {
          window.setTimeout(() => {
            setTruckCrossed(true);
            setStatus('done');
            playCelebrateSound(sound, lang, firstName, customVoiceUrls);
            confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
          }, 550);
          return;
        }
      }
      window.setTimeout(() => nextRound(pack), 950);
    } else {
      setStreak(0);
      setWrongVal(value);
      setStatus('bump');
      playWrongSound(sound);
      recordAnswer(current.q, false, value, 0);
    }
  };

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const lanePositions = ['16.6%', '50%', '83.3%'];

  if (game === 'menu') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 active:scale-95"
          >
            <BackIcon className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {lang === 'ar' ? 'ألعاب عربية خفيفة 🎮' : 'Fun Arabic Games 🎮'}
            </h1>
            <p className="text-xs font-bold text-slate-500">
              {lang === 'ar'
                ? 'فكّر بهدوء وحل عشان العربية تعدّي والجسر يكتمل!'
                : 'Solve calmly to steer the car & build the bridge!'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {PACKS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                playTapSound(sound);
                setPack(p.id);
              }}
              className={`rounded-full px-3.5 py-2 text-xs font-extrabold border-2 transition active:scale-[0.96] ${
                pack === p.id
                  ? 'bg-brand-600 border-brand-700 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              {p.emoji} {p.label[lang]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => startGame('racer')}
            className="text-start rounded-[28px] bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-white shadow-card border-b-4 border-emerald-800 active:scale-[0.97] transition-transform space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-5xl">🚗</span>
              <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-black">
                {lang === 'ar' ? '3 بوابات' : '3 Gates'}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-black">
                {lang === 'ar' ? 'سباق البوابات' : 'Gate Racer'}
              </h2>
              <p className="text-xs font-semibold text-white/90 mt-1">
                {lang === 'ar'
                  ? 'اضغط البوابة الصح عشان عربية أحمد تنطلق بالتوربو!'
                  : 'Tap the right Arabic gate so Ahmed’s car zooms through!'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => startGame('bridge')}
            className="text-start rounded-[28px] bg-gradient-to-br from-amber-500 to-orange-500 p-5 text-white shadow-card border-b-4 border-amber-700 active:scale-[0.97] transition-transform space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-5xl">🌉</span>
              <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-black">
                {lang === 'ar' ? '5 ألواح للكنز' : '5 Planks'}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-black">
                {lang === 'ar' ? 'باني الجسور' : 'Bridge Builder'}
              </h2>
              <p className="text-xs font-semibold text-white/90 mt-1">
                {lang === 'ar'
                  ? 'كل إجابة صح تبني لوح في الجسر عشان الشاحنة تعدّي للكنز!'
                  : 'Each right answer adds a plank until the truck reaches the treasure!'}
              </p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-2.5 pb-2">
      <CelebrationOverlay triggerKey={celebrateKey} phrase={cheerPhrase} big={status === 'done'} lang={lang} />

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            playTapSound(sound);
            setGame('menu');
          }}
          className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 active:scale-95"
          aria-label="Back"
        >
          <BackIcon className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 rounded-full bg-white border border-slate-200 px-3.5 py-1.5 text-xs font-black text-slate-800 shadow-sm">
          <span>{game === 'racer' ? '🚗' : '🌉'}</span>
          <span>
            {game === 'racer' ? (lang === 'ar' ? 'سباق البوابات' : 'Gate Racer') : `${planks}/5`}
          </span>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full bg-sunny-50 border border-sunny-300 px-3 py-1.5 text-xs font-black text-amber-700">
          <Star className="h-3.5 w-3.5 fill-sunny-400 text-sunny-500" />
          {score}
        </div>
      </div>

      {status === 'done' && game === 'bridge' ? (
        <div className="hero-card p-6 text-center space-y-4">
          <div className="text-6xl animate-wiggle">🏆</div>
          <h2 className="text-2xl font-black text-slate-900">
            {lang === 'ar' ? `برافو يا ${firstName}! الجسر اكتمل!` : `Yay, ${firstName}! Bridge Complete!`}
          </h2>
          <p className="text-sm font-bold text-slate-500">
            {lang === 'ar' ? 'الشاحنة وصلت لصندوق الكنز بسلامة!' : 'The truck crossed safely to the treasure chest!'}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button type="button" onClick={() => startGame('bridge')} className="btn-sunny flex-1 py-3.5 text-base">
              <RotateCcw className="h-4 w-4" />
              {lang === 'ar' ? 'جسر جديد!' : 'New Bridge!'}
            </button>
            <button type="button" onClick={() => setGame('menu')} className="btn-soft flex-1 py-3.5 text-base">
              {lang === 'ar' ? 'كل الألعاب' : 'All Games'}
            </button>
          </div>
        </div>
      ) : (
        current && (
          <>
            <div className="hero-card p-3.5 sm:p-4 text-center space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-600 text-start">
                  <span className="text-2xl leading-none">{avatar.emoji}</span>
                  <span>{current.q.prompt[lang]}</span>
                </div>
                {current.q.speakText && (
                  <button
                    type="button"
                    onClick={() => speakArabic(current.q.speakText!, 0.85)}
                    className="inline-flex h-9 items-center gap-1 rounded-xl border-2 border-brand-200 bg-brand-50 px-2.5 text-xs font-extrabold text-brand-700 active:scale-95 shrink-0"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>{lang === 'ar' ? 'استمع' : 'Listen'}</span>
                  </button>
                )}
              </div>

              {current.q.visual ? (
                <div className="scale-90 origin-center">
                  <ArabicVisualCard visual={current.q.visual} lang={lang} />
                </div>
              ) : (
                <div
                  dir={current.q.displayRtl ? 'rtl' : 'ltr'}
                  className="font-arabic text-3xl sm:text-4xl font-black text-slate-900 leading-snug"
                >
                  {current.q.display}
                </div>
              )}

              {status === 'bump' && (
                <div className="rounded-2xl bg-coral-50 border border-coral-200 px-3 py-2 text-xs font-bold text-coral-700 flex flex-wrap items-center justify-center gap-2">
                  <span dir="rtl">
                    {lang === 'ar'
                      ? `معلش يا ${firstName}! الإجابة الصح: ${current.q.answerDisplay.ar}`
                      : `Good try, ${firstName}! Right answer: ${current.q.answerDisplay.en}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playTapSound(sound);
                      setStatus('idle');
                      setWrongVal('');
                    }}
                    className="rounded-xl bg-sunny-400 px-3 py-1 text-slate-900 font-black active:scale-95"
                  >
                    {lang === 'ar' ? 'حاول تاني' : 'Try Again'}
                  </button>
                </div>
              )}
            </div>

            {game === 'racer' && (
              <div className="relative overflow-hidden rounded-[28px] bg-slate-800 border-4 border-slate-700 shadow-card select-none">
                <div className="absolute inset-y-0 left-0 w-3 bg-emerald-500" />
                <div className="absolute inset-y-0 right-0 w-3 bg-emerald-500" />
                <div className="absolute inset-y-0 left-1/3 w-0.5 border-l-2 border-dashed border-white/35" />
                <div className="absolute inset-y-0 left-2/3 w-0.5 border-l-2 border-dashed border-white/35" />

                <div dir="ltr" className="relative z-10 grid grid-cols-3 gap-2 px-4 pt-4 pb-2">
                  {current.gates.map((gate, i) => {
                    const isRight = gate.value === current.q.answer;
                    const isWrong = status === 'bump' && wrongVal === gate.value;
                    let cls =
                      'bg-gradient-to-b from-amber-300 to-sunny-400 border-amber-600 text-slate-900 shadow-md';
                    if (status === 'zoom' && isRight) {
                      cls = 'bg-gradient-to-b from-brand-400 to-brand-500 border-brand-700 text-white scale-105';
                    } else if (status === 'bump' && isRight) {
                      cls = 'bg-gradient-to-b from-brand-400 to-brand-500 border-brand-700 text-white ring-4 ring-brand-200';
                    } else if (isWrong) {
                      cls = 'bg-coral-400 border-coral-600 text-white opacity-85';
                    }

                    return (
                      <button
                        key={`${gate.value}-${i}`}
                        type="button"
                        disabled={status !== 'idle'}
                        dir={gate.rtl ? 'rtl' : undefined}
                        onClick={() => handlePick(i as 0 | 1 | 2, gate.value)}
                        className={`min-h-[82px] rounded-2xl border-b-4 px-1.5 font-arabic font-black text-lg sm:text-2xl flex items-center justify-center text-center leading-tight transition-transform duration-100 active:scale-[0.94] disabled:cursor-default ${cls}`}
                      >
                        {gate.label}
                      </button>
                    );
                  })}
                </div>

                <div dir="ltr" className="relative h-36 sm:h-40 w-full">
                  <div
                    className={`absolute flex flex-col items-center transition-all duration-500 ease-out ${
                      status === 'zoom' ? 'bottom-[74%] scale-110' : status === 'bump' ? 'bottom-5 animate-shake' : 'bottom-5'
                    }`}
                    style={{
                      left: lanePositions[lane],
                      transform: 'translateX(-50%)',
                    }}
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-b from-coral-400 to-coral-600 border-2 border-white text-white shadow-xl">
                      <Car className="h-8 w-8" />
                    </div>
                    {status === 'zoom' && <span className="text-xl -mt-1">🔥</span>}
                  </div>
                </div>
              </div>
            )}

            {game === 'bridge' && (
              <div className="space-y-3">
                <div
                  dir="ltr"
                  className="relative overflow-hidden rounded-[28px] bg-gradient-to-b from-sky-200 via-sky-100 to-blue-400 border-4 border-sky-300 h-36 sm:h-40 shadow-card"
                >
                  <span className="absolute top-2.5 right-4 text-3xl">☀️</span>
                  <span className="absolute top-3 left-10 text-2xl opacity-80">☁️</span>
                  <div className="absolute left-0 bottom-0 h-16 w-[16%] bg-emerald-500 rounded-tr-2xl border-t-4 border-emerald-400" />
                  <div className="absolute right-0 bottom-0 h-16 w-[16%] bg-emerald-500 rounded-tl-2xl border-t-4 border-emerald-400 flex items-start justify-center">
                    <span className="text-2xl -mt-7">🎁</span>
                  </div>
                  <div className="absolute bottom-0 left-[15%] right-[15%] h-10 bg-gradient-to-b from-sky-400 to-blue-600 flex items-center justify-around text-white/40 text-xs font-bold">
                    <span>∿</span>
                    <span>∿</span>
                    <span>∿</span>
                    <span>∿</span>
                  </div>
                  <div className="absolute bottom-12 left-[16%] right-[16%] grid grid-cols-5 gap-1 h-4 px-0.5">
                    {[0, 1, 2, 3, 4].map((pIdx) => (
                      <div
                        key={pIdx}
                        className={`rounded-md transition-all duration-300 ${
                          pIdx < planks
                            ? 'bg-amber-600 border-b-4 border-amber-800 shadow-sm opacity-100'
                            : 'border-2 border-dashed border-white/60 bg-white/15'
                        }`}
                      />
                    ))}
                  </div>
                  <div
                    className="absolute bottom-16 text-3xl sm:text-4xl transition-all duration-700 ease-out"
                    style={{
                      left: truckCrossed ? '82%' : `${Math.min(72, 4 + planks * 13)}%`,
                    }}
                  >
                    🚚
                  </div>
                </div>

                <div dir="ltr" className="grid grid-cols-3 gap-2.5">
                  {current.gates.map((gate, i) => {
                    const isRight = gate.value === current.q.answer;
                    const isWrong = status === 'bump' && wrongVal === gate.value;
                    let cls =
                      'bg-gradient-to-b from-amber-300 to-amber-400 border-amber-600 text-slate-900 shadow-sm';
                    if ((status === 'zoom' || status === 'bump') && isRight) {
                      cls = 'bg-brand-500 border-brand-700 text-white';
                    } else if (isWrong) {
                      cls = 'bg-coral-400 border-coral-600 text-white opacity-85';
                    }

                    return (
                      <button
                        key={`${gate.value}-${i}`}
                        type="button"
                        disabled={status !== 'idle'}
                        dir={gate.rtl ? 'rtl' : undefined}
                        onClick={() => handlePick(i as 0 | 1 | 2, gate.value)}
                        className={`min-h-[72px] rounded-2xl border-b-4 px-1.5 font-arabic font-black text-lg sm:text-2xl flex items-center justify-center text-center leading-tight transition-transform duration-75 active:scale-[0.95] disabled:cursor-default ${cls}`}
                      >
                        {gate.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}
