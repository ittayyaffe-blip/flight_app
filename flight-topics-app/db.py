import os
import sqlite3
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "flights.db")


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
