"""
Extract insights from expense description: seasonal, inflation-sensitive, currency.
Returns a dict with boolean keys is_seasonal, is_inflation_sensitive, currency_flagged.
"""
import os
import spacy
import gensim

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

W2V_DIR = "backend/models/word2vec.model"
w2v_model = None

if os.path.exists(W2V_DIR):
    try:
        w2v_model = gensim.models.Word2Vec.load(W2V_DIR)
        print("✅ Successfully loaded Word2Vec Embeddings.")
    except Exception as e:
        print(f"⚠️ Failed to load Word2Vec model: {e}")

def semantic_match(token: str, target_set: set, threshold: float = 0.75) -> bool:
    """Returns True if token is in target_set OR is highly similar to any word in it using Word2Vec."""
    if token in target_set:
        return True
        
    if w2v_model is not None and token in w2v_model.wv:
        for tw in target_set:
            # Multi-word targets like "new year" won't be in simple wv unless we used phrases, safely skipping
            if tw in w2v_model.wv:
                sim = w2v_model.wv.similarity(token, tw)
                if sim >= threshold:
                    return True
    return False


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
    
    result["is_seasonal"] = any(semantic_match(t, SEASONAL_WORDS) for t in token_set)
    result["is_inflation_sensitive"] = any(semantic_match(t, INFLATION_SENSITIVE_WORDS) for t in token_set)
    result["currency_flagged"] = any(semantic_match(t, CURRENCY_WORDS) for t in token_set)
    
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
