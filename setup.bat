@echo off
echo ===================================================
echo 🛠️  Setting up Antigravity Starter Kit...
echo ===================================================

:: Setup Backend
echo.
echo [1/2] Setting up Python Backend Virtual Environment...
cd backend
python -m venv venv
if %errorlevel% neq 0 (
    echo ❌ Failed to create virtual environment. Ensure Python is installed.
    exit /b %errorlevel%
)
call venv\Scripts\activate.bat
echo.
echo Installing backend dependencies...
python -m pip install --upgrade pip
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ❌ Failed to install backend dependencies.
    exit /b %errorlevel%
)
cd ..

:: Setup Frontend
echo.
echo [2/2] Installing Frontend Dependencies...
cd frontend
call npm.cmd install
if %errorlevel% neq 0 (
    echo ❌ Failed to install frontend dependencies.
    exit /b %errorlevel%
)
cd ..

echo.
echo ===================================================
echo 🎉 Setup Complete!
echo Run 'start.bat' to start the development servers.
echo ===================================================
pause
