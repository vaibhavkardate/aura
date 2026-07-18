# Test Runner Script for Aura Backend
# Run all tests with coverage reporting

Write-Host "🧪 Running Aura Backend Tests" -ForegroundColor Cyan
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
    Write-Host "⚠ Virtual environment not found. Please create one first." -ForegroundColor Yellow
    Write-Host "  Run: python -m venv venv" -ForegroundColor Yellow
    exit 1
}

# Check if pytest is installed
$pytestInstalled = python -c "import pytest" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠ pytest not found. Installing test dependencies..." -ForegroundColor Yellow
    pip install -r requirements.txt
}

Write-Host "`n📋 Running Unit Tests..." -ForegroundColor Cyan
python -m pytest app/tests/test_api.py -v

Write-Host "`n📋 Running Integration Tests..." -ForegroundColor Cyan
python -m pytest app/tests/test_integration.py -v

Write-Host "`n📋 Running OpenRouter Tests..." -ForegroundColor Cyan
python -m pytest app/tests/test_openrouter.py -v

Write-Host "`n📊 Running All Tests with Coverage..." -ForegroundColor Cyan
python -m pytest app/tests/ -v --cov=app --cov-report=html --cov-report=term-missing

Write-Host "`n✅ Tests Complete!" -ForegroundColor Green
Write-Host "📊 Coverage report generated in: htmlcov/index.html" -ForegroundColor Cyan

# Open coverage report
$coverageReport = Join-Path $backendPath "htmlcov\index.html"
if (Test-Path $coverageReport) {
    $openReport = Read-Host "`nOpen coverage report in browser? (Y/n)"
    if ($openReport -eq "" -or $openReport -eq "Y" -or $openReport -eq "y") {
        Start-Process $coverageReport
    }
}
