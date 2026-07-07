import os
import tempfile

import db


def test_flight_and_topic_round_trip():
    fd, path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    try:
        db.init_db(db_path=path)
        db.insert_flight("LY001", "2026-07-07", "TLV-JFK", db_path=path)
        flights = db.get_flights(db_path=path)
        assert len(flights) == 1
        assert flights[0]["flight_number"] == "LY001"

        flight_id = flights[0]["id"]
        db.insert_topic(flight_id, "Crew briefing", db_path=path)
        topics = db.get_topics(flight_id, db_path=path)
        assert len(topics) == 1
        assert topics[0]["topic"] == "Crew briefing"
    finally:
        os.remove(path)


if __name__ == "__main__":
    test_flight_and_topic_round_trip()
    print("OK")
