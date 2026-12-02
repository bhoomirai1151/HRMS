"""
test_server.py - Minimal test server
"""

from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://localhost:5174"])

@app.route('/', methods=['GET'])
def health():
    return jsonify({"status": "ok", "message": "Test server running"})

@app.route('/api/auth/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email', '').lower()
        password = data.get('password', '')
        
        print(f"Login attempt: {email} / {password}")
        
        # Valid credentials
        if email == 'candidate@bhoomishrms.com' and password == 'Candidate@123456':
            return jsonify({
                "success": True,
                "message": "Login successful",
                "data": {
                    "access_token": "mock_access_token_candidate",
                    "refresh_token": "mock_refresh_token_candidate", 
                    "user": {
                        "_id": "507f1f77bcf86cd799439011",
                        "email": email,
                        "role": "candidate",
                        "full_name": "John Doe"
                    }
                }
            })
        elif email == 'hr@bhoomishrms.com' and password == 'HR@123456':
            return jsonify({
                "success": True,
                "message": "Login successful",
                "data": {
                    "access_token": "mock_access_token_hr",
                    "refresh_token": "mock_refresh_token_hr",
                    "user": {
                        "_id": "507f1f77bcf86cd799439020",
                        "email": email,
                        "role": "hr",
                        "full_name": "HR Manager"
                    }
                }
            })
        elif email == 'employee@bhoomishrms.com' and password == 'Employee@123456':
            return jsonify({
                "success": True,
                "message": "Login successful",
                "data": {
                    "access_token": "mock_access_token_employee",
                    "refresh_token": "mock_refresh_token_employee",
                    "user": {
                        "_id": "507f1f77bcf86cd799439030", 
                        "email": email,
                        "role": "employee",
                        "full_name": "Employee User"
                    }
                }
            })
        else:
            return jsonify({
                "success": False,
                "message": "Invalid email or password"
            }), 401
            
    except Exception as e:
        print(f"Login error: {e}")
        return jsonify({
            "success": False,
            "message": "Internal server error"
        }), 500

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=8000, debug=True)