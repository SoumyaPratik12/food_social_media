$ErrorActionPreference = "Stop"

$projectRoot = Join-Path $PSScriptRoot ".."
Push-Location $projectRoot
try {
  docker compose --env-file .env.production -f docker-compose.prod.yml down
  Write-Host "TasteTribe production stack stopped."
}
finally {
  Pop-Location
}
