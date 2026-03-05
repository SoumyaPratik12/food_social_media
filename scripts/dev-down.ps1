$ErrorActionPreference = "Stop"

function Stop-PortProcess([int]$Port) {
  $connections = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -eq $Port }
  if (!$connections) {
    Write-Host "No process is listening on port $Port."
    return
  }

  foreach ($connection in $connections) {
    $procId = $connection.OwningProcess
    try {
      Stop-Process -Id $procId -Force -ErrorAction Stop
      Write-Host "Stopped process $procId on port $Port."
    } catch {
      Write-Host "Could not stop process $procId on port $Port."
    }
  }
}

Write-Host "Stopping local dev servers..."
Stop-PortProcess -Port 5180
Stop-PortProcess -Port 8010
