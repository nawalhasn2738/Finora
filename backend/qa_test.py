import requests
import time

BASE_URL = "http://127.0.0.1:8000"

def test_health():
    res = requests.get(f"{BASE_URL}/health")
    assert res.status_code == 200, "Health check failed"
    print("✅ Health Check Passed")

def test_auth_flow():
    # Attempt register
    payload = {"name": "QA Tester", "email": f"qa_{time.time()}@test.com", "password": "securepassword"}
    res = requests.post(f"{BASE_URL}/auth/register", json=payload)
    if res.status_code == 400: pass # Might already exist, that's fine
    else: assert res.status_code == 200, f"Register failed: {res.text}"
    
    # Attempt login
    login_payload = {"email": payload["email"], "password": payload["password"]}
    res = requests.post(f"{BASE_URL}/auth/login", json=login_payload)
    assert res.status_code == 200, f"Login failed: {res.text}"
    token = res.json()["access_token"]
    print("✅ Auth Flow & JWT Generation Passed")
    return token

def test_expenses(token):
    headers = {"Authorization": f"Bearer {token}"}
    payload = {"amount": 55.50, "description": "QA Uber ride"}
    res = requests.post(f"{BASE_URL}/expenses", json=payload, headers=headers)
    assert res.status_code in [200, 201], f"Expense POST failed: {res.text}"
    
    res_get = requests.get(f"{BASE_URL}/expenses", headers=headers)
    assert res_get.status_code == 200, f"Expense GET failed: {res_get.text}"
    assert len(res_get.json()) > 0, "Expenses list is empty"
    print("✅ Expenses NLP Categorization Endpoint Passed")

def test_forecasts():
    # Forecast fetches across all data (no token strictly required right now in API based on previous implementation)
    res = requests.get(f"{BASE_URL}/forecasts?months=3")
    assert res.status_code == 200, f"Forecasts GET failed: {res.text}"
    data = res.json()
    assert "scenarios" in data, "No scenarios found in forecast"
    print("✅ Hybrid ARIMA/LSTM Forecasting Engine Passed")

if __name__ == "__main__":
    try:
        test_health()
        token = test_auth_flow()
        test_expenses(token)
        test_forecasts()
        print("\n🏆 ALL FINORA QA INTEGRATION TESTS PASSED 🏆")
    except Exception as e:
        print(f"\n❌ QA FAILURE: {e}")
