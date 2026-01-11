// Firebase Service Worker for handling background notifications
// This file should be in the public/ directory

importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging.js');

// Initialize Firebase in Service Worker
const firebaseConfig = {
  apiKey: self.apiKey || "YOUR_API_KEY",
  authDomain: self.authDomain || "your-project.firebaseapp.com",
  projectId: self.projectId || "your-project-id",
  storageBucket: self.storageBucket || "your-project.appspot.com",
  messagingSenderId: self.messagingSenderId || "your-sender-id",
  appId: self.appId || "your-app-id",
  databaseURL: self.databaseURL || "https://your-project.firebaseio.com"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('Background message received:', payload);

  const notificationTitle = payload.notification?.title || 'Notification';
  const notificationOptions = {
    body: payload.notification?.body || '',
    icon: '/cybersight-icon.png', // Add your app icon here
    badge: '/cybersight-badge.png',
    tag: 'firebase-messaging',
    requireInteraction: false,
    data: payload.data || {},
    ...payload.notification
  };

  // Show notification
  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event.notification);

  event.notification.close();

  // Handle click action
  const urlToOpen = event.notification.data?.url || '/dashboard';

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then((clientList) => {
      // Check if window is already open
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      // If not open, open new window
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

// Handle notification close
self.addEventListener('notificationclose', (event) => {
  console.log('Notification closed:', event.notification);
});
