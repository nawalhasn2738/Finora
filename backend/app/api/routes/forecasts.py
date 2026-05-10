from fastapi import APIRouter, Depends, Query
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from app.data.db import get_db
from app.models.expense import Expense
from app.forecasting.engine import generate_forecast
from app.forecasting.short_term_engine import forecast_next_month
from app.forecasting.dataset_loader import load_synthetic_expenses

router = APIRouter(prefix="/forecasts", tags=["forecasts"])


def _expense_to_dict(e: Expense) -> dict:
    return {
        "id": e.id,
        "amount": e.amount,
        "description": e.description,
        "category": e.category,
        "is_recurring": e.is_recurring,
        "is_seasonal": e.is_seasonal,
        "is_inflation_sensitive": e.is_inflation_sensitive,
        "currency_flagged": e.currency_flagged,
        "date": str(e.date),
    }


@router.get("")
def get_forecasts(months: int = Query(3, ge=1, le=12), db: Session = Depends(get_db)):
    """Fetches all expenses from DB and returns a generated forecast over N months."""
    try:
        expenses = db.query(Expense).all()
        expense_list = [_expense_to_dict(e) for e in expenses]
        return generate_forecast(expense_list, months_ahead=months)
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@router.get("/short-term")
def get_short_term_forecast(
    source: str = Query("synthetic", regex="^(synthetic|db)$"),
    db: Session = Depends(get_db),
):
    """
    Predict next month's per-category spend from the last 3 months of data.
    source=synthetic -> data/raw/synthetic_expenses.csv
    source=db        -> live SQLite expenses table
    """
    try:
        if source == "synthetic":
            expenses = load_synthetic_expenses()
        else:
            expenses = [_expense_to_dict(e) for e in db.query(Expense).all()]
        return forecast_next_month(expenses)
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
