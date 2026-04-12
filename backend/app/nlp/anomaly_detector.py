import os
import joblib

ANOMALY_MODEL_DIR = "backend/models/anomaly_detector.joblib"
anomaly_model = None

if os.path.exists(ANOMALY_MODEL_DIR):
    try:
        anomaly_model = joblib.load(ANOMALY_MODEL_DIR)
        print("✅ Successfully loaded Isolation Forest (Anomaly Detector).")
    except Exception as e:
        print(f"⚠️ Failed to load Anomaly model: {e}")

def detect_anomaly(category_encoded: int, amount: float) -> bool:
    """
    Returns True if the transaction amount is considered anomalous 
    for the given encoded category. IsolationForest returns -1 for outliers, 1 for inliers.
    """
    if anomaly_model is None:
        return False
        
    try:
        # Features must map training: [[category_encoded, amount]]
        prediction = anomaly_model.predict([[category_encoded, amount]])
        # predict returns -1 for anomaly, 1 for normal
        return prediction[0] == -1
    except Exception as e:
        print(f"Error during anomaly detection: {e}")
        return False
