@echo off
setlocal
cd /d "%~dp0"
where python >nul 2>&1
if errorlevel 1 (
    echo Python not found. Install Python and add it to PATH.
    pause
    exit /b 1
)
python tools\serve.py
if errorlevel 1 pause
