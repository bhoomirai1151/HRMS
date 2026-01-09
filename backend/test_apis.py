"""
Test if backend APIs are returning real database data
"""

import asyncio
import aiohttp

async def test_apis():
    """Test backend API endpoints."""
    base_url = "http://127.0.0.1:8000"
    
    print("="*60)
    print("TESTING BACKEND APIs")
    print("="*60)
    
    async with aiohttp.ClientSession() as session:
        # Test 1: Health check
        print("\n1. Testing Health Endpoint...")
        try:
            async with session.get(f"{base_url}/api/health") as response:
                if response.status == 200:
                    data = await response.json()
                    print(f"   ✓ Health: {data}")
                else:
                    print(f"   ✗ Failed: {response.status}")
        except Exception as e:
            print(f"   ✗ Error: {e}")
            print("\n⚠️  BACKEND IS NOT RUNNING!")
            print("   Start it with: python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload")
            return
        
        # Test 2: Get employees (no auth needed for testing)
        print("\n2. Testing Get Employees Endpoint...")
        try:
            async with session.get(f"{base_url}/api/hr/employees?skip=0&limit=10") as response:
                data = await response.json()
                if response.status == 200:
                    print(f"   ✓ Status: {response.status}")
                    print(f"   ✓ Total Employees: {data.get('data', {}).get('total', 0)}")
                    employees = data.get('data', {}).get('employees', [])
                    if employees:
                        print(f"   ✓ Sample employees:")
                        for emp in employees[:3]:
                            print(f"      - {emp.get('full_name')} ({emp.get('email')})")
                else:
                    print(f"   ✗ Status: {response.status}")
                    print(f"   Response: {data}")
        except Exception as e:
            print(f"   ✗ Error: {e}")
        
        # Test 3: Get leave requests
        print("\n3. Testing Get Leave Requests Endpoint...")
        try:
            async with session.get(f"{base_url}/api/hr/leave-requests") as response:
                data = await response.json()
                if response.status == 200:
                    print(f"   ✓ Status: {response.status}")
                    leaves = data.get('data', {}).get('leave_requests', [])
                    print(f"   ✓ Total Leave Requests: {len(leaves)}")
                    if leaves:
                        print(f"   ✓ Sample leave requests:")
                        for leave in leaves[:3]:
                            emp_name = leave.get('employee', {}).get('full_name', 'Unknown')
                            leave_type = leave.get('leave_type', 'N/A')
                            status = leave.get('status', 'N/A')
                            print(f"      - {emp_name}: {leave_type} ({status})")
                else:
                    print(f"   ✗ Status: {response.status}")
                    print(f"   Response: {data}")
        except Exception as e:
            print(f"   ✗ Error: {e}")
    
    print("\n" + "="*60)
    print("SUMMARY")
    print("="*60)
    print("If you see ✓ above, the backend IS returning database data.")
    print("If the HR portal still shows empty data:")
    print("  1. Check browser console for errors (F12)")
    print("  2. Make sure frontend is running (npm run dev)")
    print("  3. Clear browser cache and refresh")
    print("="*60)

if __name__ == "__main__":
    asyncio.run(test_apis())
