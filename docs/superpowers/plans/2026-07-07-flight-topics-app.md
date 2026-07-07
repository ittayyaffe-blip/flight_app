# Flight Topics App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Streamlit + SQLite teaching demo where a user adds flights and, per flight, adds free-text "topics" — demonstrating the dashboard ↔ form ↔ DB connection to students.

**Architecture:** Two Python files: `db.py` holds plain `sqlite3` functions (no ORM, no Streamlit import — testable in isolation), `app.py` holds the Streamlit UI (two tabs: Flights, Topics) and imports `db.py`. This splits UI from persistence so `db.py` can be unit-tested without a Streamlit runtime, while still matching the spec's "no ORM, no multi-page, minimal files" intent.

**Tech Stack:** Python stdlib `sqlite3`, `streamlit` (only third-party dependency).

## Global Constraints

- Add + view only — no edit, no delete, no auth, single user (per spec).
- No ORM, no pandas, no multi-page Streamlit routing (per spec).
- SQLite file `flights.db`, created via `CREATE TABLE IF NOT EXISTS` on first run (per spec).
- All files live under `RevOps/flight-topics-app/` (per spec).
- This directory is not a git repository — no `git commit` steps in this plan. If the user later wants git, that's a separate ask.

---

### Task 1: DB layer (`db.py`)

**Files:**
- Create: `RevOps/flight-topics-app/db.py`
- Test: `RevOps/flight-topics-app/test_db.py`

**Interfaces:**
- Produces: `init_db(db_path=DB_PATH)`, `insert_flight(flight_number: str, flight_date: str, route: str, db_path=DB_PATH)`, `get_flights(db_path=DB_PATH) -> list[dict]`, `insert_topic(flight_id: int, topic: str, db_path=DB_PATH)`, `get_topics(flight_id: int, db_path=DB_PATH) -> list[dict]`. Task 2 imports these by name from `db.py`.

- [ ] **Step 1: Write the failing test**

```python
# RevOps/flight-topics-app/test_db.py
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
```

- [ ] **Step 2: Run test to verify it fails**

Run (from `RevOps/flight-topics-app/`): `python test_db.py`
Expected: `ModuleNotFoundError: No module named 'db'` (file doesn't exist yet)

- [ ] **Step 3: Write minimal implementation**

```python
# RevOps/flight-topics-app/db.py
import sqlite3
from datetime import datetime

DB_PATH = "flights.db"


def get_connection(db_path=DB_PATH):
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(db_path=DB_PATH):
    conn = get_connection(db_path)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS flights (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            flight_number TEXT NOT NULL,
            flight_date TEXT NOT NULL,
            route TEXT
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS topics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            flight_id INTEGER NOT NULL REFERENCES flights(id),
            topic TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )
    conn.commit()
    conn.close()


def insert_flight(flight_number, flight_date, route, db_path=DB_PATH):
    conn = get_connection(db_path)
    conn.execute(
        "INSERT INTO flights (flight_number, flight_date, route) VALUES (?, ?, ?)",
        (flight_number, flight_date, route),
    )
    conn.commit()
    conn.close()


def get_flights(db_path=DB_PATH):
    conn = get_connection(db_path)
    rows = conn.execute("SELECT * FROM flights ORDER BY id DESC").fetchall()
    conn.close()
    return [dict(row) for row in rows]


def insert_topic(flight_id, topic, db_path=DB_PATH):
    conn = get_connection(db_path)
    conn.execute(
        "INSERT INTO topics (flight_id, topic, created_at) VALUES (?, ?, ?)",
        (flight_id, topic, datetime.now().isoformat(timespec="seconds")),
    )
    conn.commit()
    conn.close()


def get_topics(flight_id, db_path=DB_PATH):
    conn = get_connection(db_path)
    rows = conn.execute(
        "SELECT * FROM topics WHERE flight_id = ? ORDER BY id DESC", (flight_id,)
    ).fetchall()
    conn.close()
    return [dict(row) for row in rows]
```

- [ ] **Step 4: Run test to verify it passes**

Run (from `RevOps/flight-topics-app/`): `python test_db.py`
Expected: `OK`

---

### Task 2: Streamlit UI (`app.py`)

**Files:**
- Create: `RevOps/flight-topics-app/app.py`

**Interfaces:**
- Consumes: `db.init_db()`, `db.insert_flight(flight_number, flight_date, route)`, `db.get_flights()`, `db.insert_topic(flight_id, topic)`, `db.get_topics(flight_id)` — all from Task 1's `db.py`.

- [ ] **Step 1: Write the implementation**

```python
# RevOps/flight-topics-app/app.py
import streamlit as st

import db

db.init_db()

st.title("Flight Topics")

tab_flights, tab_topics = st.tabs(["Flights", "Topics"])

with tab_flights:
    with st.form("add_flight", clear_on_submit=True):
        flight_number = st.text_input("Flight number")
        flight_date = st.date_input("Flight date")
        route = st.text_input("Route")
        submitted = st.form_submit_button("Add flight")
        if submitted:
            if flight_number and route:
                db.insert_flight(flight_number, str(flight_date), route)
                st.success(f"Added flight {flight_number}")
            else:
                st.warning("Flight number and route are required")

    st.dataframe(db.get_flights())

with tab_topics:
    flights = db.get_flights()
    if not flights:
        st.info("Add a flight first.")
    else:
        options = {
            f"{f['flight_number']} — {f['flight_date']}": f["id"] for f in flights
        }
        selected_label = st.selectbox("Flight", options.keys())
        selected_id = options[selected_label]

        with st.form("add_topic", clear_on_submit=True):
            topic_text = st.text_input("Topic")
            submitted = st.form_submit_button("Add topic")
            if submitted:
                if topic_text:
                    db.insert_topic(selected_id, topic_text)
                    st.success("Added topic")
                else:
                    st.warning("Topic text is required")

        st.dataframe(db.get_topics(selected_id))
```

- [ ] **Step 2: Manual verification**

This is a Streamlit UI script — not unit-testable the way `db.py` is. Verify by
running it (this also depends on Task 3's `requirements.txt` being installed):

Run: `streamlit run app.py` from `RevOps/flight-topics-app/`
Then in the browser:
1. Flights tab: add a flight (e.g. `LY001`, today's date, `TLV-JFK`) → row appears in the table below.
2. Topics tab: select `LY001`, add a topic (e.g. `Crew briefing`) → row appears in the table below, filtered to that flight.
Expected: no tracebacks in the terminal; both tables show the inserted rows.

---

### Task 3: Packaging (`requirements.txt`, launch config)

**Files:**
- Create: `RevOps/flight-topics-app/requirements.txt`
- Modify: `RevOps/.claude/launch.json`

**Interfaces:**
- Consumes: nothing (no code dependency on Tasks 1–2's internals — just runs them).

- [ ] **Step 1: Write requirements.txt**

```
streamlit
```

- [ ] **Step 2: Install and sanity-check**

Run (from `RevOps/flight-topics-app/`): `pip install -r requirements.txt`
Expected: streamlit installs without error.

- [ ] **Step 3: Add launch.json entry**

Modify `RevOps/.claude/launch.json` — add a second entry to the `configurations`
array (keep the existing `revops-site` entry unchanged):

```json
{
  "version": "0.0.1",
  "configurations": [
    {
      "name": "revops-site",
      "runtimeExecutable": "python",
      "runtimeArgs": ["-m", "http.server", "3333"],
      "port": 3333
    },
    {
      "name": "flight-topics-app",
      "runtimeExecutable": "streamlit",
      "runtimeArgs": ["run", "flight-topics-app/app.py", "--server.port", "8502", "--server.headless", "true"],
      "port": 8502
    }
  ]
}
```

- [ ] **Step 4: Verify via preview tool**

Start the `flight-topics-app` configuration with the preview tool and confirm
the Streamlit app loads at port 8502 with the "Flight Topics" title visible.
