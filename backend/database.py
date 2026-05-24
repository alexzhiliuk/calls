import sqlite3
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "calls.db")


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    conn = get_conn()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS managers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS calls (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            manager_id INTEGER NOT NULL REFERENCES managers(id),
            created_at DATETIME NOT NULL DEFAULT (datetime('now')),
            transcript TEXT NOT NULL,
            total_score REAL,
            summary TEXT,
            raw_analysis TEXT
        );
        CREATE TABLE IF NOT EXISTS scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            call_id INTEGER NOT NULL REFERENCES calls(id),
            criterion_key TEXT NOT NULL,
            criterion_name TEXT NOT NULL,
            score REAL NOT NULL,
            comment TEXT
        );
    """)
    conn.commit()
    conn.close()


def create_manager(name: str) -> dict:
    conn = get_conn()
    cur = conn.execute("INSERT INTO managers (name) VALUES (?)", (name,))
    manager_id = cur.lastrowid
    conn.commit()
    conn.close()
    return {"id": manager_id, "name": name}


def get_managers() -> list:
    conn = get_conn()
    rows = conn.execute("""
        SELECT m.id, m.name,
               COALESCE(AVG(c.total_score), 0) AS avg_score,
               COUNT(c.id) AS calls_count
        FROM managers m
        LEFT JOIN calls c ON c.manager_id = m.id
        GROUP BY m.id
        ORDER BY m.name
    """).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def create_call(manager_id: int, transcript: str, total_score: float,
                summary: str, raw_analysis: str, scores: list) -> int:
    conn = get_conn()
    cur = conn.execute(
        "INSERT INTO calls (manager_id, transcript, total_score, summary, raw_analysis) VALUES (?, ?, ?, ?, ?)",
        (manager_id, transcript, total_score, summary, raw_analysis)
    )
    call_id = cur.lastrowid
    for s in scores:
        conn.execute(
            "INSERT INTO scores (call_id, criterion_key, criterion_name, score, comment) VALUES (?, ?, ?, ?, ?)",
            (call_id, s["key"], s["name"], s["score"], s["comment"])
        )
    conn.commit()
    conn.close()
    return call_id


def get_calls() -> list:
    conn = get_conn()
    rows = conn.execute("""
        SELECT c.id, c.manager_id, m.name AS manager_name,
               c.created_at, c.total_score, c.summary
        FROM calls c
        JOIN managers m ON m.id = c.manager_id
        ORDER BY c.created_at DESC
        LIMIT 50
    """).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_call(call_id: int) -> dict | None:
    conn = get_conn()
    row = conn.execute("""
        SELECT c.id, c.manager_id, m.name AS manager_name,
               c.created_at, c.total_score, c.summary, c.transcript
        FROM calls c
        JOIN managers m ON m.id = c.manager_id
        WHERE c.id = ?
    """, (call_id,)).fetchone()
    if not row:
        conn.close()
        return None
    call = dict(row)
    scores = conn.execute(
        "SELECT criterion_key AS key, criterion_name AS name, score, comment FROM scores WHERE call_id = ?",
        (call_id,)
    ).fetchall()
    call["scores"] = [dict(s) for s in scores]
    conn.close()
    return call
