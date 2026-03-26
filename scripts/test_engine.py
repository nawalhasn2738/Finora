import sys
import os

# Ensure backend path is active
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend')))

from app.forecasting.engine import generate_forecast

# Dummy expense class to mimic ORM
class DummyExpense:
    def __init__(self, category, amount, date, is_inflation_sensitive=False, is_recurring=False):
        self.category = category
        self.amount = amount
        self.date = date
        self.is_inflation_sensitive = is_inflation_sensitive
        self.is_recurring = is_recurring

expenses = [
    DummyExpense('Food', 1000, '2023-11-01', True),
    DummyExpense('Food', 1100, '2023-12-01', True),
    DummyExpense('Food', 1200, '2024-01-01', True),
    DummyExpense('Food', 1300, '2024-02-01', True),
    DummyExpense('Food', 1150, '2024-03-01', True),
    
    DummyExpense('Transport', 500, '2023-11-15', True, True),
    DummyExpense('Transport', 550, '2023-12-15', True, True),
    DummyExpense('Transport', 570, '2024-01-15', True, True),
    DummyExpense('Transport', 600, '2024-02-15', True, True),
    DummyExpense('Transport', 620, '2024-03-15', True, True),
]

if __name__ == "__main__":
    print("Testing the Hybrid Engine...")
    result = generate_forecast(expenses, months_ahead=3)
    print("Engine Test Success! Output:")
    print(result)
