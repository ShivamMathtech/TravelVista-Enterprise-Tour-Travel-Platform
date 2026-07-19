# TravelVista Enterprise — Tour & Travel Platform

A production-oriented full-stack tour and travel web application with customer booking workflows, role-based administration, analytics, reviews, inquiries, Docker support, and a local SQLite development profile.
![image](image.png)
![image](image1.png)
![image](image2.png)

## Stack

- Frontend: React + TypeScript + Vite + React Router + Axios
- Backend: FastAPI + SQLAlchemy 2 + Pydantic v2 + JWT/RBAC
- Local database: SQLite
- Production profile: PostgreSQL + Docker Compose
- Testing: Pytest + FastAPI TestClient

## Included modules

- Customer registration, login, profile and JWT authentication
- Tour catalogue with search, filters, sorting and pagination
- Detailed itineraries, inclusions, exclusions, availability and pricing
- Booking workflow with traveller details and simulated payment
- Customer booking dashboard and cancellation
- Verified reviews
- Custom-trip inquiry/lead capture
- Admin KPI dashboard
- Admin tour CRUD and publishing controls
- Admin booking/payment state management
- Admin inquiry pipeline
- Seed data, health checks, tests, Dockerfiles and documentation

## One-command setup

On Windows PowerShell:

```powershell
.\scripts\setup-local.ps1
```

On macOS/Linux:

```bash
chmod +x scripts/setup-local.sh
./scripts/setup-local.sh
```

## Run locally

### Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
# macOS/Linux
# source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env
# macOS/Linux: cp .env.example .env

python -m app.seed
uvicorn app.main:app --reload --port 8000
```

API docs: `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install
copy .env.example .env
# macOS/Linux: cp .env.example .env

npm run dev
```

Frontend: `http://localhost:5173`

## Demo accounts

- Admin: `admin@travelvista.com` / `Admin@123`
- Customer: `traveler@example.com` / `Traveler@123`

## Docker

```bash
copy .env.docker.example .env
docker compose up --build
```

- Frontend: `http://localhost:8080`
- Backend: `http://localhost:8000`
- PostgreSQL: `localhost:5432`

## Before production

Replace all demo secrets and credentials. Integrate a real payment provider with server-side signature verification and webhooks. Add secure refresh-token handling, email/SMS, object storage, CDN, rate limiting, monitoring, backups, CI/CD, Alembic migrations, tax/refund policies, and exact production CORS origins.
