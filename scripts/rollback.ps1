param(
    [string]$CloudMusicDir = "C:\Program Files\NetEase\CloudMusic",
    [switch]$Launch
)

$ErrorActionPreference = "Stop"
$TargetDll = Join-Path $CloudMusicDir "msimg32.dll"
$BackupDll = Join-Path $CloudMusicDir "msimg32.dll.before-tassel.bak"

Write-Host "Stopping CloudMusic..." -ForegroundColor Yellow
Get-Process -Name "cloudmusic" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

if (Test-Path $BackupDll) {
    Copy-Item -LiteralPath $BackupDll -Destination $TargetDll -Force
    Write-Host "Restored backup: $BackupDll -> $TargetDll" -ForegroundColor Green
} elseif (Test-Path $TargetDll) {
    Remove-Item -LiteralPath $TargetDll -Force
    Write-Host "Removed $TargetDll" -ForegroundColor Green
} else {
    Write-Host "No msimg32.dll found to remove." -ForegroundColor Gray
}

if ($Launch -and (Test-Path (Join-Path $CloudMusicDir "cloudmusic.exe"))) {
    Start-Process (Join-Path $CloudMusicDir "cloudmusic.exe")
}
