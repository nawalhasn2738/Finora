import pandas as pd
import torch
from datasets import Dataset
from transformers import AutoTokenizer, AutoModelForSequenceClassification, Trainer, TrainingArguments
import os

print("🔥 Booting Neural Network Pipeline...")
# 1. Load the processed dataset
df = pd.read_csv("../data/processed/train.csv")

# The categorizer expects the 'description' to be mapped into 'category_encoded' (0-9)
# If 'clean_description' exists we could use it, but 'description' is raw and fine
texts = df['description'].astype(str).tolist()
labels = df['category_encoded'].astype(int).tolist()

num_labels = len(set(labels))
print(f"📊 Dataset Loaded: {len(texts)} samples. Detected {num_labels} distinct target categories.")

# 2. Convert to HuggingFace Dataset
ds = Dataset.from_dict({"text": texts, "label": labels})

# 3. Load Tokenizer & Model Architecture
MODEL_NAME = "distilbert-base-uncased"
print(f"🧠 Downloading Base Model: {MODEL_NAME}...")

tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME, num_labels=num_labels)

# 4. Tokenize the Dataset natively
def tokenize_function(examples):
    return tokenizer(examples["text"], padding="max_length", truncation=True, max_length=64)

print("⚙️ Tokenizing dataset globally into integer tensors...")
tokenized_ds = ds.map(tokenize_function, batched=True)

# 5. Define Training Parameters configured for lightweight CPU-focused speed
training_args = TrainingArguments(
    output_dir="./models/temp_training_checkpoints",
    learning_rate=2e-5,
    per_device_train_batch_size=16,
    num_train_epochs=3,   # 3 Passes over the 1600 rows is perfectly dense
    weight_decay=0.01,
    logging_steps=50,
    save_strategy="no",   # Do not clutter checkpoints, only save end model
    use_cpu=not torch.cuda.is_available(), # Auto-use CPU if no GPU available
    report_to="none"      # Prevent wandb hooks
)

# 6. Initialize Trainer
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=tokenized_ds,
)

# 7. Execute the Computations
print("🚀 BEGINNING NEURAL NETWORK TRAINING! (This will take a few minutes on CPU)...")
trainer.train()

# 8. Save Weights directly to expected App Module Route
OUTPUT_DIR = "models/expense_bert"
os.makedirs(OUTPUT_DIR, exist_ok=True)
print(f"💾 Saving trained model tensors into '{OUTPUT_DIR}'...")
model.save_pretrained(OUTPUT_DIR)
tokenizer.save_pretrained(OUTPUT_DIR)

print("🎯 SUCCESS! THE MACHINE LEARNING BRAIN HAS BEEN PERMANENTLY COMPILED!")
