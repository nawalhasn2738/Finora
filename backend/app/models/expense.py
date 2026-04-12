"""
Expense SQLAlchemy model and Pydantic schemas for API request/response.
"""
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict
from sqlalchemy import Boolean, DateTime, Float, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.data.db import Base


class Expense(Base):
    """
    Expense table: amount, description, NLP-derived flags, and date.
    category and flags are set by NLP (or left default) after create.
    """
    __tablename__ = "expenses"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    amount: Mapped[float] = mapped_column(Float, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    is_recurring: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_seasonal: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_inflation_sensitive: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    currency_flagged: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_anomaly: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    date: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)

    def __repr__(self) -> str:
        return f"<Expense(id={self.id}, amount={self.amount}, description={self.description[:30]!r})>"


# --- Pydantic schemas ---


class ExpenseCreate(BaseModel):
    """Payload for creating an expense (amount + description + currency)."""
    amount: float
    description: str
    currency: Optional[str] = "PKR"


class ExpenseOut(BaseModel):
    """Full expense as returned by the API."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    amount: float
    description: str
    category: Optional[str] = None
    is_recurring: bool = False
    is_seasonal: bool = False
    is_inflation_sensitive: bool = False
    currency_flagged: bool = False
    is_anomaly: bool = False
    date: datetime
