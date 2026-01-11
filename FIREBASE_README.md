# Firebase Integration - Quick Start

## Overview
This guide provides a quick overview of the Firebase integration added to Cyber-Sight.

**What's Included:**
- ✅ Firebase Realtime Database for storing scan results and data
- ✅ Firebase Cloud Messaging (FCM) for push notifications
- ✅ Frontend hooks for database operations and notifications
- ✅ Backend service for Firebase operations
- ✅ REST API endpoints for both database and notifications
- ✅ Notification Center UI component

## Quick Start

### 1. Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 2. Install Backend Dependencies
```bash
cd Backend
pip install -r firebase_requirements.txt
```

### 3. Configure Firebase

#### Frontend (.env.local)
Create `frontend/.env.local` with your Firebase config:
```env
VITE_REACT_APP_FIREBASE_API_KEY=your_api_key
VITE_REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_REACT_APP_FIREBASE_PROJECT_ID=your-project-id
VITE_REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_REACT_APP_FIREBASE_APP_ID=your-app-id
VITE_REACT_APP_FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
VITE_REACT_APP_FIREBASE_VAPID_KEY=your_vapid_key
```

#### Backend
1. Download Firebase service account key from Firebase Console → Project Settings → Service Accounts
2. Save as `Backend/firebase_service_account_key.json`
3. Set environment variables:
```bash
FIREBASE_CREDENTIALS_PATH=firebase_service_account_key.json
FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
```

### 4. Register Firebase Routes in Backend

In `Backend/app/main.py`, add:
```python
from app.firebase_routes import router as firebase_router

# Include Firebase routes
app.include_router(firebase_router)
```

### 5. Add NotificationCenter to Frontend

In `frontend/src/App.jsx`:
```jsx
import NotificationCenter from './Components/NotificationCenter';

function App() {
  return (
    <Router>
      <NotificationCenter />
      {/* ... your routes ... */}
    </Router>
  );
}
```

## File Structure

### Frontend
```
frontend/
├── .env.example                    # Environment template
├── public/
│   └── firebase-messaging-sw.js   # Service worker for background notifications
├── src/
│   ├── config/
│   │   └── firebaseConfig.js      # Firebase initialization
│   ├── hooks/
│   │   └── useFirebase.js         # Custom hooks for Firebase
│   └── Components/
│       ├── NotificationCenter.jsx # Notification UI
│       ├── NotificationCenter.css # Styles
│       └── FirebaseExample.jsx    # Example usage
```

### Backend
```
Backend/
├── .env.firebase.example          # Environment template
├── firebase_requirements.txt       # Python dependencies
├── firebase_service_account_key.json  # Firebase credentials (add to .gitignore!)
└── app/
    ├── firebase_service.py        # Firebase service class
    └── firebase_routes.py         # REST API endpoints
```

## Usage Examples

### Frontend - Save Scan Results
```javascript
import { useFirebaseDatabase } from './hooks/useFirebase';

function ScanComponent() {
  const { writeData } = useFirebaseDatabase();

  const saveScan = async () => {
    await writeData('scans/scan_123', {
      asset: 'example.com',
      status: 'completed',
      results: { ... }
    });
  };

  return <button onClick={saveScan}>Save Results</button>;
}
```

### Frontend - Listen for Real-time Updates
```javascript
import { useFirebaseListener } from './hooks/useFirebase';

function ScanMonitor() {
  const { data } = useFirebaseListener('scans/scan_123');
  
  return <div>Status: {data?.status}</div>;
}
```

### Backend - Send Notification
```python
from app.firebase_service import firebase_service

firebase_service.send_notification(
    fcm_token='user_device_token',
    title='Scan Complete',
    body='Your scan is ready',
    data={'scanId': 'scan_123'}
)
```

### Backend - Send to Multiple Devices
```python
result = firebase_service.send_multicast_notification(
    fcm_tokens=['token1', 'token2', 'token3'],
    title='Security Alert',
    body='Vulnerability detected',
    data={'severity': 'high'}
)
```

## API Endpoints

### Database
- `POST /api/firebase/db/write` - Write data
- `GET /api/firebase/db/read` - Read data
- `POST /api/firebase/db/update` - Update data
- `POST /api/firebase/db/delete` - Delete data
- `POST /api/firebase/db/append` - Append data (auto-generate key)

### Notifications
- `POST /api/firebase/notify/send` - Send to single device
- `POST /api/firebase/notify/multicast` - Send to multiple devices
- `POST /api/firebase/notify/topic` - Send to topic
- `POST /api/firebase/topic/subscribe` - Subscribe to topic
- `POST /api/firebase/topic/unsubscribe` - Unsubscribe from topic

## Key Features

### Database
- ✅ Real-time database operations
- ✅ Auto-generated keys for new data
- ✅ Real-time listeners for data changes
- ✅ Atomic write, update, and delete operations

### Notifications
- ✅ Single device notifications
- ✅ Multicast notifications (multiple devices)
- ✅ Topic-based subscriptions
- ✅ Foreground and background notification handling
- ✅ Notification history and panel

### Components
- 📱 **NotificationCenter** - Shows notifications with history
- 📊 **FirebaseExample** - Demo component with all features
- 🔔 **Automatic FCM Token Management** - Gets and stores tokens

## Important Notes

⚠️ **Security:**
- Never commit `firebase_service_account_key.json`
- Set up proper security rules in Firebase Console
- Use authentication for production

⚠️ **Configuration:**
- Get credentials from Firebase Console → Project Settings
- VAPID key from Cloud Messaging → Web Configuration
- Database URL from Realtime Database section

⚠️ **Service Worker:**
- `firebase-messaging-sw.js` handles background notifications
- Ensure it's in the `public/` folder
- Update icon paths to your app icons

## Troubleshooting

### Firebase Not Initialized
- ✓ Check credentials file exists and path is correct
- ✓ Verify environment variables are set
- ✓ Check database URL is valid

### Notifications Not Working
- ✓ Verify user granted notification permission
- ✓ Check FCM token in localStorage (`fcm_token`)
- ✓ Ensure VAPID key is correct
- ✓ Check browser console for errors

### Database Writes Failing
- ✓ Check security rules in Firebase Console
- ✓ Verify database path format
- ✓ Check data matches expected structure

## Next Steps

1. **Complete Firebase Setup** - Follow [FIREBASE_SETUP_GUIDE.md](../FIREBASE_SETUP_GUIDE.md)
2. **Test Integration** - Use FirebaseExample component
3. **Integrate with Scans** - Connect to your scan workflows
4. **Set Security Rules** - Protect your data in production
5. **Monitor Performance** - Use Firebase Console

## Resources

- [Firebase Realtime Database Docs](https://firebase.google.com/docs/database)
- [Cloud Messaging Docs](https://firebase.google.com/docs/cloud-messaging)
- [Admin SDK Docs](https://firebase.google.com/docs/admin/setup)
- [Complete Setup Guide](../FIREBASE_SETUP_GUIDE.md)

---

**Created:** January 2026
**Last Updated:** January 2026
