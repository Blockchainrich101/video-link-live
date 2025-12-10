from typing import List, Optional
from ..models import ExperiencePlan, ExperienceIntent, ExperienceSection, DataSource
from . import content


def build_wayfinder_plan(query: str, context_summary: str, city: Optional[str] = None) -> ExperiencePlan:
    # Very simple intent detection
    intent_type = "find_rooms"
    if "clip" in query.lower():
        intent_type = "find_clips"

    sections: List[ExperienceSection] = []

    # Hero section
    hero_rooms = content.get_rooms_nearby(city)
    hero_room = hero_rooms[0] if hero_rooms else None
    if hero_room:
        sections.append(
            ExperienceSection(
                id="hero_room",
                type="hero_room",
                title="Featured live room",
                dataSource=DataSource(
                    type="static",
                    items=[hero_room.model_dump()]
                ),
            )
        )

    # Rooms list
    sections.append(
        ExperienceSection(
            id="rooms_nearby",
            type="rooms_list",
            title="Rooms near you",
            dataSource=DataSource(
                type="rooms_nearby",
                params={"city": city},
                items=[r.model_dump() for r in hero_rooms],
            ),
        )
    )

    # Clips related
    clips = content.get_clips_for_topic(query)
    sections.append(
        ExperienceSection(
            id="clips_on_topic",
            type="clips_list",
            title="Clips related to your search",
            dataSource=DataSource(
                type="clips_for_you",
                params={"query": query},
                items=[c.model_dump() for c in clips],
            ),
        )
    )

    return ExperiencePlan(
        layoutType="wayfinder_result",
        intent=ExperienceIntent(type=intent_type, query=query),
        sections=sections,
    )


def build_home_plan(context_summary: str) -> ExperiencePlan:
    # For now: static-ish home plan using same content functions
    rooms = content.get_rooms_nearby(None)
    clips = content.get_clips_for_topic(None)

    sections: List[ExperienceSection] = []

    # Hero from first room
    hero_room = rooms[0] if rooms else None
    if hero_room:
        sections.append(
            ExperienceSection(
                id="hero_room",
                type="hero_room",
                title="Featured live room for you",
                dataSource=DataSource(
                    type="static",
                    items=[hero_room.model_dump()],
                ),
            )
        )

    sections.append(
        ExperienceSection(
            id="rooms_nearby",
            type="rooms_list",
            title="Live rooms near you",
            dataSource=DataSource(
                type="rooms_nearby",
                items=[r.model_dump() for r in rooms],
            ),
        )
    )

    sections.append(
        ExperienceSection(
            id="clips_for_you",
            type="clips_list",
            title="Clips for you",
            dataSource=DataSource(
                type="clips_for_you",
                items=[c.model_dump() for c in clips],
            ),
        )
    )

    return ExperiencePlan(
        layoutType="home",
        intent=ExperienceIntent(type="home", query=None),
        sections=sections,
    )
