#!/usr/bin/env python3
"""
Backend API Testing Script for VOLTRIDE E-Mobility Website
Tests all API endpoints at http://localhost:3000/api/...
"""

import requests
import json
import sys
from datetime import datetime

BASE_URL = "http://localhost:3000/api"

def print_test_header(test_name):
    print(f"\n{'='*80}")
    print(f"TEST: {test_name}")
    print(f"{'='*80}")

def print_result(success, message):
    status = "✅ PASS" if success else "❌ FAIL"
    print(f"{status}: {message}")
    return success

def test_health_endpoint():
    """Test GET /api/health"""
    print_test_header("Health Endpoint")
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=10)
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        if "status" not in data or data["status"] != "ok":
            return print_result(False, f"Expected status='ok', got {data}")
        
        return print_result(True, f"Health check passed: {data}")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_products_list():
    """Test GET /api/products - should return 6 products"""
    print_test_header("Products List - All Products")
    try:
        response = requests.get(f"{BASE_URL}/products", timeout=10)
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        if not isinstance(data, list):
            return print_result(False, f"Expected list, got {type(data)}")
        
        if len(data) != 6:
            return print_result(False, f"Expected 6 products, got {len(data)}")
        
        return print_result(True, f"Retrieved {len(data)} products successfully")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_products_filter_category():
    """Test GET /api/products?category=e-scooter"""
    print_test_header("Products Filter - Category")
    try:
        response = requests.get(f"{BASE_URL}/products?category=e-scooter", timeout=10)
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        if not isinstance(data, list):
            return print_result(False, f"Expected list, got {type(data)}")
        
        # Check all returned products have category e-scooter
        for product in data:
            if product.get('category') != 'e-scooter':
                return print_result(False, f"Product {product.get('name')} has wrong category: {product.get('category')}")
        
        return print_result(True, f"Category filter working, found {len(data)} e-scooters")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_products_filter_featured():
    """Test GET /api/products?featured=true"""
    print_test_header("Products Filter - Featured")
    try:
        response = requests.get(f"{BASE_URL}/products?featured=true", timeout=10)
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        if not isinstance(data, list):
            return print_result(False, f"Expected list, got {type(data)}")
        
        # Check all returned products are featured
        for product in data:
            if not product.get('isFeatured'):
                return print_result(False, f"Product {product.get('name')} is not featured")
        
        return print_result(True, f"Featured filter working, found {len(data)} featured products")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_products_search():
    """Test GET /api/products?search=Thunder"""
    print_test_header("Products Search")
    try:
        response = requests.get(f"{BASE_URL}/products?search=Thunder", timeout=10)
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        if not isinstance(data, list):
            return print_result(False, f"Expected list, got {type(data)}")
        
        # Check that results contain "Thunder" in name or description
        if len(data) > 0:
            found_thunder = False
            for product in data:
                if 'Thunder' in product.get('name', '') or 'Thunder' in product.get('description', ''):
                    found_thunder = True
                    break
            if not found_thunder:
                return print_result(False, "Search results don't contain 'Thunder'")
        
        return print_result(True, f"Search working, found {len(data)} products matching 'Thunder'")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_products_sort_price():
    """Test GET /api/products?sort=price_asc"""
    print_test_header("Products Sort - Price Ascending")
    try:
        response = requests.get(f"{BASE_URL}/products?sort=price_asc", timeout=10)
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        if not isinstance(data, list):
            return print_result(False, f"Expected list, got {type(data)}")
        
        # Check prices are in ascending order
        prices = [p.get('price', 0) for p in data]
        if prices != sorted(prices):
            return print_result(False, f"Prices not in ascending order: {prices}")
        
        return print_result(True, f"Price sorting working, prices: {prices}")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_products_limit():
    """Test GET /api/products?limit=2"""
    print_test_header("Products Limit")
    try:
        response = requests.get(f"{BASE_URL}/products?limit=2", timeout=10)
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        if not isinstance(data, list):
            return print_result(False, f"Expected list, got {type(data)}")
        
        if len(data) != 2:
            return print_result(False, f"Expected 2 products, got {len(data)}")
        
        return print_result(True, f"Limit working, retrieved {len(data)} products")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_product_by_id():
    """Test GET /api/products/prod-001 - should return VOLTRIDE S1 Pro"""
    print_test_header("Product By ID")
    try:
        response = requests.get(f"{BASE_URL}/products/prod-001", timeout=10)
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        if not isinstance(data, dict):
            return print_result(False, f"Expected dict, got {type(data)}")
        
        if data.get('id') != 'prod-001':
            return print_result(False, f"Expected product id 'prod-001', got {data.get('id')}")
        
        return print_result(True, f"Retrieved product: {data.get('name')}")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_hero_slides():
    """Test GET /api/hero-slides - should return 3 slides"""
    print_test_header("Hero Slides")
    try:
        response = requests.get(f"{BASE_URL}/hero-slides", timeout=10)
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        if not isinstance(data, list):
            return print_result(False, f"Expected list, got {type(data)}")
        
        if len(data) != 3:
            return print_result(False, f"Expected 3 hero slides, got {len(data)}")
        
        return print_result(True, f"Retrieved {len(data)} hero slides")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_categories():
    """Test GET /api/categories - should return 6 categories"""
    print_test_header("Categories")
    try:
        response = requests.get(f"{BASE_URL}/categories", timeout=10)
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        if not isinstance(data, list):
            return print_result(False, f"Expected list, got {type(data)}")
        
        if len(data) != 6:
            return print_result(False, f"Expected 6 categories, got {len(data)}")
        
        return print_result(True, f"Retrieved {len(data)} categories")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_testimonials():
    """Test GET /api/testimonials - should return 4 testimonials"""
    print_test_header("Testimonials")
    try:
        response = requests.get(f"{BASE_URL}/testimonials", timeout=10)
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        if not isinstance(data, list):
            return print_result(False, f"Expected list, got {type(data)}")
        
        if len(data) != 4:
            return print_result(False, f"Expected 4 testimonials, got {len(data)}")
        
        return print_result(True, f"Retrieved {len(data)} testimonials")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_contact_form_success():
    """Test POST /api/contact with valid data"""
    print_test_header("Contact Form - Valid Submission")
    try:
        payload = {
            "name": "Hans Müller",
            "email": "hans.mueller@voltride.ch",
            "message": "Ich interessiere mich für den VOLTRIDE S1 Pro"
        }
        response = requests.post(f"{BASE_URL}/contact", json=payload, timeout=10)
        
        if response.status_code != 201:
            return print_result(False, f"Expected status 201, got {response.status_code}")
        
        data = response.json()
        if not data.get('success'):
            return print_result(False, f"Expected success=true, got {data}")
        
        return print_result(True, f"Contact form submission successful: {data.get('message')}")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_contact_form_validation():
    """Test POST /api/contact with missing fields - should return 400"""
    print_test_header("Contact Form - Validation")
    try:
        payload = {
            "name": "Test User"
            # Missing email and message
        }
        response = requests.post(f"{BASE_URL}/contact", json=payload, timeout=10)
        
        if response.status_code != 400:
            return print_result(False, f"Expected status 400 for validation error, got {response.status_code}")
        
        data = response.json()
        if 'error' not in data:
            return print_result(False, f"Expected error message in response, got {data}")
        
        return print_result(True, f"Validation working: {data.get('error')}")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_newsletter_subscribe():
    """Test POST /api/newsletter with valid email"""
    print_test_header("Newsletter - New Subscription")
    try:
        # Use timestamp to ensure unique email
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        payload = {
            "email": f"test{timestamp}@voltride.ch"
        }
        response = requests.post(f"{BASE_URL}/newsletter", json=payload, timeout=10)
        
        if response.status_code != 201:
            return print_result(False, f"Expected status 201, got {response.status_code}")
        
        data = response.json()
        if not data.get('success'):
            return print_result(False, f"Expected success=true, got {data}")
        
        return print_result(True, f"Newsletter subscription successful: {data.get('message')}")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_newsletter_duplicate():
    """Test POST /api/newsletter with duplicate email - should return 200 with already subscribed message"""
    print_test_header("Newsletter - Duplicate Subscription")
    try:
        payload = {
            "email": "duplicate@voltride.ch"
        }
        # Subscribe first time
        response1 = requests.post(f"{BASE_URL}/newsletter", json=payload, timeout=10)
        
        # Subscribe second time with same email
        response2 = requests.post(f"{BASE_URL}/newsletter", json=payload, timeout=10)
        
        if response2.status_code != 200:
            return print_result(False, f"Expected status 200 for duplicate, got {response2.status_code}")
        
        data = response2.json()
        if 'bereits' not in data.get('message', '').lower() and 'already' not in data.get('message', '').lower():
            return print_result(False, f"Expected 'already subscribed' message, got {data}")
        
        return print_result(True, f"Duplicate prevention working: {data.get('message')}")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_configurator():
    """Test POST /api/configure"""
    print_test_header("Configurator")
    try:
        payload = {
            "model": "prod-001",
            "color": "black",
            "battery": "extended",
            "accessories": ["helmet", "lock"]
        }
        response = requests.post(f"{BASE_URL}/configure", json=payload, timeout=10)
        
        if response.status_code != 201:
            return print_result(False, f"Expected status 201, got {response.status_code}")
        
        data = response.json()
        if not data.get('success'):
            return print_result(False, f"Expected success=true, got {data}")
        
        if 'config' not in data:
            return print_result(False, f"Expected config in response, got {data}")
        
        return print_result(True, f"Configuration saved successfully")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_test_ride_success():
    """Test POST /api/test-ride with valid data"""
    print_test_header("Test Ride Request - Valid Submission")
    try:
        payload = {
            "name": "Maria Schmidt",
            "email": "maria.schmidt@voltride.ch",
            "product": "VOLTRIDE S1 Pro",
            "phone": "+41 79 123 45 67"
        }
        response = requests.post(f"{BASE_URL}/test-ride", json=payload, timeout=10)
        
        if response.status_code != 201:
            return print_result(False, f"Expected status 201, got {response.status_code}")
        
        data = response.json()
        if not data.get('success'):
            return print_result(False, f"Expected success=true, got {data}")
        
        return print_result(True, f"Test ride request successful: {data.get('message')}")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_test_ride_validation():
    """Test POST /api/test-ride with missing fields - should return 400"""
    print_test_header("Test Ride Request - Validation")
    try:
        payload = {
            "name": "Test User"
            # Missing email and product
        }
        response = requests.post(f"{BASE_URL}/test-ride", json=payload, timeout=10)
        
        if response.status_code != 400:
            return print_result(False, f"Expected status 400 for validation error, got {response.status_code}")
        
        data = response.json()
        if 'error' not in data:
            return print_result(False, f"Expected error message in response, got {data}")
        
        return print_result(True, f"Validation working: {data.get('error')}")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_stats():
    """Test GET /api/stats - should return counts"""
    print_test_header("Stats Endpoint")
    try:
        response = requests.get(f"{BASE_URL}/stats", timeout=10)
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        required_fields = ['products', 'contacts', 'newsletter', 'configurations']
        for field in required_fields:
            if field not in data:
                return print_result(False, f"Missing field '{field}' in stats response")
        
        return print_result(True, f"Stats: {data}")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def main():
    print("\n" + "="*80)
    print("VOLTRIDE E-MOBILITY BACKEND API TEST SUITE")
    print("="*80)
    print(f"Base URL: {BASE_URL}")
    print(f"Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    results = []
    
    # Run all tests
    results.append(("Health Endpoint", test_health_endpoint()))
    results.append(("Products List", test_products_list()))
    results.append(("Products Filter - Category", test_products_filter_category()))
    results.append(("Products Filter - Featured", test_products_filter_featured()))
    results.append(("Products Search", test_products_search()))
    results.append(("Products Sort", test_products_sort_price()))
    results.append(("Products Limit", test_products_limit()))
    results.append(("Product By ID", test_product_by_id()))
    results.append(("Hero Slides", test_hero_slides()))
    results.append(("Categories", test_categories()))
    results.append(("Testimonials", test_testimonials()))
    results.append(("Contact Form - Valid", test_contact_form_success()))
    results.append(("Contact Form - Validation", test_contact_form_validation()))
    results.append(("Newsletter - Subscribe", test_newsletter_subscribe()))
    results.append(("Newsletter - Duplicate", test_newsletter_duplicate()))
    results.append(("Configurator", test_configurator()))
    results.append(("Test Ride - Valid", test_test_ride_success()))
    results.append(("Test Ride - Validation", test_test_ride_validation()))
    results.append(("Stats Endpoint", test_stats()))
    
    # Summary
    print("\n" + "="*80)
    print("TEST SUMMARY")
    print("="*80)
    
    passed = sum(1 for _, result in results if result)
    failed = sum(1 for _, result in results if not result)
    
    print(f"\nTotal Tests: {len(results)}")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")
    
    if failed > 0:
        print("\nFailed Tests:")
        for name, result in results:
            if not result:
                print(f"  ❌ {name}")
    
    print("\n" + "="*80)
    
    return 0 if failed == 0 else 1

if __name__ == "__main__":
    sys.exit(main())
