$ErrorActionPreference = "Stop"

$projectRoot = Join-Path $PSScriptRoot ".."
Push-Location $projectRoot
try {
  if (!(Test-Path ".env.production")) {
    throw ".env.production not found. Copy .env.production.example to .env.production and set secure values."
  }

  docker compose --env-file .env.production -f docker-compose.prod.yml up --build -d
  Write-Host "TasteTribe production stack is running."
  Write-Host "Frontend: http://localhost"
  Write-Host "API health: http://localhost/api/health"
}
finally {
  Pop-Location
}
