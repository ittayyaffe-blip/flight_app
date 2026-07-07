# Flight Topics App — Design

## Purpose

A teaching demo for RevOps course students showing how a dashboard, a form, and a
database connect end-to-end. The user manually adds flights and, per flight, adds
"topics" (agenda/discussion items) through a Streamlit UI backed by SQLite.

## Scope

- Add flights (flight number, date, route) and view them in a table.
- Pick an existing flight and add topics (free-text) to it; view that flight's
  topics in a table.
- Add + view only — no edit/delete, no auth, single user.

## Architecture

Single-file Streamlit app, stdlib `sqlite3` (no ORM), no multi-page routing.
Chosen over a multi-page app or an ORM because the scope (2 entities, add+view)
doesn't need either, and hiding SQL behind an ORM works against the teaching goal
of showing the dashboard ↔ form ↔ DB connection explicitly.

## Data model

SQLite file `flights.db`, created automatically on first run via
`CREATE TABLE IF NOT EXISTS`.

```sql
CREATE TABLE flights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    flight_number TEXT NOT NULL,
    flight_date TEXT NOT NULL,
    route TEXT
);

CREATE TABLE topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    flight_id INTEGER NOT NULL REFERENCES flights(id),
    topic TEXT NOT NULL,
    created_at TEXT NOT NULL
);
```

## UI

Two tabs in `st.tabs`:

- **Flights** — form (flight number, date, route) → insert on submit → table of
  all flights below, newest first.
- **Topics** — selectbox listing flights as `"{flight_number} — {flight_date}"`
  → form (topic text) → insert on submit with the selected `flight_id` and current
  timestamp → table of that flight's topics below, newest first.

Both tables render directly from `sqlite3` query results (list of dict rows) —
no pandas dependency needed.

## Error handling

Required fields (flight number, date, route, topic text) are validated by
Streamlit's `required`-style pattern: submit button only inserts if the field is
non-empty, otherwise `st.warning` and no insert. No other validation needed —
single-user teaching tool, not a production system.

## Files

- `RevOps/flight-topics-app/app.py` — the whole app
- `RevOps/flight-topics-app/requirements.txt` — `streamlit`
- `.claude/launch.json` — add a `flight-topics-app` entry (`streamlit run
  flight-topics-app/app.py --server.port 8502 --server.headless true`, port 8502)
  so it can be started via the preview tool

## Testing

One smoke check: a `if __name__ == "__main__"`-style block is not applicable to
a Streamlit script, so instead the DB init function gets a tiny standalone
`test_db.py` that creates a temp DB, inserts a flight + topic, and asserts they
round-trip — the smallest thing that fails if the schema/insert logic breaks.
