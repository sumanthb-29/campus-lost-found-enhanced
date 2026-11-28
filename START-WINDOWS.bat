@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js LTS from https://nodejs.org/ and reopen this window.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reinstall Node.js LTS and ensure Add to PATH is enabled.
  pause
  exit /b 1
)
if not exist node_modules\express (
  echo Installing project dependencies...
  call npm install
  if errorlevel 1 goto :error
)
if not exist .env (
  call npm run setup:env
  if errorlevel 1 goto :error
  notepad .env
  echo Save and close .env in Notepad, then press any key to continue.
  pause >nul
)
echo Starting Campus Lost and Found Portal...
call npm run dev
pause
exit /b 0
:error
echo Setup failed. Read the error above and check README.md.
pause
exit /b 1
