# Arabic Heroes | أبطال العربية

Mobile-first, offline-capable PWA Arabic learning adventure for kids — built with **Next.js 16**, **React 19**, **Tailwind CSS**, and **TypeScript**, deployed via **GitHub Actions** to **GitHub Pages**.

## Features
- **16 Game Worlds × 50 Levels (800 Levels):** Letter Sounds, Letter Shapes (4 forms), Harakat (Short Vowels), Madd (Long Vowels), Tanween, Shadda, Missing Letter, Word Builder, Picture & Word, Connect Letters, Syllables, Sun & Moon Letters, Opposites, Read & Match, Build a Sentence, and Arabic Numbers 1–100.
- **Interactive Alphabet Board (`/alphabet`):** Tap any letter to hear its pronunciation and harakat sounds, view its 4 connected forms, dots, and non-joining status, plus play the **Mystery Letter** game.
- **Letter Tracing Pad (`/trace`):** Touch-friendly canvas for all 28 Arabic letters with harakat option, color pens, undo/clear, and instant audio.
- **Distraction-Free Gameplay:** Full-width focus mode hides header & bottom nav during play, keeps the screen awake with Wake Lock API, cheers **Ahmed** / **أحمد** synchronously with balloons & sound, and supports Parent Custom Voice clips.
- **Daily Quests, 60s Rush, Avatar Shop & Parent Report:** Track progress offline, claim daily treasure chests, record up to 3 Baba/Mama voice clips, view strongest/focus skills, and backup/restore progress JSON.
- **Offline Ready PWA:** Auto-generated service worker precaches every route and asset for instant offline play.

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run typecheck
npm run build
```
