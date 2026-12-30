// On-device retention model: how likely is it that you come back tomorrow, and when and what to remind you of.
// Hand-tuned weights, not trained on anyone's data. Nothing here leaves the device.
import { dayKey } from '../../lib/util';
import type { Unit } from '../generator/types';
import { teacherFor, TEACHERS } from '../../brand/Bo';

export type Via = 'icon' | 'notification' | 'shortcut';
export interface RetentionLog { opens: { at: number; via: Via }[]; hours: number[]; crashes: number[]; reminders: 'ask' | 'on' | 'off'; prob?: { day: string; latest: number; previous?: number }; hintDay?: string }
export const emptyLog = (): RetentionLog => ({ opens: [], hours: [], crashes: [], reminders: 'ask' });

export interface Snapshot {
  ret: RetentionLog; streak: { count: number; last: string; freezes: number };
  days: Record<string, number>; accuracy: number[]; path: Unit[]; stars: Record<string, number>; mistakes: unknown[];
}
const DAY = 864e5;
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

export function returnChance(s: Snapshot, now = new Date()) {
  const week = Array.from({ length: 7 }, (_, i) => s.days[dayKey(addDays(now, -i))] ?? 0);
  const active = week.filter(Boolean).length, lessons = week.reduce((a, b) => a + b, 0);
  const acc = s.accuracy.slice(-5); const errors = acc.length ? 1 - acc.reduce((a, b) => a + b, 0) / acc.length / 100 : 0;
  const away = s.streak.last ? Math.max(0, daysBetween(s.streak.last, dayKey(now))) : 0;
  const since = now.getTime() - 7 * DAY;
  const fromReminder = s.ret.opens.filter(o => o.at > since && o.via !== 'icon').length;
  const crashes = s.ret.crashes.filter(t => t > since).length;
  const parts = [
    { label: `Practised on ${active} of the last 7 days`, w: active * .38 },
    { label: `${lessons} level${lessons === 1 ? '' : 's'} finished this week`, w: Math.min(lessons, 10) * .06 },
    { label: `${s.streak.count}-day streak`, w: Math.min(s.streak.count, 14) * .09 },
    { label: `${Math.round(errors * 100)}% mistakes lately`, w: errors > .35 ? -(errors - .35) * 2.5 : acc.length ? .2 : 0 },
    { label: `${away} day${away === 1 ? '' : 's'} since your last level`, w: -away * .55 },
    { label: `Opened ${fromReminder} time${fromReminder === 1 ? '' : 's'} from a reminder or shortcut`, w: Math.min(fromReminder, 4) * .15 },
    { label: `${crashes} app error${crashes === 1 ? '' : 's'} this week`, w: -Math.min(crashes, 4) * .3 },
  ];
  const x = -.9 + parts.reduce((a, p) => a + p.w, 0);
  return { percent: Math.round(100 / (1 + Math.exp(-x))), factors: parts.filter(p => Math.abs(p.w) >= .05) };
}

/** The hour you usually practise (most frequent of the last 14 levels), kept inside 08:00 to 20:00. */
export function usualHour(hours: number[]) {
  const recent = hours.slice(-14); if (!recent.length) return 19;
  const count = new Map<number, number>(); recent.forEach(h => count.set(h, (count.get(h) ?? 0) + 1));
  const best = [...count].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
  return Math.min(20, Math.max(8, best));
}

/** What matters most to you right now. Picks the pitch for the in-app hint when reminders are off. */
export function topMotivation(s: Snapshot, now = new Date()): { title: string; body: string } | null {
  const today = dayKey(now); const n = s.streak.count;
  const unit = s.path.find(u => u.nodes.some(x => !(x.id in s.stars)));
  const left = unit ? unit.nodes.filter(x => !(x.id in s.stars)).length : 0;
  if (n > 1 && s.streak.last !== today) return { title: `Your ${n}-day streak is still open today`, body: 'Turn reminders on so it does not slip by.' };
  if (unit && left <= 2) return { title: `The ${unit.title} chest is ${left} level${left === 1 ? '' : 's'} away`, body: 'A reminder can bring you back for it.' };
  if (s.mistakes.length >= 3) return { title: `${s.mistakes.length} mistakes are waiting for a second try`, body: 'Get reminded and clear them.' };
  return null;
}

export interface Reminder { at: Date; title: string; body: string }

function message(s: Snapshot, at: Date, last: boolean) {
  const ui = Math.max(0, s.path.findIndex(u => u.nodes.some(n => !(n.id in s.stars))));
  const unit = s.path[ui]; const who = TEACHERS[teacherFor(ui)].name;
  const gap = s.streak.last ? daysBetween(s.streak.last, dayKey(at)) : 99;
  const n = s.streak.count;
  if (last) return { title: `${who}: last reminder for now`, body: 'Your path stays saved. Come back whenever you like.' };
  if (n > 0 && gap === 1) return { title: `${who}: your ${n}-day streak ends at midnight`, body: 'One level or five cards keeps it going.' };
  if (n > 0 && gap === 2 && s.streak.freezes > 0) return { title: `${who}: a freeze saved your streak`, body: `Practise today to keep your ${n} days.` };
  const left = unit ? unit.nodes.filter(x => !(x.id in s.stars)).length : 0;
  if (unit && left > 0 && left <= 2) return { title: `${who}: ${left} level${left === 1 ? '' : 's'} left in ${unit.title}`, body: 'Finish the unit and open its chest.' };
  if (s.mistakes.length) return { title: `${who}: fix ${s.mistakes.length === 1 ? 'one mistake' : `${s.mistakes.length} mistakes`}`, body: 'Your review takes about two minutes.' };
  return { title: `${who}: a short level is ready`, body: unit ? `Next up in ${unit.title}.` : 'Pick up where you stopped.' };
}

/** At most one reminder a day, three days in a row, then silence until you open ByMe again. */
export function planReminders(s: Snapshot, now = new Date()): Reminder[] {
  let hour = usualHour(s.ret.hours);
  if (returnChance(s, now).percent < 40) hour = Math.max(8, hour - 1); // nudge a bit earlier when the habit is weak
  const today = new Date(now); today.setHours(hour, 0, 0, 0);
  const first = s.streak.last === dayKey(now) || today.getTime() < now.getTime() + 5 * 60e3 ? addDays(today, 1) : today;
  return [0, 1, 2].map(i => { const at = addDays(first, i); return { at, ...message(s, at, i === 2) }; });
}
