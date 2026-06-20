@echo off
echo ===================================================
echo 🚀 Starting Antigravity Starter Kit...
echo ===================================================

:: Start backend in a separate terminal window
echo.
echo [1/2] Launching Python FastAPI Backend...
start "FastAPI Backend" cmd /k "cd backend && call venv\Scripts\activate.bat && uvicorn app.main:app --reload --port 8000"

:: Start frontend in another terminal window, or current
echo [2/2] Launching React Vite Frontend...
cd frontend
call npm.cmd run dev
