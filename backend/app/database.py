
from pymongo import MongoClient, DESCENDING
from app.config import MONGODB_URI, MONGODB_DATABASE

client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=3000
)

db = client[MONGODB_DATABASE]

memories = db["object_memories"]
events = db["object_events"]


def initialize_database():
    client.admin.command("ping")

    memories.create_index(
        [("object_name", 1), ("last_seen", DESCENDING)]
    )

    events.create_index(
        [("timestamp", DESCENDING)]
    )

    events.create_index(
        [("tracking_id", 1), ("timestamp", DESCENDING)]
    )
