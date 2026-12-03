@echo off
net session >nul 2>&1
if %errorlevel% neq 0 (
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
cd /d "%~dp0"
echo Folder: %cd%
where node >nul 2>&1
if %errorlevel% neq 0 (
  echo.
  echo ERROR: Node.js is not installed. Install the LTS version from https://nodejs.org and try again.
  pause
  exit /b
)
if not exist node_modules (
  echo Installing ZenDNS for the first time. This takes a few minutes...
  call npm install
  if errorlevel 1 (
    echo.
    echo ERROR: Installation failed. Please send a screenshot of this window.
    pause
    exit /b
  )
)
call ensure_electron.bat
if errorlevel 1 (
  echo.
  echo ERROR: Electron could not be downloaded. Please send a screenshot of this window.
  pause
  exit /b
)
echo Starting ZenDNS...
"node_modules\electron\dist\electron.exe" .
if errorlevel 1 (
  echo.
  echo ERROR: ZenDNS could not start. Please send a screenshot of this window.
)
pause
