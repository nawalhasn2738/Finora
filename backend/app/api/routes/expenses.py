"""
Expense CRUD and NLP analysis endpoints.
POST creates an expense and enriches it with category and insight flags via NLP.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.data.db import get_db
from app.models.expense import Expense, ExpenseCreate, ExpenseOut
from app.nlp import categorize, is_recurring, extract_insights
from sqlalchemy import func
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/expenses", tags=["expenses"])


@router.post("", response_model=ExpenseOut)
def create_expense(payload: ExpenseCreate, db: Session = Depends(get_db)):
    """
    Create an expense from amount and description, then enrich with NLP:
    category, is_recurring, is_seasonal, is_inflation_sensitive, currency_flagged.
    """
    expense = Expense(amount=payload.amount, description=payload.description)
    db.add(expense)
    db.commit()
    db.refresh(expense)

    # Run NLP and update the saved record
    try:
        expense.category = categorize(expense.description)
        expense.is_recurring = is_recurring(expense.description)
        insights = extract_insights(expense.description)
        expense.is_seasonal = insights.get("is_seasonal", False)
        expense.is_inflation_sensitive = insights.get("is_inflation_sensitive", False)
        expense.currency_flagged = insights.get("currency_flagged", False)
    except Exception as e:
        print(f"NLP processing failed for expense ID {expense.id}: {e}")
        expense.category = "Other"
        expense.is_recurring = False
        expense.is_seasonal = False
        expense.is_inflation_sensitive = False
        expense.currency_flagged = False
        
    db.commit()
    db.refresh(expense)
    return expense


@router.get("", response_model=list[ExpenseOut])
def list_expenses(db: Session = Depends(get_db)):
    """Return all expenses."""
    result = db.execute(select(Expense).order_by(Expense.date.desc()))
    return list(result.scalars().all())


@router.get("/stats")
def get_expenses_stats(db: Session = Depends(get_db)):
    """Return aggregated statistics."""
    from datetime import datetime
    
    # Get total count and amount
    total_count = db.scalar(select(func.count(Expense.id))) or 0
    total_amount = db.scalar(select(func.sum(Expense.amount))) or 0.0

    # Get this month's amount
    now = datetime.now()
    this_month_start = datetime(now.year, now.month, 1)
    this_month_amount = db.scalar(
        select(func.sum(Expense.amount))
        .where(Expense.date >= this_month_start)
    ) or 0.0

    # Get recurring count
    recurring_count = db.scalar(
        select(func.count(Expense.id))
        .where(Expense.is_recurring == True)
    ) or 0

    # Get top category
    top_category_result = db.execute(
        select(Expense.category, func.sum(Expense.amount).label("total"))
        .group_by(Expense.category)
        .order_by(func.sum(Expense.amount).desc())
        .limit(1)
    ).first()
    top_category = top_category_result[0] if top_category_result else "None"

    return {
        "total_count": total_count,
        "total_amount": float(total_amount),
        "this_month_amount": float(this_month_amount),
        "recurring_count": recurring_count,
        "top_category": top_category
    }


@router.get("/{expense_id}", response_model=ExpenseOut)
def get_expense(expense_id: int, db: Session = Depends(get_db)):
    """Return a single expense by id."""
    result = db.execute(select(Expense).where(Expense.id == expense_id))
    expense = result.scalar_one_or_none()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense


@router.delete("/{expense_id}", status_code=204)
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    """Delete an expense by id."""
    result = db.execute(select(Expense).where(Expense.id == expense_id))
    expense = result.scalar_one_or_none()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    db.delete(expense)
    db.commit()
    return None
