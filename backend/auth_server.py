#!/usr/bin/env python3
"""
Simple HTTP Authentication Server for HRMS Demo
"""

import json
import http.server
import socketserver
import urllib.parse
from datetime import datetime

class AuthHandler(http.server.BaseHTTPRequestHandler):
    def _set_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        
    def _send_json_response(self, data, status_code=200):
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json')
        self._set_cors_headers()
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

    def do_OPTIONS(self):
        self.send_response(200)
        self._set_cors_headers()
        self.end_headers()

    def do_GET(self):
        if self.path in ['/', '/health']:
            self._send_json_response({"status": "healthy", "message": "HRMS Auth Server Running"})
        else:
            self._send_json_response({"error": "Not found"}, 404)

    def do_POST(self):
        if self.path == '/api/auth/login':
            self._handle_login()
        else:
            self._send_json_response({"error": "Endpoint not found"}, 404)

    def _handle_login(self):
        try:
            content_length = int(self.headers.get('Content-Length', 0))
            if content_length == 0:
                self._send_json_response({"success": False, "message": "No data provided"}, 400)
                return

            post_data = self.rfile.read(content_length)
            data = json.loads(post_data.decode('utf-8'))
            
            email = data.get('email', '').strip().lower()
            password = data.get('password', '').strip()
            
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Login attempt: {email}")
            
            # Demo users with different access levels
            users = {
                'bhoomirai1511@gmail.com': {
                    'password': 'password123',
                    'role': 'candidate',
                    'name': 'Bhoomi Rai',
                    'id': '507f1f77bcf86cd799439011'
                },
                'candidate@bhoomishrms.com': {
                    'password': 'Candidate@123456',
                    'role': 'candidate',
                    'name': 'John Doe',
                    'id': '507f1f77bcf86cd799439012'
                },
                'hr@bhoomishrms.com': {
                    'password': 'HR@123456',
                    'role': 'hr',
                    'name': 'HR Manager',
                    'id': '507f1f77bcf86cd799439020'
                },
                'employee@bhoomishrms.com': {
                    'password': 'Employee@123456',
                    'role': 'employee',
                    'name': 'Employee User',
                    'id': '507f1f77bcf86cd799439030'
                }
            }
            
            if email in users and users[email]['password'] == password:
                user = users[email]
                response = {
                    "success": True,
                    "message": "Login successful",
                    "data": {
                        "access_token": f"demo_token_{user['id']}_{int(datetime.now().timestamp())}",
                        "refresh_token": f"demo_refresh_{user['id']}_{int(datetime.now().timestamp())}",
                        "user": {
                            "_id": user['id'],
                            "email": email,
                            "role": user['role'],
                            "full_name": user['name']
                        }
                    }
                }
                print(f"[{datetime.now().strftime('%H:%M:%S')}] ✓ Login successful for {email} as {user['role']}")
                self._send_json_response(response)
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] ✗ Login failed for {email} - Invalid credentials")
                self._send_json_response({
                    "success": False,
                    "message": "Invalid email or password"
                }, 401)
                
        except json.JSONDecodeError:
            self._send_json_response({"success": False, "message": "Invalid JSON"}, 400)
        except Exception as e:
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Login error: {e}")
            self._send_json_response({
                "success": False,
                "message": "Internal server error"
            }, 500)

def main():
    PORT = 8000
    
    print("🚀 Starting HRMS Authentication Server...")
    print(f"📡 Server will run on: http://localhost:{PORT}")
    print("\n📧 Demo Login Credentials:")
    print("   Your Account: bhoomirai1511@gmail.com / password123")
    print("   Candidate:    candidate@bhoomishrms.com / Candidate@123456")
    print("   HR:           hr@bhoomishrms.com / HR@123456")
    print("   Employee:     employee@bhoomishrms.com / Employee@123456")
    print("\n" + "="*60)
    
    try:
        with socketserver.TCPServer(("", PORT), AuthHandler) as httpd:
            print(f"✅ Server started successfully on port {PORT}")
            print("🔗 Backend API: http://localhost:8000/api/auth/login")
            print("📱 Frontend URL: http://localhost:5174/")
            print("\n📋 Server Logs:")
            print("-" * 40)
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n🛑 Server shutdown requested...")
    except Exception as e:
        print(f"❌ Server error: {e}")
    finally:
        print("👋 Server stopped")

if __name__ == "__main__":
    main()