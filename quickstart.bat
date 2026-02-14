@echo off
REM Quick Start Script for NewsReader PWA (Windows)

echo.
echo 🚀 NewsReader PWA - Quick Start
echo ================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js found: %NODE_VERSION%
echo.

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ npm is not installed
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo ✅ npm found: %NPM_VERSION%
echo.

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed
echo.

REM Build the project
echo 🔨 Building project...
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Build failed
    pause
    exit /b 1
)

echo ✅ Build successful
echo.

REM Display next steps
echo ✨ Setup Complete!
echo.
echo 📍 Next Steps:
echo.
echo 1. Start development server:
echo    npm run dev
echo.
echo 2. Open in browser:
echo    http://localhost:5173
echo.
echo 3. Test PWA features:
echo    - Open DevTools (F12)
echo    - Go to Application tab
echo    - Check Service Workers
echo.
echo 4. Install as app:
echo    - Look for install prompt in address bar
echo    - Or use '📲 Install App' button in header
echo.
echo 5. Test offline:
echo    - DevTools Network menu and select "Offline"
echo    - Browse cached articles
echo.
echo 📚 Documentation:
echo    - README.md - Full documentation
echo    - SETUP_GUIDE.md - Deployment guide
echo    - DEVELOPER_GUIDE.md - Developer reference
echo.
echo 🎉 Happy coding!
echo.
pause
