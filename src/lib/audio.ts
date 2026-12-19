import { Lang } from './types';

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainValue = 0.14,
  startOffset = 0,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainValue, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function getFirstName(fullName?: string, lang?: Lang): string {
  const raw = (fullName || '').trim().split(/\s+/)[0] || '';
  if (!raw || /^(أحمد|احمد|ahmed)$/i.test(raw)) {
    return lang === 'en' ? 'Ahmed' : 'أحمد';
  }
  return raw;
}

export function pickCheerPhrase(lang: Lang, childName?: string): string {
  const name = getFirstName(childName, lang);
  const ar = [
    `شاطر يا ${name}! 🎉`,
    `برافو عليك يا ${name}! 🌟`,
    `ممتاز يا بطل العربية ${name}! 🚀`,
    `رائع جداً يا ${name}! 👏`,
    `أحسنت يا ${name}! ⭐`,
    `عاش يا بطل ${name}! 🏆`,
  ];
  const en = [
    `Awesome job, ${name}! 🎉`,
    `Way to go, ${name}! 🌟`,
    `Arabic hero ${name}! 🚀`,
    `Brilliant, ${name}! 👏`,
    `Super smart, ${name}! ⭐`,
    `High five, ${name}! 🏆`,
  ];
  const list = lang === 'ar' ? ar : en;
  return list[Math.floor(Math.random() * list.length)];
}

export function stripEmojis(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function speakCheer(text: string, lang: Lang) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const clean = stripEmojis(text);
    if (!clean) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
    utter.rate = lang === 'ar' ? 0.96 : 1.02;
    utter.pitch = 1.12;
    utter.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) =>
      lang === 'ar' ? v.lang.toLowerCase().startsWith('ar') : v.lang.toLowerCase().startsWith('en')
    );
    if (match) utter.voice = match;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech failures gracefully
  }
}

export function speakArabic(text: string, rate = 0.85) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const clean = stripEmojis(text);
    if (!clean) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'ar-SA';
    utter.rate = rate;
    utter.pitch = 1.05;
    utter.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const arVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar-eg')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (arVoice) utter.voice = arVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech failures gracefully
  }
}

export function playCustomClip(dataUrl: string): boolean {
  if (typeof window === 'undefined' || !dataUrl) return false;
  try {
    const audio = new Audio(dataUrl);
    audio.volume = 1;
    audio.play().catch(() => {});
    return true;
  } catch {
    return false;
  }
}

export function playTapSound(enabled: boolean) {
  if (!enabled) return;
  playTone(540, 0.055, 'triangle', 0.06);
}

export function playCorrectSound(
  enabled: boolean,
  streak = 1,
  lang: Lang = 'en',
  phrase?: string,
  customVoiceUrls?: string[]
) {
  if (!enabled) return;
  // Ascending chime
  const boost = Math.min(streak, 6) * 24;
  playTone(523.25 + boost, 0.14, 'triangle', 0.13, 0);
  playTone(659.25 + boost, 0.16, 'triangle', 0.13, 0.07);
  playTone(783.99 + boost, 0.24, 'sine', 0.14, 0.14);

  // If parent recorded a custom voice clip, play it; else synchronous cheer speech!
  if (customVoiceUrls && customVoiceUrls.length > 0 && Math.random() < 0.7) {
    const clip = customVoiceUrls[Math.floor(Math.random() * customVoiceUrls.length)];
    if (playCustomClip(clip)) return;
  }
  if (phrase) {
    speakCheer(phrase, lang);
  }
}

export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  playTone(290, 0.16, 'sine', 0.11, 0, 220);
  playTone(230, 0.22, 'sine', 0.11, 0.1, 180);
}

export function playCelebrateSound(
  enabled: boolean,
  lang: Lang = 'en',
  childName?: string,
  customVoiceUrls?: string[]
) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => playTone(n, 0.22, 'triangle', 0.13, i * 0.09));
  if (customVoiceUrls && customVoiceUrls.length > 0) {
    const clip = customVoiceUrls[Math.floor(Math.random() * customVoiceUrls.length)];
    if (playCustomClip(clip)) return;
  }
  const name = getFirstName(childName, lang);
  speakCheer(lang === 'ar' ? `يا بطل يا ${name}! أحسنت!` : `Amazing job, ${name}! Level complete!`, lang);
}
