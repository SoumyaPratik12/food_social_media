$ErrorActionPreference = "Stop"

Write-Host "Starting backend locally on http://localhost:8010 ..."
$backendRoot = "$PSScriptRoot\..\backend"
$backendPython = Join-Path $backendRoot ".venv\Scripts\python.exe"
if (!(Test-Path $backendPython)) {
  throw "Backend virtualenv python not found at $backendPython"
}

$backendListening = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -eq 8010 }
if (!$backendListening) {
  Start-Process -FilePath $backendPython `
    -ArgumentList "-m","uvicorn","app.main:app","--host","0.0.0.0","--port","8010","--reload" `
    -WorkingDirectory $backendRoot | Out-Null
} else {
  Write-Host "Backend already running on port 8010."
}

Write-Host "Starting frontend locally on http://localhost:5180 ..."
$frontendRoot = "$PSScriptRoot\..\frontend"
Push-Location $frontendRoot
if (!(Test-Path "$frontendRoot\node_modules")) {
  npm install
}

Write-Host "Starting frontend dev server..."
npm run dev
Pop-Location
