import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import os

def preprocess_data(input_csv="data/raw/synthetic_expenses.csv", output_dir="data/processed"):
    os.makedirs(output_dir, exist_ok=True)
    
    # Load dataset
    df = pd.read_csv(input_csv)
    
    # Clean text
    df['clean_description'] = df['description'].str.lower().str.replace(r'[^\w\s]', '', regex=True)
    
    # Encode Categories
    le = LabelEncoder()
    df['category_encoded'] = le.fit_transform(df['category'])
    
    # Split Data (80% train, 20% test)
    train_df, test_df = train_test_split(df, test_size=0.2, random_state=42, stratify=df['category_encoded'])
    
    # Save splits
    train_path = os.path.join(output_dir, "train.csv")
    test_path = os.path.join(output_dir, "test.csv")
    
    train_df.to_csv(train_path, index=False)
    test_df.to_csv(test_path, index=False)
    
    # Save label encoder classes for future use
    with open(os.path.join(output_dir, "label_classes.txt"), "w", encoding="utf-8") as f:
        for i, cls in enumerate(le.classes_):
            f.write(f"{i}:{cls}\n")
            
    print(f"✅ Preprocessing complete.\nTrain size: {len(train_df)} | Test size: {len(test_df)}")
    print(f"✅ Saved to {output_dir}")

if __name__ == "__main__":
    preprocess_data()
