import React, { useEffect, useState } from 'react';
import { useFirebaseMessaging } from '../hooks/useFirebase';
import './NotificationCenter.css';

const NotificationCenter = () => {
  const { 
    currentNotification, 
    notifications,
    notificationCount,
    requestNotificationPermission, 
    getFCMToken,
    clearNotifications 
  } = useFirebaseMessaging();

  const [showPanel, setShowPanel] = useState(false);
  const [fcmToken, setFcmToken] = useState(null);

  useEffect(() => {
    // Initialize notifications on component mount
    const initializeNotifications = async () => {
      const hasPermission = await requestNotificationPermission();
      if (hasPermission) {
        const token = await getFCMToken();
        if (token) {
          setFcmToken(token);
          // Store token for backend use
          localStorage.setItem('fcm_token', token);
        }
      }
    };

    initializeNotifications();
  }, [requestNotificationPermission, getFCMToken]);

  return (
    <div className="notification-center">
      {/* Floating Notification Display */}
      {currentNotification && (
        <div className="floating-notification">
          <div className="notification-content">
            <h3>{currentNotification.title}</h3>
            <p>{currentNotification.body}</p>
          </div>
        </div>
      )}

      {/* Notification Bell Icon */}
      <div className="notification-bell">
        <button 
          onClick={() => setShowPanel(!showPanel)}
          className="bell-button"
        >
          🔔
          {notificationCount > 0 && <span className="badge">{notificationCount}</span>}
        </button>

        {/* Notification Panel */}
        {showPanel && (
          <div className="notification-panel">
            <div className="panel-header">
              <h3>Notifications</h3>
              {notifications.length > 0 && (
                <button 
                  onClick={clearNotifications}
                  className="clear-btn"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="notifications-list">
              {notifications.length === 0 ? (
                <p className="empty-message">No notifications</p>
              ) : (
                notifications.map(notif => (
                  <div key={notif.id} className="notification-item">
                    <h4>{notif.title}</h4>
                    <p>{notif.body}</p>
                    <span className="time">
                      {notif.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationCenter;
