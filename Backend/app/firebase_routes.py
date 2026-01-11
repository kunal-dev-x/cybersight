"""
Firebase API endpoints
Provides REST API for Firebase database and notification operations
"""

from fastapi import APIRouter, HTTPException, Body
from typing import Dict, List, Optional
from pydantic import BaseModel
from app.firebase_service import firebase_service
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/firebase", tags=["Firebase"])

# ==================== Pydantic Models ====================

class NotificationPayload(BaseModel):
    """Model for notification payload"""
    fcm_token: str
    title: str
    body: str
    data: Optional[Dict] = None

class MulticastNotificationPayload(BaseModel):
    """Model for multicast notification"""
    fcm_tokens: List[str]
    title: str
    body: str
    data: Optional[Dict] = None

class TopicNotificationPayload(BaseModel):
    """Model for topic notification"""
    topic: str
    title: str
    body: str
    data: Optional[Dict] = None

class DatabaseWritePayload(BaseModel):
    """Model for database write operation"""
    path: str
    data: Dict

class DatabaseUpdatePayload(BaseModel):
    """Model for database update operation"""
    path: str
    data: Dict

class DatabaseDeletePayload(BaseModel):
    """Model for database delete operation"""
    path: str

class TopicSubscriptionPayload(BaseModel):
    """Model for topic subscription"""
    fcm_tokens: List[str]
    topic: str

# ==================== Database Endpoints ====================

@router.post("/db/write")
async def write_data(payload: DatabaseWritePayload):
    """
    Write data to Firebase Realtime Database
    
    Args:
        path: Database path (e.g., 'scans/scan_123')
        data: Data to write
    """
    try:
        success = firebase_service.write_data(payload.path, payload.data)
        if success:
            return {"message": "Data written successfully", "path": payload.path}
        else:
            raise HTTPException(status_code=500, detail="Failed to write data")
    except Exception as e:
        logger.error(f"Error in write_data: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/db/read")
async def read_data(path: str):
    """
    Read data from Firebase Realtime Database
    
    Args:
        path: Database path to read from
    """
    try:
        data = firebase_service.read_data(path)
        return {"path": path, "data": data}
    except Exception as e:
        logger.error(f"Error in read_data: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/db/update")
async def update_data(payload: DatabaseUpdatePayload):
    """
    Update data in Firebase Realtime Database
    
    Args:
        path: Database path
        data: Fields to update
    """
    try:
        success = firebase_service.update_data(payload.path, payload.data)
        if success:
            return {"message": "Data updated successfully", "path": payload.path}
        else:
            raise HTTPException(status_code=500, detail="Failed to update data")
    except Exception as e:
        logger.error(f"Error in update_data: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/db/delete")
async def delete_data(payload: DatabaseDeletePayload):
    """
    Delete data from Firebase Realtime Database
    
    Args:
        path: Database path to delete
    """
    try:
        success = firebase_service.delete_data(payload.path)
        if success:
            return {"message": "Data deleted successfully", "path": payload.path}
        else:
            raise HTTPException(status_code=500, detail="Failed to delete data")
    except Exception as e:
        logger.error(f"Error in delete_data: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/db/append")
async def append_data(payload: DatabaseWritePayload):
    """
    Append data to Firebase Realtime Database (push)
    
    Args:
        path: Database path
        data: Data to append
    """
    try:
        new_key = firebase_service.append_data(payload.path, payload.data)
        if new_key:
            return {"message": "Data appended successfully", "key": new_key}
        else:
            raise HTTPException(status_code=500, detail="Failed to append data")
    except Exception as e:
        logger.error(f"Error in append_data: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# ==================== Notification Endpoints ====================

@router.post("/notify/send")
async def send_notification(payload: NotificationPayload):
    """
    Send a notification to a specific device
    
    Args:
        fcm_token: Firebase Cloud Messaging token
        title: Notification title
        body: Notification body
        data: Additional data
    """
    try:
        success = firebase_service.send_notification(
            fcm_token=payload.fcm_token,
            title=payload.title,
            body=payload.body,
            data=payload.data
        )
        if success:
            return {"message": "Notification sent successfully"}
        else:
            raise HTTPException(status_code=500, detail="Failed to send notification")
    except Exception as e:
        logger.error(f"Error in send_notification: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/notify/multicast")
async def send_multicast_notification(payload: MulticastNotificationPayload):
    """
    Send notifications to multiple devices
    
    Args:
        fcm_tokens: List of FCM tokens
        title: Notification title
        body: Notification body
        data: Additional data
    """
    try:
        result = firebase_service.send_multicast_notification(
            fcm_tokens=payload.fcm_tokens,
            title=payload.title,
            body=payload.body,
            data=payload.data
        )
        return {
            "message": "Multicast notification sent",
            "success_count": result["success_count"],
            "failure_count": result["failure_count"]
        }
    except Exception as e:
        logger.error(f"Error in send_multicast_notification: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/notify/topic")
async def send_topic_notification(payload: TopicNotificationPayload):
    """
    Send notification to a topic
    
    Args:
        topic: Topic name
        title: Notification title
        body: Notification body
        data: Additional data
    """
    try:
        success = firebase_service.send_topic_notification(
            topic=payload.topic,
            title=payload.title,
            body=payload.body,
            data=payload.data
        )
        if success:
            return {"message": f"Topic notification sent to {payload.topic}"}
        else:
            raise HTTPException(status_code=500, detail="Failed to send topic notification")
    except Exception as e:
        logger.error(f"Error in send_topic_notification: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/topic/subscribe")
async def subscribe_to_topic(payload: TopicSubscriptionPayload):
    """
    Subscribe devices to a topic
    
    Args:
        fcm_tokens: List of FCM tokens
        topic: Topic name
    """
    try:
        success = firebase_service.subscribe_to_topic(
            fcm_tokens=payload.fcm_tokens,
            topic=payload.topic
        )
        if success:
            return {"message": f"Subscribed to topic {payload.topic}"}
        else:
            raise HTTPException(status_code=500, detail="Failed to subscribe to topic")
    except Exception as e:
        logger.error(f"Error in subscribe_to_topic: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/topic/unsubscribe")
async def unsubscribe_from_topic(payload: TopicSubscriptionPayload):
    """
    Unsubscribe devices from a topic
    
    Args:
        fcm_tokens: List of FCM tokens
        topic: Topic name
    """
    try:
        success = firebase_service.unsubscribe_from_topic(
            fcm_tokens=payload.fcm_tokens,
            topic=payload.topic
        )
        if success:
            return {"message": f"Unsubscribed from topic {payload.topic}"}
        else:
            raise HTTPException(status_code=500, detail="Failed to unsubscribe from topic")
    except Exception as e:
        logger.error(f"Error in unsubscribe_from_topic: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/health")
async def firebase_health_check():
    """
    Check Firebase service health
    """
    return {
        "status": "healthy" if firebase_service.initialized else "not_initialized",
        "message": "Firebase service is operational" if firebase_service.initialized else "Firebase not initialized"
    }
