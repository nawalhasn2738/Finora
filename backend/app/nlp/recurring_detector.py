"""
Detect recurring / subscription-like expenses from description text.
Uses case-insensitive keyword matching on spaCy tokens.
"""
import os
import spacy
import joblib

# Load model once at module load (server startup)
nlp = spacy.load("en_core_web_sm")

RECURRING_TRIGGERS = {
    "monthly", "weekly", "annual", "yearly", "subscription", "renewal", "bill", 
    "installment", "emi", "recurring", "plan", "membership", "quarterly", 
    "fortnightly", "regular", "routine"
}

REC_MODEL_DIR = "backend/models/recurring_detector.joblib"
rec_model = None

if os.path.exists(REC_MODEL_DIR):
    try:
        rec_model = joblib.load(REC_MODEL_DIR)
        print("✅ Successfully loaded Recurring Detector (Logistic Regression).")
    except Exception as e:
        print(f"⚠️ Failed to load Logistic Regression model: {e}")


def is_recurring(description: str) -> bool:
    """
    Returns True if the description suggests a recurring or subscription expense.
    Uses Logistic Regression ML model, falls back to keywords if unavailable.
    """
    if not description or not description.strip():
        return False
        
    if rec_model is not None:
        try:
            prediction = rec_model.predict([description])[0]
            return bool(prediction)
        except Exception as e:
            print(f"ML Recurring Predict failed: {e}")
            
    doc = nlp(description.strip().lower())
    for token in doc:
        if token.text.lower() in RECURRING_TRIGGERS or token.lemma_.lower() in RECURRING_TRIGGERS:
            return True
    return False
