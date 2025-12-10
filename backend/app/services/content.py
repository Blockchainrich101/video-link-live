from typing import List, Optional
from ..db import get_db
from ..models import Room, Clip


def get_rooms_nearby(city: Optional[str] = None) -> List[Room]:
    db = get_db()
    query: dict = {"is_live": True}
    if city:
        query["city"] = {"$regex": f"^{city}$", "$options": "i"}

    docs = list(db.rooms.find(query).limit(20))
    return [
        Room(
            id=str(doc["_id"]),
            title=doc["title"],
            description=doc.get("description"),
            host_name=doc.get("host_name", "Unknown"),
            is_live=doc.get("is_live", True),
            city=doc.get("city"),
            viewers_count=doc.get("viewers_count", 0),
        )
        for doc in docs
    ]


def get_clips_for_topic(topic: Optional[str] = None) -> List[Clip]:
    db = get_db()
    if topic:
        regex = {"$regex": topic, "$options": "i"}
        query = {"$or": [{"title": regex}, {"description": regex}]}
    else:
        query = {}

    docs = list(db.clips.find(query).limit(20))
    return [
        Clip(
            id=str(doc["_id"]),
            title=doc["title"],
            description=doc.get("description"),
            creator_name=doc.get("creator_name", "Unknown"),
        )
        for doc in docs
    ]
