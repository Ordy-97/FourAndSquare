self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: 'FourAndSquare', body: event.data ? event.data.text() : '' };
  }
  const title = data.title || 'FourAndSquare';
  const tag = data.tag || 'fas-reminder';
  const options = {
    body: data.body || '',
    icon: './logo.png',
    badge: './logo.png',
    tag,
    renotify: Boolean(tag),
    vibrate: [100, 50, 100],
    data: { url: data.url || '/#/' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawUrl = (event.notification.data && event.notification.data.url) || '/#/';
  const targetUrl = new URL(rawUrl, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          if ('navigate' in client) {
            try {
              await client.navigate(targetUrl);
            } catch {
              // Keep focusing the existing window if navigation is restricted
            }
          }
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
      return undefined;
    }),
  );
});
