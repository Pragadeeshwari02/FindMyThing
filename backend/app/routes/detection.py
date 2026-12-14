
import cv2
import numpy as np
import asyncio

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.services.detector import ObjectDetector
from app.services.memory_service import save_detections
from app.config import (
    FRAME_WIDTH,
    FRAME_HEIGHT,
    MEMORY_INTERVAL_SECONDS
)

router = APIRouter()

detector = ObjectDetector()


@router.websocket("/ws/detect")
async def live_detection(websocket: WebSocket):

    await websocket.accept()

    last_saved = 0

    try:

        while True:

            image_bytes = await websocket.receive_bytes()

            array = np.frombuffer(
                image_bytes,
                dtype=np.uint8
            )

            frame = cv2.imdecode(
                array,
                cv2.IMREAD_COLOR
            )

            if frame is None:
                continue

            frame = cv2.resize(
                frame,
                (FRAME_WIDTH, FRAME_HEIGHT)
            )

            detections = await asyncio.to_thread(
                detector.detect_and_track,
                frame
            )

            now = asyncio.get_running_loop().time()

            if now - last_saved >= MEMORY_INTERVAL_SECONDS:

                await asyncio.to_thread(
                    save_detections,
                    detections,
                    FRAME_WIDTH,
                    FRAME_HEIGHT
                )

                last_saved = now

            await websocket.send_json({
                "detections": detections,
                "frame_width": FRAME_WIDTH,
                "frame_height": FRAME_HEIGHT
            })

    except WebSocketDisconnect:
        print("Camera disconnected")
