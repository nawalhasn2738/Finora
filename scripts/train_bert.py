import os
import torch
import pandas as pd
from datasets import Dataset
from transformers import AutoTokenizer, AutoModelForSequenceClassification, Trainer, TrainingArguments
from sklearn.metrics import accuracy_score, f1_score

def compute_metrics(pred):
    labels = pred.label_ids
    preds = pred.predictions.argmax(-1)
    f1 = f1_score(labels, preds, average="weighted")
    acc = accuracy_score(labels, preds)
    return {"accuracy": acc, "f1": f1}

def train_bert():
    print("🚀 Starting DistilBERT Fine-tuning for Category Classification...")
    
    # Load processed datasets
    train_df = pd.read_csv("data/processed/train.csv")
    test_df = pd.read_csv("data/processed/test.csv")
    
    # Needs to match what we did in preprocess.py: 'clean_description' and 'category_encoded'
    # Rename columns for HuggingFace (needs 'text' and 'label')
    train_df = train_df.rename(columns={'clean_description': 'text', 'category_encoded': 'label'})
    test_df = test_df.rename(columns={'clean_description': 'text', 'category_encoded': 'label'})
    
    # Convert to HuggingFace Dataset
    train_dataset = Dataset.from_pandas(train_df[['text', 'label']])
    test_dataset = Dataset.from_pandas(test_df[['text', 'label']])

    model_name = "distilbert-base-uncased"
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    
    # Count unique classes (should be 10 for our mock data)
    num_labels = train_df['label'].nunique()
    print(f"Number of distinct categories: {num_labels}")

    def tokenize_fn(examples):
        # Fallback to empty string for missing text
        texts = [str(t) if pd.notna(t) else "" for t in examples["text"]]
        return tokenizer(texts, truncation=True, padding="max_length", max_length=64)

    train_tokenized = train_dataset.map(tokenize_fn, batched=True)
    test_tokenized = test_dataset.map(tokenize_fn, batched=True)
    
    model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=num_labels)
    
    training_args = TrainingArguments(
        output_dir="./backend/models/expense_bert_results",
        learning_rate=2e-5,
        per_device_train_batch_size=16,
        per_device_eval_batch_size=16,
        num_train_epochs=3,           # Just 3 epochs for quick training on CPU
        weight_decay=0.01,
        eval_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        logging_dir="./logs",
        report_to="none"              # Avoid wandb or other integrations
    )
    
    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=train_tokenized,
        eval_dataset=test_tokenized,
        processing_class=tokenizer,
        compute_metrics=compute_metrics,
    )
    
    print("⏳ Beginning training (this might take a few minutes on CPU)...")
    trainer.train()
    
    # Evaluate at the end
    eval_results = trainer.evaluate()
    print(f"📊 Final Evaluation Results: {eval_results}")
    
    # Save best model
    output_dir = "backend/models/expense_bert"
    os.makedirs(output_dir, exist_ok=True)
    trainer.save_model(output_dir)
    print(f"✅ Best model saved to {output_dir}")

if __name__ == "__main__":
    train_bert()
