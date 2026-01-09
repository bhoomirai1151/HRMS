@echo off
echo ╔════════════════════════════════════════╗
echo ║     HRMS Backend Server Starting      ║
echo ╚════════════════════════════════════════╝
echo.
echo Server: http://127.0.0.1:8000
echo.
cd /d %~dp0
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload --log-level info
pause
