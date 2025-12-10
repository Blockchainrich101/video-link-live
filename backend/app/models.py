from typing import List, Optional, Literal, Any
from pydantic import BaseModel


class User(BaseModel):
    id: str
    display_name: str
    role: Literal["viewer", "creator", "admin"] = "viewer"


class Room(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    host_name: str
    is_live: bool = True
    city: Optional[str] = None
    viewers_count: int = 0


class Clip(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    creator_name: str


class ExperienceIntent(BaseModel):
    type: str  # e.g. "find_rooms", "home"
    query: Optional[str] = None


class DataSource(BaseModel):
    type: str                   # "static", "rooms_nearby", "clips_for_you"
    params: Optional[dict] = None
    items: Optional[List[Any]] = None  # rooms, clips, etc.


class ExperienceSection(BaseModel):
    id: str
    type: str                   # "hero_room", "rooms_list", "clips_list"
    title: Optional[str] = None
    dataSource: Optional[DataSource] = None


class ExperiencePlan(BaseModel):
    layoutType: str             # "wayfinder_result", "home", etc.
    intent: ExperienceIntent
    sections: List[ExperienceSection]
