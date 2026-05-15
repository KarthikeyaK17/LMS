import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "leads.db")

SCHEMA = """
CREATE TABLE IF NOT EXISTS leads (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    name              TEXT    NOT NULL,
    email             TEXT    NOT NULL,
    phone             TEXT,
    business_type     TEXT    NOT NULL,
    message           TEXT    NOT NULL,
    status            TEXT    NOT NULL DEFAULT 'New'
                              CHECK(status IN ('New','Contacted','Closed')),
    created_at        TEXT    NOT NULL,
    ai_summary        TEXT,
    ai_priority       TEXT,
    ai_followup       TEXT,
    last_contacted_at TEXT,
    next_followup_at  TEXT,
    lead_score        INTEGER DEFAULT 50
);

CREATE TABLE IF NOT EXISTS lead_notes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    lead_id    INTEGER NOT NULL,
    note       TEXT    NOT NULL,
    created_at TEXT    NOT NULL,
    FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS lead_activities (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    lead_id     INTEGER NOT NULL,
    action      TEXT    NOT NULL,
    detail      TEXT,
    created_at  TEXT    NOT NULL,
    FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_leads_status    ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_email     ON leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_created   ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notes_lead      ON lead_notes(lead_id);
CREATE INDEX IF NOT EXISTS idx_activity_lead   ON lead_activities(lead_id);
"""

SEED_DATA = [
    ("Priya Sharma",  "priya@retailco.in",     "+91 98765 43210", "E-commerce",
     "We run a growing e-commerce store handling 500+ monthly inquiries. We need CRM automation to follow up faster and track our sales pipeline properly.",
     "New",  "2025-05-10T09:12:00"),
    ("Daniel Osei",   "d.osei@medivault.gh",   "",                "Healthcare",
     "Our clinic tracks referrals manually and it's becoming unmanageable. We need something lightweight — budget is limited but urgency is high.",
     "Contacted", "2025-05-06T14:30:00"),
    ("Sofia Reyes",   "sofia@grownagency.mx",  "+52 55 1234 5678","Marketing Agency",
     "We manage 12 simultaneous client campaigns and need fast lead tagging, filtering, and AI-generated outreach copy. Current workflow is chaotic.",
     "New",  "2025-05-13T11:00:00"),
    ("James Whitfield","james@propvault.co.uk","",                "Real Estate",
     "Looking for a system to track buyer and seller inquiries across multiple property listings. Need email integration down the line.",
     "Closed","2025-05-01T08:45:00"),
    ("Ananya Krishnan","ananya@edubridge.in",  "+91 99001 23456", "Education",
     "Our EdTech startup needs to manage student inquiry leads from multiple ad campaigns. Volume is growing fast and we are missing follow-ups.",
     "New",  "2025-05-14T16:20:00"),
]


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def init_db():
    conn = get_db()
    conn.executescript(SCHEMA)
    _migrate_existing_db(conn)
    conn.commit()

    existing = conn.execute("SELECT COUNT(*) FROM leads").fetchone()[0]
    if existing == 0:
        import datetime
        for row in SEED_DATA:
            conn.execute(
                """INSERT INTO leads
                   (name,email,phone,business_type,message,status,created_at)
                   VALUES (?,?,?,?,?,?,?)""",
                row
            )
        conn.commit()

    conn.close()


def _migrate_existing_db(conn):
    columns = {row["name"] for row in conn.execute("PRAGMA table_info(leads)").fetchall()}
    if "next_followup_at" not in columns:
        conn.execute("ALTER TABLE leads ADD COLUMN next_followup_at TEXT")
    if "lead_score" not in columns:
        conn.execute("ALTER TABLE leads ADD COLUMN lead_score INTEGER DEFAULT 50")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_leads_followup ON leads(next_followup_at)")
    conn.execute(
        """UPDATE leads
           SET ai_followup = REPLACE(
               REPLACE(ai_followup, 'Final Approach', 'LeadManagement System (LMS)'),
               'The LeadManagement System (LMS) Team',
               'The LeadManagement System (LMS) Team'
           )
           WHERE ai_followup LIKE '%Final Approach%'"""
    )
    conn.execute(
        """UPDATE leads
           SET lead_score = CASE ai_priority
               WHEN 'High' THEN 88
               WHEN 'Medium' THEN 62
               WHEN 'Low' THEN 34
               ELSE COALESCE(lead_score, 50)
           END
           WHERE ai_priority IS NOT NULL"""
    )
