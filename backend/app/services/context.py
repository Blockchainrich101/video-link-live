from typing import Optional
from ..db import get_db
from ..models import User


def get_user(user_id: Optional[str]) -> Optional[User]:
    if not user_id:
        return None
    db = get_db()
    doc = db.users.find_one({"_id": user_id})
    if not doc:
        return None
    return User(
        id=str(doc["_id"]),
        display_name=doc.get("display_name", "Unknown"),
        role=doc.get("role", "viewer"),
    )


def build_context_summary(user_id: Optional[str]) -> str:
    user = get_user(user_id)
    if not user:
        return "Anonymous or unknown user with no history."

    # For now we keep it simple; later this can summarize behavior from rooms/clips/follows.
    return f"User {user.display_name} (role: {user.role}) exploring VideoLink Live."
