import requests

# Base fallback rates just in case the open API is down or rate-limited.
FALLBACK_RATES = {
    "USD": 278.50,
    "EUR": 302.10,
    "GBP": 353.40,
    "AED": 75.80,
    "SAR": 75.83,
    "PKR": 1.0
}

def normalize_to_pkr(amount: float, currency: str) -> float:
    """
    Takes an amount and foreign string (USD/EUR) and returns the 
    normalized equivalent in PKR (Pakistani Rupee).
    """
    if not currency or not isinstance(currency, str):
        return amount
        
    currency = currency.strip().upper()
    
    if currency == "PKR":
        return amount
        
    # Attempt to fetch live rates from ER-API
    try:
        url = f"https://open.er-api.com/v6/latest/{currency}"
        response = requests.get(url, timeout=3)
        if response.status_code == 200:
            data = response.json()
            rates = data.get("rates", {})
            if "PKR" in rates:
                converted = amount * rates["PKR"]
                return round(converted, 2)
    except Exception as e:
        print(f"Currency API fetch failed, falling back to static config: {e}")
        
    # Fallback to local hardcoded dictionary
    if currency in FALLBACK_RATES:
        return round(amount * FALLBACK_RATES[currency], 2)
        
    # Unknown currency, return original sum to avoid destructive 0 amounts
    return amount
