@echo off
REM Run HRMS Backend Server

cd /d %~dp0

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Run uvicorn with the app
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
