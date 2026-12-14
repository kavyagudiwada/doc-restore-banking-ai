@echo off
echo ========================================================
echo   Starting PassbookRestore AI - FastAPI Backend Server
echo ========================================================
cd /d "%~dp0"
py -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8011 --reload
pause
