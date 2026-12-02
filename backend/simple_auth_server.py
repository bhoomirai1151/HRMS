#!/usr/bin/env python3

import json
import http.server
import socketserver
from urllib.parse import urlparse, parse_qs
import re

class CORSHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_POST(self):
        if self.path == '/api/auth/login':
            self.handle_login()
        else:
            self.send_error(404)

    def do_GET(self):
        if self.path == '/health' or self.path == '/':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            response = {"status": "healthy", "message": "Authentication server running"}
            self.wfile.write(json.dumps(response).encode())
        else:
            self.send_error(404)

    def handle_login(self):
        try:
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data.decode('utf-8'))
            
            email = data.get('email', '').lower()
            password = data.get('password', '')
            
            print(f"Login attempt: {email}")
            
            # Demo users
            users = {
                'candidate@bhoomishrms.com': {
                    'password': 'Candidate@123456',
                    'role': 'candidate',
                    'name': 'John Doe',
                    'id': '507f1f77bcf86cd799439011'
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
                        "access_token": f"token_{user['id']}",
                        "refresh_token": f"refresh_{user['id']}",
                        "user": {
                            "_id": user['id'],
                            "email": email,
                            "role": user['role'],
                            "full_name": user['name']
                        }
                    }
                }
                print(f"✓ Login successful for {email}")
            else:
                response = {
                    "success": False,
                    "message": "Invalid email or password"
                }
                print(f"✗ Login failed for {email}")
                
            self.send_response(200 if response.get("success") else 401)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(response).encode())
            
        except Exception as e:
            print(f"Login error: {e}")
            self.send_response(500)
            self.send_header('Content-Type', 'application/json') 
            self.end_headers()
            error_response = {"success": False, "message": "Internal server error"}
            self.wfile.write(json.dumps(error_response).encode())

if __name__ == "__main__":
    PORT = 8000
    print(f"Starting authentication server on port {PORT}")
    print("Demo credentials:")
    print("  Candidate: candidate@bhoomishrms.com / Candidate@123456")
    print("  HR: hr@bhoomishrms.com / HR@123456")
    print("  Employee: employee@bhoomishrms.com / Employee@123456")
    
    with socketserver.TCPServer(("", PORT), CORSHTTPRequestHandler) as httpd:
        print(f"Server running at http://localhost:{PORT}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server...")
            httpd.shutdown()