#!/bin/bash
# LeadManagement System (LMS) — Local Development Startup
# Usage: ./start.sh

set -e

echo ""
echo "  ⚡ LeadManagement System (LMS)"
echo "  ─────────────────────────────────────────"
echo ""

# ── Backend ──────────────────────────────────────────────────────
cd backend

if [ ! -f ".env" ]; then
  cp .env.example .env
  echo "  ⚠  Created backend/.env — add your ANTHROPIC_API_KEY!"
fi

if [ ! -d "venv" ]; then
  echo "  → Creating Python virtual environment…"
  python3 -m venv venv
fi

source venv/bin/activate
echo "  → Installing Python dependencies…"
pip install -r requirements.txt -q

echo "  → Starting Flask backend on http://localhost:5000"
python app.py &
BACKEND_PID=$!

cd ../frontend

# ── Frontend ─────────────────────────────────────────────────────
if [ ! -f ".env" ]; then
  cp .env.example .env
fi

if [ ! -d "node_modules" ]; then
  echo "  → Installing npm packages…"
  npm install -q
fi

echo "  → Starting React frontend on http://localhost:3000"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "  ✅ Both services running:"
echo "     Frontend → http://localhost:3000"
echo "     Backend  → http://localhost:5000"
echo ""
echo "  Press Ctrl+C to stop both."
echo ""

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" INT
wait
