
from ultralytics import YOLO

print("Loading FindMyThing model...")

model = YOLO("../models/yolo11n.pt")

print("Model loaded successfully!")

print("\nAvailable object classes:")

for class_id, class_name in model.names.items():
    print(class_id, class_name)

print("\nTotal classes:", len(model.names))
