self.addEventListener("push", (event) => {
  console.log("Push notification received:", event);

  let notificationData = {
    title: "New Notification",
    options: {
      body: "You have a new message",
    },
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      notificationData.title = payload.title || notificationData.title;
      notificationData.options.body = payload.body || notificationData.options.body;
      notificationData.options.data = payload.data || {};
      notificationData.options.tag = payload.tag || "notification";
      notificationData.options.requireInteraction = payload.requireInteraction || false;
    } catch (error) {
      notificationData.options.body = event.data.text();
    }
  }

  event.waitUntil(self.registration.showNotification(notificationData.title, notificationData.options));
});

self.addEventListener("notificationclick", (event) => {
  console.log("Notification clicked:", event.notification.tag);

  event.notification.close();

  const urlToOpen = event.notification.data?.url || "/";

  event.waitUntil(
    clients
      .matchAll({
        type: "window",
        includeUncontrolled: true,
      })
      .then((clientList) => {
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url === urlToOpen && "focus" in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

self.addEventListener("notificationclose", (event) => {
  console.log("Notification closed:", event.notification.tag);
});
