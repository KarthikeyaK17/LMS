# LeadManagement System (LMS)

> A premium, production-ready lead management system with AI-assisted lead intelligence, built on React + Flask + SQLite + Claude AI.

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS        |
| Backend    | Python Flask, Flask-CORS            |
| Database   | SQLite (WAL mode, indexed)          |
| AI         | Anthropic Claude API                |
| Deployment | Render / Railway (Procfile included)|

---

## Features

### Lead Capture
- Real-time frontend validation (field-level, on blur)
- Backend validation & sanitisation
- Success acknowledgement screen with lead summary
- POST `/api/leads`

### Lead Dashboard
- Live stats (Total / New / Contacted / Closed / Conversion rate)
- Full-text search (name, email, business type)
- Filter by status with live counts
- Inline status updates
- Manual priority updates
- Kanban-style pipeline board
- Follow-up scheduling and due follow-up counts
- Internal notes and activity timeline per lead
- Paginated results (10 per page)
- CSV export
- Lead deletion with confirmation
- Analytics and outreach workflow pages

### AI Features (Claude API)
- Lead summary (2–3 sentence analysis)
- Priority scoring: High / Medium / Low (with reasoning)
- Rule-based local priority scoring when no AI key is configured
- Lead score out of 100 for quick triage
- Personalised follow-up email draft
- Suggested next action (context-aware)
- AI fields are generated when a lead is created, cached in SQLite, and can be regenerated on demand
- Graceful fallback templates if AI is unavailable

---

## Project Structure

```
LeadManagement System (LMS)/
├── backend/
│   ├── app.py            # Flask app + all REST endpoints
│   ├── database.py       # SQLite init, schema, seed data
│   ├── ai_service.py     # Claude API integration + fallbacks
│   ├── validators.py     # Input validation
│   ├── requirements.txt
│   ├── Procfile          # Render/Railway deployment
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css     # Design tokens + animations
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── StatCards.jsx
│   │   │   ├── LeadsTable.jsx
│   │   │   ├── LeadPanel.jsx
│   │   │   └── Pagination.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   └── SubmitLead.jsx
│   │   └── utils/
│   │       ├── api.js
│   │       └── validators.js
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── docs/
    ├── schema.md
    └── api.md
```

---

## Quick Start

### Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Add your ANTHROPIC_API_KEY to .env for live Claude output.
# Without a key, the app still works using fallback AI templates.
python app.py
```
Server starts at `http://localhost:5000`

### Frontend
```bash
cd frontend
npm install
npm run dev
```
App starts at `http://localhost:3000`

---

## Deployment

### Render
1. Create two services: **Web Service** (backend) and **Static Site** (frontend)
2. Backend: set `ANTHROPIC_API_KEY` in environment variables
3. Optional backend env: set `CORS_ORIGINS` to your deployed frontend URL
4. Frontend: set `VITE_API_URL` to your backend URL, for example `https://leadmanagement-system-lms-api.onrender.com/api`
5. Use the `Procfile` for the backend web service

### Railway
1. Deploy backend as a Python service — Railway auto-detects Flask
2. Deploy frontend with `npm run build` — serve `dist/`
3. Set environment variables in Railway dashboard

### Submission Checklist
- Complete source code: included
- API and database documentation: `docs/api.md` and `docs/schema.md`
- Deployment configs: `render.yaml`, `backend/Procfile`, `backend/railway.toml`
- Demo assets to add before handoff: deployed URL plus screenshots or a short demo video

---

## API Reference

See [`docs/api.md`](docs/api.md) for full endpoint documentation.

---

## Database Schema

See [`docs/schema.md`](docs/schema.md) for full schema documentation.
