import React, { useState, useEffect } from 'react';
import { useFirebaseDatabase, useFirebaseListener, useFirebaseMessaging } from '../hooks/useFirebase';

/**
 * Example component demonstrating Firebase Database and Notifications integration
 * This shows how to save scan results and send notifications
 */
const FirebaseExample = () => {
  const { writeData, readData, updateData, loading: dbLoading } = useFirebaseDatabase();
  const { data: realtimeData } = useFirebaseListener('scans');
  const { getFCMToken } = useFirebaseMessaging();

  const [scanId, setScanId] = useState('example_scan_001');
  const [scanStatus, setScanStatus] = useState('pending');
  const [fcmToken, setFcmToken] = useState(null);

  // Get FCM token on component mount
  useEffect(() => {
    const getFCM = async () => {
      const token = await getFCMToken();
      if (token) {
        setFcmToken(token);
        // Store token for backend
        localStorage.setItem('fcm_token', token);
      }
    };
    getFCM();
  }, [getFCMToken]);

  // Example: Save scan results to Firebase
  const handleSaveScan = async () => {
    setScanStatus('saving');
    const result = await writeData(`scans/${scanId}`, {
      asset: 'example.com',
      subdomains: ['sub1.example.com', 'sub2.example.com'],
      vulnerabilities: [
        { id: 1, severity: 'high', description: 'SQL Injection' },
        { id: 2, severity: 'medium', description: 'XSS' }
      ],
      timestamp: new Date().toISOString(),
      status: 'completed',
      fcmToken: fcmToken
    });

    if (result.success) {
      setScanStatus('completed');
      console.log('Scan saved successfully!');
    } else {
      setScanStatus('failed');
      console.error('Failed to save scan');
    }
  };

  // Example: Read scan results from Firebase
  const handleReadScan = async () => {
    const result = await readData(`scans/${scanId}`);
    if (result.success) {
      console.log('Scan data:', result.data);
    } else {
      console.error('Failed to read scan');
    }
  };

  // Example: Update scan status
  const handleUpdateStatus = async () => {
    const result = await updateData(`scans/${scanId}`, {
      status: 'analyzed',
      analysisDate: new Date().toISOString()
    });

    if (result.success) {
      console.log('Status updated successfully!');
    }
  };

  return (
    <div style={styles.container}>
      <h2>Firebase Integration Example</h2>

      {/* FCM Token Display */}
      <div style={styles.section}>
        <h3>Device Token</h3>
        {fcmToken ? (
          <div style={styles.tokenBox}>
            <p style={styles.tokenText}>{fcmToken}</p>
            <button
              onClick={() => {
                navigator.clipboard.writeText(fcmToken);
                alert('Token copied!');
              }}
              style={styles.copyButton}
            >
              Copy Token
            </button>
          </div>
        ) : (
          <p style={styles.warning}>Getting token...</p>
        )}
      </div>

      {/* Scan Operations */}
      <div style={styles.section}>
        <h3>Scan Operations</h3>
        <input
          type="text"
          value={scanId}
          onChange={(e) => setScanId(e.target.value)}
          placeholder="Enter scan ID"
          style={styles.input}
        />

        <div style={styles.buttonGroup}>
          <button
            onClick={handleSaveScan}
            disabled={dbLoading}
            style={{ ...styles.button, ...styles.buttonGreen }}
          >
            {dbLoading ? 'Saving...' : 'Save Scan Results'}
          </button>

          <button
            onClick={handleReadScan}
            disabled={dbLoading}
            style={{ ...styles.button, ...styles.buttonBlue }}
          >
            Read Scan Results
          </button>

          <button
            onClick={handleUpdateStatus}
            disabled={dbLoading}
            style={{ ...styles.button, ...styles.buttonOrange }}
          >
            Update Status
          </button>
        </div>

        <p style={styles.status}>Current Status: {scanStatus}</p>
      </div>

      {/* Real-time Data Display */}
      <div style={styles.section}>
        <h3>Real-time Scans Data</h3>
        {realtimeData ? (
          <pre style={styles.dataBox}>
            {JSON.stringify(realtimeData, null, 2)}
          </pre>
        ) : (
          <p style={styles.noData}>No scan data available</p>
        )}
      </div>

      {/* Usage Information */}
      <div style={styles.section}>
        <h3>How to Use Firebase</h3>
        <div style={styles.info}>
          <h4>1. Database Operations:</h4>
          <ul>
            <li><strong>writeData(path, data)</strong> - Save data to database</li>
            <li><strong>readData(path)</strong> - Fetch data once</li>
            <li><strong>updateData(path, data)</strong> - Update specific fields</li>
            <li><strong>deleteData(path)</strong> - Delete data</li>
            <li><strong>useFirebaseListener(path, callback)</strong> - Listen for real-time changes</li>
          </ul>

          <h4>2. Notification Operations:</h4>
          <ul>
            <li><strong>requestNotificationPermission()</strong> - Ask user for notification access</li>
            <li><strong>getFCMToken()</strong> - Get device token for notifications</li>
            <li><strong>Send via Backend API</strong> - POST to /api/firebase/notify/send</li>
          </ul>

          <h4>3. Backend Integration:</h4>
          <ul>
            <li>Use firebase_service.write_data() for database operations</li>
            <li>Use firebase_service.send_notification() for notifications</li>
            <li>Available endpoints: /api/firebase/db/*, /api/firebase/notify/*</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '900px',
    margin: '20px auto',
    padding: '20px',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
  },
  section: {
    marginBottom: '20px',
    padding: '15px',
    backgroundColor: 'white',
    borderRadius: '6px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  input: {
    width: '100%',
    padding: '10px',
    marginBottom: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    marginBottom: '10px',
  },
  button: {
    padding: '10px 15px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    transition: 'all 0.3s ease',
  },
  buttonGreen: {
    backgroundColor: '#4CAF50',
    color: 'white',
  },
  buttonBlue: {
    backgroundColor: '#2196F3',
    color: 'white',
  },
  buttonOrange: {
    backgroundColor: '#FF9800',
    color: 'white',
  },
  status: {
    margin: '10px 0',
    padding: '8px',
    backgroundColor: '#e8f4f8',
    borderLeft: '4px solid #2196F3',
    borderRadius: '4px',
  },
  tokenBox: {
    backgroundColor: '#f9f9f9',
    border: '1px solid #ddd',
    padding: '10px',
    borderRadius: '4px',
    marginBottom: '10px',
  },
  tokenText: {
    wordBreak: 'break-all',
    fontSize: '12px',
    color: '#666',
    margin: '0 0 10px 0',
    fontFamily: 'monospace',
  },
  copyButton: {
    padding: '5px 10px',
    backgroundColor: '#2196F3',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  dataBox: {
    backgroundColor: '#f5f5f5',
    padding: '10px',
    borderRadius: '4px',
    maxHeight: '300px',
    overflow: 'auto',
    fontSize: '12px',
    border: '1px solid #ddd',
  },
  noData: {
    color: '#999',
    fontStyle: 'italic',
  },
  info: {
    fontSize: '14px',
    lineHeight: '1.6',
  },
  warning: {
    color: '#ff9800',
    fontWeight: '600',
  }
};

export default FirebaseExample;
