import csv
import random
import datetime
import os

from decimal import Decimal

CATEGORIES = [
    "Utilities", "Transport", "Food", "Subscriptions", 
    "Healthcare", "Education", "Shopping", "Travel", "Salary", "Other"
]

MOCK_VENDORS = {
    "Utilities": ["K-Electric", "Sui Southern Gas", "PTCL", "StormFiber", "WASA"],
    "Transport": ["Uber", "Careem", "InDrive", "Bykea", "Shell", "PSO", "Total Parco"],
    "Food": ["Foodpanda", "McDonalds", "KFC", "Local Sabzi Wala", "Imtiaz Super Market", "Chase Up", "Meat One"],
    "Subscriptions": ["Netflix", "Spotify", "Amazon Prime", "Gym", "LinkedIn Premium"],
    "Healthcare": ["Aga Khan Hospital", "Chughtai Lab", "Shaukat Khanum", "Local Pharmacy", "Sehat Kahani"],
    "Education": ["LUMS", "NUST", "FAST NUCES", "IBA", "School Fee", "Coursera"],
    "Shopping": ["Daraz", "Khaadi", "J.", "Outfitters", "Alkaram Studio", "Local Mall"],
    "Travel": ["PIA", "Emirates", "Serene Air", "Airbnb", "Booking.com", "Pearl Continental"],
    "Salary": ["Employer A", "Freelance Client XYZ", "Upwork", "Fiverr"],
    "Other": ["Donation", "Gift", "Miscellaneous", "Edhi Foundation"]
}

MOCK_DESCRIPTIONS = {
    "Utilities": ["Monthly electricity bill", "Gas bill for {month}", "Internet renewal", "Water tanker"],
    "Transport": ["Ride to work", "Petrol refill", "Uber to saddar", "Careem daily commute"],
    "Food": ["Weekend grocery", "Dinner with friends", "Lunch delivery via Foodpanda", "Chicken and veggies"],
    "Subscriptions": ["Netflix monthly charge", "Spotify premium", "Gym membership fee"],
    "Healthcare": ["Doctor consultation", "Medicines from pharmacy", "Blood test lab"],
    "Education": ["Semester fee", "Course registration", "Textbooks purchase"],
    "Shopping": ["Eid clothes", "New shoes", "Online shopping on Daraz", "Winter jacket"],
    "Travel": ["Flight to Lahore", "Hotel booking in Islamabad", "Vacation trip airfare"],
    "Salary": ["Monthly salary deposit", "Freelance project payment", "Upwork withdrawal"],
    "Other": ["Charity donation", "Birthday gift", "Random expense"]
}

# Add some specific keywords that the categorizer looks for
KEYWORDS = {
    "Utilities": ["wifi", "lpg", "sui gas"],
    "Transport": ["diesel", "rickshaw", "bus fare"],
    "Food": ["qeema", "daal", "atta"],
    "Healthcare": ["dawa", "clinic"],
    "Shopping": ["store"]
}

def generate_dataset(num_records=2000, output_path="data/raw/synthetic_expenses.csv"):
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    with open(output_path, mode="w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        writer.writerow(["id", "date", "description", "amount", "currency", "category", "vendor", "is_recurring", "is_inflation_sensitive"])
        
        start_date = datetime.date(2023, 1, 1)
        end_date = datetime.date(2024, 3, 25)
        days_between = (end_date - start_date).days
        
        for i in range(1, num_records + 1):
            category = random.choices(
                CATEGORIES, 
                weights=[10, 15, 25, 5, 5, 5, 15, 5, 10, 5], 
                k=1
            )[0]
            
            vendor = random.choice(MOCK_VENDORS[category])
            base_desc = random.choice(MOCK_DESCRIPTIONS[category])
            
            # Optionally inject a specific keyword into description
            if category in KEYWORDS and random.random() < 0.3:
                base_desc += f" ({random.choice(KEYWORDS[category])})"
            
            description = base_desc.format(month=random.choice(["Jan", "Feb", "Mar", "Apr"]))
            
            # Amount ranges based on category
            if category == "Salary":
                amount = random.randint(50000, 300000)
            elif category in ["Education", "Travel", "Utilities"]:
                amount = random.randint(5000, 50000)
            else:
                amount = random.randint(500, 15000)
                
            currency = random.choices(["PKR", "USD"], weights=[95, 5], k=1)[0]
            if currency == "USD":
                amount = round(amount / 280.0, 2)
            
            random_days = random.randrange(days_between)
            date_obj = start_date + datetime.timedelta(days=random_days)
            
            is_recurring = str(category in ["Utilities", "Subscriptions", "Salary", "Education"])
            is_inflation_sensitive = str(category in ["Utilities", "Transport", "Food"])
            
            writer.writerow([
                i, 
                date_obj.isoformat(), 
                description, 
                amount, 
                currency, 
                category, 
                vendor, 
                is_recurring, 
                is_inflation_sensitive
            ])

    print(f"✅ Generated {num_records} synthetic expense records at {output_path}")

if __name__ == "__main__":
    generate_dataset()
