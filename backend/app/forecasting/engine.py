import pandas as pd
from app.forecasting.economic_data import get_current_inflation_rate, get_inflation_multiplier
from app.forecasting.arima_model import get_arima_forecast
from app.forecasting.lstm_model import get_lstm_forecast

def generate_forecast(expenses: list, months_ahead: int = 3) -> dict:
    """
    Groups by month with pandas, calculates average monthly spend per category
    Applies inflation multiplier to inflation-sensitive expenses only
    Returns best, likely, and worst scenarios.
    """
    if not expenses or len(expenses) < 3:
        return {
            "error": "not_enough_data",
            "message": "Add at least 3 expenses to generate a forecast"
        }

    print(f"[Forecast] Running with {len(expenses)} expenses")

    try:
        # Convert to DataFrame
        df = pd.DataFrame([vars(e) if hasattr(e, '__dict__') else dict(e) for e in expenses])
        df['date'] = pd.to_datetime(df['date'])
        df['amount'] = pd.to_numeric(df['amount'])
        
        # Calculate average monthly spend per category
        # 1. Group by Year-Month and Category
        df['month_period'] = df['date'].dt.to_period('M')
        monthly_cat_totals = df.groupby(['month_period', 'category'])['amount'].sum().reset_index()
        
        # 2. Average across all historical months for each category
        avg_monthly_by_cat = monthly_cat_totals.groupby('category')['amount'].mean().to_dict()
        
        # Need to know which categories/amounts are inflation sensitive
        # We'll just approximate by looking at the last known flag per category or average the flags
        # Better approach: sum the average inflation-sensitive amount directly
        inflation_sensitive_monthly = df[df['is_inflation_sensitive'] == True].groupby('month_period')['amount'].sum().mean()
        if pd.isna(inflation_sensitive_monthly):
            inflation_sensitive_monthly = 0
            
        recurring_monthly = df[df['is_recurring'] == True].groupby('month_period')['amount'].sum().mean()
        if pd.isna(recurring_monthly):
            recurring_monthly = 0
            
    except Exception as e:
        raise Exception(f"Pandas processing failed: {str(e)}")

    inflation_multiplier = get_inflation_multiplier(months_ahead)
    current_inflation_rate = get_current_inflation_rate()

    likely_by_cat = {}
    likely_total = 0

    for cat in avg_monthly_by_cat.keys():
        cat_df = df[df['category'] == cat]
        
        # Determine if this category is predominantly inflation sensitive
        is_sensitive = cat_df['is_inflation_sensitive'].mode()[0] if not cat_df.empty else False
        
        # Get historical monthly series for this category
        monthly_series = cat_df.groupby('month_period')['amount'].sum().reset_index()
        monthly_series['month_period'] = monthly_series['month_period'].dt.to_timestamp()
        monthly_series = monthly_series.set_index('month_period')['amount']
        
        # 1. ARIMA Forecast
        arima_preds = get_arima_forecast(monthly_series, months_ahead)
        
        # 2. LSTM Forecast
        lstm_preds = get_lstm_forecast(monthly_series.tolist(), months_ahead)
        
        # 3. Hybrid 'Likely' Cost (Average of ARIMA and LSTM)
        hybrid_preds = [(a + l) / 2 for a, l in zip(arima_preds, lstm_preds)]
        period_cost = sum(hybrid_preds)
        
        if is_sensitive:
            period_cost *= inflation_multiplier
            
        likely_by_cat[cat] = round(period_cost, 2)
        likely_total += period_cost

    likely_total = round(likely_total, 2)
    
    # Best and Worst calculations
    best_total = round(likely_total * 0.85, 2)
    worst_total = round(likely_total * 1.20, 2)
    
    best_by_cat = {k: round(v * 0.85, 2) for k, v in likely_by_cat.items()}
    worst_by_cat = {k: round(v * 1.20, 2) for k, v in likely_by_cat.items()}

    # Warnings
    warnings = []
    if likely_total > 0:
        recurring_period_total = recurring_monthly * months_ahead
        inflation_sensitive_period_total = inflation_sensitive_monthly * months_ahead
        
        if (recurring_period_total / likely_total) > 0.30:
            warnings.append("⚠️ Recurring expenses are over 30% of your total spending")
            
        if (inflation_sensitive_period_total / likely_total) > 0.20:
            warnings.append("⚠️ Many of your expenses are sensitive to inflation")

    return {
        "months_ahead": months_ahead,
        "inflation_rate": current_inflation_rate,
        "scenarios": {
            "likely": {"total": likely_total, "by_category": likely_by_cat},
            "best": {"total": best_total, "by_category": best_by_cat},
            "worst": {"total": worst_total, "by_category": worst_by_cat}
        },
        "recurring_total": round(recurring_monthly * months_ahead, 2),
        "inflation_sensitive_total": round(inflation_sensitive_monthly * months_ahead, 2),
        "warnings": warnings
    }
