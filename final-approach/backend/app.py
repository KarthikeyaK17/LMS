from flask import Flask, request, jsonify
from flask_cors import CORS
from database import init_db, get_db
from ai_service import generate_ai_content
from dotenv import load_dotenv
import validators
import datetime
import os

load_dotenv()
app = Flask(__name__)

cors_origins = [
    origin.strip()
    for origin in os.environ.get("CORS_ORIGINS", "*").split(",")
    if origin.strip()
]
CORS(app, resources={r"/api/*": {"origins": cors_origins}})

init_db()


def now_iso():
    return datetime.datetime.utcnow().isoformat()


def priority_to_score(priority):
    return {"High": 88, "Medium": 62, "Low": 34}.get(priority, 50)


def log_activity(db, lead_id, action, detail=None):
    db.execute(
        """INSERT INTO lead_activities (lead_id, action, detail, created_at)
           VALUES (?, ?, ?, ?)""",
        (lead_id, action, detail, now_iso()),
    )


# ─── Health Check ────────────────────────────────────────────────────────────
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "LeadManagement System (LMS)"})


# ─── Create Lead ─────────────────────────────────────────────────────────────
@app.route("/api/leads", methods=["POST"])
def create_lead():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    errors = validators.validate_lead(data)
    if errors:
        return jsonify({"errors": errors}), 422

    name          = data["name"].strip()
    email         = data["email"].strip().lower()
    phone         = data.get("phone", "").strip()
    business_type = data["business_type"].strip()
    message       = data["message"].strip()

    lead_payload = {
        "name": name,
        "email": email,
        "phone": phone,
        "business_type": business_type,
        "message": message,
    }
    ai_result = generate_ai_content(lead_payload)

    db = get_db()
    cursor = db.execute(
        """INSERT INTO leads
           (name, email, phone, business_type, message, status, created_at,
            ai_summary, ai_priority, ai_followup)
           VALUES (?, ?, ?, ?, ?, 'New', ?, ?, ?, ?)""",
        (
            name,
            email,
            phone,
            business_type,
            message,
            now_iso(),
            ai_result["summary"],
            ai_result["priority"],
            ai_result["followup"],
        )
    )
    lead_id = cursor.lastrowid
    db.execute(
        "UPDATE leads SET lead_score = ? WHERE id = ?",
        (priority_to_score(ai_result["priority"]), lead_id),
    )
    log_activity(db, lead_id, "Lead created", f"Priority set to {ai_result['priority']}")
    db.commit()

    lead = db.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
    return jsonify({"message": "Lead created successfully", "lead": dict(lead)}), 201


# ─── Get All Leads (with search + filter) ────────────────────────────────────
@app.route("/api/leads", methods=["GET"])
def get_leads():
    search = request.args.get("search", "").strip()
    status = request.args.get("status", "").strip()
    page   = max(1, int(request.args.get("page", 1)))
    limit  = min(100, int(request.args.get("limit", 50)))
    offset = (page - 1) * limit

    db     = get_db()
    query  = "SELECT * FROM leads WHERE 1=1"
    params = []

    if search:
        query += " AND (name LIKE ? OR email LIKE ? OR business_type LIKE ?)"
        like   = f"%{search}%"
        params.extend([like, like, like])

    if status and status != "All":
        query += " AND status = ?"
        params.append(status)

    total = db.execute(
        query.replace("SELECT *", "SELECT COUNT(*)"), params
    ).fetchone()[0]

    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
    params.extend([limit, offset])

    leads = [dict(r) for r in db.execute(query, params).fetchall()]

    stats = {
        "total":     db.execute("SELECT COUNT(*) FROM leads").fetchone()[0],
        "new":       db.execute("SELECT COUNT(*) FROM leads WHERE status='New'").fetchone()[0],
        "contacted": db.execute("SELECT COUNT(*) FROM leads WHERE status='Contacted'").fetchone()[0],
        "closed":    db.execute("SELECT COUNT(*) FROM leads WHERE status='Closed'").fetchone()[0],
    }

    return jsonify({
        "leads":      leads,
        "total":      total,
        "page":       page,
        "limit":      limit,
        "total_pages": (total + limit - 1) // limit,
        "stats":      stats,
    })


# ─── Get Single Lead ─────────────────────────────────────────────────────────
@app.route("/api/leads/<int:lead_id>", methods=["GET"])
def get_lead(lead_id):
    db   = get_db()
    lead = db.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
    if not lead:
        return jsonify({"error": "Lead not found"}), 404
    return jsonify(dict(lead))


# ─── Update Lead Status ───────────────────────────────────────────────────────
@app.route("/api/leads/<int:lead_id>/status", methods=["PATCH"])
def update_status(lead_id):
    data = request.get_json()
    status = data.get("status", "").strip() if data else ""

    if status not in ("New", "Contacted", "Closed"):
        return jsonify({"error": "Invalid status. Must be New, Contacted, or Closed"}), 422

    db   = get_db()
    lead = db.execute("SELECT id FROM leads WHERE id = ?", (lead_id,)).fetchone()
    if not lead:
        return jsonify({"error": "Lead not found"}), 404

    now = now_iso()
    db.execute(
        "UPDATE leads SET status = ?, last_contacted_at = ? WHERE id = ?",
        (status, now if status == "Contacted" else None, lead_id)
    )
    log_activity(db, lead_id, "Status updated", f"Status changed to {status}")
    db.commit()

    updated = db.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
    return jsonify({"message": "Status updated", "lead": dict(updated)})


@app.route("/api/leads/<int:lead_id>/priority", methods=["PATCH"])
def update_priority(lead_id):
    data = request.get_json()
    priority = data.get("priority", "").strip() if data else ""

    if priority not in ("High", "Medium", "Low"):
        return jsonify({"error": "Invalid priority. Must be High, Medium, or Low"}), 422

    db = get_db()
    lead = db.execute("SELECT id FROM leads WHERE id = ?", (lead_id,)).fetchone()
    if not lead:
        return jsonify({"error": "Lead not found"}), 404

    db.execute(
        "UPDATE leads SET ai_priority = ?, lead_score = ? WHERE id = ?",
        (priority, priority_to_score(priority), lead_id),
    )
    log_activity(db, lead_id, "Priority updated", f"Priority set to {priority}")
    db.commit()

    updated = db.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
    return jsonify({"message": "Priority updated", "lead": dict(updated)})


@app.route("/api/leads/<int:lead_id>/followup", methods=["PATCH"])
def update_followup(lead_id):
    data = request.get_json()
    next_followup_at = data.get("next_followup_at", "").strip() if data else ""

    db = get_db()
    lead = db.execute("SELECT id FROM leads WHERE id = ?", (lead_id,)).fetchone()
    if not lead:
        return jsonify({"error": "Lead not found"}), 404

    db.execute(
        "UPDATE leads SET next_followup_at = ? WHERE id = ?",
        (next_followup_at or None, lead_id),
    )
    detail = f"Next follow-up set to {next_followup_at}" if next_followup_at else "Follow-up date cleared"
    log_activity(db, lead_id, "Follow-up scheduled", detail)
    db.commit()

    updated = db.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
    return jsonify({"message": "Follow-up updated", "lead": dict(updated)})


@app.route("/api/leads/<int:lead_id>/notes", methods=["GET"])
def get_notes(lead_id):
    db = get_db()
    lead = db.execute("SELECT id FROM leads WHERE id = ?", (lead_id,)).fetchone()
    if not lead:
        return jsonify({"error": "Lead not found"}), 404

    notes = [
        dict(row)
        for row in db.execute(
            "SELECT * FROM lead_notes WHERE lead_id = ? ORDER BY created_at DESC",
            (lead_id,),
        ).fetchall()
    ]
    return jsonify({"notes": notes})


@app.route("/api/leads/<int:lead_id>/notes", methods=["POST"])
def add_note(lead_id):
    data = request.get_json()
    note = data.get("note", "").strip() if data else ""
    if len(note) < 2:
        return jsonify({"error": "Note must be at least 2 characters"}), 422
    if len(note) > 1000:
        return jsonify({"error": "Note must be under 1000 characters"}), 422

    db = get_db()
    lead = db.execute("SELECT id FROM leads WHERE id = ?", (lead_id,)).fetchone()
    if not lead:
        return jsonify({"error": "Lead not found"}), 404

    cursor = db.execute(
        """INSERT INTO lead_notes (lead_id, note, created_at)
           VALUES (?, ?, ?)""",
        (lead_id, note, now_iso()),
    )
    log_activity(db, lead_id, "Note added", note[:140])
    db.commit()

    created = db.execute("SELECT * FROM lead_notes WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return jsonify({"message": "Note added", "note": dict(created)}), 201


@app.route("/api/leads/<int:lead_id>/activities", methods=["GET"])
def get_activities(lead_id):
    db = get_db()
    lead = db.execute("SELECT id FROM leads WHERE id = ?", (lead_id,)).fetchone()
    if not lead:
        return jsonify({"error": "Lead not found"}), 404

    activities = [
        dict(row)
        for row in db.execute(
            "SELECT * FROM lead_activities WHERE lead_id = ? ORDER BY created_at DESC",
            (lead_id,),
        ).fetchall()
    ]
    return jsonify({"activities": activities})


# ─── Delete Lead ──────────────────────────────────────────────────────────────
@app.route("/api/leads/<int:lead_id>", methods=["DELETE"])
def delete_lead(lead_id):
    db   = get_db()
    lead = db.execute("SELECT id FROM leads WHERE id = ?", (lead_id,)).fetchone()
    if not lead:
        return jsonify({"error": "Lead not found"}), 404

    db.execute("DELETE FROM leads WHERE id = ?", (lead_id,))
    db.commit()
    return jsonify({"message": "Lead deleted successfully"})


# ─── Generate AI Content ──────────────────────────────────────────────────────
@app.route("/api/leads/<int:lead_id>/ai", methods=["POST"])
def generate_ai(lead_id):
    db   = get_db()
    lead = db.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
    if not lead:
        return jsonify({"error": "Lead not found"}), 404

    lead_dict = dict(lead)

    force = request.get_json(silent=True) or {}
    if not force.get("force") and lead_dict.get("ai_summary"):
        return jsonify({
            "ai_summary":  lead_dict["ai_summary"],
            "ai_priority": lead_dict["ai_priority"],
            "ai_followup": lead_dict["ai_followup"],
            "cached":      True,
        })

    result = generate_ai_content(lead_dict)

    db.execute(
        """UPDATE leads SET ai_summary = ?, ai_priority = ?, ai_followup = ?, lead_score = ?
           WHERE id = ?""",
        (
            result["summary"],
            result["priority"],
            result["followup"],
            priority_to_score(result["priority"]),
            lead_id,
        )
    )
    log_activity(db, lead_id, "AI generated", f"Priority suggested as {result['priority']}")
    db.commit()

    return jsonify({
        "ai_summary":  result["summary"],
        "ai_priority": result["priority"],
        "ai_followup": result["followup"],
        "cached":      False,
    })


# ─── Stats Endpoint ───────────────────────────────────────────────────────────
@app.route("/api/stats", methods=["GET"])
def get_stats():
    db = get_db()
    stats = {
        "total":        db.execute("SELECT COUNT(*) FROM leads").fetchone()[0],
        "new":          db.execute("SELECT COUNT(*) FROM leads WHERE status='New'").fetchone()[0],
        "contacted":    db.execute("SELECT COUNT(*) FROM leads WHERE status='Contacted'").fetchone()[0],
        "closed":       db.execute("SELECT COUNT(*) FROM leads WHERE status='Closed'").fetchone()[0],
        "this_week":    db.execute(
            "SELECT COUNT(*) FROM leads WHERE created_at >= date('now','-7 days')"
        ).fetchone()[0],
        "ai_generated": db.execute(
            "SELECT COUNT(*) FROM leads WHERE ai_summary IS NOT NULL"
        ).fetchone()[0],
        "high_priority": db.execute(
            "SELECT COUNT(*) FROM leads WHERE ai_priority='High'"
        ).fetchone()[0],
        "medium_priority": db.execute(
            "SELECT COUNT(*) FROM leads WHERE ai_priority='Medium'"
        ).fetchone()[0],
        "low_priority": db.execute(
            "SELECT COUNT(*) FROM leads WHERE ai_priority='Low'"
        ).fetchone()[0],
        "followups_due": db.execute(
            "SELECT COUNT(*) FROM leads WHERE next_followup_at IS NOT NULL AND date(next_followup_at) <= date('now') AND status != 'Closed'"
        ).fetchone()[0],
        "scheduled_followups": db.execute(
            "SELECT COUNT(*) FROM leads WHERE next_followup_at IS NOT NULL AND status != 'Closed'"
        ).fetchone()[0],
    }
    stats["conversion_rate"] = (
        round(stats["closed"] / stats["total"] * 100, 1) if stats["total"] else 0
    )
    return jsonify(stats)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
