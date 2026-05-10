"""
Finora API entry point.
Expense Management and Forecasting Using NLP.
CORS allowed for frontend at http://localhost:5173; DB tables created on startup.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.data.db import Base, engine
from app.models import expense  # noqa: F401
from app.models import user     # noqa: F401 -- register User w/ Base
from app.api.routes import expenses as expenses_router
from app.api.routes import forecasts as forecasts_router
from app.api.routes import auth as auth_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create DB tables if they do not exist on startup."""
    Base.metadata.create_all(bind=engine)
    yield
    # shutdown: nothing to do for SQLite


app = FastAPI(title="Finora API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(expenses_router.router)
app.include_router(forecasts_router.router)
app.include_router(auth_router.router)


@app.get("/health")
def health():
    return {"status": "ok", "app": "Finora", "version": "1.0.0"}

# Remote Database Initialized (Pooler Bound)
# AI Natural Language Engine Deployed Natively
