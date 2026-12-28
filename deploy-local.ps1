# One-command local deployment for Smart Resource Equity Grid.
# Starts: Mosquitto (0.0.0.0:1883), syncs broker IP, Backend (5000), Frontend (5173).
# Run from this folder:
#   powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

# Self-elevate (needed to stop the default Mosquitto Windows service)
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltinRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "Requesting Administrator permission (to configure the Mosquitto service)..." -ForegroundColor Yellow
    Start-Process powershell -Verb RunAs -ArgumentList "-ExecutionPolicy Bypass -File `"$PSCommandPath`""
    exit
}

Write-Host "=== 1/5 Checking Wi-Fi IP ===" -ForegroundColor Cyan
$ip = (Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Wi-Fi" -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notlike '169.254.*' -and $_.IPAddress -ne '127.0.0.1' } |
    Select-Object -First 1 -ExpandProperty IPAddress)

if (-not $ip) {
    Write-Host "ERROR: Wi-Fi is not connected. Connect to your Wi-Fi first, then re-run." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "PC Wi-Fi IPv4 address: $ip" -ForegroundColor Green

Write-Host "=== 2/5 Starting MQTT Broker on 0.0.0.0:1883 ===" -ForegroundColor Cyan
# Stop default Windows Mosquitto service (it listens on 127.0.0.1 only and blocks Wi-Fi boards)
$svc = Get-Service -Name "mosquitto" -ErrorAction SilentlyContinue
if ($svc) {
    if ($svc.StartType -ne "Manual") {
        Set-Service -Name "mosquitto" -StartupType Manual
        Write-Host "Set default 'mosquitto' service startup to Manual (prevents port 1883 conflict at boot)."
    }
    if ($svc.Status -eq "Running") {
        Stop-Service -Name "mosquitto" -Force
        Start-Sleep -Seconds 2
        Write-Host "Stopped default 'mosquitto' service (was listening on localhost only)."
    }
}

function Test-LanBroker {
    $c = Get-NetTCPConnection -LocalPort 1883 -State Listen -ErrorAction SilentlyContinue
    return [bool]($c | Where-Object { $_.LocalAddress -eq "0.0.0.0" })
}

if (-not (Test-LanBroker)) {
    $mosqExe = "C:\Program Files\Mosquitto\mosquitto.exe"
    $mosqConf = "C:\mosquitto\project.conf"
    if (-not (Test-Path -LiteralPath $mosqConf)) {
        # Fallback to the config inside this project's mosquitto folder
        $mosqConf = Join-Path $root "mosquitto\mosquitto.conf"
    }
    Start-Process -FilePath $mosqExe -ArgumentList ('-c "{0}" -v' -f $mosqConf)
    Start-Sleep -Seconds 3
}

if (Test-LanBroker) {
    Write-Host "MQTT broker is listening on 0.0.0.0:1883 (ESP boards can connect)." -ForegroundColor Green
} else {
    Write-Host "ERROR: MQTT broker did not start on 0.0.0.0:1883." -ForegroundColor Red
    netstat -ano | findstr ":1883"
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "=== 3/5 Syncing MQTT_BROKER into backend/.env and sketches ===" -ForegroundColor Cyan
$envPath = Join-Path $root "backend\.env"
$envContent = Get-Content -LiteralPath $envPath -Raw
$envNew = [regex]::Replace($envContent, '(?m)^MQTT_BROKER=.*$', "MQTT_BROKER=mqtt://${ip}:1883")
if ($envNew -ne $envContent) {
    Set-Content -LiteralPath $envPath -Value $envNew -Encoding ASCII -NoNewline
}
Write-Host "backend/.env -> MQTT_BROKER=mqtt://${ip}:1883"

$sketchChanged = $false
foreach ($rel in @("esp32\House_A_ESP8266\House_A_ESP8266.ino", "esp32\House_B_ESP32\House_B_ESP32.ino")) {
    $path = Join-Path $root $rel
    $content = Get-Content -LiteralPath $path -Raw
    $new = [regex]::Replace($content, 'const char\* MQTT_SERVER = ".*";', "const char* MQTT_SERVER = `"$ip`";")
    if ($new -ne $content) {
        Set-Content -LiteralPath $path -Value $new -Encoding ASCII -NoNewline
        Write-Host "Updated $rel -> MQTT_SERVER = `"$ip`"" -ForegroundColor Yellow
        $sketchChanged = $true
    }
}

Write-Host "=== 4/5 Starting Backend (port 5000) ===" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location -LiteralPath '$root\backend'; npm run dev"

$backendUp = $false
for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 2
    try {
        $r = Invoke-RestMethod -Uri "http://localhost:5000/" -TimeoutSec 2
        if ($r.status -eq "ok") { $backendUp = $true; break }
    } catch { }
}

if ($backendUp) {
    Write-Host "Backend is UP at http://localhost:5000 (MongoDB + MQTT connected)." -ForegroundColor Green
} else {
    Write-Host "WARNING: Backend did not respond within 60 s. Check the Backend window for errors (internet / MongoDB Atlas)." -ForegroundColor Yellow
}

Write-Host "=== 5/5 Starting Frontend (port 5173) ===" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location -LiteralPath '$root\frontend'; npm run dev"
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host " DEPLOYMENT COMPLETE" -ForegroundColor Green
Write-Host " Dashboard : http://localhost:5173" -ForegroundColor Green
Write-Host " Backend   : http://localhost:5000" -ForegroundColor Green
Write-Host " MQTT      : mqtt://${ip}:1883" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green

if ($sketchChanged) {
    Write-Host ""
    Write-Host "ACTION REQUIRED: MQTT_SERVER IP changed in one or both .ino files!" -ForegroundColor Yellow
    Write-Host "1. Connect ESP8266 and ESP32 by USB." -ForegroundColor Yellow
    Write-Host "2. Open both sketches in Arduino IDE and UPLOAD them again." -ForegroundColor Yellow
    Write-Host "3. Open Serial Monitor (115200 baud) to confirm 'MQTT CONNECTED'." -ForegroundColor Yellow
}

Start-Process "http://localhost:5173"
Read-Host "Press Enter to close this launcher (leave the Backend, Frontend and Mosquitto windows OPEN)"
