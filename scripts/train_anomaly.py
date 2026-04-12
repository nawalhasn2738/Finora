import os
import pandas as pd
import joblib
from sklearn.ensemble import IsolationForest

def train_anomaly_model():
    print("--- Training Isolation Forest for Anomaly Detection ---")
    
    train_path = "data/processed/train.csv"
    if not os.path.exists(train_path):
        print(f"Error: {train_path} not found. Please run preprocessing first.")
        return
        
    df = pd.read_csv(train_path)
    
    # We will detect anomalies primarily on the 'amount' field, relative to the 'category_encoded'.
    # We standardize the features slightly by just isolating category and amount.
    X = df[['category_encoded', 'amount']].fillna(0)
    
    # IsolationForest configuration: contamination=0.03 means we assume ~3% of historic data might be anomalies.
    clf = IsolationForest(n_estimators=100, max_samples='auto', contamination=0.03, random_state=42)
    clf.fit(X)
    
    # Save the trained model
    models_dir = "backend/models"
    os.makedirs(models_dir, exist_ok=True)
    
    model_path = os.path.join(models_dir, "anomaly_detector.joblib")
    joblib.dump(clf, model_path)
    print(f"✅ Saved IsolationForest Anomaly Detector to {model_path}")

if __name__ == "__main__":
    train_anomaly_model()
