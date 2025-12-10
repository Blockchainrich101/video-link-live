from app.db import get_db

def seed():
    db = get_db()

    print("🌱 Clearing old data...")
    db.follows.delete_many({})
    db.clips.delete_many({})
    db.rooms.delete_many({})
    db.users.delete_many({})

    print("🌱 Seeding users...")
    alice = {
        "_id": "user_alice",
        "display_name": "Alice",
        "email": "alice@example.com",
        "role": "creator",
    }
    bob = {
        "_id": "user_bob",
        "display_name": "Bob",
        "email": "bob@example.com",
        "role": "viewer",
    }
    charlie = {
        "_id": "user_charlie",
        "display_name": "Charlie",
        "email": "charlie@example.com",
        "role": "creator",
    }

    db.users.insert_many([alice, bob, charlie])

    print("🌱 Seeding rooms...")
    rooms = [
        {
            "_id": "room_1",
            "title": "Housing Q&A Live",
            "description": "Ask about renting, tenants' rights, and more.",
            "host_id": "user_alice",
            "host_name": "Alice",
            "is_live": True,
            "city": "Madison",
            "viewers_count": 123,
        },
        {
            "_id": "room_2",
            "title": "How to Start a Business",
            "description": "Entrepreneurship 101.",
            "host_id": "user_charlie",
            "host_name": "Charlie",
            "is_live": True,
            "city": "Milwaukee",
            "viewers_count": 76,
        },
        {
            "_id": "room_3",
            "title": "Mental Health Check-in",
            "description": "Daily support and mindset talks.",
            "host_id": "user_alice",
            "host_name": "Alice",
            "is_live": False,
            "city": "Madison",
            "viewers_count": 12,
        },
    ]
    db.rooms.insert_many(rooms)

    print("🌱 Seeding clips...")
    clips = [
        {
            "_id": "clip_1",
            "title": "What landlords don't tell you",
            "description": "Short clip about housing traps.",
            "creator_id": "user_alice",
            "creator_name": "Alice",
        },
        {
            "_id": "clip_2",
            "title": "Small business tax hacks",
            "description": "Quick tips for entrepreneurs.",
            "creator_id": "user_charlie",
            "creator_name": "Charlie",
        },
        {
            "_id": "clip_3",
            "title": "5-minute meditation",
            "description": "Breathing and calm.",
            "creator_id": "user_alice",
            "creator_name": "Alice",
        },
    ]
    db.clips.insert_many(clips)

    print("🌱 Seeding follows...")
    follows = [
        {
            "_id": "follow_1",
            "follower_id": "user_bob",
            "following_id": "user_alice",
        },
        {
            "_id": "follow_2",
            "follower_id": "user_bob",
            "following_id": "user_charlie",
        },
    ]
    db.follows.insert_many(follows)

    print("✅ Seed complete!")

if __name__ == "__main__":
    seed()
