# Forces the PC's Wi-Fi adapter to prefer the 2.4 GHz band so it joins the
# SAME network/band as the ESP8266 / ESP32 boards.
#
# Run it as Administrator (right-click -> Run with PowerShell), or:
#   powershell -ExecutionPolicy Bypass -File .\set-pc-24ghz.ps1
#
# This script auto-elevates itself via UAC.

$ErrorActionPreference = "Stop"

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltinRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "Requesting Administrator rights..." -ForegroundColor Yellow
    Start-Process powershell -Verb RunAs -ArgumentList "-ExecutionPolicy Bypass -File `"$PSCommandPath`""
    exit
}

$adapter = "Wi-Fi"
if (-not (Get-NetAdapter -Name $adapter -ErrorAction SilentlyContinue)) {
    $adapter = (Get-NetAdapter | Where-Object { $_.PhysicalMediaType -like '*802.11*' } | Select-Object -First 1).Name
}

Write-Host "Adapter: $adapter" -ForegroundColor Cyan

Set-NetAdapterAdvancedProperty -Name $adapter -DisplayName "Preferred Band" -DisplayValue "2. 2.4G first"

$now = (Get-NetAdapterAdvancedProperty -Name $adapter -DisplayName "Preferred Band").DisplayValue
Write-Host "Preferred Band is now: $now" -ForegroundColor Green

Write-Host "Restarting Wi-Fi so it reconnects on 2.4 GHz..." -ForegroundColor Cyan
Restart-NetAdapter -Name $adapter -Confirm:$false

Start-Sleep -Seconds 8
$if = Get-NetConnectionProfile -InterfaceAlias $adapter -ErrorAction SilentlyContinue
if ($if) { Write-Host ("Connected to: " + $if.Name) -ForegroundColor Green }

Write-Host ""
Write-Host "Done. Now run .\sync-broker-ip.ps1 (the PC IP may have changed)." -ForegroundColor Cyan
Read-Host "Press Enter to close"
