from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.data.db import get_db
from app.models.expense import Expense
from app.forecasting.engine import generate_forecast

router = APIRouter(prefix="/forecasts", tags=["forecasts"])

@router.get("")
def get_forecasts(months: int = Query(3, ge=1, le=12), db: Session = Depends(get_db)):
    """Fetches all expenses from DB and returns a generated forecast over N months."""
    try:
        expenses = db.query(Expense).all()
        expense_list = [
            {
                "id": e.id,
                "amount": e.amount,
                "description": e.description,
                "category": e.category,
                "is_recurring": e.is_recurring,
                "is_seasonal": e.is_seasonal,
                "is_inflation_sensitive": e.is_inflation_sensitive,
                "currency_flagged": e.currency_flagged,
                "date": str(e.date)
            }
            for e in expenses
        ]
        forecast = generate_forecast(expense_list, months_ahead=months)
        return forecast
    except Exception as e:
        from fastapi.responses import JSONResponse
        return JSONResponse(status_code=500, content={"error": str(e)})
