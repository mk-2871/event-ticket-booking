# EventHub — Event Ticket Booking System

An end-to-end full-stack **Event Ticket Booking System** built for the **Incubyte Software Craftsperson TDD Kata**, featuring a **FastAPI + SQLAlchemy + JWT** backend and a **React + Tailwind CSS** frontend.

Live Site Link : https://event-ticket-booking-frontend-indol.vercel.app/

## Architecture

```
event-ticket-booking/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app, CORS, lifespan & admin seeding
│   │   ├── config.py        # Pydantic settings (DATABASE_URL, SECRET_KEY)
│   │   ├── database.py      # SQLAlchemy engine & session management
│   │   ├── security.py      # Bcrypt hashing, JWT creation & role guards
│   │   ├── models/          # SQLAlchemy ORM models (User, Event, Booking)
│   │   ├── schemas/         # Pydantic request/response schemas
│   │   ├── services/        # Domain business logic (auth, events, bookings)
│   │   └── routers/         # FastAPI route handlers
│   └── tests/               # Pytest TDD test suite
├── frontend/
│   └── src/
│       ├── api/client.js    # Fetch wrapper with JWT bearer injection
│       ├── context/         # AuthContext for session persistence
│       └── components/      # Navbar, AuthModal, EventCard, EventFilters, MyBookings, AdminConsole
├── prompts/                 # Raw AI session prompt logs
├── .env.example             # Environment variable template
└── .gitignore
```

## Setup & Run

### Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- **Default Database:** SQLite (`sqlite:///./event_booking.db`)
- **PostgreSQL:** Set `DATABASE_URL=postgresql://user:password@localhost:5432/event_booking` in `.env`
- **Default Admin Account:** `admin@eventhub.local` / `Admin@123`

### Frontend (React + Vite + Tailwind CSS)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## Test Suite (`pytest`)
```bash
cd backend
.venv/bin/pytest -v --cov=app
```
**Latest Test Report:** `19 passed in 15.80s` | **Total Coverage:** `94%`
- `tests/test_auth.py` (5 passed): User registration, duplicate email rejection (`409`), invalid email (`422`), JWT login, wrong password (`401`)
- `tests/test_events.py` (7 passed): Admin-only event CRUD, unique `event_code` enforcement (`409`), upcoming event listing, and multi-parameter search
- `tests/test_bookings.py` (7 passed): Atomic ticket booking, invalid quantity/past-event rejection, price snapshot at booking time, admin seat additions, owner-only cancellation (`403`), double-cancel prevention, and seat restoration

## UI Screenshots
> Add screenshots of the Events Catalog, My Bookings, and Admin Console views here after running locally.

## My AI Usage
- **Tools Used:** Antigravity AI
- **Design & Architecture:** Used AI to structure the clean separation between FastAPI routers, service-layer business logic, SQLAlchemy models, and Pydantic schemas.
- **TDD & Testing:** Used AI to draft `pytest` test cases for auth, event CRUD/search, and atomic booking/cancellation edge cases.
- **Frontend:** Used AI to scaffold the React + Tailwind CSS SPA components (`EventCard`, `EventFilters`, `MyBookings`, `AdminConsole`, `AuthModal`).
- **Workflow Impact:** Accelerated boilerplate and test scaffolding while keeping domain rules (atomic seat updates, price snapshots, role checks) explicit and verifiable.
