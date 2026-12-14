
from fastapi import APIRouter

from app.models.schemas import ObjectSearchRequest
from app.services.search_service import (
    search_object,
    get_recent_events
)

router = APIRouter(prefix="/api/search", tags=["Search"])


@router.post("/")
def find_object(request: ObjectSearchRequest):

    result = search_object(request.query)

    if result is None:
        return {
            "found": False,
            "message": "Object not found in visual memory"
        }

    return result


@router.get("/events")
def recent_events():

    return {
        "events": get_recent_events()
    }
