# Finora — System Architecture & Setup

**Expense Management and Forecasting Using NLP** (based on NLP_Iteration2)

This document describes the **system architecture**, **components**, **integration**, and **what to install** on your PC to build and run the project.

---

## 1. High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND (Web UI)                               │
│  React + Vite — Expense entry, list, categories, forecasts, alerts, charts  │
└───────────────────────────────────────────┬─────────────────────────────────┘
                                            │ HTTP / REST API
                                            ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND API (FastAPI)                              │
│  Routes: /expenses, /forecasts, /categories, /alerts, /health                 │
└───────┬─────────────────────────────┬─────────────────────────────┬─────────┘
        │                             │                             │
        ▼                             ▼                             ▼
┌───────────────┐           ┌─────────────────┐           ┌─────────────────┐
│  NLP Module   │           │ Forecasting     │           │  Data Layer     │
│  • Categorize │           │ Engine          │           │  • DB (SQLite/  │
│  • Recurring  │           │ • Time series   │           │    PostgreSQL)  │
│  • Seasonal   │           │ • Inflation adj │           │  • Economic     │
│  • Currency   │           │ • Scenarios     │           │    data (CPI)   │
└───────────────┘           └─────────────────┘           └─────────────────┘
```

- **User** interacts with the **Frontend** (browser).
- **Frontend** calls the **Backend API** over HTTP.
- **Backend** uses three internal subsystems: **NLP**, **Forecasting**, and **Data**.
- **NLP** and **Forecasting** read/write through the **Data** layer (DB + economic data).

---

## 2. System Components (What You Actually Have)

| Component | Role | Location in repo |
|-----------|------|------------------|
| **Frontend** | Web UI: add/view expenses, see categories, forecasts, alerts | `frontend/` (React + Vite) |
| **API** | REST endpoints for expenses, forecasts, categories | `backend/app/main.py`, `backend/app/api/routes/` |
| **NLP Analysis** | Categorize expenses, detect recurring/seasonal, flag inflation/currency | `backend/app/nlp/` |
| **Forecasting Engine** | Monthly/quarterly/yearly predictions, inflation adjustment, best/worst/likely scenarios | `backend/app/forecasting/` |
| **Data / DB** | Persist expenses, categories, and config | `backend/app/data/`, `backend/app/models/` |
| **Economic Data** | CPI, inflation, currency (e.g. Pakistan datasets) | `data/economic/`, used by `forecasting/economic_data.py` |
| **Config** | Environment, DB URL, feature flags | `backend/app/config.py`, `.env` |

---

## 3. How Components Are Integrated

1. **User adds an expense** (amount + description text) in the frontend → **POST /expenses**.
2. **API** saves the expense and calls the **NLP module** on the description:
   - **Categorizer** assigns a category (e.g. Travel, Utilities, Subscriptions).
   - **Recurring detector** marks if it’s subscription/renewal.
   - **Insight extractor** marks seasonal, inflation-sensitive, or currency-based.
3. Enriched expense (with category and flags) is stored via the **Data** layer.
4. **Forecasting engine** uses:
   - Historical expenses from the **Data** layer.
   - **Economic data** (inflation/CPI) from `economic_data.py` / `data/economic/`.
5. **API** exposes **GET /forecasts** (and optionally alerts) → **Frontend** shows charts and scenarios (best/worst/likely).
6. **Alerts** (e.g. “potential spending increase”) can be computed in the forecasting engine and returned via API, then shown in the UI.

Data flow summary: **Frontend ↔ API ↔ (NLP + Forecasting + Data)**. NLP and Forecasting do not call each other directly; both rely on the same stored data and API orchestration.

---

## 4. Project File Structure

```
FinoraWebApp/
├── README.md
├── ARCHITECTURE.md          ← This file
├── .env.example
├── .gitignore
│
├── backend/                 # Python FastAPI app
│   ├── requirements.txt
│   └── app/
│       ├── main.py         # FastAPI app, CORS, mount routes
│       ├── config.py       # Settings from env
│       ├── api/
│       │   └── routes/
│       │       ├── expenses.py   # CRUD + trigger NLP
│       │       └── forecasts.py  # Forecasts & scenarios
│       ├── nlp/
│       │   ├── categorizer.py       # Auto-categorize from text
│       │   ├── recurring_detector.py # Subscriptions, renewals
│       │   └── insight_extractor.py  # Seasonal, inflation, currency
│       ├── forecasting/
│       │   ├── engine.py           # Time-series + scenarios
│       │   └── economic_data.py    # CPI / inflation integration
│       ├── models/
│       │   └── expense.py          # Pydantic + DB models
│       └── data/
│           └── db.py               # DB connection, sessions
│
├── frontend/                # React + Vite
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       └── App.jsx
│
├── data/
│   └── economic/            # CPI / inflation CSV or cached data
│       └── README.md
│
└── scripts/
    └── download_models.py   # e.g. spaCy model download
```

---

## 5. What to Install on Your PC and Why

### 5.1 Required

| Install | Version (suggested) | Why |
|--------|----------------------|-----|
| **Python** | 3.10+ | Backend, NLP, and forecasting stack run on Python. |
| **Node.js** (and npm) | LTS (e.g. 18+) | To run and build the React frontend (Vite, npm install). |
| **Git** | Latest | Clone repo, push/pull (you already use it). |

### 5.2 Backend (Python)

From project root:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
```

| Package | Why |
|---------|-----|
| **fastapi** | REST API for expenses, forecasts, categories. |
| **uvicorn** | ASGI server to run the FastAPI app. |
| **python-dotenv** | Load `.env` (e.g. `DATABASE_URL`). |
| **sqlalchemy** | ORM for expense/category tables (SQLite or PostgreSQL). |
| **pydantic** | Request/response and config validation. |
| **spacy** | NLP: tokenization, entities, or text features for categorization and insight extraction. |
| **pandas** | Handle expense and economic time series. |
| **numpy** | Numerical ops for forecasting. |
| **scikit-learn** | Optional: classification for categories; regression for forecasts. |
| **statsmodels** | Time-series forecasting (e.g. ARIMA, seasonal). |
| **httpx** | Optional: fetch economic data from APIs. |

After installing spaCy, download a language model (e.g. English):

```bash
python -m spacy download en_core_web_sm
```

Use this in `scripts/download_models.py` if you want to automate it.

### 5.3 Frontend (Node)

From project root:

```bash
cd frontend
npm install
npm run dev
```

| Tool | Why |
|------|-----|
| **Vite** | Fast dev server and build for React. |
| **React** | UI for expense list, forms, forecast charts, alerts. |
| **react-router-dom** | Multi-page or multi-view navigation. |

### 5.4 Optional but Useful

| Install | Why |
|---------|-----|
| **PostgreSQL** | If you want a production DB instead of SQLite. |
| **VS Code / Cursor** | Editor with Python and JS support. |
| **SQLite browser** | Inspect `finora.db` during development. |

---

## 6. Running the Project

1. **Backend**
   ```bash
   cd backend
   .venv\Scripts\activate
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```
   API: http://localhost:8000  
   Docs: http://localhost:8000/docs  

2. **Frontend**
   ```bash
   cd frontend
   npm run dev
   ```
   App: http://localhost:5173 (or the port Vite prints).  
   Configure proxy in `vite.config.js` so `/api` goes to `http://localhost:8000` if you use that path.

3. **Economic data**  
   Place CPI/inflation CSV (e.g. from [Open Data Pakistan](https://opendata.com.pk/dataset/consumer-price-index) or [Kaggle](https://www.kaggle.com/datasets/hammadfarooq470/data-for-inflation-forecasting-in-pakistan)) in `data/economic/` and wire `forecasting/economic_data.py` to load it.

---

## 7. Summary

- **Architecture:** Browser → Frontend (React) → Backend API (FastAPI) → NLP + Forecasting + Data.
- **Components:** Frontend, API, NLP module, Forecasting engine, Data/DB, Economic data.
- **Integration:** API orchestrates; NLP enriches expenses; Forecasting uses stored data + economic data; both read/write via the same data layer.
- **Install:** Python 3.10+, Node.js LTS, then `pip install -r backend/requirements.txt`, `spacy download en_core_web_sm`, and `npm install` in `frontend/`.

Once these are in place, you can implement the endpoints and business logic inside the existing file structure (e.g. `expenses.py`, `forecasts.py`, `categorizer.py`, `engine.py`) as per the NLP_Iteration2 report.
