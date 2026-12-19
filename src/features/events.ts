/** Event config (D13). To add an event: append an object here and drop art in /public/assets/events/<id>/. */
export interface EventConfig { id: string; name: string; start: string; end: string; colors: [string, string]; rewards: string; banner: string }
export const events: EventConfig[] = [
  { id: 'winter-lights', name: 'Winter lights', start: '2026-12-15', end: '2026-12-31', colors: ['#3B82F6', '#8B7CFF'], rewards: 'One gift each day', banner: '/assets/events/winter-lights/banner.svg' },
];
export const activeEvent = (now = new Date()) => events.find(e => now >= new Date(e.start + 'T00:00:00') && now < new Date(new Date(e.end + 'T00:00:00').getTime() + 864e5)) ?? null;
export const eventDays = (e: EventConfig) => Math.round((new Date(e.end).getTime() - new Date(e.start).getTime()) / 864e5) + 1;
export const eventDayIndex = (e: EventConfig, now = new Date()) => Math.floor((new Date(now.toDateString()).getTime() - new Date(e.start + 'T00:00:00').getTime()) / 864e5);
