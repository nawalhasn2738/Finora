"""
Extract insights from expense description: seasonal, inflation-sensitive, currency.
Returns a dict with boolean keys is_seasonal, is_inflation_sensitive, currency_flagged.
"""
import spacy

# Load model once at module load (server startup)
nlp = spacy.load("en_core_web_sm")

SEASONAL_WORDS = {
    "eid", "ramadan", "christmas", "winter", "summer", "monsoon", "holiday", 
    "festival", "seasonal", "hajj", "new year", "back to school",
}

INFLATION_SENSITIVE_WORDS = {
    "fuel", "petrol", "gas", "electricity", "grocery", "flour", "oil", 
    "rent", "construction", "steel", "cement", "wheat", "sugar", "daal", "vegetables",
}

CURRENCY_WORDS = {
    "dollar", "usd", "euro", "pound", "foreign", "import", "international", 
    "aws", "paypal", "stripe", "upwork", "fiverr",
}


def extract_insights(description: str) -> dict:
    """
    Returns dict with keys: is_seasonal, is_inflation_sensitive, currency_flagged.
    """
    result = {
        "is_seasonal": False,
        "is_inflation_sensitive": False,
        "currency_flagged": False,
    }
    if not description or not description.strip():
        return result
    doc = nlp(description.strip().lower())
    token_set = {t.text.lower() for t in doc} | {t.lemma_.lower() for t in doc}
    result["is_seasonal"] = bool(token_set & SEASONAL_WORDS)
    result["is_inflation_sensitive"] = bool(token_set & INFLATION_SENSITIVE_WORDS)
    result["currency_flagged"] = bool(token_set & CURRENCY_WORDS)
    return result
