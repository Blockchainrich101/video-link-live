from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Literal, Optional
from ..db import get_db
from ..models import Room

router = APIRouter(prefix="/rooms", tags=["rooms"])


@router.get("/{room_id}", response_model=Room)
def get_room(room_id: str):
    """
    Get a single room by ID.
    Returns room details from MongoDB.
    """
    db = get_db()
    room_doc = db.rooms.find_one({"_id": room_id})
    
    if not room_doc:
        raise HTTPException(status_code=404, detail=f"Room {room_id} not found")
    
    return Room(
        id=str(room_doc["_id"]),
        title=room_doc["title"],
        description=room_doc.get("description"),
        host_name=room_doc.get("host_name", "Unknown"),
        is_live=room_doc.get("is_live", False),
        city=room_doc.get("city"),
        viewers_count=room_doc.get("viewers_count", 0),
    )


class LiveActionBody(BaseModel):
    action: Literal["start", "stop"]


@router.post("/{room_id}/live")
def set_live(room_id: str, body: LiveActionBody):
    """
    Start or stop a live stream for a room.
    Updates is_live status and adjusts viewer count.
    """
    db = get_db()
    room_doc = db.rooms.find_one({"_id": room_id})
    
    if not room_doc:
        raise HTTPException(status_code=404, detail="Room not found")
    
    is_live = body.action == "start"
    
    # Adjust viewer count based on action
    if is_live:
        # Starting stream: bump viewers if too low
        new_count = max(room_doc.get("viewers_count", 0), 25)
    else:
        # Stopping stream: reduce viewers
        new_count = max(room_doc.get("viewers_count", 0) // 2, 0)
    
    # Update room in MongoDB
    db.rooms.update_one(
        {"_id": room_id},
        {"$set": {"is_live": is_live, "viewers_count": new_count}}
    )
    
    return {
        "roomId": room_id,
        "isLive": is_live,
        "viewersCount": new_count,
    }


class FollowBody(BaseModel):
    userId: Optional[str] = None


@router.post("/{room_id}/follow")
def follow_creator(room_id: str, body: FollowBody):
    """
    Follow a room's host/creator.
    In production, this would create a follow relationship in the database.
    """
    db = get_db()
    room_doc = db.rooms.find_one({"_id": room_id})
    
    if not room_doc:
        raise HTTPException(status_code=404, detail="Room not found")
    
    # In a real system, you'd track user → creator follows in DB
    # For now, just acknowledge
    return {
        "roomId": room_id,
        "followed": True,
        "message": f"User {body.userId or 'anonymous'} is now following host {room_doc.get('host_name', 'Unknown')}.",
    }


@router.get("/{room_id}/stats")
def room_stats(room_id: str):
    """
    Get real-time statistics for a room.
    Returns current live status and viewer count.
    """
    db = get_db()
    room_doc = db.rooms.find_one({"_id": room_id})
    
    if not room_doc:
        raise HTTPException(status_code=404, detail="Room not found")
    
    return {
        "roomId": room_id,
        "isLive": room_doc.get("is_live", False),
        "viewersCount": room_doc.get("viewers_count", 0),
    }


@router.get("/{room_id}/summary")
def room_summary(room_id: str):
    """
    Generate an AI-powered summary of the room using OpenAI.
    """
    from ..services import llm_client
    
    db = get_db()
    room_doc = db.rooms.find_one({"_id": room_id})
    
    if not room_doc:
        raise HTTPException(status_code=404, detail="Room not found")
    
    # Extract room details
    title = room_doc.get("title", "Untitled")
    host_name = room_doc.get("host_name", "Unknown")
    description = room_doc.get("description")
    city = room_doc.get("city")
    viewers = room_doc.get("viewers_count", 0)
    
    try:
        # Call OpenAI to generate real summary
        summary_text = llm_client.summarize_room(
            title=title,
            host_name=host_name,
            description=description,
            city=city,
            viewers_count=viewers,
        )
    except Exception as e:
        # Log error and return fallback
        print(f"Failed to generate AI summary: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to generate AI summary. Please try again.",
        ) from e
    
    return {
        "roomId": room_id,
        "summary": summary_text,
        "source": "openai_chat",
        "model": llm_client.DEFAULT_MODEL,
    }
