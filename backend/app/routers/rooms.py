from fastapi import APIRouter, HTTPException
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
