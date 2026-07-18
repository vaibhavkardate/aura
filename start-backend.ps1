# Start Aura Backend Server
# Runs the FastAPI backend with auto-reload

Write-Host "🚀 Starting Aura Backend Server" -ForegroundColor Cyan
Write-Host "==============================`n" -ForegroundColor Cyan

# Navigate to backend directory
$backendPath = Join-Path $PSScriptRoot "backend"
Set-Location $backendPath

# Activate virtual environment if it exists
$venvPath = Join-Path $backendPath "venv\Scripts\Activate.ps1"
if (Test-Path $venvPath) {
    Write-Host "✓ Activating virtual environment..." -ForegroundColor Green
    & $venvPath
} else {
    Write-Host "⚠ Virtual environment not found. Creating one..." -ForegroundColor Yellow
    python -m venv venv
    & $venvPath
    Write-Host "✓ Installing dependencies..." -ForegroundColor Green
    pip install -r requirements.txt
}

# Check if .env file exists
$envFile = Join-Path $PSScriptRoot ".env"
if (-not (Test-Path $envFile)) {
    Write-Host "⚠ .env file not found. Copying from .env.example..." -ForegroundColor Yellow
    Copy-Item (Join-Path $PSScriptRoot ".env.example") $envFile
    Write-Host "✓ Created .env file. Please configure your API keys." -ForegroundColor Green
}

# Check if dependencies are installed
$uvicornInstalled = python -c "import uvicorn" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠ Dependencies not found. Installing..." -ForegroundColor Yellow
    pip install -r requirements.txt
}

Write-Host "`n✓ Environment configured" -ForegroundColor Green
Write-Host "✓ Starting server at http://localhost:8000" -ForegroundColor Green
Write-Host "✓ API Documentation: http://localhost:8000/docs`n" -ForegroundColor Green

# Start the server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
