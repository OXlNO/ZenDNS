@echo off
rem Makes sure the Electron program file is installed.
if exist node_modules\electron\dist\electron.exe exit /b 0

call :extract
if exist node_modules\electron\dist\electron.exe exit /b 0

echo Downloading Electron (main server)...
call node node_modules\electron\install.js
call :extract
if exist node_modules\electron\dist\electron.exe exit /b 0

echo.
echo Trying a backup download server...
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
call node node_modules\electron\install.js
call :extract
if exist node_modules\electron\dist\electron.exe exit /b 0

echo.
echo ---- Diagnostic info ----
dir /b node_modules\electron\dist 2>&1
exit /b 1

:extract
if not exist "%LOCALAPPDATA%\electron\Cache" exit /b 0
echo Unpacking Electron, please wait...
powershell -NoProfile -Command "$z=Get-ChildItem (Join-Path $env:LOCALAPPDATA 'electron\Cache') -Recurse -Filter electron-v33.2.1-win32-x64.zip -ErrorAction SilentlyContinue | Select-Object -First 1; if($z){Expand-Archive -LiteralPath $z.FullName -DestinationPath 'node_modules\electron\dist' -Force}"
if exist node_modules\electron\dist\electron.exe <nul set /p "=electron.exe">node_modules\electron\path.txt
exit /b 0
