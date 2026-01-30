$BackendPath = "C:\Users\bhoom\Documents\HRMS\HRMS\backend"
$RootPath = "C:\Users\bhoom\Documents\HRMS\HRMS"

Set-Location $RootPath
python -m uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
