"""
Detect recurring / subscription-like expenses from description text.
Uses case-insensitive keyword matching on spaCy tokens.
"""
import spacy

# Load model once at module load (server startup)
nlp = spacy.load("en_core_web_sm")

RECURRING_TRIGGERS = {
    "monthly", "weekly", "annual", "yearly", "subscription", "renewal", "bill", 
    "installment", "emi", "recurring", "plan", "membership", "quarterly", 
    "fortnightly", "regular", "routine"
}


def is_recurring(description: str) -> bool:
    """
    Returns True if the description suggests a recurring or subscription expense.
    """
    if not description or not description.strip():
        return False
    doc = nlp(description.strip().lower())
    for token in doc:
        if token.text.lower() in RECURRING_TRIGGERS or token.lemma_.lower() in RECURRING_TRIGGERS:
            return True
    return False
