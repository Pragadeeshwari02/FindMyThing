
from unittest.mock import patch


def test_search_empty_query():
    from app.services.search_service import search_object

    assert search_object("") is None
