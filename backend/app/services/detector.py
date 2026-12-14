
from ultralytics import YOLO
from app.config import YOLO_MODEL, CONFIDENCE_THRESHOLD

class ObjectDetector:

    def __init__(self):
        self.model = YOLO(YOLO_MODEL)

    def detect_and_track(self, frame):

        results = self.model.track(
            frame,
            persist=True,
            tracker="bytetrack.yaml",
            conf=CONFIDENCE_THRESHOLD,
            verbose=False
        )

        detections = []

        for result in results:

            boxes = result.boxes

            if boxes is None:
                continue

            for box in boxes:

                coords = box.xyxy[0].cpu().tolist()

                x1, y1, x2, y2 = coords

                class_id = int(box.cls[0].item())
                confidence = float(box.conf[0].item())

                tracking_id = None

                if box.id is not None:
                    tracking_id = int(box.id[0].item())

                detections.append({
                    "object_name": self.model.names[class_id],
                    "tracking_id": tracking_id,
                    "confidence": confidence,
                    "x": float(x1),
                    "y": float(y1),
                    "width": float(x2 - x1),
                    "height": float(y2 - y1)
                })

        return detections
