'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import {
  Award,
  Coins,
  Download,
  Flame,
  Mic,
  Play,
  RotateCcw,
  Square,
  Star,
  Timer,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { BADGES } from '@/lib/badges';
import { getFirstName, playCustomClip, playTapSound } from '@/lib/audio';
import { AVATARS, getPlayerLevelFromXp } from '@/lib/rewards';
import { GAME_WORLD_IDS, TOPICS } from '@/lib/topics';

export default function ProgressPage() {
  const {
    lang,
    sound,
    progress,
    buyOrEquipAvatar,
    setChildName,
    addCustomVoice,
    deleteCustomVoice,
    importProgressData,
    resetAllProgress,
  } = useApp();

  const [recording, setRecording] = useState(false);
  const [voiceMsg, setVoiceMsg] = useState('');
  const [backupMsg, setBackupMsg] = useState('');
  const [nameInput, setNameInput] = useState(progress.childName);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const firstName = getFirstName(progress.childName, lang);
  const avatar = AVATARS.find((a) => a.id === progress.activeAvatar) || AVATARS[0];
  const levelInfo = getPlayerLevelFromXp(progress.xp);
  const overallAcc =
    progress.totalSolved > 0 ? Math.round((progress.totalCorrect / progress.totalSolved) * 100) : 0;

  const pendingMistakes = progress.mistakes.filter((m) => !m.resolved);

  const practicedTopics = GAME_WORLD_IDS.map((id) => {
    const st = progress.topicStats[id];
    const attempted = st?.attempted ?? 0;
    const correct = st?.correct ?? 0;
    const acc = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    return { id, meta: TOPICS[id], attempted, correct, acc };
  }).filter((t) => t.attempted > 0);

  const strongest = [...practicedTopics].sort((a, b) => b.acc - a.acc || b.correct - a.correct).slice(0, 3);
  const needsFocus = [...practicedTopics].filter((t) => t.attempted >= 3 && t.acc < 75).sort((a, b) => a.acc - b.acc)[0];

  const startRecording = async () => {
    setVoiceMsg('');
    if ((progress.customVoices?.length ?? 0) >= 3) {
      setVoiceMsg(lang === 'ar' ? 'الحد الأقصى 3 تسجيلات — احذف واحداً أولاً' : 'Max 3 clips — delete one first');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        if (blob.size > 200_000) {
          setVoiceMsg(lang === 'ar' ? 'التسجيل طويل! سجّل جملة قصيرة (2–3 ثوانٍ)' : 'Clip too long — keep it 2–3 seconds!');
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = String(reader.result || '');
          addCustomVoice({
            id: `v_${Date.now()}`,
            label: lang === 'ar' ? `تشجيع ${progress.customVoices.length + 1}` : `Cheer #${progress.customVoices.length + 1}`,
            dataUrl,
            createdAt: Date.now(),
          });
          setVoiceMsg(lang === 'ar' ? '✅ تم حفظ صوتك!' : '✅ Voice clip saved!');
        };
        reader.readAsDataURL(blob);
      };
      mediaRecRef.current = rec;
      rec.start();
      setRecording(true);
      window.setTimeout(() => {
        if (mediaRecRef.current && mediaRecRef.current.state === 'recording') {
          mediaRecRef.current.stop();
          setRecording(false);
        }
      }, 3500);
    } catch {
      setVoiceMsg(lang === 'ar' ? 'تعذر الوصول للميكروفون' : 'Microphone permission denied');
    }
  };

  const stopRecording = () => {
    if (mediaRecRef.current && mediaRecRef.current.state === 'recording') {
      mediaRecRef.current.stop();
    }
    setRecording(false);
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arabic-heroes-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg(lang === 'ar' ? '✅ تم تحميل النسخة الاحتياطية' : '✅ Backup downloaded');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importProgressData(String(reader.result || ''));
      setBackupMsg(
        ok
          ? lang === 'ar'
            ? '✅ تم استرجاع البيانات بنجاح!'
            : '✅ Progress restored!'
          : lang === 'ar'
          ? 'ملف غير صالح'
          : 'Invalid backup file'
      );
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4">
      {/* Hero Stats Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-mint-500 p-5 text-white shadow-card">
        <div className="flex items-center gap-3.5">
          <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${avatar.bg} text-4xl border-2 border-white shadow-md`}>
            {avatar.emoji}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl sm:text-2xl font-black">{firstName}</h1>
            <p className="text-xs font-bold text-white/90">
              {lang === 'ar'
                ? `المستوى ${levelInfo.level} • ${levelInfo.rank.ar}`
                : `Level ${levelInfo.level} • ${levelInfo.rank.en}`}
            </p>
            <div className="mt-2 h-2 rounded-full bg-white/25 overflow-hidden max-w-xs">
              <div className="h-full bg-sunny-300 rounded-full" style={{ width: `${levelInfo.progressPct}%` }} />
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          <div className="rounded-2xl bg-white/15 py-2">
            <div className="text-lg font-black flex items-center justify-center gap-1">
              <Star className="h-4 w-4 fill-sunny-300 text-sunny-300" />
              {progress.stars}
            </div>
            <div className="text-[10px] font-bold text-white/80">{lang === 'ar' ? 'نجوم' : 'Stars'}</div>
          </div>
          <div className="rounded-2xl bg-white/15 py-2">
            <div className="text-lg font-black flex items-center justify-center gap-1">
              <Coins className="h-4 w-4 text-sunny-300" />
              {progress.coins}
            </div>
            <div className="text-[10px] font-bold text-white/80">{lang === 'ar' ? 'عملات' : 'Coins'}</div>
          </div>
          <div className="rounded-2xl bg-white/15 py-2">
            <div className="text-lg font-black flex items-center justify-center gap-1">
              <Flame className="h-4 w-4 fill-coral-300 text-coral-300" />
              {progress.streakDays}
            </div>
            <div className="text-[10px] font-bold text-white/80">{lang === 'ar' ? 'أيام' : 'Streak'}</div>
          </div>
          <div className="rounded-2xl bg-white/15 py-2">
            <div className="text-lg font-black flex items-center justify-center gap-1">
              <Timer className="h-4 w-4 text-skyfun-300" />
              {progress.bestSpeedScore}
            </div>
            <div className="text-[10px] font-bold text-white/80">{lang === 'ar' ? '60 ث' : '60s Best'}</div>
          </div>
        </div>
      </section>

      {/* Avatar Shop */}
      <section className="hero-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-slate-900">
            {lang === 'ar' ? 'متجر الأبطال 🎁' : 'Hero Avatar Shop 🎁'}
          </h2>
          <span className="text-xs font-extrabold text-amber-600">🪙 {progress.coins}</span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {AVATARS.map((av) => {
            const owned = progress.ownedAvatars.includes(av.id);
            const active = progress.activeAvatar === av.id;
            const canBuy = progress.coins >= av.cost;
            return (
              <button
                key={av.id}
                type="button"
                disabled={!owned && !canBuy}
                onClick={() => {
                  playTapSound(sound);
                  buyOrEquipAvatar(av.id);
                }}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 p-2 text-center transition active:scale-95 ${
                  active
                    ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200'
                    : owned
                    ? 'border-slate-200 bg-white'
                    : canBuy
                    ? 'border-sunny-300 bg-sunny-50'
                    : 'border-slate-100 bg-slate-50 opacity-55'
                }`}
              >
                <span className="text-3xl leading-none">{av.emoji}</span>
                <span className="mt-1 text-[10px] font-extrabold text-slate-700 leading-tight truncate w-full">
                  {active ? '✓' : owned ? (lang === 'ar' ? 'اختر' : 'Use') : `🪙${av.cost}`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Parent Custom Voice Recorder */}
      <section className="hero-card p-4 space-y-3">
        <div>
          <h2 className="text-base font-black text-slate-900">
            {lang === 'ar' ? 'صوت بابا وماما للتشجيع 🎙️' : 'Parent Cheer Voice Recorder 🎙️'}
          </h2>
          <p className="text-xs font-semibold text-slate-500">
            {lang === 'ar'
              ? 'سجّل لحد 3 مقاطع قصيرة (2–3 ثوانٍ) هتشتغل تلقائياً مع إجابات أحمد الصح!'
              : 'Record up to 3 short clips (2–3s) that play when Ahmed answers right!'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!recording ? (
            <button type="button" onClick={startRecording} className="btn-primary px-4 py-2.5 text-sm">
              <Mic className="h-4 w-4" />
              {lang === 'ar' ? 'ابدأ التسجيل' : 'Record Cheer'}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="btn-chunky bg-coral-500 text-white border-b-4 border-coral-600 px-4 py-2.5 text-sm animate-pulse"
            >
              <Square className="h-4 w-4 fill-white" />
              {lang === 'ar' ? 'إيقاف وحفظ' : 'Stop & Save'}
            </button>
          )}
          {voiceMsg && <span className="text-xs font-bold text-brand-700">{voiceMsg}</span>}
        </div>

        {(progress.customVoices?.length ?? 0) > 0 && (
          <div className="space-y-2">
            {progress.customVoices.map((v) => (
              <div key={v.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2 border border-slate-200">
                <span className="text-xs font-extrabold text-slate-700">🎙️ {v.label}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => playCustomClip(v.dataUrl)}
                    className="rounded-xl bg-brand-100 p-1.5 text-brand-700"
                  >
                    <Play className="h-3.5 w-3.5 fill-brand-700" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCustomVoice(v.id)}
                    className="rounded-xl bg-coral-50 p-1.5 text-coral-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Parent Mini Report */}
      <section className="hero-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-slate-900">
            {lang === 'ar' ? 'تقرير ولي الأمر 📊' : 'Parent Mini Report 📊'}
          </h2>
          <span className="text-xs font-extrabold text-brand-700">
            {lang === 'ar' ? `الدقة: ${overallAcc}%` : `Accuracy: ${overallAcc}%`}
          </span>
        </div>

        {practicedTopics.length === 0 ? (
          <p className="text-xs font-semibold text-slate-500">
            {lang === 'ar' ? 'ابدأ اللعب ليظهر تقرير المهارات هنا!' : 'Play a few levels to see the skill report!'}
          </p>
        ) : (
          <div className="space-y-2.5">
            {strongest.length > 0 && (
              <div>
                <div className="text-[11px] font-extrabold text-brand-700 mb-1">
                  {lang === 'ar' ? '🌟 أقوى المهارات' : '🌟 Top Strengths'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {strongest.map((t) => (
                    <span key={t.id} className="rounded-full bg-brand-50 border border-brand-200 px-3 py-1 text-xs font-extrabold text-brand-800">
                      {t.meta.worldEmoji} {t.meta.shortTitle[lang]} ({t.acc}%)
                    </span>
                  ))}
                </div>
              </div>
            )}
            {needsFocus && (
              <div className="rounded-2xl bg-sunny-50 border border-sunny-200 p-2.5 text-xs font-bold text-amber-800 flex items-center justify-between gap-2">
                <span>
                  {lang === 'ar'
                    ? `💡 يحتاج تدريب إضافي: ${needsFocus.meta.title.ar} (${needsFocus.acc}%)`
                    : `💡 Focus next: ${needsFocus.meta.title.en} (${needsFocus.acc}%)`}
                </span>
                <Link href={`/levels?topic=${needsFocus.id}`} className="underline font-black shrink-0">
                  {lang === 'ar' ? 'تدرّب' : 'Play'}
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Mistake Review Bank */}
        {pendingMistakes.length > 0 && (
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700">
              {lang === 'ar'
                ? `📝 بنك الأخطاء للمراجعة (${pendingMistakes.length})`
                : `📝 Mistake Review (${pendingMistakes.length})`}
            </span>
            <Link href="/practice?mode=review&topic=mixed" className="btn-sunny px-3 py-1.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" />
              {lang === 'ar' ? 'راجع' : 'Review'}
            </Link>
          </div>
        )}
      </section>

      {/* Badges */}
      <section className="hero-card p-4 space-y-3">
        <h2 className="text-base font-black text-slate-900 flex items-center gap-1.5">
          <Award className="h-5 w-5 text-sunny-500" />
          {lang === 'ar'
            ? `الأوسمة (${progress.unlockedBadges.length}/${BADGES.length})`
            : `Badges (${progress.unlockedBadges.length}/${BADGES.length})`}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {BADGES.map((b) => {
            const unlocked = progress.unlockedBadges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`rounded-2xl border p-2.5 text-center ${
                  unlocked ? 'border-sunny-300 bg-sunny-50' : 'border-slate-100 bg-slate-50 opacity-50'
                }`}
              >
                <div className="text-2xl">{b.emoji}</div>
                <div className="text-xs font-black text-slate-800 mt-1">{b.title[lang]}</div>
                <div className="text-[10px] font-semibold text-slate-500 leading-tight mt-0.5">{b.description[lang]}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Child Name + Backup / Restore */}
      <section className="hero-card p-4 space-y-3">
        <h2 className="text-base font-black text-slate-900">
          {lang === 'ar' ? 'الإعدادات والنسخ الاحتياطي ⚙️' : 'Settings & Backup ⚙️'}
        </h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder={lang === 'ar' ? 'اسم الطفل' : 'Child name'}
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-800"
          />
          <button
            type="button"
            onClick={() => setChildName(nameInput)}
            className="btn-primary px-4 py-2 text-sm"
          >
            {lang === 'ar' ? 'حفظ' : 'Save'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportBackup} className="btn-soft px-3.5 py-2 text-xs">
            <Download className="h-4 w-4" />
            {lang === 'ar' ? 'تصدير نسخة JSON' : 'Export Backup'}
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} className="btn-soft px-3.5 py-2 text-xs">
            <Upload className="h-4 w-4" />
            {lang === 'ar' ? 'استرجاع نسخة' : 'Restore Backup'}
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
          <button
            type="button"
            onClick={() => {
              if (window.confirm(lang === 'ar' ? 'هل تريد مسح كل التقدم؟' : 'Reset all progress?')) {
                resetAllProgress();
              }
            }}
            className="btn-chunky bg-coral-50 text-coral-700 border border-coral-200 px-3.5 py-2 text-xs"
          >
            {lang === 'ar' ? 'مسح التقدم' : 'Reset'}
          </button>
        </div>
        {backupMsg && <p className="text-xs font-bold text-brand-700">{backupMsg}</p>}
      </section>
    </div>
  );
}
