"""
Test script for BUP Smart Timetable API
Tests all endpoints with sample data
"""
import requests
import json
from pathlib import Path

BASE_URL = "http://localhost:8000"

def print_section(title):
    print("\n" + "="*60)
    print(f"  {title}")
    print("="*60)

def test_health_check():
    print_section("Testing Health Check")
    response = requests.get(f"{BASE_URL}/")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200

def upload_csv(endpoint, filename):
    filepath = Path(__file__).parent / "sample_data" / filename
    
    if not filepath.exists():
        print(f"❌ File not found: {filepath}")
        return False
    
    with open(filepath, 'rb') as f:
        files = {'file': (filename, f, 'text/csv')}
        response = requests.post(f"{BASE_URL}{endpoint}", files=files)
    
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"✅ {data['message']}")
        return True
    else:
        print(f"❌ Error: {response.text}")
        return False

def test_uploads():
    print_section("Testing CSV Uploads")
    
    uploads = [
        ("/upload/departments", "departments.csv"),
        ("/upload/sections", "sections.csv"),
        ("/upload/faculty", "faculty.csv"),
        ("/upload/rooms", "rooms.csv"),
        ("/upload/courses", "courses.csv"),
    ]
    
    for endpoint, filename in uploads:
        print(f"\n📤 Uploading {filename}...")
        if not upload_csv(endpoint, filename):
            return False
    
    return True

def test_data_status():
    print_section("Testing Data Status")
    response = requests.get(f"{BASE_URL}/data/status")
    print(f"Status: {response.status_code}")
    print(f"Data counts: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200

def test_validation():
    print_section("Testing Data Validation")
    response = requests.post(f"{BASE_URL}/validate")
    print(f"Status: {response.status_code}")
    data = response.json()
    
    if data.get("valid"):
        print(f"✅ {data['message']}")
        return True
    else:
        print(f"❌ Validation failed:")
        for error in data.get("errors", []):
            print(f"   - {error}")
        return False

def test_generate_timetable():
    print_section("Testing Timetable Generation (AI)")
    print("🤖 Running Genetic Algorithm...")
    print("This may take 10-20 seconds...")
    
    # Use smaller parameters for faster testing
    params = {
        "population_size": 50,
        "generations": 100
    }
    
    response = requests.post(f"{BASE_URL}/generate", params=params)
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        print(f"\n✅ {data['message']}")
        print(f"\nStatistics:")
        print(f"  - Total Classes: {data['stats']['total_classes']}")
        print(f"  - Fitness Score: {data['stats']['fitness_score']:.2f}")
        print(f"  - Conflicts: {data['stats']['conflicts']}")
        
        # Show sample schedule entries
        print(f"\nSample Schedule (first 5 classes):")
        for i, sclass in enumerate(data['timetable']['schedule'][:5]):
            print(f"\n  {i+1}. {sclass['course_code']} - {sclass['course_name']}")
            print(f"     Section: {sclass['section_id']}")
            print(f"     Faculty: {sclass['faculty_name']}")
            print(f"     Room: {sclass['room_name']}")
            print(f"     Time: {sclass['day']} {sclass['time']}")
        
        if data['stats']['conflicts'] == 0:
            print("\n🎉 Perfect! Zero conflicts!")
        else:
            print(f"\n⚠️  Warning: {data['stats']['conflicts']} conflicts found")
        
        return True
    else:
        print(f"❌ Error: {response.text}")
        return False

def run_all_tests():
    print("\n" + "🚀 BUP SMART TIMETABLE API TEST SUITE 🚀".center(60))
    
    tests = [
        ("Health Check", test_health_check),
        ("CSV Uploads", test_uploads),
        ("Data Status", test_data_status),
        ("Data Validation", test_validation),
        ("Timetable Generation", test_generate_timetable),
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except requests.exceptions.ConnectionError:
            print(f"\n❌ Cannot connect to {BASE_URL}")
            print("Make sure the backend server is running!")
            print("Run: python main.py")
            return
        except Exception as e:
            print(f"\n❌ Error in {test_name}: {str(e)}")
            results.append((test_name, False))
    
    # Summary
    print_section("TEST SUMMARY")
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
    
    print(f"\nTotal: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 All tests passed! Backend is working correctly.")
    else:
        print(f"\n⚠️  {total - passed} test(s) failed. Check the errors above.")

if __name__ == "__main__":
    run_all_tests()
