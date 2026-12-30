// Delivery. Android app: real scheduled notifications, also when ByMe is closed.
// Website: notifications while ByMe is open in a tab or installed window (there is no push server).
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import type { Reminder } from './model';

export const native = Capacitor.isNativePlatform();
export const supported = native || (typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator);
const IDS = [101, 102, 103], TEST_ID = 199;
let timers: number[] = [];

export async function askPermission(): Promise<boolean> {
  if (!supported) return false;
  if (native) return (await LocalNotifications.requestPermissions()).display === 'granted';
  const p = await Notification.requestPermission();
  if (p === 'granted') await navigator.serviceWorker.register('/sw.js');
  return p === 'granted';
}

async function show(r: { title: string; body: string }) {
  if (Notification.permission !== 'granted') return;
  await navigator.serviceWorker.register('/sw.js');
  const reg = await navigator.serviceWorker.ready;
  await reg.showNotification(r.title, { body: r.body, icon: '/assets/brand/apple-touch-icon-180.png', badge: '/assets/brand/favicon-32.png', tag: 'byme-reminder' });
}

export async function cancelAll() {
  timers.forEach(clearTimeout); timers = [];
  if (native) await LocalNotifications.cancel({ notifications: IDS.map(id => ({ id })) });
}

export async function schedule(list: Reminder[]) {
  await cancelAll();
  if (native) {
    if ((await LocalNotifications.checkPermissions()).display !== 'granted') return;
    await LocalNotifications.schedule({ notifications: list.map((r, i) => ({ id: IDS[i], title: r.title, body: r.body, schedule: { at: r.at, allowWhileIdle: true } })) });
    return;
  }
  if (!supported) return;
  timers = list.map(r => window.setTimeout(() => { show(r).catch(() => {}); }, Math.max(0, r.at.getTime() - Date.now())));
}

export async function sendTest(r: { title: string; body: string }) {
  if (native) { await LocalNotifications.schedule({ notifications: [{ id: TEST_ID, title: r.title, body: r.body, schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true } }] }); return; }
  await show(r);
}

/** Calls back when a tapped notification brings the app to the front. */
export function onTapped(cb: () => void) {
  if (native) { const h = LocalNotifications.addListener('localNotificationActionPerformed', cb); return () => { h.then(x => x.remove()); }; }
  const sw = navigator.serviceWorker; if (!sw) return () => {};
  const f = (e: MessageEvent) => { if (e.data?.type === 'byme-notification') cb(); };
  sw.addEventListener('message', f); return () => sw.removeEventListener('message', f);
}
