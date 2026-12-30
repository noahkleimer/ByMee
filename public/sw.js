// Only handles taps on reminders. No caching, so deploys are never stale.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    if (list[0]) { list[0].postMessage({ type: 'byme-notification' }); return list[0].focus(); }
    return self.clients.openWindow('/learn?via=notification');
  }));
});
