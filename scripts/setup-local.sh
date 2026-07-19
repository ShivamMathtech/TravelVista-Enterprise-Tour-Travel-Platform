#!/usr/bin/env sh
set -eu

ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"

echo "Setting up TravelVista backend..."
cd "$ROOT/backend"
python3 -m venv .venv
.venv/bin/python -m pip install --upgrade pip
.venv/bin/pip install -r requirements.txt
[ -f .env ] || cp .env.example .env
.venv/bin/python -m app.seed

echo "Setting up TravelVista frontend..."
cd "$ROOT/frontend"
npm install
[ -f .env ] || cp .env.example .env

echo
echo "Setup complete."
echo "Backend: cd backend && source .venv/bin/activate && uvicorn app.main:app --reload"
echo "Frontend: cd frontend && npm run dev"
