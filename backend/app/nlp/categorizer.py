"""
Expense categorization using keyword matching on spaCy tokenized text.
Returns one of: Food, Transport, Utilities, Subscriptions, Healthcare,
Education, Shopping, Travel, Salary, Other.
"""
import spacy

# Load model once at module load (server startup)
nlp = spacy.load("en_core_web_sm")

import os
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

MODEL_DIR = "backend/models/expense_bert"
LABEL_FILE = "data/processed/label_classes.txt"

# Attempt to load HuggingFace Model
tokenizer = None
model = None
labels_map = {}

# Load labels
if os.path.exists(LABEL_FILE):
    with open(LABEL_FILE, "r", encoding="utf-8") as f:
        for line in f:
            idx, cls = line.strip().split(":", 1)
            labels_map[int(idx)] = cls

if os.path.exists(MODEL_DIR):
    try:
        tokenizer = AutoTokenizer.from_pretrained(MODEL_DIR)
        model = AutoModelForSequenceClassification.from_pretrained(MODEL_DIR)
        model.eval()
        print("✅ Successfully loaded fine-tuned BERT model for categories.")
    except Exception as e:
        print(f"⚠️ Failed to load BERT model: {e}")

# Fallback basic categorizer just in case model is missing or fails
def fallback_categorize(description: str) -> str:
    desc_lower = description.lower()
    if "bill" in desc_lower or "electric" in desc_lower or "gas" in desc_lower: return "Utilities"
    if "food" in desc_lower or "grocery" in desc_lower or "restaurant" in desc_lower: return "Food"
    if "fuel" in desc_lower or "uber" in desc_lower or "careem" in desc_lower: return "Transport"
    if "salary" in desc_lower: return "Salary"
    return "Other"

def categorize(description: str) -> str:
    """
    Transforms the description into a category using the fine-tuned BERT model.
    Falls back to simple keyword matching if model isn't active.
    """
    if not description or not description.strip():
        return "Other"
        
    if model is None or tokenizer is None or not labels_map:
        return fallback_categorize(description)
        
    with torch.no_grad():
        inputs = tokenizer(description.strip(), return_tensors="pt", truncation=True, padding=True, max_length=64)
        outputs = model(**inputs)
        predicted_idx = outputs.logits.argmax(-1).item()
        
    return labels_map.get(predicted_idx, "Other")
