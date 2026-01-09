@echo off
REM Start backend server in a completely separate window
cd /d C:\Users\bhoom\Documents\HRMS\HRMS\backend
python -c "import uvicorn; uvicorn.run('app.main:app', host='127.0.0.1', port=8000, reload=False, log_level='info')"
pause
