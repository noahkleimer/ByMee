// The "For you" feed: which card comes next. Like a video feed it learns from what you do, on the device only:
// wrong answers come back soon, card types you swipe past show up less, and new units open as you get cards right.
import type { Step } from './generator/types';

export interface FeedCard { id: string; unit: number; unitTitle: string; theme: number; step: Step }
export interface FeedState {
  cards: Record<string, { ok: number; bad: number; t: number }>; taste: Record<string, number>;
  saved: string[]; correct: number; today: { day: string; n: number };
}
export const emptyFeed = (): FeedState => ({ cards: {}, taste: {}, saved: [], correct: 0, today: { day: '', n: 0 } });
export const bump = (t: Record<string, number>, k: string, d: number) => ({ ...t, [k]: Math.max(-1, Math.min(1, (t[k] ?? 0) + d)) });

export function nextCard(all: FeedCard[], f: FeedState, shown: string[], pathUnit: number, rand = Math.random): FeedCard {
  const reach = Math.max(pathUnit, Math.floor(f.correct / 8));
  // Cool-downs scale with the number of open cards, so the feed does not circle through the same few.
  const pool = all.filter(c => c.unit <= reach + 2).length;
  const recent = new Set(shown.slice(-Math.max(10, Math.floor(pool * .6)))), justNow = new Set(shown.slice(-9));
  const lastType = all.find(c => c.id === shown[shown.length - 1])?.step.type;
  let best: FeedCard | null = null, bestScore = -Infinity;
  for (const c of all) {
    const st = f.cards[c.id]; const wrong = !!st && st.bad > st.ok; const concept = c.step.type === 'concept';
    if (c.unit > reach + 2 || (wrong ? justNow : recent).has(c.id)) continue;
    let score = rand() * 1.2 + (f.taste[c.step.type] ?? 0) * .6 + (c.unit === reach ? .8 : c.unit < reach ? .35 : c.unit === reach + 1 ? .1 : -.3);
    if (wrong) score += 1.1 - Math.min(st.bad, 4) * .2;
    else if (!st) score += .6;
    else score -= Math.min(st.ok, 3) * .7;
    if (concept) score += !shown.includes(c.id) && c.unit === reach ? .3 : -.8;
    if (c.step.type === lastType) score -= concept ? 3 : .45;
    if (score > bestScore) { best = c; bestScore = score; }
  }
  return best ?? all[Math.floor(rand() * all.length)];
}
