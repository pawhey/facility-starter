Param(
  [int]$ApiPort = 3000,
  [int]$UiPort = 5173,
  [ValidateSet('dev','preview')]
  [string]$Mode = 'dev',
  [switch]$OpenBrowser,
  [switch]$ShowQRCode
)

Write-Host "== Daily Check & Preventive: All-in-One Starter ==" -ForegroundColor Cyan

function Ensure-Cmd($cmd){
  $v = & $cmd --version 2>$null
  if ($LASTEXITCODE -ne 0) { throw "Command '$cmd' not found. Please install it first." }
}

function Ensure-Firewall($name, $port){
  try {
    $rule = Get-NetFirewallRule -DisplayName $name -ErrorAction SilentlyContinue
    if (-not $rule){
      New-NetFirewallRule -DisplayName $name -Direction Inbound -Action Allow -Protocol TCP -LocalPort $port | Out-Null
      Write-Host "Opened firewall for TCP $port ($name)" -ForegroundColor Green
    } else {
      Set-NetFirewallRule -DisplayName $name -Enabled True | Out-Null
    }
  } catch {}
}

function Ensure-EnvLocal($path, $port){
  if (-not (Test-Path $path)) { New-Item -ItemType File -Path $path -Force | Out-Null }
  $lines = Get-Content $path -ErrorAction SilentlyContinue
  $lines = $lines | Where-Object { ($_ -notmatch '^VITE_API_PORT=') }
  $lines += "VITE_API_PORT=$port"
  Set-Content -Path $path -Value $lines -Encoding UTF8
  Write-Host "Wrote $path (VITE_API_PORT=$port)" -ForegroundColor Green
}

try {
  Ensure-Cmd npm
} catch {
  Write-Error $_.Exception.Message
  exit 1
}

# Open firewall
Ensure-Firewall "Vite 5173" $UiPort
Ensure-Firewall "API $ApiPort" $ApiPort

# Update client env
$clientEnv = Join-Path $PSScriptRoot 'client/.env.local'
Ensure-EnvLocal $clientEnv $ApiPort

# Helper to get active IPv4
function Get-ActiveIPv4(){
  $ip = $null
  try {
    $cfg = Get-NetIPConfiguration | Where-Object { $_.IPv4Address -and $_.NetAdapter.Status -eq 'Up' } | Select-Object -First 1
    $ip = $cfg.IPv4Address.IPAddress
  } catch {}
  if (-not $ip) {
    $ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -match '^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)' } | Select-Object -First 1).IPAddress
  }
  if (-not $ip) { $ip = '127.0.0.1' }
  return $ip
}

$root = $PSScriptRoot
$serverDir = Join-Path $root 'server'
$clientDir = Join-Path $root 'client'

Write-Host "Installing dependencies (server/client) if needed..." -ForegroundColor Cyan
Push-Location $serverDir; npm i | Out-Null; Pop-Location
Push-Location $clientDir; npm i | Out-Null; Pop-Location

Write-Host "Starting API on port $ApiPort..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit","-Command","Set-Location `"$serverDir`"; `n`$env:PORT=$ApiPort; npm run start" | Out-Null

Start-Sleep -Seconds 1

if ($Mode -eq 'preview') {
  Write-Host "Building Web UI for preview..." -ForegroundColor Cyan
  Push-Location $clientDir; npm run build; Pop-Location
  Write-Host "Starting Web UI (preview) on port $UiPort..." -ForegroundColor Cyan
  Start-Process powershell -ArgumentList "-NoExit","-Command","Set-Location `"$clientDir`"; npm run preview -- --host --port $UiPort" | Out-Null
} else {
  Write-Host "Starting Web UI (dev) on port $UiPort..." -ForegroundColor Cyan
  Start-Process powershell -ArgumentList "-NoExit","-Command","Set-Location `"$clientDir`"; npm run dev -- --host --port $UiPort" | Out-Null
}

$ip = Get-ActiveIPv4
Write-Host ""; Write-Host "Open these on your phone:" -ForegroundColor Yellow
Write-Host "  UI   : http://$ip:$UiPort" -ForegroundColor Green
Write-Host "  API  : http://$ip:$ApiPort/health" -ForegroundColor Green
Write-Host "(If not reachable, check Wi-Fi isolation and firewall rules.)" -ForegroundColor DarkGray

if ($OpenBrowser) {
  try { Start-Process "http://$ip:$UiPort" | Out-Null } catch {}
}

if ($ShowQRCode) {
  Write-Host "\nQR Code for UI URL:" -ForegroundColor Yellow
  try {
    # npx is bundled with npm; use qrcode-terminal for ASCII QR
    $qrCmd = "npx --yes qrcode-terminal http://$ip:$UiPort"
    cmd /c $qrCmd
  } catch {
    Write-Host "Failed to render QR via npx. Install Node/npm and try again." -ForegroundColor Red
    Write-Host "Fallback URL: http://$ip:$UiPort" -ForegroundColor Green
  }
}
