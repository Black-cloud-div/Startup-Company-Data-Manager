# ============================================================
#  Startup Company Data Manager — One-Click Launch Script
#  Run from the project root:  .\start.ps1
# ============================================================

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Definition

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "  Startup Company Data Manager" -ForegroundColor Cyan
Write-Host "  Starting backend + frontend..." -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# ── 1. Backend ──────────────────────────────────────────────
$backendDir = Join-Path $root "backend"
$venvPython = Join-Path $backendDir "venv\Scripts\python.exe"
$venvPip    = Join-Path $backendDir "venv\Scripts\pip.exe"

# Create venv if it doesn't exist
if (-not (Test-Path $venvPython)) {
    Write-Host "[Backend] Creating virtual environment..." -ForegroundColor Yellow
    py -3.13 -m venv "$backendDir\venv"
}

# Install dependencies if needed (fast if already installed)
Write-Host "[Backend] Installing dependencies..." -ForegroundColor Yellow
& $venvPip install -r "$backendDir\requirements.txt" --quiet

# Launch backend in a new visible window so you can see logs
Write-Host "[Backend] Starting FastAPI on http://localhost:8000 ..." -ForegroundColor Green
$backendProcess = Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$backendDir'; Write-Host 'Backend running at http://localhost:8000' -ForegroundColor Green; .\venv\Scripts\uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
) -PassThru

# ── 2. Frontend ─────────────────────────────────────────────
$frontendDir = Join-Path $root "frontend"
$nodeModules = Join-Path $frontendDir "node_modules"

# Install npm packages if needed
if (-not (Test-Path $nodeModules)) {
    Write-Host "[Frontend] Installing npm packages..." -ForegroundColor Yellow
    Push-Location $frontendDir
    npm install --silent
    Pop-Location
}

# Launch frontend in a new visible window
Write-Host "[Frontend] Starting React on http://localhost:3000 ..." -ForegroundColor Green
$frontendProcess = Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$frontendDir'; Write-Host 'Frontend running at http://localhost:3000' -ForegroundColor Green; npm run dev"
) -PassThru

# ── 3. Open browser after a short delay ─────────────────────
Write-Host ""
Write-Host "Waiting for servers to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 4
Start-Process "http://localhost:3000"

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "  Both servers are running!" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Frontend : http://localhost:3000" -ForegroundColor White
Write-Host "  Backend  : http://localhost:8000" -ForegroundColor White
Write-Host "  API Docs : http://localhost:8000/docs" -ForegroundColor White
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Close the two terminal windows to stop the servers." -ForegroundColor Gray
