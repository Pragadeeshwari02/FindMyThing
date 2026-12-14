
from datetime import datetime, timezone
from app.database import memories, events


def save_detections(detections, frame_width, frame_height):

    now = datetime.now(timezone.utc)
    saved = []

    for item in detections:

        tracking_id = item["tracking_id"]

        if tracking_id is None:
            continue

        object_name = item["object_name"]

        center_x = (
            item["x"] + item["width"] / 2
        ) / frame_width

        center_y = (
            item["y"] + item["height"] / 2
        ) / frame_height

        position = {
            "x": round(center_x, 4),
            "y": round(center_y, 4)
        }

        record = {
            "tracking_id": tracking_id,
            "object_name": object_name,
            "position": position,
            "confidence": item["confidence"],
            "last_seen": now
        }

        memories.update_one(
            {"tracking_id": tracking_id},
            {
                "$set": record,
                "$setOnInsert": {
                    "first_seen": now
                }
            },
            upsert=True
        )

        event = {
            **record,
            "timestamp": now
        }

        events.insert_one(event)

        saved.append(record)

    return saved


def get_all_memories(limit=100):

    return list(
        memories.find(
            {},
            {"_id": 0}
        ).sort("last_seen", -1).limit(limit)
    )


def get_object_history(tracking_id, limit=100):

    return list(
        events.find(
            {"tracking_id": tracking_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(limit)
    )
