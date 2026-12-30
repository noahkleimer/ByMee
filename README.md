# ByMe

Gamified coding-learning website. React 18 + TypeScript + Vite + Framer Motion + Zustand. Dark theme is the default (Light / System in Settings).

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build to dist/
npm run assets     # regenerate SVG brand/mascot/icon assets in public/assets
```
Routes: `/` landing, `/auth`, `/onboarding`, `/learn`, `/lesson/:id`, `/results`, `/review`, `/quests`, `/profile`, `/shop`, `/super`, `/events`, `/settings`, `/dev/components`.

## Deploy (Netlify)
`netlify.toml` is included: build `npm run build`, publish `dist`, SPA redirect to `index.html`. Connect the repo in Netlify (or drag `dist/`) and set your site name/URL there.

## What is real and what is a stub
- **Lessons are static files, one per lesson**, in `public/lessons/<topic>/<id>.json` plus `index.json` per topic (path). Netlify serves them; there is no server. Included: Swift (60 levels) and Rust (30 levels). Edit or add them in `content/build-lessons.mjs`, then `node content/build-lessons.mjs`. Set `VITE_GENERATOR_URL` to use your own generation service instead (`POST /path`, `POST /node`). Step shapes: `src/features/generator/types.ts`; every step passes `validator.ts`.
- **Auth** is local-only (Google/GitHub/email buttons are demo sign-ins). **Super** is a demo toggle; no Stripe. **Code sandbox** is not connected: write/project steps are checked by rules (regex) from the generator.
- Progress persists in `localStorage` (`byme-v1`). Energy is computed from a stored timestamp (no background timer).

## Design system
Tokens: `src/theme/tokens.css` (`--bm-*`, dark via `data-theme="dark"`). Motion tokens: `src/motion/motion.ts`; keyframes `src/motion/keyframes.css` (`bm-*`); variants `src/motion/variants.ts`.
Reduced motion: OS setting or Settings → Reduce motion (System/On/Off) → `data-motion` attribute + `MotionConfig`; loops, confetti, rays, blobs and parallax are removed.
- Add an event: append to `src/features/events.ts`, art in `public/assets/events/<id>/`.
- Add a unit theme: `unitThemes` in `src/lib/util.ts`.
- Change the logo: `src/brand/Logo.tsx`, then `npm run assets` and `node scripts/rasterize.mjs` (needs Playwright) for PNGs.
- Mascot Bo: `src/brand/Bo.tsx` (9 states).
- Ranges in the spec resolved to the middle value (e.g. word stagger 50 ms, typewriter 20 ms).

## Known gaps vs. the spec
Illustrations are simple generated placeholders; hero photo/WebP backgrounds, Lottie logo export, sound effects, tilt cards, cursor trail, aurora, pull-to-refresh, long-press preview and the 4-width responsive audit/Lighthouse report are not done. Bug-step wavy underline appears only after a wrong answer (so it doesn't leak the answer). Wordmark in exported SVG lockups uses `<text>` (needs the font installed). Domain: not chosen.

## The "For you" feed

`/feed` is the home screen once you are set up (and one tap from the landing page, no questions first). Every exercise plays like a short video: the teacher cracks a joke, the question and code appear, you answer, the teacher reacts and explains. Comedy skits sit between exercises. Swipe, scroll or use the arrow keys.

- `src/features/feed.ts` picks the next card on the device: wrong answers return, types you flick past show up less, types you like show up more, later units open as you answer correctly.
- Five answered cards count as a practice day for the streak. A chest drops every 4 to 8 right answers. The heart or a double tap likes a clip (kept under "Liked"), one tap pauses. Likes stay on the device; there are no public like counts.
- Jokes and skits: `src/features/feedHumor.ts`. Silly extra exercises: `content/feed-extras.mjs`. Swipe physics: `src/components/Pager.tsx`.
- The cards come from `public/lessons/<course>/feed.json`, written by `content/build-lessons.mjs`. No video files are involved.

## Reminders and momentum

- `src/features/retention/model.ts` estimates on the device how likely you are to come back tomorrow (open source of the app, levels, mistakes, streak, app errors) and plans at most one reminder a day, three days in a row, then stops.
- Android app: local notifications, also when the app is closed. Website: only while ByMe is open in a tab (a closed website would need a push server).
- Not collected: Wi-Fi networks, ringer mode, location. Nothing is sent anywhere.
- Daily XP goal, 10-minute double-XP window (after a flawless level or a chest) and a weekly league based only on your own XP.
