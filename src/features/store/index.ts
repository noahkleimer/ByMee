import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Unit, LearnerProfile, Step } from '../generator/types';
import { dayKey } from '../../lib/util';

export const ENERGY_MAX = 5, ENERGY_REFILL_MS = 20 * 60 * 1000;
export type Mistake = { id: string; step: Step; given: string; at: number };
export type Reward = { kind: 'gem' | 'xp' | 'freeze'; amount: number };
export type Toast = { id: number; kind: 'success' | 'info' | 'warning' | 'error' | 'reward'; text: string };

interface State {
  user: { name: string; guest: boolean; joined: number } | null;
  theme: 'light' | 'dark' | 'system'; motion: 'system' | 'on' | 'off'; speech: boolean; sound: boolean; bo: boolean;
  topic: string; profile: Partial<LearnerProfile>; onboarded: boolean;
  path: Unit[]; stars: Record<string, number>; seen: Record<string, number>; mistakes: Mistake[];
  xp: number; gems: number; energy: { v: number; ts: number }; superOn: boolean;
  streak: { count: number; last: string; freezes: number; best: number };
  days: Record<string, number>; daily: { day: string; nodes: number; xp: number; correct: number; claimed: string[] };
  weekNodes: number; week: string; eventClaims: string[]; owned: string[]; equipped: string | null; achievements: string[]; accuracy: number[];
  toasts: Toast[]; pendingChest: null | { reason: string; rewards: Reward[] };
  // actions
  signIn: (name: string, guest?: boolean) => void; signOut: () => void;
  set: (p: Partial<State>) => void;
  setPath: (topic: string, path: Unit[], profile: Partial<LearnerProfile>) => void;
  currentEnergy: () => number; spendEnergy: () => boolean;
  completeNode: (id: string, accuracy: number, xpGain: number) => { stars: number; streakGrew: boolean };
  addMistake: (m: Mistake) => void; removeMistake: (id: string) => void; markSeen: (q: string) => void;
  addXp: (n: number) => void; addGems: (n: number) => void; addCorrect: () => void;
  claimQuest: (id: string, gems: number) => void; buy: (id: string, price: number) => boolean; claimChest: () => void;
  openChest: (reason: string) => void;
  unitChests: string[]; openUnitChest: (unitId: string, title: string) => void;
  toast: (kind: Toast['kind'], text: string) => void; dismissToast: (id: number) => void;
}
let tid = 1;
const weighted = (): Reward[] => {
  const r = Math.random();
  const gem = 5 + Math.floor(Math.random() * 11), xp = 10 + Math.floor(Math.random() * 21);
  return r < .2 ? [{ kind: 'gem', amount: gem }, { kind: 'xp', amount: xp }, { kind: 'freeze', amount: 1 }] : [{ kind: 'gem', amount: gem }, { kind: 'xp', amount: xp }];
};
export const weekKey = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d); };
const freshDaily = () => ({ day: dayKey(), nodes: 0, xp: 0, correct: 0, claimed: [] as string[] });
const daysBetween = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 864e5);

export const useStore = create<State>()(persist((set, get) => ({
  user: null, theme: 'dark', motion: 'system', speech: true, sound: false, bo: true,
  topic: '', profile: {}, onboarded: false, path: [], stars: {}, seen: {}, mistakes: [],
  xp: 0, gems: 25, energy: { v: ENERGY_MAX, ts: Date.now() }, superOn: false,
  streak: { count: 0, last: '', freezes: 0, best: 0 }, days: {}, daily: freshDaily(), weekNodes: 0, week: '',
  eventClaims: [], owned: [], equipped: null, achievements: [], accuracy: [], toasts: [], pendingChest: null, unitChests: [],

  signIn: (name, guest = false) => set({ user: { name, guest, joined: get().user?.joined ?? Date.now() } }),
  signOut: () => set({ user: null }),
  set: p => set(p as any),
  setPath: (topic, path, profile) => set({ topic, path, profile, onboarded: true }),

  // ByMe is free: no energy limit, lessons never cost anything.
  currentEnergy: () => {
    return ENERGY_MAX;
    const { v, ts } = get().energy; if (v >= ENERGY_MAX) return ENERGY_MAX;
    return Math.min(ENERGY_MAX, v + Math.floor((Date.now() - ts) / ENERGY_REFILL_MS));
  },
  spendEnergy: () => {
    return true;
    const cur = get().currentEnergy(); if (cur < 1) return false;
    const { v, ts } = get().energy;
    const gained = v >= ENERGY_MAX ? 0 : Math.floor((Date.now() - ts) / ENERGY_REFILL_MS);
    const newTs = cur >= ENERGY_MAX ? Date.now() : (v >= ENERGY_MAX ? Date.now() : ts + gained * ENERGY_REFILL_MS);
    set({ energy: { v: cur - 1, ts: newTs } }); return true;
  },
  completeNode: (id, accuracy, xpGain) => {
    const s = get(); const today = dayKey();
    const daily = s.daily.day === today ? s.daily : freshDaily();
    const stars = accuracy >= 1 ? 3 : accuracy >= .8 ? 2 : 1;
    let { count, last, freezes, best } = s.streak; let grew = false;
    if (last !== today) {
      const gap = last ? daysBetween(last, today) : 1;
      if (!last || gap === 1) count += 1;
      else if (gap === 2 && freezes > 0) { count += 1; freezes -= 1; }
      else count = 1;
      grew = true; last = today; best = Math.max(best, count);
    }
    const ach = new Set(s.achievements); ach.add('first-node'); if (stars === 3) ach.add('perfect'); if (count >= 3) ach.add('streak-3'); if (count >= 7) ach.add('streak-7');
    set({
      stars: { ...s.stars, [id]: Math.max(s.stars[id] ?? 0, stars) }, xp: s.xp + xpGain,
      daily: { ...daily, nodes: daily.nodes + 1, xp: daily.xp + xpGain }, weekNodes: (s.week === weekKey() ? s.weekNodes : 0) + 1, week: weekKey(),
      days: { ...s.days, [today]: (s.days[today] ?? 0) + 1 }, streak: { count, last, freezes, best },
      accuracy: [...s.accuracy, Math.round(accuracy * 100)].slice(-12), achievements: [...ach],
    });
    if (grew && count > 0 && count % 5 === 0) get().openChest(`${count}-day streak`);
    return { stars, streakGrew: grew };
  },
  addMistake: m => set(s => ({ mistakes: [m, ...s.mistakes.filter(x => x.id !== m.id)].slice(0, 50) })),
  removeMistake: id => set(s => ({ mistakes: s.mistakes.filter(m => m.id !== id) })),
  markSeen: q => set(s => ({ seen: { ...s.seen, [q]: Date.now() } })),
  addXp: n => set(s => ({ xp: s.xp + n })), addGems: n => set(s => ({ gems: s.gems + n })),
  addCorrect: () => set(s => ({ daily: { ...(s.daily.day === dayKey() ? s.daily : freshDaily()), correct: (s.daily.day === dayKey() ? s.daily.correct : 0) + 1 } })),
  claimQuest: (id, gems) => set(s => {
    const d = s.daily.day === dayKey() ? s.daily : freshDaily();
    const claimed = [...d.claimed, id];
    return { gems: s.gems + gems, daily: { ...d, claimed } };
  }),
  buy: (id, price) => { const s = get(); if (s.gems < price || s.owned.includes(id)) return false; set({ gems: s.gems - price, owned: [...s.owned, id], equipped: id }); return true; },
  openChest: reason => set({ pendingChest: { reason, rewards: weighted() } }),
  openUnitChest: (unitId, title) => { if (get().unitChests.includes(unitId)) return; set(s => ({ unitChests: [...s.unitChests, unitId] })); get().openChest(`${title} complete`); },
  claimChest: () => { const c = get().pendingChest; if (!c) return; set(s => {
    let { gems, xp } = s; const st = { ...s.streak };
    c.rewards.forEach(r => { if (r.kind === 'gem') gems += r.amount; if (r.kind === 'xp') xp += r.amount; if (r.kind === 'freeze') st.freezes += 1; });
    return { gems, xp, streak: st, pendingChest: null };
  }); },
  toast: (kind, text) => { const id = tid++; set(s => ({ toasts: [...s.toasts.slice(-2), { id, kind, text }] })); setTimeout(() => get().dismissToast(id), kind === 'reward' ? 6000 : 4000); },
  dismissToast: id => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),
}), {
  name: 'byme-v2',
  partialize: s => { const { toasts, pendingChest, ...rest } = s as any; return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== 'function')); },
}));
