@echo off
echo ========================================================
echo   Launching PassbookRestore AI (Backend + Frontend)
echo ========================================================
cd /d "%~dp0"
start "PassbookRestore AI Backend" py -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8011
timeout /t 2 /nobreak > nul
start "PassbookRestore AI Frontend" cmd /c "cd frontend && npm run dev"
echo Both servers launched!
echo Frontend will be accessible at: http://localhost:5173
echo Backend API / Documentation at: http://localhost:8011/docs
pause
