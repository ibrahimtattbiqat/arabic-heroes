'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Eraser, Sparkles, Volume2 } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { CelebrationOverlay } from '@/components/CelebrationOverlay';
import { ARABIC_LETTERS, HARAKAT_META } from '@/lib/arabic-data';
import { getFirstName, pickCheerPhrase, playCorrectSound, playTapSound, speakArabic } from '@/lib/audio';

const PEN_COLORS = ['#059669', '#0EA5E9', '#F43F5E', '#7C3AED', '#D97706', '#1E293B'];

export default function TracePage() {
  const { lang, sound, progress, incrementTracedLetters } = useApp();
  const [letterIdx, setLetterIdx] = useState(0);
  const [harakaKey, setHarakaKey] = useState<'none' | 'fatha' | 'kasra' | 'damma'>('none');
  const [penColor, setPenColor] = useState(PEN_COLORS[0]);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [cheerPhrase, setCheerPhrase] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const info = ARABIC_LETTERS[letterIdx];
  const displayChar = harakaKey === 'none' ? info.letter : `${info.letter}${HARAKAT_META[harakaKey].mark}`;
  const firstName = getFirstName(progress.childName, lang);
  const customVoiceUrls = (progress.customVoices ?? []).map((v) => v.dataUrl);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  useEffect(() => {
    clearCanvas();
  }, [letterIdx, harakaKey]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPos(e);
    lastPointRef.current = pt;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.fillStyle = penColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    setHasDrawn(true);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    const prev = lastPointRef.current;
    if (!ctx || !prev) return;
    const pt = getPos(e);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handleUp = () => {
    drawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleDone = () => {
    if (!hasDrawn) return;
    incrementTracedLetters();
    const phrase = pickCheerPhrase(lang, firstName);
    setCheerPhrase(phrase);
    setCelebrateKey((k) => k + 1);
    playCorrectSound(sound, 2, lang, phrase, customVoiceUrls);
    window.setTimeout(() => {
      setLetterIdx((i) => (i + 1) % ARABIC_LETTERS.length);
    }, 1050);
  };

  return (
    <div className="space-y-3">
      <CelebrationOverlay triggerKey={celebrateKey} phrase={cheerPhrase} lang={lang} />

      {/* Top Info */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-xl font-black text-slate-900">
            {lang === 'ar' ? 'دفتر كتابة الحروف ✍️' : 'Arabic Letter Tracing ✍️'}
          </h1>
          <p className="text-xs font-bold text-slate-500">
            {lang === 'ar'
              ? `اكتب حرف ${info.nameAr} بإصبعك • كتبت ${progress.tracedLettersCount} حروف`
              : `Trace "${info.nameEn}" with your finger • ${progress.tracedLettersCount} traced`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => speakArabic(harakaKey === 'none' ? info.nameAr : displayChar, 0.8)}
          className="inline-flex h-10 items-center gap-1.5 rounded-2xl border-2 border-brand-200 bg-brand-50 px-3 text-xs font-extrabold text-brand-700 active:scale-95 transition"
        >
          <Volume2 className="h-4 w-4" />
          <span>{lang === 'ar' ? 'اسمع' : 'Listen'}</span>
        </button>
      </div>

      {/* Letter Selector Bar */}
      <div className="flex items-center justify-between gap-2 hero-card p-2.5">
        <button
          type="button"
          onClick={() => {
            playTapSound(sound);
            setLetterIdx((i) => (i - 1 + ARABIC_LETTERS.length) % ARABIC_LETTERS.length);
          }}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 active:scale-95 transition"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <span className="font-arabic text-3xl font-black text-brand-700" dir="rtl">
            {displayChar}
          </span>
          <div className="text-xs font-extrabold text-slate-600 leading-tight">
            <div>{lang === 'ar' ? info.nameAr : info.nameEn}</div>
            <div className="text-slate-400">
              {info.exampleEmoji} {info.exampleAr}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playTapSound(sound);
            setLetterIdx((i) => (i + 1) % ARABIC_LETTERS.length);
          }}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 active:scale-95 transition"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Optional Haraka Toggle */}
      <div className="grid grid-cols-4 gap-1.5">
        {([
          ['none', lang === 'ar' ? 'الحرف' : 'Plain'],
          ['fatha', lang === 'ar' ? 'فَتْحَة َ' : 'Fatha َ'],
          ['kasra', lang === 'ar' ? 'كَسْرَة ِ' : 'Kasra ِ'],
          ['damma', lang === 'ar' ? 'ضَمَّة ُ' : 'Damma ُ'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              playTapSound(sound);
              setHarakaKey(key);
              const spoken = key === 'none' ? info.nameAr : `${info.letter}${HARAKAT_META[key].mark}`;
              speakArabic(spoken, 0.8);
            }}
            className={`rounded-xl border-2 py-1.5 text-xs font-extrabold transition active:scale-95 ${
              harakaKey === key
                ? 'border-brand-500 bg-brand-50 text-brand-800'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tracing Canvas */}
      <div className="relative overflow-hidden rounded-3xl border-4 border-brand-200 bg-white shadow-card aspect-square max-h-[380px] w-full mx-auto touch-none select-none">
        {/* Writing baseline guide */}
        <div className="pointer-events-none absolute inset-x-6 top-[68%] border-t-2 border-dashed border-brand-200" />
        {/* Faint ghost Arabic letter */}
        <div
          dir="rtl"
          className="pointer-events-none absolute inset-0 flex items-center justify-center font-arabic text-[13rem] sm:text-[15rem] font-black text-slate-200/85 leading-none select-none"
        >
          {displayChar}
        </div>
        <canvas
          ref={canvasRef}
          width={560}
          height={560}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          className="relative z-10 h-full w-full cursor-crosshair touch-none"
        />
      </div>

      {/* Colors & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 hero-card p-3">
        <div className="flex items-center gap-1.5">
          {PEN_COLORS.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => setPenColor(col)}
              className={`h-8 w-8 rounded-full border-2 transition active:scale-90 ${
                penColor === col ? 'border-slate-900 scale-110' : 'border-white shadow-sm'
              }`}
              style={{ backgroundColor: col }}
              aria-label="Pen color"
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={clearCanvas} className="btn-soft px-3.5 py-2.5 text-xs">
            <Eraser className="h-4 w-4" />
            {lang === 'ar' ? 'مسح' : 'Clear'}
          </button>
          <button
            type="button"
            disabled={!hasDrawn}
            onClick={handleDone}
            className="btn-primary px-4 py-2.5 text-xs sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            {lang === 'ar' ? 'أنهيت! (+3 عملات)' : 'Done! (+3 coins)'}
          </button>
        </div>
      </div>

      {/* Quick Letter Strip */}
      <div dir="rtl" className="flex gap-1.5 overflow-x-auto pb-2 px-0.5">
        {ARABIC_LETTERS.map((l, idx) => (
          <button
            key={l.letter}
            type="button"
            onClick={() => {
              playTapSound(sound);
              setLetterIdx(idx);
              speakArabic(l.nameAr, 0.85);
            }}
            className={`shrink-0 h-11 w-11 rounded-xl border-2 font-arabic text-xl font-black transition active:scale-90 ${
              idx === letterIdx
                ? 'border-brand-500 bg-brand-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            {l.letter}
          </button>
        ))}
      </div>
    </div>
  );
}
