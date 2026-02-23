# Crypto Portfolio Tracker

A full-stack web application to track your cryptocurrency portfolio with real-time P&L calculations, portfolio distribution charts, and a clean dark-mode UI.

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

---

## Features

- **Add / Delete holdings** — Symbol, amount, and buy price
- **Live price simulation** — Mock prices with ±3% variance updated every 30 seconds
- **Portfolio stats** — Total value, total cost, total P&L, and return %
- **Distribution chart** — Interactive pie chart (Recharts) showing asset allocation
- **Holdings table** — Sortable table with per-asset P&L, weight bar, and current prices
- **Error handling** — Connection errors, field validation, loading skeletons
- **Auto-refresh** — Prices silently refresh every 30 seconds

---

## Tech Stack

### Backend

| Library | Version | License |
|---|---|---|
| [FastAPI](https://fastapi.tiangolo.com/) | 0.110.0 | MIT |
| [SQLAlchemy](https://www.sqlalchemy.org/) | 2.0.29 | MIT |
| [Psycopg2-binary](https://www.psycopg.org/) | 2.9.9 | LGPL-3.0 |
| [Pydantic](https://docs.pydantic.dev/) | 2.6.4 | MIT |
| [Uvicorn](https://www.uvicorn.org/) | 0.29.0 | BSD-3-Clause |
| [Alembic](https://alembic.sqlalchemy.org/) | 1.13.1 | MIT |

### Frontend

| Library | Version | License |
|---|---|---|
| [Next.js](https://nextjs.org/) | 14.2.3 | MIT |
| [React](https://react.dev/) | 18.3.1 | MIT |
| [Tailwind CSS](https://tailwindcss.com/) | 3.4.3 | MIT |
| [Recharts](https://recharts.org/) | 2.12.4 | MIT |
| [Lucide React](https://lucide.dev/) | 0.372.0 | ISC |

### Infrastructure

- **PostgreSQL 16** — Relational database
- **Docker & Docker Compose** — Containerized deployment

---

## Project License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

---

## Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)
- **OR** Python 3.11+, Node.js 20+, and PostgreSQL 16 for local development

---

### Option 1 — Docker Compose (recommended)

```bash
# Clone the repository
git clone https://github.com/<your-username>/crypto-tracker.git
cd crypto-tracker

# Start all services (database, backend, frontend)
docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |

---

### Option 2 — Local Development

#### Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set the database connection string
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/crypto_tracker

# Start the API server
uvicorn main:app --reload --port 8000
```

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Set the API URL
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Start the dev server
npm run dev
```

Open http://localhost:3000.

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/portfolio` | Full portfolio with P&L stats |
| `GET` | `/api/holdings` | List all holdings |
| `POST` | `/api/holdings` | Add a new holding |
| `PUT` | `/api/holdings/{id}` | Update a holding |
| `DELETE` | `/api/holdings/{id}` | Delete a holding |
| `GET` | `/api/prices/{symbol}` | Get mock price for a symbol |
| `GET` | `/health` | Health check |

---

## Project Structure

```
crypto-tracker/
├── backend/
│   ├── main.py          # FastAPI app & routes
│   ├── models.py        # SQLAlchemy models
│   ├── schemas.py       # Pydantic schemas
│   ├── database.py      # DB connection & session
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx     # Main dashboard page
│   │   └── globals.css
│   ├── components/
│   │   ├── AddHoldingModal.tsx
│   │   ├── StatsCards.tsx
│   │   ├── PortfolioTable.tsx
│   │   └── PortfolioChart.tsx
│   ├── lib/
│   │   └── api.ts       # API client
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
├── LICENSE
└── README.md
```

---

## Screenshots

The dashboard features:
- **Top stats bar** — Portfolio value, cost, total P&L, and return %
- **Holdings table** — Sortable with per-asset metrics and weight bars
- **Distribution chart** — Donut pie chart with tooltips

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

---

## License

[MIT](./LICENSE) © 2026 Crypto Portfolio Tracker Contributors
