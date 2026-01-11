import { useEffect, useState, useCallback } from 'react';
import { 
  ref, 
  set, 
  get, 
  update, 
  remove, 
  onValue, 
  query, 
  orderByChild,
  limitToLast 
} from 'firebase/database';
import { database, messaging } from '../config/firebaseConfig';
import { onMessage } from 'firebase/messaging';

/**
 * Custom hook for Firebase Realtime Database operations
 * @returns {Object} Firebase database functions and state
 */
export const useFirebaseDatabase = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Write data to Firebase
  const writeData = useCallback(async (path, data) => {
    setLoading(true);
    setError(null);
    try {
      const dbRef = ref(database, path);
      await set(dbRef, data);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Update data in Firebase
  const updateData = useCallback(async (path, data) => {
    setLoading(true);
    setError(null);
    try {
      const dbRef = ref(database, path);
      await update(dbRef, data);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Read data once from Firebase
  const readData = useCallback(async (path) => {
    setLoading(true);
    setError(null);
    try {
      const dbRef = ref(database, path);
      const snapshot = await get(dbRef);
      if (snapshot.exists()) {
        return { success: true, data: snapshot.val() };
      } else {
        return { success: true, data: null };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message, data: null };
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete data from Firebase
  const deleteData = useCallback(async (path) => {
    setLoading(true);
    setError(null);
    try {
      const dbRef = ref(database, path);
      await remove(dbRef);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    writeData,
    updateData,
    readData,
    deleteData,
    loading,
    error
  };
};

/**
 * Custom hook for Firebase Realtime notifications with listener
 * @param {string} path - Database path to listen to
 * @param {function} onDataChange - Callback function when data changes
 * @returns {Object} Real-time data and listener state
 */
export const useFirebaseListener = (path, onDataChange) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!path) {
      setLoading(false);
      return;
    }

    const dbRef = ref(database, path);
    setLoading(true);
    setError(null);

    const unsubscribe = onValue(
      dbRef,
      (snapshot) => {
        try {
          if (snapshot.exists()) {
            const newData = snapshot.val();
            setData(newData);
            onDataChange?.(newData);
          } else {
            setData(null);
            onDataChange?.(null);
          }
          setError(null);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [path, onDataChange]);

  return { data, loading, error };
};

/**
 * Custom hook for Firebase Cloud Messaging notifications
 * @returns {Object} Messaging functions and notification state
 */
export const useFirebaseMessaging = () => {
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [currentNotification, setCurrentNotification] = useState(null);

  // Request notification permission
  const requestNotificationPermission = useCallback(async () => {
    try {
      if (!messaging) {
        console.log('Messaging not available');
        return false;
      }

      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        console.log('Notification permission granted');
        return true;
      } else {
        console.log('Notification permission denied');
        return false;
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }, []);

  // Get FCM token
  const getFCMToken = useCallback(async () => {
    try {
      if (!messaging) {
        console.log('Messaging not available');
        return null;
      }

      const { getToken } = await import('firebase/messaging');
      const token = await getToken(messaging, {
        vapidKey: process.env.REACT_APP_FIREBASE_VAPID_KEY || ''
      });

      if (token) {
        return token;
      } else {
        console.log('No FCM token available');
        return null;
      }
    } catch (error) {
      console.error('Error getting FCM token:', error);
      return null;
    }
  }, []);

  // Handle foreground notifications
  useEffect(() => {
    if (!messaging) return;

    const unsubscribe = onMessage(messaging, (payload) => {
      console.log('Message received:', payload);

      const notification = {
        id: Date.now(),
        title: payload.notification?.title || 'Notification',
        body: payload.notification?.body || '',
        data: payload.data || {},
        timestamp: new Date()
      };

      setCurrentNotification(notification);
      setNotifications(prev => [notification, ...prev]);
      setNotificationCount(prev => prev + 1);

      // Auto-remove notification after 5 seconds
      setTimeout(() => {
        setCurrentNotification(null);
      }, 5000);
    });

    return () => unsubscribe();
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    setNotificationCount(0);
    setCurrentNotification(null);
  }, []);

  return {
    notifications,
    currentNotification,
    notificationCount,
    requestNotificationPermission,
    getFCMToken,
    clearNotifications
  };
};
