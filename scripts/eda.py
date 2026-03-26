import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
import os

def run_eda(input_csv="data/raw/synthetic_expenses.csv", output_dir="data/eda_plots"):
    os.makedirs(output_dir, exist_ok=True)
    df = pd.read_csv(input_csv)
    df['date'] = pd.to_datetime(df['date'])

    # 1. Category Distribution Pie Chart
    plt.figure(figsize=(10, 8))
    cat_counts = df['category'].value_counts()
    plt.pie(cat_counts, labels=cat_counts.index, autopct='%1.1f%%', startangle=140)
    plt.title("Expense Category Distribution")
    plt.savefig(os.path.join(output_dir, "category_distribution.png"))
    plt.close()

    # 2. Monthly Spending Trend
    df['month_year'] = df['date'].dt.to_period('M')
    monthly_trend = df.groupby('month_year')['amount'].sum().reset_index()
    monthly_trend['month_year'] = monthly_trend['month_year'].astype(str)
    
    plt.figure(figsize=(12, 6))
    sns.lineplot(data=monthly_trend, x='month_year', y='amount', marker='o')
    plt.title("Total Monthly Expense Trend")
    plt.xticks(rotation=45)
    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, "monthly_spending_trend.png"))
    plt.close()

    # 3. Currency Distribution (PKR vs USD)
    plt.figure(figsize=(6, 5))
    sns.countplot(data=df, x='currency', palette="Set2")
    plt.title("Currency Distribution in Expenses")
    plt.savefig(os.path.join(output_dir, "currency_distribution.png"))
    plt.close()

    print(f"✅ EDA complete. Plots saved to '{output_dir}'.")

if __name__ == "__main__":
    run_eda()
