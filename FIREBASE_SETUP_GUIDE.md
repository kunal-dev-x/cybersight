# Firebase Integration Guide for Cyber-Sight

This document provides step-by-step instructions for setting up Firebase Database and Cloud Messaging (Notifications) in the Cyber-Sight application.

## Table of Contents
1. [Firebase Project Setup](#firebase-project-setup)
2. [Frontend Configuration](#frontend-configuration)
3. [Backend Configuration](#backend-configuration)
4. [Database Usage](#database-usage)
5. [Notifications](#notifications)
6. [API Endpoints](#api-endpoints)

---

## Firebase Project Setup

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter your project name (e.g., "Cyber-Sight")
4. Follow the setup wizard
5. Enable Google Analytics (optional)
6. Create the project

### Step 2: Enable Realtime Database

1. In Firebase Console, go to **Realtime Database**
2. Click **Create Database**
3. Choose location (preferably closest to your users)
4. Start in **Test Mode** (for development)
5. Copy the **Database URL** (you'll need this later)

**Security Rules for Test Mode:**
```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

### Step 3: Enable Cloud Messaging

1. In Firebase Console, go to **Cloud Messaging**
2. Note the **Server API Key** and **Sender ID** (you'll need these)

### Step 4: Create Service Account Key (Backend)

1. Go to **Project Settings** → **Service Accounts**
2. Click **Generate New Private Key**
3. Save the JSON file as `firebase_service_account_key.json` in the Backend folder
4. **IMPORTANT:** Add this file to `.gitignore` - never commit it!

---

## Frontend Configuration

### Step 1: Install Dependencies

```bash
cd frontend
npm install
```

The Firebase package should already be in `package.json`. If not, run:

```bash
npm install firebase@latest
```

### Step 2: Set Up Environment Variables

1. Create `.env.local` in the `frontend` folder:

```bash
cp .env.example .env.local
```

2. Fill in your Firebase credentials from the Firebase Console:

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

**How to get these values:**
- Go to Firebase Console → Project Settings → Your Apps → (Select Web App)
- Click the copy icon next to the firebaseConfig
- Extract the values from the config object

### Step 3: VAPID Key for Push Notifications

1. In Firebase Console, go to **Cloud Messaging** → **Web configuration**
2. Generate a new Web Push Certificate
3. Copy the **Public key** (this is your VAPID key)
4. Add it to your `.env.local` as `VITE_REACT_APP_FIREBASE_VAPID_KEY`

### Step 4: Add NotificationCenter to App

Update `frontend/src/App.jsx`:

```jsx
import NotificationCenter from './Components/NotificationCenter';

function App() {
  // ... existing code ...
  
  return (
    <Router>
      <NotificationCenter /> {/* Add this line */}
      {/* ... rest of your routes ... */}
    </Router>
  );
}
```

---

## Backend Configuration

### Step 1: Install Dependencies

```bash
cd Backend
pip install -r firebase_requirements.txt
```

### Step 2: Set Up Environment Variables

1. Create a `.env` file in the Backend folder or set environment variables:

```bash
FIREBASE_CREDENTIALS_PATH=firebase_service_account_key.json
FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
```

### Step 3: Place Service Account Key

1. Copy your `firebase_service_account_key.json` to the Backend folder
2. **IMPORTANT:** Add to `.gitignore`:

```
firebase_service_account_key.json
*.json  # If sensitive
```

### Step 4: Update main.py

Add the Firebase routes to your FastAPI app:

```python
from app.firebase_routes import router as firebase_router

# Add this to your FastAPI app
app.include_router(firebase_router)
```

---

## Database Usage

### Frontend Usage

#### 1. Write Data

```javascript
import { useFirebaseDatabase } from './hooks/useFirebase';

function MyComponent() {
  const { writeData } = useFirebaseDatabase();

  const saveScanResult = async () => {
    const result = await writeData('scans/scan_123', {
      asset: 'example.com',
      status: 'completed',
      timestamp: new Date().toISOString()
    });
    
    if (result.success) {
      console.log('Scan saved!');
    }
  };

  return <button onClick={saveScanResult}>Save Scan</button>;
}
```

#### 2. Read Data

```javascript
const { readData } = useFirebaseDatabase();

const result = await readData('scans/scan_123');
if (result.success) {
  console.log(result.data);
}
```

#### 3. Update Data

```javascript
const { updateData } = useFirebaseDatabase();

await updateData('scans/scan_123', {
  status: 'in_progress'
});
```

#### 4. Real-time Listener

```javascript
import { useFirebaseListener } from './hooks/useFirebase';

function ScanMonitor() {
  const { data } = useFirebaseListener('scans/scan_123', (newData) => {
    console.log('Scan updated:', newData);
  });

  return <div>Status: {data?.status}</div>;
}
```

### Backend Usage

```python
from app.firebase_service import firebase_service

# Write data
firebase_service.write_data('scans/scan_456', {
    'asset': 'test.com',
    'status': 'completed',
    'results': { ... }
})

# Read data
data = firebase_service.read_data('scans/scan_456')

# Update data
firebase_service.update_data('scans/scan_456', {
    'status': 'analyzed'
})

# Delete data
firebase_service.delete_data('scans/scan_456')

# Append data (auto-generates key)
new_key = firebase_service.append_data('scan_results', {
    'asset': 'new.com',
    'data': { ... }
})
```

---

## Notifications

### Frontend

Notifications are automatically set up via the `NotificationCenter` component. The component:
- Requests permission for notifications
- Gets FCM token
- Displays incoming notifications
- Shows notification history

The FCM token is automatically saved to localStorage as `fcm_token`.

### Backend

#### 1. Send Notification to Single Device

```python
firebase_service.send_notification(
    fcm_token='device_token_here',
    title='Scan Complete',
    body='Your scan for example.com is complete',
    data={'scanId': 'scan_123'}
)
```

#### 2. Send to Multiple Devices

```python
tokens = ['token1', 'token2', 'token3']
result = firebase_service.send_multicast_notification(
    fcm_tokens=tokens,
    title='New Vulnerability',
    body='Critical vulnerabilities detected',
    data={'severity': 'critical'}
)
print(f"Sent to {result['success_count']} devices")
```

#### 3. Send to Topic

```python
firebase_service.send_topic_notification(
    topic='cyber-alerts',
    title='Security Alert',
    body='New threat detected',
    data={'threatLevel': 'high'}
)
```

#### 4. Subscribe to Topic

```python
tokens = ['token1', 'token2']
firebase_service.subscribe_to_topic(tokens, 'cyber-alerts')
```

---

## API Endpoints

### Database Endpoints

#### Write Data
```
POST /api/firebase/db/write
Body: {
  "path": "scans/scan_123",
  "data": { "asset": "example.com", "status": "completed" }
}
```

#### Read Data
```
GET /api/firebase/db/read?path=scans/scan_123
```

#### Update Data
```
POST /api/firebase/db/update
Body: {
  "path": "scans/scan_123",
  "data": { "status": "in_progress" }
}
```

#### Delete Data
```
POST /api/firebase/db/delete
Body: {
  "path": "scans/scan_123"
}
```

#### Append Data
```
POST /api/firebase/db/append
Body: {
  "path": "scan_results",
  "data": { "asset": "test.com" }
}
```

### Notification Endpoints

#### Send Single Notification
```
POST /api/firebase/notify/send
Body: {
  "fcm_token": "device_token",
  "title": "Scan Complete",
  "body": "Your scan is done",
  "data": { "scanId": "123" }
}
```

#### Send Multiple Notifications
```
POST /api/firebase/notify/multicast
Body: {
  "fcm_tokens": ["token1", "token2"],
  "title": "Alert",
  "body": "Message here",
  "data": { }
}
```

#### Send Topic Notification
```
POST /api/firebase/notify/topic
Body: {
  "topic": "cyber-alerts",
  "title": "Alert",
  "body": "Message",
  "data": { }
}
```

#### Subscribe to Topic
```
POST /api/firebase/topic/subscribe
Body: {
  "fcm_tokens": ["token1", "token2"],
  "topic": "cyber-alerts"
}
```

#### Unsubscribe from Topic
```
POST /api/firebase/topic/unsubscribe
Body: {
  "fcm_tokens": ["token1", "token2"],
  "topic": "cyber-alerts"
}
```

#### Health Check
```
POST /api/firebase/health
```

---

## Example: Save Scan Results to Firebase

### Frontend
```javascript
async function saveScanResults(scanData) {
  const { writeData } = useFirebaseDatabase();
  
  const result = await writeData(`scans/${scanData.id}`, {
    asset: scanData.asset,
    results: scanData.results,
    timestamp: new Date().toISOString(),
    status: 'completed'
  });
  
  return result.success;
}
```

### Backend
```python
@app.post("/scan/{asset_id}/save")
async def save_scan_results(asset_id: str, results: dict):
    from app.firebase_service import firebase_service
    
    success = firebase_service.write_data(
        f'scans/{asset_id}',
        {
            'asset': asset_id,
            'results': results,
            'timestamp': datetime.now().isoformat(),
            'status': 'completed'
        }
    )
    
    if success:
        # Send notification to user
        fcm_token = results.get('fcm_token')
        if fcm_token:
            firebase_service.send_notification(
                fcm_token,
                'Scan Complete',
                f'Scan results for {asset_id} are ready',
                {'scanId': asset_id}
            )
    
    return {"success": success}
```

---

## Troubleshooting

### Firebase Not Initialized
**Problem:** "Firebase not initialized" errors
**Solution:**
- Verify `firebase_service_account_key.json` exists in Backend folder
- Check environment variables are set correctly
- Verify Database URL in `.env`

### Notifications Not Working
**Problem:** Notifications not appearing
**Solution:**
- Check user granted notification permissions
- Verify FCM token is generated and stored in localStorage
- Check Firebase Cloud Messaging is enabled
- Verify VAPID key is correct

### Database Writes Failing
**Problem:** Permission errors when writing to database
**Solution:**
- Check Firebase Realtime Database security rules
- Ensure user is authenticated (if required)
- Verify database path is correct

### CORS Issues
**Problem:** Frontend can't reach backend endpoints
**Solution:**
- Backend CORS is configured in `main.py`
- Verify frontend is making requests to correct backend URL
- Check network tab in browser DevTools

---

## Best Practices

1. **Security Rules:** Set up proper security rules in Firebase before production
2. **Service Account Key:** Never commit `firebase_service_account_key.json`
3. **FCM Tokens:** Store tokens securely on backend
4. **Topic Management:** Use topics for mass notifications instead of individual tokens
5. **Rate Limiting:** Implement rate limiting for API endpoints
6. **Logging:** Enable logging for debugging Firebase operations

---

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Realtime Database](https://firebase.google.com/docs/database)
- [Firebase Cloud Messaging](https://firebase.google.com/docs/cloud-messaging)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)

---

**Last Updated:** January 2026
