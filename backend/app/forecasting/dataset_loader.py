"""
Loads project-provided expense datasets for forecasting.
"""
from functools import lru_cache
from pathlib import Path

import pandas as pd

# Project root: .../Finora (this file lives at backend/app/forecasting/dataset_loader.py)
_PROJECT_ROOT = Path(__file__).resolve().parents[3]
_SYNTHETIC_CSV = _PROJECT_ROOT / "data" / "raw" / "synthetic_expenses.csv"


@lru_cache(maxsize=1)
def load_synthetic_expenses() -> list[dict]:
    """
    Read data/raw/synthetic_expenses.csv and return rows shaped like the
    expense_list dicts used by the forecast engines. Salary rows are
    excluded (income, not expense).
    """
    if not _SYNTHETIC_CSV.exists():
        raise FileNotFoundError(f"Synthetic dataset missing: {_SYNTHETIC_CSV}")

    df = pd.read_csv(_SYNTHETIC_CSV)
    df = df[df["category"] != "Salary"].copy()
    df["is_recurring"] = df["is_recurring"].astype(bool)
    df["is_inflation_sensitive"] = df["is_inflation_sensitive"].astype(bool)

    return [
        {
            "id": int(row["id"]),
            "amount": float(row["amount"]),
            "description": row["description"],
            "category": row["category"],
            "is_recurring": bool(row["is_recurring"]),
            "is_seasonal": False,
            "is_inflation_sensitive": bool(row["is_inflation_sensitive"]),
            "currency_flagged": False,
            "date": row["date"],
        }
        for _, row in df.iterrows()
    ]
