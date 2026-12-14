
from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import os

app = Flask(__name__)
CORS(app)

DB_PATH = os.getenv("DB_PATH", "/app/honeypot.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


@app.route("/api/health")
def health():
    return jsonify({
        "status": "healthy",
        "service": "Honeypot API"
    })


@app.route("/api/stats")
def stats():
    conn = get_db()
    cursor = conn.cursor()

    sessions = cursor.execute(
        "SELECT COUNT(*) FROM sessions"
    ).fetchone()[0]

    commands = cursor.execute(
        "SELECT COUNT(*) FROM commands"
    ).fetchone()[0]

    ips = cursor.execute(
        "SELECT COUNT(DISTINCT src_ip) FROM sessions"
    ).fetchone()[0]

    conn.close()

    return jsonify({
        "total_attacks": sessions,
        "total_commands": commands,
        "unique_ips": ips
    })


@app.route("/api/sessions")
def sessions():
    conn = get_db()

    rows = conn.execute("""
        SELECT session_id, start_time, end_time,
               src_ip, src_port, client_version,
               username, success
        FROM sessions
        ORDER BY start_time DESC
        LIMIT 100
    """).fetchall()

    conn.close()

    return jsonify([dict(row) for row in rows])


@app.route("/api/commands")
def commands():
    conn = get_db()

    rows = conn.execute("""
        SELECT id, session_id, timestamp,
               command, response_type, mitre_tactic
        FROM commands
        ORDER BY id DESC
        LIMIT 100
    """).fetchall()

    conn.close()

    return jsonify([dict(row) for row in rows])


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
