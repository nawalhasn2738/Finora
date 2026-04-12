import time
import requests
import statistics
import sys
import os

# We assume standard dev server runs on 8000
BASE_URL = "http://localhost:8000"

def benchmark_latency(method, route, iterations=20, payload=None):
    url = f"{BASE_URL}{route}"
    latencies = []
    
    print(f"Benchmarking {method} {route} over {iterations} iterations...")
    
    for i in range(iterations):
        start_time = time.perf_counter()
        
        try:
            if method.upper() == "GET":
                response = requests.get(url, timeout=5)
            elif method.upper() == "POST":
                response = requests.post(url, json=payload, timeout=5)
            else:
                raise ValueError("Unsupported method")
            
            # Raise exception if request failed so we don't skew timing of active processing
            response.raise_for_status()
            
        except Exception as e:
            print(f"Error connecting to server / route: {e}")
            print("Please ensure the FastAPI backend is running via `npm run api` or `uvicorn backend.app.main:app`")
            sys.exit(1)
            
        end_time = time.perf_counter()
        latency_ms = (end_time - start_time) * 1000
        latencies.append(latency_ms)
        
    min_lat = min(latencies)
    max_lat = max(latencies)
    avg_lat = statistics.mean(latencies)
    
    print(f"Results for {route}:")
    print(f"  Min: {min_lat:.2f} ms")
    print(f"  Max: {max_lat:.2f} ms")
    print(f"  Avg: {avg_lat:.2f} ms")
    print("-" * 40)
    
    return avg_lat

if __name__ == "__main__":
    print("=== API Latency Benchmarking (Week 8) ===")
    
    try:
        # Check if server is up
        requests.get(f"{BASE_URL}/", timeout=2)
    except requests.exceptions.RequestException:
        print("Backend appears to be down! Please start logic from uvicorn first.")
        sys.exit(1)

    # Simple GET endpoints
    benchmark_latency("GET", "/api/stats", iterations=50)
    
    # NLP ML Endpoints
    dummy_payload = {"description": "Uber ride to the Saddar market"}
    benchmark_latency("POST", "/api/expenses/categorize", iterations=30, payload=dummy_payload)
    
    print("\n✅ Benchmarking completed successfully.")
