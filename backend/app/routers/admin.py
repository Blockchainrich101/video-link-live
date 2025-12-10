from fastapi import APIRouter
from ..db import get_db

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/overview")
def overview():
    db = get_db()
    user_count = db.users.count_documents({})
    room_count = db.rooms.count_documents({})
    clip_count = db.clips.count_documents({})

    # placeholders for now:
    return {
        "userCount": user_count,
        "roomCount": room_count,
        "clipCount": clip_count,
        "experiencePlansLastHour": 0,
        "errorRate": 0.0,
        "avgLatency": 0.0,
    }
