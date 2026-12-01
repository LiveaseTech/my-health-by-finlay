@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ============================================================
echo   My Health by Finlay - Local Setup and Dev Runner
echo ============================================================
echo.

REM 1. Check Node.js and npm
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is not installed or not in PATH.
    pause
    exit /b 1
)

REM 2. Install Node.js workspace dependencies
echo [1/6] Installing Node.js workspace dependencies (npm install)...
call npm install
if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
)
echo.

REM 3. Optional Python dependencies (only if requirements.txt exists)
if exist "requirements.txt" (
    echo [2/6] Installing Python dependencies via pip...
    where pip >nul 2>&1
    if errorlevel 1 (
        echo [WARN] requirements.txt found, but pip is not in PATH. Skipping pip install.
    ) else (
        call pip install -r requirements.txt
        if errorlevel 1 (
            echo [ERROR] pip install failed.
            pause
            exit /b 1
        )
    )
) else (
    echo [2/6] No requirements.txt found - skipping pip install.
)
echo.

REM 4. Build shared design tokens
echo [3/6] Building shared design tokens (@finlay/design-tokens)...
call npm run build --workspace=packages/design-tokens
if errorlevel 1 (
    echo [ERROR] Failed to build @finlay/design-tokens.
    pause
    exit /b 1
)
echo.

REM 5. Generate Prisma Client
echo [4/6] Generating Prisma Client (apps/api)...
call npm run prisma:generate --workspace=apps/api
if errorlevel 1 (
    echo [ERROR] Prisma generate failed.
    pause
    exit /b 1
)
echo.

REM 6. Run Prisma database migrations (requires apps\api\.env with valid DATABASE_URL)
echo [5/6] Checking database configuration and migrations...
if not exist "apps\api\.env" (
    echo [WARN] apps\api\.env not found.
    echo        Copy apps\api\.env.example to apps\api\.env and set DATABASE_URL
    echo        before running database migrations. Skipping migrations for now.
) else (
    pushd apps\api
    if exist "prisma\migrations" (
        echo Running Prisma migrate deploy...
        call npx prisma migrate deploy
    ) else (
        echo Running initial Prisma migrate dev...
        call npx prisma migrate dev --name init
    )
    if errorlevel 1 (
        echo [WARN] Prisma migration failed. Verify PostgreSQL is running and DATABASE_URL is valid.
    )
    popd
)
echo.

REM 7. Start Backend API, Secondary Web Portal, and Primary Mobile App (Expo)
echo [6/6] Starting development servers in separate windows...
echo   - NestJS API        (http://localhost:4000/api/v1/health)
echo   - Next.js Portal    (http://localhost:3000)
echo   - Expo Mobile App   (Metro / QR code)
echo.

start "Finlay API (NestJS)" /D "%~dp0" cmd /k "npm run dev:api"
start "Finlay Web Portal (Next.js)" /D "%~dp0" cmd /k "npm run dev:web"
start "Finlay Mobile App (Expo)" /D "%~dp0" cmd /k "npm run dev:mobile"

echo Done! All services launched in separate terminal windows.
pause
