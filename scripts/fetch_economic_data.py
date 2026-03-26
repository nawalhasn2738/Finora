import csv
import os
import random
import datetime

def generate_economic_data():
    economic_dir = "data/economic"
    os.makedirs(economic_dir, exist_ok=True)
    
    # 1. Generate mocking CPI Pakistan data (if not downloaded manually)
    cpi_path = os.path.join(economic_dir, "cpi_pakistan.csv")
    if not os.path.exists(cpi_path):
        with open(cpi_path, mode="w", newline="") as f:
            writer = csv.writer(f)
            writer.writerow(["Year", "Month", "General_CPI", "Inflation_Rate_YoY"])
            base_cpi = 150.0
            for year in [2022, 2023, 2024]:
                for month in range(1, 13):
                    if year == 2024 and month > 3: continue
                    inflation = random.uniform(20.0, 35.0)  # High inflation in Pak
                    writer.writerow([year, month, round(base_cpi, 2), round(inflation, 2)])
                    base_cpi *= (1 + (inflation / 100 / 12))
        print(f"✅ Generated dummy {cpi_path}")
        
    # 2. Generate mocking KSE-100 data
    kse_path = os.path.join(economic_dir, "kse100_historical.csv")
    with open(kse_path, mode="w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["Date", "Close", "Volume"])
        start_date = datetime.date(2023, 1, 1)
        kse_index = 40000
        for i in range(400):
            d = start_date + datetime.timedelta(days=i)
            if d.weekday() >= 5: continue # Skip weekends
            # Random walk
            kse_index += random.uniform(-500, +600)
            writer.writerow([d.isoformat(), round(kse_index, 2), random.randint(50000000, 300000000)])
    print(f"✅ Generated dummy {kse_path}")

    # 3. Generate mock USD-PKR currency historical data
    fx_path = os.path.join(economic_dir, "usd_pkr_historical.csv")
    with open(fx_path, mode="w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["Date", "USD_PKR_Rate"])
        start_date = datetime.date(2023, 1, 1)
        rate = 227.0
        for i in range(400):
            d = start_date + datetime.timedelta(days=i)
            # Upward trending random walk
            rate += random.uniform(-0.5, 1.2)
            if rate > 307.0: rate = 307.0 - random.uniform(1.0, 5.0) # Cap mimicking peaks
            writer.writerow([d.isoformat(), round(rate, 2)])
    print(f"✅ Generated dummy {fx_path}")

if __name__ == "__main__":
    generate_economic_data()
