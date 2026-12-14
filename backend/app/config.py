
import os
from dotenv import load_dotenv

load_dotenv()

APP_NAME = os.getenv("APP_NAME", "FindMyThing")
MONGODB_URI = os.getenv(
    "MONGODB_URI", "mongodb://localhost:27017"
)
MONGODB_DATABASE = os.getenv(
    "MONGODB_DATABASE", "findmything"
)

YOLO_MODEL = os.getenv("YOLO_MODEL", "yolo11n.pt")
CONFIDENCE_THRESHOLD = float(
    os.getenv("CONFIDENCE_THRESHOLD", "0.35")
)

FRAME_WIDTH = int(os.getenv("FRAME_WIDTH", "640"))
FRAME_HEIGHT = int(os.getenv("FRAME_HEIGHT", "480"))
MEMORY_INTERVAL_SECONDS = float(
    os.getenv("MEMORY_INTERVAL_SECONDS", "2")
)
