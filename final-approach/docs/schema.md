# Database Schema — LeadManagement System (LMS)

## Engine
SQLite 3 with WAL journal mode for better concurrent read performance.

---

## Table: `leads`

| Column             | Type    | Constraints                        | Description                              |
|--------------------|---------|------------------------------------|------------------------------------------|
| `id`               | INTEGER | PRIMARY KEY AUTOINCREMENT          | Unique lead identifier                   |
| `name`             | TEXT    | NOT NULL                           | Full name of the lead                    |
| `email`            | TEXT    | NOT NULL                           | Email address                            |
| `phone`            | TEXT    | nullable                           | Phone number (optional)                  |
| `business_type`    | TEXT    | NOT NULL                           | Industry / business type                 |
| `message`          | TEXT    | NOT NULL                           | Inquiry message body                     |
| `status`           | TEXT    | NOT NULL, DEFAULT 'New', CHECK     | One of: New, Contacted, Closed           |
| `created_at`       | TEXT    | NOT NULL                           | ISO 8601 UTC timestamp of creation       |
| `ai_summary`       | TEXT    | nullable                           | AI-generated 2–3 sentence lead summary   |
| `ai_priority`      | TEXT    | nullable                           | AI priority rating: High, Medium, or Low |
| `ai_followup`      | TEXT    | nullable                           | AI-drafted follow-up email               |
| `last_contacted_at`| TEXT    | nullable                           | ISO 8601 UTC timestamp, set on Contacted |
| `next_followup_at` | TEXT    | nullable                           | Scheduled follow-up date                 |
| `lead_score`       | INTEGER | DEFAULT 50                         | Local or AI-assisted score out of 100    |

---

## Indexes

```sql
CREATE INDEX idx_leads_status  ON leads(status);
CREATE INDEX idx_leads_email   ON leads(email);
CREATE INDEX idx_leads_created ON leads(created_at DESC);
CREATE INDEX idx_leads_followup ON leads(next_followup_at);
```

---

## Full DDL

```sql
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
```

## Table: `lead_notes`

Stores private administrator notes for each lead.

## Table: `lead_activities`

Stores timeline events such as lead creation, status changes, priority changes, follow-up scheduling, notes, and AI generation.

---

## Notes

- All timestamps are stored as ISO 8601 strings in UTC.
- AI columns are populated when a lead is created and cached to avoid repeated API calls. They can be regenerated from the lead panel or `POST /api/leads/:id/ai`.
- The database file `leads.db` is created automatically on first run.
- Seed data (5 demo leads) is inserted automatically when the table is empty.
