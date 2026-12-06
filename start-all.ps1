# LibraryOS — Start All Services (Local Dev)
# Run this script to start all microservices locally
# Prerequisites: Node.js, MongoDB (via Atlas URI in .env)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "🚀 Starting LibraryOS Microservices..." -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan

# Load .env
$envFile = "$root\.env"
if (Test-Path $envFile) {
  Get-Content $envFile | ForEach-Object {
    if ($_ -match "^([^#][^=]*)=(.*)$") {
      [System.Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
    }
  }
  Write-Host "✅ Loaded .env" -ForegroundColor Green
}

$authPort = if ($env:AUTH_PORT) { $env:AUTH_PORT } else { 5001 }
$bookPort = if ($env:BOOK_PORT) { $env:BOOK_PORT } else { 5002 }
$borrowPort = if ($env:BORROW_PORT) { $env:BORROW_PORT } else { 5003 }

# Start each service in a new terminal window
$services = @(
  @{ Name = "Auth Service";   Dir = "Auth_service";   Port = $authPort;   Script = "server.js" },
  @{ Name = "Book Service";   Dir = "Book_service";   Port = $bookPort;   Script = "server.js" },
  @{ Name = "Borrow Service"; Dir = "Borrow_service"; Port = $borrowPort; Script = "server.js" },
  @{ Name = "API Gateway";    Dir = "API_Gateway";    Port = 4000;        Script = "index.js" }
)

foreach ($svc in $services) {
  $dir = "$root\$($svc.Dir)"
  $title = $svc.Name
  $script = $svc.Script
  Write-Host "▶ Starting $($svc.Name) on port $($svc.Port)..." -ForegroundColor Yellow
  Start-Process powershell -ArgumentList "-NoExit", "-Command", "
    `$env:MONGO_URI='$($env:MONGO_URI)';
    `$env:JWT_SECRET='$($env:JWT_SECRET)';
    `$env:REDIS_HOST='127.0.0.1';
    `$env:REDIS_PORT='6379';
    `$env:AUTH_SERVICE_URL='http://localhost:$authPort';
    `$env:BOOK_SERVICE_URL='http://localhost:$bookPort';
    `$env:BORROW_SERVICE_URL='http://localhost:$borrowPort';
    `$env:FRONTEND_URL='http://localhost:5173';
    `$env:PORT='$($svc.Port)';
    Set-Location '$dir';
    Write-Host '[$title] Starting on port $($svc.Port)...' -ForegroundColor Cyan;
    node $script
  "
  Start-Sleep -Milliseconds 500
}

Write-Host ""
Write-Host "▶ Starting React Frontend on port 5173..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "
  Set-Location '$root\frontend';
  Write-Host '[Frontend] Starting Vite dev server...' -ForegroundColor Cyan;
  npm run dev
"

Write-Host ""
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host "✅ All services started!" -ForegroundColor Green
Write-Host ""
Write-Host "   Frontend:       http://localhost:5173" -ForegroundColor White
Write-Host "   API Gateway:    http://localhost:4000" -ForegroundColor White
Write-Host "   Auth Service:   http://localhost:$authPort" -ForegroundColor White
Write-Host "   Book Service:   http://localhost:$bookPort" -ForegroundColor White
Write-Host "   Borrow Service: http://localhost:$borrowPort" -ForegroundColor White
Write-Host ""
Write-Host "ℹ  Cache: Uses Redis if running on :6379, otherwise automatic in-memory fallback" -ForegroundColor Gray
Write-Host ""
Write-Host "Press any key to exit this launcher..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
