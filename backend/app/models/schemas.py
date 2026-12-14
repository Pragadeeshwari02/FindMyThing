
from pydantic import BaseModel
from typing import Optional


class ObjectSearchRequest(BaseModel):
    query: str


class DetectionResponse(BaseModel):
    object_name: str
    tracking_id: Optional[int] = None
    confidence: float
    x: float
    y: float
    width: float
    height: float
