# Keeps the MQTT broker address in sync with this PC (the machine running Mosquitto).
#
# Architecture:
#   - Mosquitto must listen on 0.0.0.0:1883.
#   - The backend connects to this PC's Wi-Fi IPv4 address.
#   - The ESP boards must join the SAME 2.4 GHz Wi-Fi network as this PC and
#     connect to that same Wi-Fi IPv4 address.
#
# Run this after the PC's Wi-Fi IP changes:
#   powershell -ExecutionPolicy Bypass -File .\sync-broker-ip.ps1

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

$ip = (Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias Wi-Fi -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notlike '169.254.*' -and $_.IPAddress -notlike '127.*' } |
    Select-Object -First 1 -ExpandProperty IPAddress)

if (-not $ip) {
    Write-Host "Could not detect the Wi-Fi IPv4 address. Is Wi-Fi connected?" -ForegroundColor Red
    exit 1
}

Write-Host "Wi-Fi IP detected: $ip" -ForegroundColor Cyan

# ---- Backend ----
$envPath = Join-Path $root "backend\.env"
if (Test-Path -LiteralPath $envPath) {
    $content = Get-Content -LiteralPath $envPath -Raw
    $new = [regex]::Replace($content, '(?m)^MQTT_BROKER=.*$', "MQTT_BROKER=mqtt://${ip}:1883")
    if ($new -ne $content) {
        Set-Content -LiteralPath $envPath -Value $new -NoNewline
        Write-Host "Updated backend\.env -> mqtt://${ip}:1883" -ForegroundColor Green
    }
    else {
        Write-Host "backend\.env already points at mqtt://${ip}:1883"
    }
}
else {
    Write-Host "Missing: $envPath" -ForegroundColor Yellow
}

# ---- ESP boards ----
$inoFiles = @(
    "esp32\House_A_ESP8266\House_A_ESP8266.ino",
    "esp32\House_B_ESP32\House_B_ESP32.ino"
)

foreach ($rel in $inoFiles) {
    $path = Join-Path $root $rel
    if (-not (Test-Path -LiteralPath $path)) {
        Write-Host "Missing: $path" -ForegroundColor Yellow
        continue
    }

    $content = Get-Content -LiteralPath $path -Raw
    $new = [regex]::Replace($content, 'const char\* MQTT_SERVER = ".*";', "const char* MQTT_SERVER = `"$ip`";")

    if ($new -ne $content) {
        Set-Content -LiteralPath $path -Value $new -NoNewline
        Write-Host "Updated $rel -> MQTT_SERVER = $ip" -ForegroundColor Green
    }
    else {
        Write-Host "$rel already MQTT_SERVER = $ip"
    }
}

Write-Host ""
Write-Host "Checklist:" -ForegroundColor Cyan
Write-Host "  1. Mosquitto is listening on 0.0.0.0:1883 (netstat -ano | findstr :1883)."
Write-Host "  2. ESP Wi-Fi SSID/password match this PC's Wi-Fi network."
Write-Host "  3. Re-upload both sketches."
Write-Host "  4. Restart the backend (npm run dev)."
