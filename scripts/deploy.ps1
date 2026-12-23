param(
    [string]$CloudMusicDir = "C:\Program Files\NetEase\CloudMusic",
    [ValidateSet("release", "debug")]
    [string]$Preset = "release",
    [int]$DebugPort = 0,
    [switch]$NoLaunch
)

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$SourceDll = Join-Path $RepoRoot "build\$Preset\msimg32.dll"
$TargetDll = Join-Path $CloudMusicDir "msimg32.dll"
$BackupDll = Join-Path $CloudMusicDir "msimg32.dll.before-tassel.bak"

if (-not (Test-Path $SourceDll)) {
    throw "Built DLL not found: $SourceDll. Run scripts/build.ps1 first."
}
if (-not (Test-Path (Join-Path $CloudMusicDir "cloudmusic.exe"))) {
    throw "cloudmusic.exe not found in $CloudMusicDir"
}

Write-Host "[1/3] Stopping CloudMusic..." -ForegroundColor Yellow
Get-Process -Name "cloudmusic" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

Write-Host "[2/3] Deploying msimg32.dll..." -ForegroundColor Yellow
if ((Test-Path $TargetDll) -and (-not (Test-Path $BackupDll))) {
    Copy-Item -LiteralPath $TargetDll -Destination $BackupDll -Force
    Write-Host "Backed up previous msimg32.dll -> $BackupDll" -ForegroundColor Gray
}
Copy-Item -LiteralPath $SourceDll -Destination $TargetDll -Force
Write-Host "Deployed: $TargetDll" -ForegroundColor Green

if (-not $NoLaunch) {
    Write-Host "[3/3] Starting CloudMusic..." -ForegroundColor Yellow
    $exePath = Join-Path $CloudMusicDir "cloudmusic.exe"
    if ($DebugPort -ge 1024 -and $DebugPort -le 65535) {
        $prevDebugPort = $env:TASSEL_DEBUG_PORT
        try {
            $env:TASSEL_DEBUG_PORT = "$DebugPort"
            Start-Process $exePath
        } finally {
            if ($null -eq $prevDebugPort) {
                Remove-Item Env:TASSEL_DEBUG_PORT -ErrorAction SilentlyContinue
            } else {
                $env:TASSEL_DEBUG_PORT = $prevDebugPort
            }
        }
        Write-Host "CDP remote debugging enabled on http://127.0.0.1:$DebugPort" -ForegroundColor Cyan
    } else {
        Start-Process $exePath
    }
}

Write-Host ""
Write-Host "=== Phase 1 DevTools Smoke Test Commands (Press F12 in CloudMusic) ===" -ForegroundColor Cyan
Write-Host "  await tassel.meta()" -ForegroundColor White
Write-Host "  tassel.ncm.inspectStore()" -ForegroundColor White
Write-Host "  tassel.ncm.getPlayingSong()" -ForegroundColor White
Write-Host "  tassel.listModules()" -ForegroundColor White
Write-Host "  await tassel.setModuleConfig('diagnostics-smoke', { checked: true })" -ForegroundColor White
Write-Host "  Log file: $env:LOCALAPPDATA\TasselNCM\tassel.log" -ForegroundColor Gray
