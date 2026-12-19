import { TopicId } from './types';

export interface AvatarDef {
  id: string;
  emoji: string;
  name: { ar: string; en: string };
  cost: number;
  bg: string;
}

export const AVATARS: AvatarDef[] = [
  { id: 'lion', emoji: '🦁', name: { ar: 'أسد الشجاع', en: 'Brave Lion' }, cost: 0, bg: 'from-amber-400 to-orange-500' },
  { id: 'falcon', emoji: '🦅', name: { ar: 'صقر العرب', en: 'Desert Falcon' }, cost: 30, bg: 'from-emerald-400 to-teal-600' },
  { id: 'camel', emoji: '🐪', name: { ar: 'جمل الصحراء', en: 'Golden Camel' }, cost: 40, bg: 'from-yellow-400 to-amber-500' },
  { id: 'cat', emoji: '🐱', name: { ar: 'قطوط الذكي', en: 'Clever Cat' }, cost: 50, bg: 'from-sky-400 to-blue-500' },
  { id: 'owl', emoji: '🦉', name: { ar: 'بومة الحكمة', en: 'Wise Owl' }, cost: 65, bg: 'from-violet-400 to-purple-600' },
  { id: 'rocket', emoji: '🚀', name: { ar: 'صاروخ أحمد', en: 'Ahmed Rocket' }, cost: 80, bg: 'from-rose-400 to-pink-600' },
  { id: 'panda', emoji: '🐼', name: { ar: 'باندا البطل', en: 'Hero Panda' }, cost: 100, bg: 'from-slate-500 to-emerald-600' },
  { id: 'dino', emoji: '🦕', name: { ar: 'دينو اللطيف', en: 'Friendly Dino' }, cost: 120, bg: 'from-lime-400 to-green-600' },
  { id: 'dolphin', emoji: '🐬', name: { ar: 'دولفين البحر', en: 'Ocean Dolphin' }, cost: 140, bg: 'from-cyan-400 to-sky-600' },
  { id: 'knight', emoji: '🤴', name: { ar: 'أمير الكلمات', en: 'Word Prince' }, cost: 180, bg: 'from-amber-500 to-yellow-400' },
  { id: 'starhero', emoji: '🌟', name: { ar: 'نجم الفصحى', en: 'Arabic Star' }, cost: 220, bg: 'from-fuchsia-500 to-indigo-500' },
  { id: 'trophy', emoji: '👑', name: { ar: 'تاج القراءة', en: 'Reading Crown' }, cost: 300, bg: 'from-amber-400 to-emerald-500' },
];

export const HERO_RANKS = [
  { minLevel: 1, title: { ar: 'مستكشف الحروف', en: 'Letter Explorer' } },
  { minLevel: 3, title: { ar: 'قارئ صغير', en: 'Young Reader' } },
  { minLevel: 6, title: { ar: 'بطل الكلمات', en: 'Word Hero' } },
  { minLevel: 10, title: { ar: 'فارس الفصحى', en: 'Arabic Knight' } },
  { minLevel: 15, title: { ar: 'أمير القراءة', en: 'Reading Prince' } },
  { minLevel: 22, title: { ar: 'أسطورة العربية', en: 'Arabic Legend' } },
];

export function getPlayerLevelFromXp(xp: number): {
  level: number;
  currentXp: number;
  nextLevelXp: number;
  progressPct: number;
  rank: { ar: string; en: string };
} {
  const level = Math.floor(Math.sqrt(Math.max(0, xp) / 45)) + 1;
  const startXp = (level - 1) * (level - 1) * 45;
  const nextLevelXp = level * level * 45;
  const currentXp = xp - startXp;
  const span = Math.max(1, nextLevelXp - startXp);
  const progressPct = Math.min(100, Math.round((currentXp / span) * 100));
  let rank = HERO_RANKS[0].title;
  for (const r of HERO_RANKS) {
    if (level >= r.minLevel) rank = r.title;
  }
  return { level, currentXp, nextLevelXp: span, progressPct, rank };
}

export function getGameLevelTier(gl: number): {
  level: 1 | 2 | 3 | 4 | 5;
  label: { ar: string; en: string };
  emoji: string;
} {
  if (gl <= 10) return { level: 1, label: { ar: 'بداية سهلة', en: 'Easy Start' }, emoji: '🌱' };
  if (gl <= 20) return { level: 2, label: { ar: 'مكتشف', en: 'Explorer' }, emoji: '⭐' };
  if (gl <= 30) return { level: 3, label: { ar: 'بطل', en: 'Hero' }, emoji: '🔥' };
  if (gl <= 40) return { level: 4, label: { ar: 'متقدم', en: 'Advanced' }, emoji: '🚀' };
  return { level: 5, label: { ar: 'أسطورة', en: 'Legend' }, emoji: '👑' };
}

export function getQuestionsPerGameLevel(gl: number): number {
  if (gl <= 5) return 5;
  if (gl <= 15) return 6;
  if (gl <= 30) return 7;
  return 8;
}

export function getStarsForAccuracy(accuracy: number): number {
  if (accuracy >= 90) return 3;
  if (accuracy >= 70) return 2;
  if (accuracy >= 45) return 1;
  return 0;
}

export function getCoinsForLevelComplete(stars: number, gl: number): number {
  return 10 + stars * 8 + Math.min(20, Math.floor(gl / 5) * 2);
}

export function getWorldTotalStars(
  worldLevels: Partial<Record<Exclude<TopicId, 'mixed'>, Record<number, { stars: number }>>>,
  topic: Exclude<TopicId, 'mixed'>
): { stars: number; completed: number; highestUnlocked: number } {
  const map = worldLevels[topic] || {};
  let stars = 0;
  let completed = 0;
  let maxCompleted = 0;
  for (const [k, v] of Object.entries(map)) {
    const num = Number(k);
    if (v && v.stars > 0) {
      stars += v.stars;
      completed++;
      if (num > maxCompleted) maxCompleted = num;
    }
  }
  return {
    stars,
    completed,
    highestUnlocked: Math.min(50, maxCompleted + 1),
  };
}
