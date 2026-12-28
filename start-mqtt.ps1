# Starts the single LAN MQTT broker using C:\mosquitto\project.conf.
# Safe to run anytime: does nothing if 0.0.0.0:1883 is already listening.

$ErrorActionPreference = "Stop"

$exe = "C:\Program Files\Mosquitto\mosquitto.exe"
$conf = "C:\mosquitto\project.conf"
$logDir = Join-Path $PSScriptRoot "mosquitto"
$log = Join-Path $logDir "mosquitto.log"
$err = Join-Path $logDir "mosquitto.err.log"

if (-not (Test-Path -LiteralPath $conf)) {
    Write-Host "Missing: $conf" -ForegroundColor Red
    exit 1
}

$already = Get-NetTCPConnection -LocalPort 1883 -State Listen -ErrorAction SilentlyContinue |
    Where-Object { $_.LocalAddress -eq "0.0.0.0" }

if ($already) {
    Write-Host "MQTT broker already listening on 0.0.0.0:1883 (PID $($already.OwningProcess))." -ForegroundColor Green
    exit 0
}

$argLine = '-c "{0}" -v' -f $conf
$p = Start-Process -FilePath $exe -ArgumentList $argLine -WindowStyle Hidden `
    -RedirectStandardOutput $log -RedirectStandardError $err -PassThru
Start-Sleep -Seconds 1

Write-Host "MQTT broker started (PID $($p.Id)) using $conf" -ForegroundColor Green
netstat -ano | findstr ":1883"
