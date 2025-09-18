#!/usr/bin/env python3
"""
Test authentication endpoint
"""
import requests
import json

def test_login():
    url = "http://localhost:8000/api/auth/login/"
    data = {
        "username": "admin",
        "password": "admin123"
    }
    
    try:
        response = requests.post(url, json=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"Login successful!")
            print(f"User: {result.get('user')}")
            print(f"Access Token: {result.get('tokens', {}).get('access', 'N/A')[:50]}...")
        else:
            print(f"Login failed: {response.text}")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_login()
