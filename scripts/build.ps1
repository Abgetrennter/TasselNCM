param(
    [ValidateSet("release", "debug")]
    [string]$Preset = "release",
    [switch]$SkipTests
)

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")

Write-Host "=== [1/4] Build & Typecheck TypeScript runtime ===" -ForegroundColor Cyan
Push-Location (Join-Path $RepoRoot "runtime")
try {
    if (-not (Test-Path "node_modules")) {
        npm install
        if ($LASTEXITCODE -ne 0) { throw "npm install failed" }
    }
    npm run typecheck
    if ($LASTEXITCODE -ne 0) { throw "TypeScript typecheck failed" }
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "esbuild bundle failed" }
    node scripts/build-external-modules.mjs
    if ($LASTEXITCODE -ne 0) { throw "external modules build failed" }
} finally {
    Pop-Location
}

Write-Host "=== [2/4] Load VS 2022 x64 environment & Configure/Build CMake ($Preset) ===" -ForegroundColor Cyan
$vcvars = "C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat"
if (-not (Test-Path $vcvars)) {
    throw "vcvars64.bat not found at $vcvars"
}

Push-Location $RepoRoot
try {
    $cmd = "`"$vcvars`" && cmake --preset $Preset && cmake --build --preset $Preset"
    cmd /c $cmd
    if ($LASTEXITCODE -ne 0) { throw "CMake configure/build failed" }
} finally {
    Pop-Location
}

if (-not $SkipTests) {
    Write-Host "=== [3/4] Run native CTest ===" -ForegroundColor Cyan
    ctest --test-dir (Join-Path $RepoRoot "build\$Preset") --output-on-failure
    if ($LASTEXITCODE -ne 0) { throw "Native unit tests failed" }

    Write-Host "=== [4/4] Run runtime Node tests ===" -ForegroundColor Cyan
    Push-Location (Join-Path $RepoRoot "runtime")
    try {
        npm test
        if ($LASTEXITCODE -ne 0) { throw "Runtime unit tests failed" }
    } finally {
        Pop-Location
    }
}

$dllPath = Join-Path $RepoRoot "build\$Preset\msimg32.dll"
Write-Host "=== Build complete: $dllPath ===" -ForegroundColor Green
