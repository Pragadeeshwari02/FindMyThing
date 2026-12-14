
from fastapi import APIRouter, HTTPException

from app.services.memory_service import (
    get_all_memories,
    get_object_history
)

router = APIRouter(prefix="/api/memory", tags=["Memory"])


@router.get("/")
def list_memories():

    return {
        "memories": get_all_memories()
    }


@router.get("/history/{tracking_id}")
def object_history(tracking_id: int):

    history = get_object_history(tracking_id)

    if not history:
        raise HTTPException(
            status_code=404,
            detail="No history found"
        )

    return {"history": history}
