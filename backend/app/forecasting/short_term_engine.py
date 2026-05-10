"""
Short-term forecast: predict next month's per-category spend using only
the last 3 months of expense history (linear trend + inflation adjust).
"""
import pandas as pd

from app.forecasting.economic_data import (
    get_current_inflation_rate,
    get_inflation_multiplier,
)

WINDOW = 3
INFLATION_MAJORITY = 0.5  # >50% of category rows flagged sensitive => apply multiplier
VOLATILITY_THRESHOLD = 0.25  # |slope| / base > 25% => warn


def forecast_next_month(expenses: list, window_months: int = WINDOW) -> dict:
    if not expenses:
        return {"error": "not_enough_data", "message": "Need at least 3 months of expense data"}

    df = pd.DataFrame(expenses)
    df["date"] = pd.to_datetime(df["date"])
    df["amount"] = pd.to_numeric(df["amount"])
    df["month_period"] = df["date"].dt.to_period("M")

    all_months = sorted(df["month_period"].unique())
    if len(all_months) < window_months:
        return {"error": "not_enough_data", "message": "Need at least 3 months of expense data"}

    window_months_list = all_months[-window_months:]
    window_df = df[df["month_period"].isin(window_months_list)].copy()

    inflation_mult = get_inflation_multiplier(1)
    inflation_rate = get_current_inflation_rate()

    likely_by_cat: dict[str, float] = {}
    volatile_cats: list[str] = []

    for cat in window_df["category"].dropna().unique():
        cat_df = window_df[window_df["category"] == cat]
        monthly = cat_df.groupby("month_period")["amount"].sum()
        # Reindex over the 3 window months so missing months become 0
        monthly = monthly.reindex(window_months_list, fill_value=0.0)

        m1, m2, m3 = float(monthly.iloc[0]), float(monthly.iloc[1]), float(monthly.iloc[2])
        base = (m1 + m2 + m3) / 3.0
        slope = (m3 - m1) / 2.0
        prediction = max(0.0, base + slope)

        sensitive_share = cat_df["is_inflation_sensitive"].mean() if len(cat_df) else 0
        if sensitive_share > INFLATION_MAJORITY:
            prediction *= inflation_mult

        if base > 0 and abs(slope) / base > VOLATILITY_THRESHOLD:
            volatile_cats.append(cat)

        likely_by_cat[cat] = round(prediction, 2)

    likely_total = round(sum(likely_by_cat.values()), 2)
    best_by_cat = {k: round(v * 0.85, 2) for k, v in likely_by_cat.items()}
    worst_by_cat = {k: round(v * 1.20, 2) for k, v in likely_by_cat.items()}

    monthly_totals = window_df.groupby("month_period")["amount"].sum().reindex(
        window_months_list, fill_value=0.0
    )
    monthly_history = [
        {"month": str(p), "total": round(float(v), 2)}
        for p, v in monthly_totals.items()
    ]
    next_period = window_months_list[-1] + 1
    monthly_history.append(
        {"month": str(next_period), "total": likely_total, "predicted": True}
    )

    warnings = []
    recurring_window = window_df[window_df["is_recurring"] == True]["amount"].sum() / window_months
    sensitive_window = (
        window_df[window_df["is_inflation_sensitive"] == True]["amount"].sum() / window_months
    )
    if likely_total > 0:
        if recurring_window / likely_total > 0.30:
            warnings.append("Recurring expenses exceed 30% of projected spend.")
        if sensitive_window / likely_total > 0.20:
            warnings.append("Inflation-sensitive categories drive >20% of projected spend.")
    if volatile_cats:
        warnings.append(
            f"Volatile pattern in: {', '.join(sorted(volatile_cats))} (>25% trend swing)."
        )

    return {
        "predicted_for": str(next_period),
        "window": [str(p) for p in window_months_list],
        "inflation_rate": inflation_rate,
        "scenarios": {
            "likely": {"total": likely_total, "by_category": likely_by_cat},
            "best": {"total": round(likely_total * 0.85, 2), "by_category": best_by_cat},
            "worst": {"total": round(likely_total * 1.20, 2), "by_category": worst_by_cat},
        },
        "monthly_history": monthly_history,
        "warnings": warnings,
    }
