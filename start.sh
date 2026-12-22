#!/usr/bin/env bash
# start.sh — launch both backend and frontend in one command
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"

echo ""
echo "╔══════════════════════════════════════╗"
echo "║     DataForge — Starting Up          ║"
echo "╚══════════════════════════════════════╝"
echo ""

# ── Backend ──────────────────────────────────────────────────────────────────
echo "▶  Setting up Python backend..."
cd "$ROOT/backend"

if [ ! -d "venv" ]; then
  echo "   Creating virtualenv..."
  python3 -m venv venv
fi

source venv/bin/activate
pip install -r requirements.txt -q

echo "   Starting FastAPI on http://localhost:8000"
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

# ── Frontend ──────────────────────────────────────────────────────────────────
echo "▶  Setting up React frontend..."
cd "$ROOT/frontend"

if [ ! -d "node_modules" ]; then
  echo "   Installing npm packages (first run may take a minute)..."
  npm install
fi

echo "   Starting Vite on http://localhost:5173"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅  DataForge is running!"
echo ""
echo "   Frontend  →  http://localhost:5173"
echo "   Backend   →  http://localhost:8000"
echo "   API Docs  →  http://localhost:8000/docs"
echo ""
echo "   Press Ctrl+C to stop both servers."
echo ""

# Wait and clean up on exit
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" INT TERM
wait
