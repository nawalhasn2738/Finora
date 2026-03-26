import pandas as pd
import os
from datetime import datetime

# Fallback inflation (e.g., Pakistan 6.5%)
FALLBACK_INFLATION_RATE = 6.5

def load_cpi_data() -> pd.DataFrame:
    """Loads CSV or returns 12-month fallback with 6-8% inflation (realistic Pakistan)"""
    file_path = "data/economic/cpi_pakistan.csv"
    
    if os.path.exists(file_path):
        try:
            df = pd.read_csv(file_path)
            # Ensure proper columns exist mapped from our generator
            if 'Inflation_Rate_YoY' in df.columns:
                df['inflation_rate'] = df['Inflation_Rate_YoY']
                return df
        except Exception as e:
            print(f"Warning: Could not read CPI CSV: {e}")
            
    # Fallback DataFrame
    dates = [datetime.now()] * 12
    return pd.DataFrame({
        'date': dates,
        'cpi': [100 + i for i in range(12)], # mock
        'inflation_rate': [FALLBACK_INFLATION_RATE] * 12
    })

def get_current_inflation_rate() -> float:
    """Returns latest inflation rate from the loaded data."""
    df = load_cpi_data()
    return float(df.iloc[-1]['inflation_rate'])

def get_inflation_multiplier(months_ahead: int) -> float:
    """Compounded multiplier e.g. 6% annual, 3 months -> (1.06) ** (3/12)."""
    annual_rate = get_current_inflation_rate()
    # (1 + rate) ^ (months / 12)
    return (1 + (annual_rate / 100)) ** (months_ahead / 12)
