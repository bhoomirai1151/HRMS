# BHOOMI'S HRMS

A comprehensive Human Resource Management System built with React frontend and Flask backend.

## Project Structure

```
HRMS/
├── frontend/          # React.js application
├── backend/           # Flask API server
│   ├── app/          # Application logic
│   ├── scripts/      # Utility scripts
│   └── uploads/      # File uploads
├── scripts/          # Root level utility scripts
├── .env             # Environment variables
└── README.md        # This file
```

## Quick Start

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python app.py
```

### Frontend  
```bash
cd frontend
npm install
npm start
```

## Features

- Employee Management
- Attendance Tracking
- Leave Management
- Payroll Processing
- Performance Management
- Candidate Portal
- HR Dashboard
- Document Management

## Tech Stack

- **Frontend:** React.js, Tailwind CSS
- **Backend:** Flask, MongoDB
- **Authentication:** JWT tokens
- **File Upload:** Local storage