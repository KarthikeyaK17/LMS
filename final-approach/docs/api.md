# API Reference — LeadManagement System (LMS)

Base URL: `http://localhost:5000/api`

All requests and responses use `Content-Type: application/json`.

---

## Endpoints

### `GET /health`
Health check.

**Response 200**
```json
{ "status": "ok", "service": "LeadManagement System (LMS)" }
```

---

### `POST /leads`
Create a new lead. The backend validates and sanitizes input, stores the lead, and immediately populates AI fields. If the Claude API key is missing or unavailable, fallback templates are stored instead.

**Request body**
```json
{
  "name":          "Jane Doe",
  "email":         "jane@company.com",
  "phone":         "+1 555 000 0000",
  "business_type": "SaaS",
  "message":       "We need a CRM for our sales team…"
}
```

| Field           | Required | Validation                          |
|----------------|----------|-------------------------------------|
| `name`          | ✅       | 2–120 chars                         |
| `email`         | ✅       | Valid RFC email, max 254 chars       |
| `phone`         | ❌       | 7–20 chars, digits/spaces/+/-/()/.  |
| `business_type` | ✅       | Must match allowed business types   |
| `message`       | ✅       | 10–2000 chars                       |

**Response 201**
```json
{
  "message": "Lead created successfully",
  "lead": {
    "id": 1,
    "name": "Jane Doe",
    "email": "jane@company.com",
    "status": "New",
    "ai_summary": "Jane submitted a SaaS CRM inquiry...",
    "ai_priority": "Medium",
    "ai_followup": "Subject: Following up..."
  }
}
```

**Response 422** (validation error)
```json
{ "errors": { "email": "A valid email is required." } }
```

---

### `GET /leads`
Retrieve leads with optional search, filter, and pagination.

**Query parameters**

| Param    | Default | Description                             |
|----------|---------|-----------------------------------------|
| `search` | `""`    | Full-text search on name/email/business |
| `status` | `""`    | Filter: `New`, `Contacted`, `Closed`    |
| `page`   | `1`     | Page number                             |
| `limit`  | `50`    | Results per page (max 100)              |

**Response 200**
```json
{
  "leads":       [...],
  "total":       42,
  "page":        1,
  "limit":       10,
  "total_pages": 5,
  "stats": {
    "total": 42, "new": 18, "contacted": 14, "closed": 10
  }
}
```

---

### `GET /leads/:id`
Get a single lead.

**Response 200** — lead object  
**Response 404** — `{ "error": "Lead not found" }`

---

### `PATCH /leads/:id/status`
Update lead status.

**Request body**
```json
{ "status": "Contacted" }
```

Valid values: `New`, `Contacted`, `Closed`

**Response 200**
```json
{ "message": "Status updated", "lead": { ...leadObject } }
```

---

### `PATCH /leads/:id/priority`
Manually update lead priority.

**Request body**
```json
{ "priority": "High" }
```

Valid values: `High`, `Medium`, `Low`

**Response 200**
```json
{ "message": "Priority updated", "lead": { ...leadObject } }
```

---

### `PATCH /leads/:id/followup`
Schedule or clear a lead follow-up date.

**Request body**
```json
{ "next_followup_at": "2026-05-20" }
```

---

### `GET /leads/:id/notes`
List internal notes for a lead.

### `POST /leads/:id/notes`
Create an internal note.

**Request body**
```json
{ "note": "Asked for pricing after demo." }
```

---

### `GET /leads/:id/activities`
List activity timeline entries for a lead.

---

### `DELETE /leads/:id`
Delete a lead permanently.

**Response 200**
```json
{ "message": "Lead deleted successfully" }
```

---

### `POST /leads/:id/ai`
Generate, retrieve cached, or force-regenerate AI analysis for a lead.

**Request body** (optional)
```json
{ "force": true }
```
Set `force: true` to bypass cache and regenerate.

**Response 200**
```json
{
  "ai_summary":  "Priya leads a fast-growing e-commerce business…",
  "ai_priority": "High",
  "ai_followup": "Subject: Your CRM inquiry…\n\nHi Priya…",
  "cached":      false
}
```

---

### `GET /stats`
Global pipeline statistics.

**Response 200**
```json
{
  "total":           42,
  "new":             18,
  "contacted":       14,
  "closed":          10,
  "this_week":        7,
  "ai_generated":    31,
  "high_priority":   8,
  "medium_priority": 19,
  "low_priority":    4,
  "followups_due":   3,
  "scheduled_followups": 11,
  "conversion_rate": 23.8
}
```

---

## Lead Object

```json
{
  "id":               1,
  "name":             "Jane Doe",
  "email":            "jane@company.com",
  "phone":            "+1 555 000 0000",
  "business_type":    "SaaS",
  "message":          "We need a CRM…",
  "status":           "New",
  "created_at":       "2025-05-15T10:30:00",
  "ai_summary":       "Jane is a SaaS founder…",
  "ai_priority":      "High",
  "ai_followup":      "Subject: Following up…\n\nHi Jane…",
  "last_contacted_at": null,
  "next_followup_at":  "2026-05-20",
  "lead_score":        88
}
```
