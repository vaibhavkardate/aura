# Code Quality Check Script
# Runs linting and formatting tools

Write-Host "🔍 Running Code Quality Checks" -ForegroundColor Cyan
Write-Host "==============================`n" -ForegroundColor Cyan

# Navigate to backend directory
$backendPath = Join-Path $PSScriptRoot "backend"
Set-Location $backendPath

# Activate virtual environment
$venvPath = Join-Path $backendPath "venv\Scripts\Activate.ps1"
if (Test-Path $venvPath) {
    & $venvPath
}

Write-Host "📝 Running Black (Code Formatter)..." -ForegroundColor Cyan
black app/ --check
$blackStatus = $LASTEXITCODE

Write-Host "`n📏 Running Flake8 (Linter)..." -ForegroundColor Cyan
flake8 app/
$flake8Status = $LASTEXITCODE

Write-Host "`n🔎 Running MyPy (Type Checker)..." -ForegroundColor Cyan
mypy app/ --ignore-missing-imports
$mypyStatus = $LASTEXITCODE

Write-Host "`n==============================" -ForegroundColor Cyan
if ($blackStatus -eq 0 -and $flake8Status -eq 0 -and $mypyStatus -eq 0) {
    Write-Host "✅ All code quality checks passed!" -ForegroundColor Green
} else {
    Write-Host "⚠ Some code quality checks failed:" -ForegroundColor Yellow
    if ($blackStatus -ne 0) { Write-Host "  - Black formatting issues found" -ForegroundColor Red }
    if ($flake8Status -ne 0) { Write-Host "  - Flake8 linting issues found" -ForegroundColor Red }
    if ($mypyStatus -ne 0) { Write-Host "  - MyPy type checking issues found" -ForegroundColor Red }
    
    Write-Host "`nTo auto-fix formatting issues, run:" -ForegroundColor Cyan
    Write-Host "  black app/" -ForegroundColor White
}
