"""
MongoDB Atlas SSL Connection Diagnostic and Fix Script

This script helps diagnose and fix MongoDB Atlas SSL connection issues.
Run this script to test different connection strategies and get recommendations.
"""

import asyncio
import ssl
import sys
from motor.motor_asyncio import AsyncIOMotorClient
from urllib.parse import urlparse

MONGODB_URL = "mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db"

async def test_connection_strategies():
    """Test different MongoDB connection strategies"""
    
    print("=== MongoDB Atlas SSL Connection Diagnostics ===\n")
    
    strategies = [
        {
            "name": "Basic Connection",
            "url": f"{MONGODB_URL}?retryWrites=true&w=majority",
            "options": {
                'serverSelectionTimeoutMS': 5000,
                'connectTimeoutMS': 5000,
                'socketTimeoutMS': 8000,
            }
        },
        {
            "name": "TLS Insecure",
            "url": f"{MONGODB_URL}?retryWrites=true&w=majority&tls=true&tlsInsecure=true",
            "options": {
                'serverSelectionTimeoutMS': 5000,
                'connectTimeoutMS': 5000,
                'socketTimeoutMS': 8000,
                'tlsInsecure': True
            }
        },
        {
            "name": "TLS Allow Invalid Certificates",
            "url": f"{MONGODB_URL}?retryWrites=true&w=majority&tls=true&tlsAllowInvalidCertificates=true",
            "options": {
                'serverSelectionTimeoutMS': 5000,
                'connectTimeoutMS': 5000,
                'socketTimeoutMS': 8000,
            }
        },
        {
            "name": "Custom SSL Context",
            "url": f"{MONGODB_URL}?retryWrites=true&w=majority",
            "options": {
                'serverSelectionTimeoutMS': 5000,
                'connectTimeoutMS': 5000,
                'socketTimeoutMS': 8000,
                'ssl_context': ssl.create_default_context()
            }
        }
    ]
    
    # Set up lenient SSL context
    lenient_ssl_context = ssl.create_default_context()
    lenient_ssl_context.check_hostname = False
    lenient_ssl_context.verify_mode = ssl.CERT_NONE
    strategies[-1]["options"]["ssl_context"] = lenient_ssl_context
    
    successful_strategies = []
    
    for i, strategy in enumerate(strategies, 1):
        print(f"{i}. Testing {strategy['name']}...")
        
        try:
            client = AsyncIOMotorClient(strategy["url"], **strategy["options"])
            await asyncio.wait_for(client.admin.command('ping'), timeout=8.0)
            
            # Test actual database operations
            db = client["hrms_db"]
            test_collection = db["test_connection"]
            await test_collection.insert_one({"test": "connection_successful"})
            result = await test_collection.find_one({"test": "connection_successful"})
            await test_collection.delete_one({"test": "connection_successful"})
            
            print(f"   ✓ SUCCESS - {strategy['name']} works!")
            successful_strategies.append(strategy)
            client.close()
            
        except Exception as e:
            print(f"   ✗ FAILED - {str(e)[:100]}...")
            
        print()
    
    # Recommendations
    print("=== RECOMMENDATIONS ===")
    
    if successful_strategies:
        print(f"✓ Found {len(successful_strategies)} working connection strategy(ies):")
        for strategy in successful_strategies:
            print(f"  - {strategy['name']}")
        
        print("\nRecommended connection string:")
        best_strategy = successful_strategies[0]
        print(f"URL: {best_strategy['url']}")
        print(f"Options: {best_strategy['options']}")
        
    else:
        print("✗ No connection strategies worked. This indicates:")
        print("  1. Network/firewall issues blocking MongoDB Atlas")
        print("  2. SSL/TLS compatibility problems")
        print("  3. Authentication or credential issues")
        print("  4. MongoDB Atlas cluster availability issues")
        
        print("\nSuggested fixes:")
        print("  • Check firewall settings (allow port 27017)")
        print("  • Update Python SSL certificates")
        print("  • Try from different network/location")
        print("  • Verify MongoDB Atlas cluster is running")
        print("  • Check if credentials are correct and user has proper permissions")
        
    print("\n=== PYTHON SSL INFO ===")
    print(f"Python version: {sys.version}")
    print(f"SSL version: {ssl.OPENSSL_VERSION}")
    print(f"SSL protocols: {ssl._PROTOCOL_NAMES}")
    
if __name__ == "__main__":
    asyncio.run(test_connection_strategies())