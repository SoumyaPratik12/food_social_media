$ErrorActionPreference = "Stop"

Write-Host "Running backend tests..."
Push-Location "$PSScriptRoot\..\backend"
if (-not (Test-Path ".venv")) {
  python -m venv .venv
}
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python -m pytest -q
Pop-Location

Write-Host "Running frontend tests..."
Push-Location "$PSScriptRoot\..\frontend"
npm install
npm run test
npm run build
Pop-Location
