# Economic Data - Consumer Price Index (CPI)

The Finora forecasting engine utilizes Consumer Price Index (CPI) and inflation data to project the cost of inflation-sensitive expenses (e.g., groceries, utility bills).

For this project, we utilize the **Data for Inflation Forecasting in Pakistan** dataset from Kaggle.

## How to Download and Setup

1. **Visit Kaggle:** Go to the dataset page at [Data for Inflation Forecasting in Pakistan (Kaggle)](https://www.kaggle.com/datasets/hammadfarooq470/data-for-inflation-forecasting-in-pakistan).
2. **Download:** Click the "Download" button to get the archive containing the CSV file.
3. **Extract:** Extract the downloaded ZIP file.
4. **Rename and Place:** 
   - Rename the extracted CSV file to `cpi_pakistan.csv` (or match the name expected by `backend/app/forecasting/economic_data.py`).
   - Place the file inside this directory: `FinoraWebApp/data/economic/`
   
Your directory structure should look like this:
```
FinoraWebApp/
└── data/
    └── economic/
        ├── README.md
        └── cpi_pakistan.csv
```

## How It Evovles the Forecast

Once this file is present, the backend (`economic_data.py`) will automatically load it to calculate the current inflation rate and apply the appropriate multiplier to your historical spending when predicting future costs. 
If the file is not found, the system defaults to a conservative fallback rate (e.g., 10-15% depending on the exact fallback configured).
