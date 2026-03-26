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
    Also extracts NER variants: vendor, date, extracted_currency.
    """
    result = {
        "is_seasonal": False,
        "is_inflation_sensitive": False,
        "currency_flagged": False,
        "vendor": None,
        "date": None,
        "extracted_currency": None
    }
    if not description or not description.strip():
        return result
        
    doc = nlp(description.strip())
    
    # Simple Keyword matching for flags
    token_set = {t.text.lower() for t in doc} | {t.lemma_.lower() for t in doc}
    result["is_seasonal"] = bool(token_set & SEASONAL_WORDS)
    result["is_inflation_sensitive"] = bool(token_set & INFLATION_SENSITIVE_WORDS)
    result["currency_flagged"] = bool(token_set & CURRENCY_WORDS)
    
    # SpaCy NER Extraction
    vendors = []
    dates = []
    currencies = []
    
    for ent in doc.ents:
        if ent.label_ in ["ORG", "PERSON"]:
            vendors.append(ent.text)
        elif ent.label_ == "DATE":
            dates.append(ent.text)
        elif ent.label_ == "MONEY":
            currencies.append(ent.text)
            
    if vendors:
        result["vendor"] = vendors[0]
    if dates:
        result["date"] = dates[0]
    if currencies:
        result["extracted_currency"] = currencies[0]
        
    return result
