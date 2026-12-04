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
set "ZEN_DIR=%cd%"
echo Closing any old ZenDNS that is still running...
powershell -NoProfile -Command "$ErrorActionPreference='SilentlyContinue'; Get-Process | Where-Object { $_.ProcessName -like 'ZenDNS*' -or ($_.Path -and $_.Path -like ($env:ZEN_DIR + '\*')) } | Stop-Process -Force -ErrorAction SilentlyContinue"
if exist dist rmdir /s /q dist
echo Building ZenDNS (installer + portable)...
call npm run build
echo.
echo Done. Look in the "dist" folder:
echo   ZenDNS-Setup-*.exe    = installer (opens fast every time - recommended)
echo   ZenDNS-Portable-*.exe = portable (no install, but slower to open)
pause
