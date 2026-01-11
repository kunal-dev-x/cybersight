"""
Firebase Service Module
Handles Firebase Realtime Database operations and Cloud Messaging notifications
"""

import os
import json
import logging
from typing import Dict, Optional, List
import firebase_admin
from firebase_admin import credentials, db, messaging

logger = logging.getLogger(__name__)

class FirebaseService:
    """Firebase service for database and notifications"""
    
    _instance = None
    
    def __new__(cls):
        """Singleton pattern"""
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self):
        """Initialize Firebase service"""
        self.initialized = False
        if not self.initialized:
            self._initialize_firebase()
    
    def _initialize_firebase(self):
        """Initialize Firebase Admin SDK"""
        try:
            # Get Firebase credentials from environment or file
            firebase_config_path = os.getenv(
                'FIREBASE_CREDENTIALS_PATH',
                'firebase_service_account_key.json'
            )
            
            # Check if Firebase is already initialized
            if not firebase_admin._apps:
                if os.path.exists(firebase_config_path):
                    cred = credentials.Certificate(firebase_config_path)
                    firebase_admin.initialize_app(cred, {
                        'databaseURL': os.getenv(
                            'FIREBASE_DATABASE_URL',
                            'https://your-project.firebaseio.com'
                        )
                    })
                    logger.info("Firebase Admin SDK initialized successfully")
                else:
                    logger.warning(f"Firebase credentials file not found at {firebase_config_path}")
                    logger.info("Firebase will be initialized when credentials are provided")
            
            self.initialized = True
        except Exception as e:
            logger.error(f"Error initializing Firebase: {str(e)}")
            self.initialized = False
    
    # ==================== Database Operations ====================
    
    def write_data(self, path: str, data: Dict) -> bool:
        """
        Write data to Firebase Realtime Database
        
        Args:
            path: Database path (e.g., 'scans/scan_123')
            data: Dictionary to write
        
        Returns:
            bool: Success status
        """
        try:
            if not self.initialized:
                logger.warning("Firebase not initialized")
                return False
            
            ref = db.reference(path)
            ref.set(data)
            logger.info(f"Data written to {path}")
            return True
        except Exception as e:
            logger.error(f"Error writing data to {path}: {str(e)}")
            return False
    
    def read_data(self, path: str) -> Optional[Dict]:
        """
        Read data from Firebase Realtime Database
        
        Args:
            path: Database path
        
        Returns:
            Dictionary of data or None if not found
        """
        try:
            if not self.initialized:
                logger.warning("Firebase not initialized")
                return None
            
            ref = db.reference(path)
            data = ref.get()
            return data.val() if data.val() is not None else None
        except Exception as e:
            logger.error(f"Error reading data from {path}: {str(e)}")
            return None
    
    def update_data(self, path: str, data: Dict) -> bool:
        """
        Update data in Firebase Realtime Database
        
        Args:
            path: Database path
            data: Dictionary with fields to update
        
        Returns:
            bool: Success status
        """
        try:
            if not self.initialized:
                logger.warning("Firebase not initialized")
                return False
            
            ref = db.reference(path)
            ref.update(data)
            logger.info(f"Data updated at {path}")
            return True
        except Exception as e:
            logger.error(f"Error updating data at {path}: {str(e)}")
            return False
    
    def delete_data(self, path: str) -> bool:
        """
        Delete data from Firebase Realtime Database
        
        Args:
            path: Database path
        
        Returns:
            bool: Success status
        """
        try:
            if not self.initialized:
                logger.warning("Firebase not initialized")
                return False
            
            ref = db.reference(path)
            ref.delete()
            logger.info(f"Data deleted from {path}")
            return True
        except Exception as e:
            logger.error(f"Error deleting data from {path}: {str(e)}")
            return False
    
    def append_data(self, path: str, data: Dict) -> Optional[str]:
        """
        Append data to Firebase Realtime Database (push)
        
        Args:
            path: Database path
            data: Dictionary to append
        
        Returns:
            str: New key or None on failure
        """
        try:
            if not self.initialized:
                logger.warning("Firebase not initialized")
                return None
            
            ref = db.reference(path)
            new_ref = ref.push()
            new_ref.set(data)
            logger.info(f"Data appended to {path} with key {new_ref.key}")
            return new_ref.key
        except Exception as e:
            logger.error(f"Error appending data to {path}: {str(e)}")
            return None
    
    # ==================== Notification Operations ====================
    
    def send_notification(
        self,
        fcm_token: str,
        title: str,
        body: str,
        data: Optional[Dict] = None
    ) -> bool:
        """
        Send a notification to a specific device via FCM
        
        Args:
            fcm_token: Firebase Cloud Messaging token
            title: Notification title
            body: Notification body
            data: Additional data to send
        
        Returns:
            bool: Success status
        """
        try:
            if not self.initialized:
                logger.warning("Firebase not initialized")
                return False
            
            message = messaging.Message(
                notification=messaging.Notification(
                    title=title,
                    body=body
                ),
                data=data or {},
                token=fcm_token
            )
            
            response = messaging.send(message)
            logger.info(f"Notification sent successfully: {response}")
            return True
        except Exception as e:
            logger.error(f"Error sending notification: {str(e)}")
            return False
    
    def send_multicast_notification(
        self,
        fcm_tokens: List[str],
        title: str,
        body: str,
        data: Optional[Dict] = None
    ) -> Dict:
        """
        Send notifications to multiple devices via FCM
        
        Args:
            fcm_tokens: List of Firebase Cloud Messaging tokens
            title: Notification title
            body: Notification body
            data: Additional data to send
        
        Returns:
            Dict: Result with success_count and failure_count
        """
        try:
            if not self.initialized:
                logger.warning("Firebase not initialized")
                return {"success_count": 0, "failure_count": len(fcm_tokens)}
            
            message = messaging.MulticastMessage(
                notification=messaging.Notification(
                    title=title,
                    body=body
                ),
                data=data or {},
                tokens=fcm_tokens
            )
            
            response = messaging.send_multicast(message)
            logger.info(f"Multicast notification sent. Success: {response.success_count}, Failed: {response.failure_count}")
            
            return {
                "success_count": response.success_count,
                "failure_count": response.failure_count
            }
        except Exception as e:
            logger.error(f"Error sending multicast notification: {str(e)}")
            return {"success_count": 0, "failure_count": len(fcm_tokens)}
    
    def send_topic_notification(
        self,
        topic: str,
        title: str,
        body: str,
        data: Optional[Dict] = None
    ) -> bool:
        """
        Send notification to a topic
        
        Args:
            topic: Topic name
            title: Notification title
            body: Notification body
            data: Additional data to send
        
        Returns:
            bool: Success status
        """
        try:
            if not self.initialized:
                logger.warning("Firebase not initialized")
                return False
            
            message = messaging.Message(
                notification=messaging.Notification(
                    title=title,
                    body=body
                ),
                data=data or {},
                topic=topic
            )
            
            response = messaging.send(message)
            logger.info(f"Topic notification sent to {topic}: {response}")
            return True
        except Exception as e:
            logger.error(f"Error sending topic notification: {str(e)}")
            return False
    
    def subscribe_to_topic(self, fcm_tokens: List[str], topic: str) -> bool:
        """
        Subscribe devices to a topic
        
        Args:
            fcm_tokens: List of FCM tokens
            topic: Topic name
        
        Returns:
            bool: Success status
        """
        try:
            if not self.initialized:
                logger.warning("Firebase not initialized")
                return False
            
            response = messaging.make_topic_management_response(
                messaging.subscribe_to_topic(fcm_tokens, topic)
            )
            logger.info(f"Subscribed {len(fcm_tokens)} devices to topic {topic}")
            return True
        except Exception as e:
            logger.error(f"Error subscribing to topic: {str(e)}")
            return False
    
    def unsubscribe_from_topic(self, fcm_tokens: List[str], topic: str) -> bool:
        """
        Unsubscribe devices from a topic
        
        Args:
            fcm_tokens: List of FCM tokens
            topic: Topic name
        
        Returns:
            bool: Success status
        """
        try:
            if not self.initialized:
                logger.warning("Firebase not initialized")
                return False
            
            messaging.unsubscribe_from_topic(fcm_tokens, topic)
            logger.info(f"Unsubscribed {len(fcm_tokens)} devices from topic {topic}")
            return True
        except Exception as e:
            logger.error(f"Error unsubscribing from topic: {str(e)}")
            return False


# Singleton instance
firebase_service = FirebaseService()
