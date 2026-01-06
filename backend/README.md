# HRMS Backend - Complete Setup Guide

## ✅ Backend Setup Complete

All backend files are now created inside your **Hrms/backend** folder with proper structure:

```
Hrms/
├── frontend/          (Already completed)
├── backend/           (Just created - 30+ files)
│   ├── app/
│   │   ├── core/              (security.py, dependencies.py)
│   │   ├── models/            (user.py, hr.py, employee.py, candidate.py)
│   │   ├── routes/            (auth.py, hr.py, employee.py, candidate.py)
│   │   ├── services/          (auth_service.py, hr_service.py, etc.)
│   │   ├── utils/             (response.py, permissions.py)
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py            ← Entry point
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and set your MongoDB URL:
```
MONGODB_URL=mongodb+srv://user:password@cluster.mongodb.net/hrms_db
JWT_SECRET_KEY=your-secret-key-minimum-32-characters
JWT_REFRESH_SECRET=your-refresh-secret-minimum-32-characters
GEMINI_API_KEY=your-api-key-optional
CORS_ORIGINS=["http://localhost:5173", "http://localhost:3000"]
```

### 3. Run the Backend

```bash
python app/main.py
```

Or with uvicorn directly:
```bash
uvicorn app.main:app --reload
```

Server starts on: **http://localhost:8000**

## 📚 API Documentation

Once running, visit:
- **Interactive Docs**: http://localhost:8000/api/docs
- **Alternative Docs**: http://localhost:8000/api/redoc
- **Health Check**: http://localhost:8000/api/health

## 🔐 Available Demo Credentials

Once you create users through the register endpoint, you'll have:

**HR User**
- Email: hr@luminahrms.com
- Role: hr

**Employee User**
- Email: employee@luminahrms.com
- Role: employee

**Candidate User**
- Email: candidate@luminahrms.com
- Role: candidate

## 📝 API Endpoints Summary

### Authentication (`/api/auth`)
- `POST /register` - Create new user
- `POST /login` - Get JWT tokens
- `POST /refresh` - Refresh access token
- `POST /logout` - Logout

### HR Portal (`/api/hr`)
- `GET/POST /employees` - Manage employees
- `GET/PUT /employees/{id}` - Employee details
- `GET/POST /jobs` - Job postings
- `GET /candidates` - View candidates
- `PUT /applications/{id}/status` - Update application

### Employee Portal (`/api/employee`)
- `GET /profile` - View profile
- `POST/GET /attendance` - Manage attendance
- `POST/GET /leave-request` - Leave requests

### Candidate Portal (`/api/candidate`)
- `POST /apply` - Apply for job
- `GET /applications` - View applications
- `GET /profile` - View profile
- `PUT /profile` - Update profile

## 🛠️ Tech Stack

- **Framework**: FastAPI (async Python)
- **Database**: MongoDB + Motor (async driver)
- **Auth**: JWT + bcrypt
- **Validation**: Pydantic v2
- **AI**: Google Generative AI (Gemini)

## 📦 File Structure

| File | Purpose |
|------|---------|
| `app/main.py` | Application entry point |
| `app/config.py` | Environment configuration |
| `app/database.py` | MongoDB connection |
| `app/core/security.py` | JWT + password hashing |
| `app/core/dependencies.py` | Auth guards & dependency injection |
| `app/models/*.py` | Pydantic validation schemas |
| `app/services/*.py` | Business logic |
| `app/routes/*.py` | API endpoints |
| `app/utils/*.py` | Helper functions |

## 🔗 Connect Frontend to Backend

In your frontend, update API calls to point to:
```
http://localhost:8000/api
```

Example in React:
```javascript
const response = await fetch('http://localhost:8000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
```

## ✨ Features

✅ Multi-portal system (HR, Employee, Candidate)
✅ Role-based access control
✅ JWT authentication with refresh tokens
✅ Async/await throughout
✅ MongoDB with Motor driver
✅ Pydantic validation on all endpoints
✅ Standard response formatting
✅ Automatic API documentation (Swagger/OpenAPI)
✅ Google Gemini AI integration ready
✅ CORS configured for frontend

## 🐛 Troubleshooting

### MongoDB Connection Error
- Verify `.env` has correct `MONGODB_URL`
- Check MongoDB cluster allows your IP
- Ensure database is accessible

### Token Errors
- Check JWT_SECRET_KEY is at least 32 characters
- Access tokens expire in 15 minutes - use refresh endpoint
- Check Authorization header format: `Bearer <token>`

### CORS Errors
- Frontend URL must be in `CORS_ORIGINS` in `.env`
- Update if frontend port changes

## 📚 Next Steps

1. **Run Backend**: Start the development server
2. **Test API**: Use Swagger UI at `/api/docs`
3. **Connect Frontend**: Update API base URL
4. **Test Integration**: Try end-to-end flow

## 📞 Support

- Full API docs available at `/api/docs` when running
- Check `.env.example` for all configuration options
- Review model definitions in `app/models/` for request/response formats

---

**Backend is ready for development!** 🎉

All files are properly organized, production-ready, and follow FastAPI best practices.
