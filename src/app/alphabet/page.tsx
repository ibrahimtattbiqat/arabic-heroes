'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, Volume2 } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { CelebrationOverlay } from '@/components/CelebrationOverlay';
import { ARABIC_LETTERS, ArabicLetterInfo, HARAKAT_META } from '@/lib/arabic-data';
import { getFirstName, pickCheerPhrase, playCorrectSound, playTapSound, playWrongSound, speakArabic } from '@/lib/audio';

export default function AlphabetPage() {
  const { lang, sound, progress } = useApp();
  const [tab, setTab] = useState<'explore' | 'mystery'>('explore');
  const [selected, setSelected] = useState<ArabicLetterInfo>(ARABIC_LETTERS[0]);
  const [target, setTarget] = useState<ArabicLetterInfo>(
    () => ARABIC_LETTERS[Math.floor(Math.random() * ARABIC_LETTERS.length)]
  );
  const [guessStatus, setGuessStatus] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [wrongLetter, setWrongLetter] = useState<string>('');
  const [mysteryScore, setMysteryScore] = useState(0);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [cheerPhrase, setCheerPhrase] = useState('');

  const firstName = getFirstName(progress.childName, lang);
  const customVoiceUrls = (progress.customVoices ?? []).map((v) => v.dataUrl);
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const pickNextMystery = () => {
    const next = ARABIC_LETTERS[Math.floor(Math.random() * ARABIC_LETTERS.length)];
    setTarget(next);
    setGuessStatus('idle');
    setWrongLetter('');
    speakArabic(next.nameAr, 0.82);
  };

  const handleGridTap = (item: ArabicLetterInfo) => {
    if (tab === 'explore') {
      playTapSound(sound);
      setSelected(item);
      speakArabic(`${item.nameAr}`, 0.82);
      return;
    }

    if (guessStatus === 'right') return;
    if (item.letter === target.letter) {
      setGuessStatus('right');
      setWrongLetter('');
      setMysteryScore((s) => s + 1);
      const phrase = pickCheerPhrase(lang, firstName);
      setCheerPhrase(phrase);
      setCelebrateKey((k) => k + 1);
      playCorrectSound(sound, mysteryScore + 1, lang, phrase, customVoiceUrls);
    } else {
      setGuessStatus('wrong');
      setWrongLetter(item.letter);
      playWrongSound(sound);
      speakArabic(item.nameAr, 0.85);
    }
  };

  return (
    <div className="space-y-4">
      <CelebrationOverlay triggerKey={celebrateKey} phrase={cheerPhrase} lang={lang} />

      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 active:scale-95 transition"
          >
            <BackIcon className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
              {lang === 'ar' ? 'لوحة الحروف (أ–ي)' : 'Alphabet Board (أ–ي)'}
            </h1>
            <p className="text-xs font-bold text-slate-500">
              {lang === 'ar' ? 'اضغط أي حرف لتسمعه وتعرف أشكاله!' : 'Tap any letter to hear & explore forms!'}
            </p>
          </div>
        </div>
      </div>

      {/* Mode Switch */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => {
            playTapSound(sound);
            setTab('explore');
          }}
          className={`rounded-xl py-2.5 text-sm font-extrabold transition ${
            tab === 'explore' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600'
          }`}
        >
          {lang === 'ar' ? '🔍 استكشاف الحروف' : '🔍 Explore 28 Letters'}
        </button>
        <button
          type="button"
          onClick={() => {
            playTapSound(sound);
            setTab('mystery');
            speakArabic(target.nameAr, 0.82);
          }}
          className={`rounded-xl py-2.5 text-sm font-extrabold transition ${
            tab === 'mystery' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600'
          }`}
        >
          {lang === 'ar' ? '🎯 الحرف الغامض!' : '🎯 Mystery Letter!'}
        </button>
      </div>

      {/* Detail / Clue Card */}
      {tab === 'explore' ? (
        <section className="hero-card p-4 space-y-3">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => speakArabic(selected.nameAr, 0.82)}
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl font-arabic text-5xl font-black text-white shadow-md active:scale-95 transition"
              style={{ backgroundColor: selected.color }}
            >
              {selected.letter}
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-arabic text-2xl font-black text-slate-900">{selected.nameAr}</span>
                <span className="text-sm font-extrabold text-slate-500">({selected.nameEn})</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                  {selected.dots === 0
                    ? lang === 'ar'
                      ? 'بدون نقاط'
                      : 'No dots'
                    : lang === 'ar'
                    ? `${selected.dots} نقاط`
                    : `${selected.dots} ${selected.dots === 1 ? 'dot' : 'dots'}`}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 ${
                    selected.isSun ? 'bg-sunny-100 text-amber-700' : 'bg-skyfun-100 text-skyfun-700'
                  }`}
                >
                  {selected.isSun
                    ? lang === 'ar'
                      ? '☀️ شمسي'
                      : '☀️ Sun'
                    : lang === 'ar'
                    ? '🌙 قمري'
                    : '🌙 Moon'}
                </span>
                {selected.nonJoining && (
                  <span className="rounded-full bg-coral-50 px-2.5 py-0.5 text-coral-700">
                    {lang === 'ar' ? '✋ حرف رافس' : '✋ Non-joining'}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => speakArabic(selected.exampleAr, 0.85)}
                className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700"
              >
                <Volume2 className="h-4 w-4" />
                <span>{selected.exampleEmoji}</span>
                <span className="font-arabic text-base font-black">{selected.exampleAr}</span>
                <span className="text-xs text-slate-500">({selected.exampleEn})</span>
              </button>
            </div>
          </div>

          {/* 4 Connected Forms */}
          <div dir="rtl" className="grid grid-cols-4 gap-2">
            {([
              ['isolated', lang === 'ar' ? 'منفصل' : 'Alone'],
              ['initial', lang === 'ar' ? 'أول' : 'Start'],
              ['medial', lang === 'ar' ? 'وسط' : 'Middle'],
              ['final', lang === 'ar' ? 'آخر' : 'End'],
            ] as const).map(([key, label]) => (
              <div key={key} className="rounded-2xl border border-slate-200 bg-slate-50 py-2 text-center">
                <div className="font-arabic text-2xl font-black text-slate-900">{selected.forms[key]}</div>
                <div className="text-[10px] font-bold text-slate-500">{label}</div>
              </div>
            ))}
          </div>

          {/* Tap Harakat Sounds */}
          <div dir="rtl" className="grid grid-cols-4 gap-2">
            {(['fatha', 'kasra', 'damma', 'sukun'] as const).map((k) => {
              const m = HARAKAT_META[k];
              const v = `${selected.letter}${m.mark}`;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => speakArabic(v, 0.8)}
                  className="rounded-2xl border-2 border-slate-200 bg-white py-2 text-center active:scale-95 transition hover:border-brand-300"
                >
                  <div className="font-arabic text-2xl font-black" style={{ color: m.color }}>
                    {v}
                  </div>
                  <div className="text-[10px] font-bold text-slate-500">
                    {lang === 'ar' ? m.nameAr : m.nameEn.split(' ')[0]}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="hero-card p-4 text-center space-y-2.5">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-brand-700">
              <Sparkles className="h-3.5 w-3.5" />
              {lang === 'ar' ? `النقاط: ${mysteryScore}` : `Score: ${mysteryScore}`}
            </span>
            <button
              type="button"
              onClick={() => speakArabic(target.nameAr, 0.8)}
              className="btn-primary px-3.5 py-1.5 text-xs"
            >
              <Volume2 className="h-4 w-4" />
              {lang === 'ar' ? 'اسمع الحرف' : 'Hear Letter'}
            </button>
          </div>
          <div className="text-sm font-black text-slate-800">
            {guessStatus === 'right'
              ? cheerPhrase
              : lang === 'ar'
              ? `أين حرف «${target.nameAr}»؟ (${target.exampleEmoji} ${target.exampleAr})`
              : `Find "${target.nameEn}" (${target.exampleEmoji} ${target.exampleEn})!`}
          </div>
          {guessStatus === 'wrong' && (
            <div className="text-xs font-bold text-coral-600">
              {lang === 'ar' ? `هذا حرف ${wrongLetter}، حاول مرة أخرى!` : `That's ${wrongLetter} — try again!`}
            </div>
          )}
          {guessStatus === 'right' && (
            <button type="button" onClick={pickNextMystery} className="btn-sunny px-5 py-2 text-sm">
              {lang === 'ar' ? 'حرف جديد! ◀' : 'Next Letter! ▶'}
            </button>
          )}
        </section>
      )}

      {/* 28-Letter RTL Grid */}
      <div dir="rtl" className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {ARABIC_LETTERS.map((item) => {
          const isSelected = tab === 'explore' && selected.letter === item.letter;
          const isFound = tab === 'mystery' && guessStatus === 'right' && item.letter === target.letter;
          const isWrong = tab === 'mystery' && wrongLetter === item.letter;
          return (
            <button
              key={item.letter}
              type="button"
              onClick={() => handleGridTap(item)}
              className={`flex h-12 sm:h-14 items-center justify-center rounded-2xl border-2 font-arabic text-2xl sm:text-3xl font-black transition active:scale-[0.92] ${
                isFound
                  ? 'border-brand-500 bg-brand-500 text-white shadow-md scale-105'
                  : isSelected
                  ? 'border-brand-500 bg-brand-100 text-brand-900 shadow-sm'
                  : isWrong
                  ? 'border-coral-400 bg-coral-50 text-coral-700'
                  : 'border-slate-200 bg-white text-slate-900 hover:border-brand-300'
              }`}
            >
              {item.letter}
            </button>
          );
        })}
      </div>
    </div>
  );
}
