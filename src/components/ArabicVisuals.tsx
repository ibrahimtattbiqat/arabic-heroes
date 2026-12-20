'use client';

import { ArabicVisual, Lang } from '@/lib/types';

export function ArabicVisualCard({ visual, lang }: { visual: ArabicVisual; lang: Lang }) {
  if (visual.mode === 'letter_card') {
    return (
      <div className="flex flex-col items-center gap-1.5 py-1">
        <div
          className="flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-white text-6xl font-arabic font-black text-white shadow-lg"
          style={{ backgroundColor: visual.color || '#059669' }}
        >
          {visual.letter}
        </div>
        {visual.emoji && <span className="text-3xl">{visual.emoji}</span>}
      </div>
    );
  }

  if (visual.mode === 'forms' && visual.forms) {
    const cells: Array<{ key: 'isolated' | 'initial' | 'medial' | 'final'; label: string; arLabel: string }> = [
      { key: 'isolated', label: 'Alone', arLabel: 'منفصل' },
      { key: 'initial', label: 'Start', arLabel: 'أول' },
      { key: 'medial', label: 'Middle', arLabel: 'وسط' },
      { key: 'final', label: 'End', arLabel: 'آخر' },
    ];
    return (
      <div dir="rtl" className="grid grid-cols-4 gap-2 w-full max-w-sm mx-auto py-1">
        {cells.map((c) => {
          const isTarget = visual.highlightForm === c.key;
          return (
            <div
              key={c.key}
              className={`rounded-2xl border-2 px-1.5 py-2 text-center ${
                isTarget
                  ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div className="text-2xl font-arabic font-black text-slate-900">
                {isTarget ? '؟' : visual.forms![c.key]}
              </div>
              <div className="text-[10px] font-bold text-slate-500">
                {lang === 'ar' ? c.arLabel : c.label}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (visual.mode === 'harakat') {
    return (
      <div className="flex flex-col items-center gap-1 py-1">
        <div
          className="flex h-28 min-w-[7rem] px-5 items-center justify-center rounded-3xl border-4 border-white font-arabic text-7xl font-black text-white shadow-lg leading-none"
          style={{ backgroundColor: visual.color || '#F59E0B' }}
          dir="rtl"
        >
          {visual.letter}
        </div>
        {visual.harakaLabel && (
          <div className="text-xs font-bold text-slate-500">{visual.harakaLabel[lang]}</div>
        )}
      </div>
    );
  }

  if (visual.mode === 'emoji') {
    return (
      <div className="flex flex-col items-center gap-1 py-1">
        <div className="text-7xl sm:text-8xl leading-none select-none drop-shadow-sm">{visual.emoji}</div>
      </div>
    );
  }

  if (visual.mode === 'connect' && visual.parts) {
    return (
      <div className="flex flex-col items-center gap-2 py-1">
        <div dir="rtl" className="flex flex-wrap items-center justify-center gap-1.5">
          {visual.parts.map((part, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-brand-200 bg-brand-50 font-arabic text-2xl font-black text-brand-800 shadow-sm">
                {part}
              </span>
              {idx < visual.parts!.length - 1 && <span className="text-lg font-black text-slate-400">+</span>}
            </div>
          ))}
        </div>
        {visual.emoji && <div className="text-4xl">{visual.emoji}</div>}
      </div>
    );
  }

  if (visual.mode === 'syllables' && visual.parts) {
    return (
      <div className="flex flex-col items-center gap-1.5 py-1">
        {visual.emoji && <span className="text-4xl">{visual.emoji}</span>}
        <div dir="rtl" className="flex flex-wrap items-center justify-center gap-1.5">
          {visual.parts.map((_, idx) => (
            <span
              key={idx}
              className="h-9 w-9 rounded-xl border-2 border-dashed border-brand-300 bg-brand-50/70 flex items-center justify-center text-sm font-black text-brand-400"
            >
              {idx + 1}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (visual.mode === 'syllable_chop' && visual.parts) {
    const typeStyle = (t?: 'open' | 'sakin' | 'madd' | 'shadda') => {
      if (t === 'sakin') return 'border-skyfun-400 bg-skyfun-50 text-skyfun-900';
      if (t === 'madd') return 'border-rose-400 bg-rose-50 text-rose-900';
      if (t === 'shadda') return 'border-violet-400 bg-violet-50 text-violet-900';
      return 'border-brand-300 bg-brand-50 text-brand-900';
    };
    const typeTag = (t?: 'open' | 'sakin' | 'madd' | 'shadda') => {
      if (t === 'sakin') return lang === 'ar' ? 'ساكن' : 'Sakin';
      if (t === 'madd') return lang === 'ar' ? 'مد' : 'Madd';
      if (t === 'shadda') return lang === 'ar' ? 'شدة' : 'Shadda';
      return '';
    };
    return (
      <div className="flex flex-col items-center gap-2 py-1">
        {visual.emoji && <span className="text-4xl leading-none">{visual.emoji}</span>}
        <div dir="rtl" className="flex flex-wrap items-center justify-center gap-2">
          {visual.parts.map((syl, idx) => {
            const st = visual.syllableTypes?.[idx];
            const tag = typeTag(st);
            return (
              <div key={idx} className="flex items-center gap-1.5">
                <div
                  className={`flex flex-col items-center justify-center rounded-2xl border-2 px-3.5 py-2 shadow-sm min-w-[3.4rem] ${typeStyle(st)}`}
                >
                  <span className="font-arabic text-2xl sm:text-3xl font-black leading-tight">{syl}</span>
                  {tag && <span className="text-[10px] font-extrabold opacity-75">{tag}</span>}
                </div>
                {idx < visual.parts!.length - 1 && (
                  <span className="text-base font-black text-slate-300">/</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.mode === 'word_highlight' && visual.parts) {
    const hiIdx = visual.highlightIndex ?? 0;
    return (
      <div className="flex flex-col items-center gap-2 py-1">
        {visual.emoji && <span className="text-4xl leading-none">{visual.emoji}</span>}
        <div
          dir="rtl"
          className="rounded-3xl border-2 border-slate-200 bg-slate-50 px-5 py-3 font-arabic text-5xl sm:text-6xl font-black tracking-normal leading-relaxed shadow-sm"
        >
          {visual.parts.map((cluster, idx) => (
            <span
              key={idx}
              className={
                idx === hiIdx
                  ? 'text-brand-600 underline decoration-4 decoration-sunny-400 underline-offset-8'
                  : 'text-slate-800'
              }
            >
              {cluster}
            </span>
          ))}
        </div>
        {visual.label && (
          <div className="text-xs font-extrabold text-brand-700 bg-brand-50 border border-brand-200 rounded-full px-3 py-1">
            {visual.label[lang]}
          </div>
        )}
      </div>
    );
  }

  if (visual.mode === 'minimal_pair' && visual.pairA && visual.pairB) {
    return (
      <div dir="rtl" className="flex items-stretch justify-center gap-2.5 w-full max-w-sm mx-auto py-1">
        {[visual.pairA, visual.pairB].map((item, idx) => (
          <div
            key={idx}
            className={`flex-1 flex flex-col items-center justify-center rounded-2xl border-2 px-3 py-3 text-center shadow-sm ${
              idx === 0
                ? 'border-amber-300 bg-amber-50/70'
                : 'border-rose-300 bg-rose-50/70'
            }`}
          >
            {item.emoji && <span className="text-3xl leading-none mb-1">{item.emoji}</span>}
            <span className="font-arabic text-3xl sm:text-4xl font-black text-slate-900 leading-snug">
              {item.ar}
            </span>
            {item.label && (
              <span className="mt-1 text-[11px] font-extrabold text-slate-600">{item.label}</span>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (visual.mode === 'sun_moon') {
    return (
      <div className="flex items-center justify-center gap-4 py-1">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sunny-100 border border-sunny-300 text-2xl">
          ☀️
        </span>
        <span className="text-5xl">{visual.emoji}</span>
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-skyfun-100 border border-skyfun-300 text-2xl">
          🌙
        </span>
      </div>
    );
  }

  return null;
}
