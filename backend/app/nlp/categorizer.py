"""
Expense categorization using keyword matching on spaCy tokenized text.
Returns one of: Food, Transport, Utilities, Subscriptions, Healthcare,
Education, Shopping, Travel, Salary, Other.
"""
import spacy

# Load model once at module load (server startup)
nlp = spacy.load("en_core_web_sm")

# One category per list of trigger words (lowercase). First match wins.
CATEGORY_KEYWORDS = {
    "Utilities": [
        "oil", "gas", "sui gas", "lpg", "electricity", "water", "internet", "wifi"
    ],
    "Transport": [
        "petrol", "diesel", "fuel", "cng", "filling", "uber", "careem", "rickshaw", "bus fare"
    ],
    "Food": [
        "grocery", "groceries", "sabzi", "qeema", "daal", "vegetables", "atta", "flour", "rice", "chicken"
    ],
    "Subscriptions": [
        "netflix", "spotify", "youtube", "amazon prime", "membership", "subscription", "renewal", "monthly plan"
    ],
    "Healthcare": [
        "doctor", "hospital", "medicine", "pharmacy", "clinic", "checkup", "dawa"
    ],
    "Education": [
        "school", "university", "tuition", "books", "course", "fee", "exam"
    ],
    "Shopping": [
        "eid", "clothes", "shopping", "mall", "store", "amazon", "daraz"
    ],
    "Travel": [
        "flight", "hotel", "visa", "travel", "trip", "tour", "airbnb"
    ],
    "Salary": [
        "salary", "income", "bonus", "freelance", "payment received", "wages"
    ]
}


def categorize(description: str) -> str:
    """
    Tokenize description with spaCy and match keywords to a category.
    Returns 'Other' if no category matches.
    """
    if not description or not description.strip():
        return "Other"
        
    desc_lower = description.strip().lower()
    
    # Priority Rules
    if "bill" in desc_lower:
        return "Utilities"
    if "subscription" in desc_lower or "renewal" in desc_lower:
        return "Subscriptions"
        
    doc = nlp(desc_lower)
    token_texts = {t.text.lower() for t in doc}
    # Also add lemmas for better matching
    for t in doc:
        token_texts.add(t.lemma_.lower())
        
    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(kw in token_texts for kw in keywords):
            return category
    return "Other"
