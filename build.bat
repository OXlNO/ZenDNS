@echo off
net session >nul 2>&1
if %errorlevel% neq 0 (
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
cd /d "%~dp0"
if not exist node_modules call npm install
call ensure_electron.bat
if errorlevel 1 (
  echo ERROR: Electron could not be downloaded.
  pause
  exit /b
)
call npm run build
echo.
echo Done. Your ZenDNS.exe is in the "dist" folder.
pause
