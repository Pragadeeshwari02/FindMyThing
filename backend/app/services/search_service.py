
from app.database import memories, events


def search_object(query):

    query = query.strip().lower()

    if not query:
        return None

    record = memories.find_one(
        {
            "object_name": {
                "$regex": f"^{query}$",
                "$options": "i"
            }
        },
        {"_id": 0},
        sort=[("last_seen", -1)]
    )

    if not record:
        return None

    return {
        "found": True,
        "object_name": record["object_name"],
        "tracking_id": record["tracking_id"],
        "last_position": record["position"],
        "last_seen": record["last_seen"].isoformat(),
        "confidence": record["confidence"]
    }


def get_recent_events(limit=50):

    return list(
        events.find(
            {},
            {"_id": 0}
        ).sort("timestamp", -1).limit(limit)
    )
