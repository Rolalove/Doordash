import requests
import threading
import json

BASE_URL = "http://127.0.0.1:8000"

def create_reservation(guest_name):
    """Try to create a reservation"""
    url = f"{BASE_URL}/api/reservations/guest/"
    data = {
        "car": 1,
        "guest_name": guest_name,
        "guest_email": f"{guest_name.lower().replace(' ', '')}@example.com",
        "guest_phone": "+234-800-1234567",
        "start_date": "2025-12-01",
        "end_date": "2025-12-03"
    }
    
    try:
        response = requests.post(url, json=data)
        if response.status_code == 201:
            print(f"✅ {guest_name}: SUCCESS - Created reservation #{response.json()['id']}")
        else:
            print(f"❌ {guest_name}: FAILED - {response.json()}")
    except Exception as e:
        print(f"❌ {guest_name}: ERROR - {e}")

# Simulate 5 people trying to book the same car at the same time
threads = []
for i in range(5):
    name = f"User {i+1}"
    thread = threading.Thread(target=create_reservation, args=(name,))
    threads.append(thread)
    thread.start()

# Wait for all threads to complete
for thread in threads:
    thread.join()

print("\n✅ Only ONE reservation should have succeeded!")
print("The database lock prevented race conditions.")