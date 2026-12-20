'use client';

import {
  ArrowLeftRight,
  Blocks,
  BookOpen,
  Eye,
  Feather,
  GitBranch,
  Hash,
  Image,
  Link2,
  MessageSquare,
  Music,
  Puzzle,
  Scissors,
  Shapes,
  Shuffle,
  Sparkles,
  SunMoon,
  Users,
  Volume2,
  Wand2,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Shuffle,
  Volume2,
  Shapes,
  Eye,
  Feather,
  GitBranch,
  Users,
  Music,
  Sparkles,
  Wand2,
  Zap,
  Image,
  Puzzle,
  Blocks,
  Link2,
  Scissors,
  SunMoon,
  ArrowLeftRight,
  BookOpen,
  MessageSquare,
  Hash,
};

export function TopicIcon({ name, className = 'h-5 w-5' }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] || Sparkles;
  return <Icon className={className} />;
}
