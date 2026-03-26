from statsmodels.tsa.arima.model import ARIMA
import pandas as pd
import warnings
from statsmodels.tools.sm_exceptions import ConvergenceWarning
warnings.simplefilter('ignore', ConvergenceWarning)

def get_arima_forecast(series: pd.Series, months_ahead: int = 3):
    """
    Fits an ARIMA baseline model to a historical monthly series and predicts N months ahead.
    Fallback to simple average if data is too small or model fails.
    """
    if len(series) < 5:
        # Not enough data for reliable ARIMA, fallback
        return [series.mean()] * months_ahead
        
    try:
        # Simple ARIMA(1,1,1) definition for baseline
        model = ARIMA(series, order=(1, 1, 1))
        model_fit = model.fit()
        forecast = model_fit.forecast(steps=months_ahead)
        # Ensure no negative predictions
        forecast = forecast.apply(lambda x: max(0, x))
        return forecast.tolist()
    except Exception as e:
        print(f"ARIMA generation failed: {e}. Falling back to average.")
        return [series.mean()] * months_ahead
