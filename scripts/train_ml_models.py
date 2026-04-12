import os
import pandas as pd
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from gensim.models import Word2Vec

def train_and_save_models():
    print("--- Training Classical ML Models ---")
    
    # 1. Load Data
    train_path = "data/processed/train.csv"
    if not os.path.exists(train_path):
        print(f"Error: {train_path} not found. Please run preprocessing first.")
        return
        
    df = pd.read_csv(train_path)
    # Fill empty descriptions
    df['clean_description'] = df['clean_description'].fillna("")
    
    X = df['clean_description']
    y_cat = df['category_encoded']
    # If is_recurring doesn't exist, we fallback using simplistic heuristic to train
    if 'is_recurring' in df.columns:
        y_rec = df['is_recurring'].astype(int)
    else:
        # Generate labels heuristically using existing algorithm if not present
        y_rec = [(1 if any(w in t for w in ["monthly", "weekly", "annual", "yearly", "subscription", "renewal", "bill", "installment", "emi", "recurring", "plan", "membership", "quarterly"]) else 0) for t in df['clean_description']]

    # 2. Train Categorizer (TF-IDF + Naive Bayes)
    print("Training Fallback Categorizer (Naive Bayes)...")
    cat_pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(max_features=5000, ngram_range=(1, 2))),
        ('clf', MultinomialNB())
    ])
    cat_pipeline.fit(X, y_cat)
    
    # 3. Train Recurring Detector (TF-IDF + Logistic Regression)
    print("Training Recurring Detector (Logistic Regression)...")
    rec_pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(max_features=5000, ngram_range=(1, 2))),
        ('clf', LogisticRegression(max_iter=1000, class_weight='balanced'))
    ])
    rec_pipeline.fit(X, y_rec)
    
    # 4. Train Word2Vec Model
    print("Training Word2Vec Embeddings...")
    # Tokenize sentences into lists of words
    sentences = [str(text).split() for text in X.tolist()]
    w2v_model = Word2Vec(sentences=sentences, vector_size=100, window=5, min_count=1, workers=4)
    
    # 5. Save Models
    models_dir = "backend/models"
    os.makedirs(models_dir, exist_ok=True)
    
    cat_model_path = os.path.join(models_dir, "fallback_categorizer.joblib")
    joblib.dump(cat_pipeline, cat_model_path)
    print(f"Saved Categorizer to {cat_model_path}")
    
    rec_model_path = os.path.join(models_dir, "recurring_detector.joblib")
    joblib.dump(rec_pipeline, rec_model_path)
    print(f"Saved Recurring Detector to {rec_model_path}")
    
    w2v_model_path = os.path.join(models_dir, "word2vec.model")
    w2v_model.save(w2v_model_path)
    print(f"Saved Word2Vec to {w2v_model_path}")

if __name__ == "__main__":
    train_and_save_models()
