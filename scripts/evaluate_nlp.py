import os
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report, f1_score
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch

def evaluate_naive_bayes(train_df, test_df, labels_map):
    print("--- Evaluating TF-IDF + Naive Bayes Baseline ---")
    
    # Fill NaN with empty string just in case
    train_texts = train_df['clean_description'].fillna("").tolist()
    test_texts = test_df['clean_description'].fillna("").tolist()
    
    y_train = train_df['category_encoded'].tolist()
    y_test = test_df['category_encoded'].tolist()
    
    # Transform text to TF-IDF features
    vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2))
    X_train = vectorizer.fit_transform(train_texts)
    X_test = vectorizer.transform(test_texts)
    
    # Train Naive Bayes
    nb_clf = MultinomialNB()
    nb_clf.fit(X_train, y_train)
    
    # Predict and evaluate
    y_pred = nb_clf.predict(X_test)
    f1 = f1_score(y_test, y_pred, average='weighted')
    
    target_names = [labels_map.get(i, str(i)) for i in range(len(labels_map))]
    
    print(classification_report(y_test, y_pred, target_names=target_names))
    print(f"Baseline Naive Bayes F1 Score: {f1:.4f}")
    if f1 >= 0.85:
        print("Goal acheived! F1 is >= 0.85")
    else:
        print("Goal not acheived (F1 < 0.85)")

def evaluate_bert(test_df, labels_map):
    print("\n--- Evaluating Fine-Tuned BERT ---")
    model_dir = "backend/models/expense_bert"
    if not os.path.exists(model_dir):
        print("Warning: BERT model directory not found! Skipping BERT evaluation.")
        print("   (This is likely due to the Disk Full error during training)")
        return
        
    try:
        tokenizer = AutoTokenizer.from_pretrained(model_dir)
        model = AutoModelForSequenceClassification.from_pretrained(model_dir)
        model.eval()
        
        test_texts = test_df['clean_description'].fillna("").tolist()
        y_test = test_df['category_encoded'].tolist()
        y_pred = []
        
        print("Generating predictions for hold-out test set...")
        with torch.no_grad():
            for text in test_texts:
                inputs = tokenizer(text, return_tensors="pt", truncation=True, padding=True, max_length=64)
                outputs = model(**inputs)
                y_pred.append(outputs.logits.argmax(-1).item())
                
        f1 = f1_score(y_test, y_pred, average='weighted')
        target_names = [labels_map.get(i, str(i)) for i in range(len(labels_map))]
        
        print(classification_report(y_test, y_pred, target_names=target_names))
        print(f"BERT model F1 Score: {f1:.4f}")
        
    except Exception as e:
        print(f"Failed to load or evaluate BERT model. Error: {e}")

def run_evaluation():
    print("Starting Week 3 NLP Model Evaluation on Held-Out Test Set\n")
    
    # 1. Load data
    train_df = pd.read_csv("data/processed/train.csv")
    test_df = pd.read_csv("data/processed/test.csv")
    
    # 2. Load labels
    labels_map = {}
    label_file = "data/processed/label_classes.txt"
    if os.path.exists(label_file):
        with open(label_file, "r", encoding="utf-8") as f:
            for line in f:
                idx, cls = line.strip().split(":", 1)
                labels_map[int(idx)] = cls
    else:
        print("Error: Label map missing! Did you run preprocess.py?")
        return

    # 3. Benchmark TF-IDF + Naive Bayes
    evaluate_naive_bayes(train_df, test_df, labels_map)
    
    # 4. Evaluate BERT (will skip if missing)
    evaluate_bert(test_df, labels_map)

if __name__ == "__main__":
    run_evaluation()
