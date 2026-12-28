# Optional demo helper: publishes controlled test values to House A's MQTT topic
# so you can demonstrate House B's 1.20 W / 1.00 W thresholds indoors (no sunlight needed).
# House B ESP32 must be ON and connected to the same broker; its real firmware decides the relay.
#
# Usage examples (run in PowerShell from this folder):
#   powershell -ExecutionPolicy Bypass -File .\demo-solar.ps1 -Power 1.5
#   powershell -ExecutionPolicy Bypass -File .\demo-solar.ps1 -Power 1.1
#   powershell -ExecutionPolicy Bypass -File .\demo-solar.ps1 -Power 0.8
#   powershell -ExecutionPolicy Bypass -File .\demo-solar.ps1 -Broker 192.168.1.4 -Power 1.5 -Count 3

param(
    [Parameter(Mandatory = $true)][double]$Power,
    [string]$Broker = "127.0.0.1",
    [int]$Count = 2,
    [double]$Voltage = 12.0
)

$pub = "C:\Program Files\Mosquitto\mosquitto_pub.exe"
if (-not (Test-Path -LiteralPath $pub)) {
    $cmd = Get-Command mosquitto_pub -ErrorAction SilentlyContinue
    if ($cmd) { $pub = $cmd.Source } else { Write-Host "mosquitto_pub.exe not found." -ForegroundColor Red; exit 1 }
}

$culture = [Globalization.CultureInfo]::InvariantCulture
$current = if ($Voltage -gt 0) { $Power / $Voltage } else { 0 }
$pStr = $Power.ToString("0.000000", $culture)
$iStr = $current.ToString("0.000000", $culture)
$vStr = $Voltage.ToString("0.000", $culture)
$payload = "{`"voltage`":$vStr,`"current`":$iStr,`"power`":$pStr,`"energy`":0.000000,`"shunt`":0.000,`"ok`":1}"

for ($i = 0; $i -lt $Count; $i++) {
    & $pub -h $Broker -p 1883 -t "houseA/solar" -m $payload
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Published to houseA/solar ($Broker): $payload" -ForegroundColor Green
    } else {
        Write-Host "Publish failed. Is Mosquitto reachable at ${Broker}:1883?" -ForegroundColor Red
        exit 1
    }
    if ($i -lt $Count - 1) { Start-Sleep -Milliseconds 1500 }
}
