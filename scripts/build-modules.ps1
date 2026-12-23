$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")

Write-Host "=== Build & sync external hot-reload modules ===" -ForegroundColor Cyan
Push-Location (Join-Path $RepoRoot "runtime")
try {
    if (-not (Test-Path "node_modules")) {
        npm install
        if ($LASTEXITCODE -ne 0) { throw "npm install failed" }
    }
    node scripts/build-external-modules.mjs
    if ($LASTEXITCODE -ne 0) { throw "External module build failed" }
} finally {
    Pop-Location
}
