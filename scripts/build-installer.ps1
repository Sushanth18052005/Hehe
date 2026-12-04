# Build and install the second app (default brand from brand.config.json).
#
#   powershell -ExecutionPolicy Bypass -File scripts/build-installer.ps1
#   powershell -ExecutionPolicy Bypass -File scripts/build-installer.ps1 -NoInstall
#
# Windows equivalent of build-installer.sh: builds the NSIS installer, copies it
# to the Desktop, and (unless -NoInstall) installs it silently and launches it.
param(
    [switch]$NoInstall
)

$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)

function Read-Cfg([string]$key) {
    $cfg = Get-Content -LiteralPath 'brand.config.json' -Raw | ConvertFrom-Json
    return [string]$cfg.$key
}

$appName = Read-Cfg 'appName'
$exeName = Read-Cfg 'executableName'

Write-Host "==> Building `"$appName`""

if (-not (Test-Path 'node_modules')) {
    Write-Host '==> Installing dependencies (first run)'
    npm install
}

# The Rust native module is built per platform and git-ignored upstream, so a
# fresh clone compiles it once. Requires the Rust toolchain and MSVC build tools.
$nativeBin = switch ($env:PROCESSOR_ARCHITECTURE) {
    'ARM64' { 'native-module/index.win32-arm64-msvc.node' }
    default { 'native-module/index.win32-x64-msvc.node' }
}
if (-not (Test-Path $nativeBin)) {
    Write-Host "==> Native module missing ($nativeBin)"
    if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
        throw "The Rust toolchain is required to build it: https://rustup.rs (plus Visual Studio Build Tools, 'Desktop development with C++')."
    }
    Write-Host '==> Building the native module (first run, a few minutes)'
    npm run build:native
    if ($LASTEXITCODE -ne 0) { throw 'Native module build failed' }
}

# The installer cannot replace a running exe.
Get-Process -Name $exeName -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

$env:VITE_APP_NAME = $appName
$env:SECOND_APP_BUILD = '1'
$env:NATIVELY_SOUNDBAR = '1'

Write-Host '==> Typechecking'
node node_modules/typescript7/lib/tsc.js -p electron/tsconfig.json --noEmit
if ($LASTEXITCODE -ne 0) { throw 'Electron typecheck failed' }
node node_modules/typescript7/lib/tsc.js -p tsconfig.json --noEmit
if ($LASTEXITCODE -ne 0) { throw 'Renderer typecheck failed' }

Write-Host '==> Building renderer'
npm run build
if ($LASTEXITCODE -ne 0) { throw 'Renderer build failed' }

Write-Host '==> Building electron bundles'
node scripts/build-electron.js
if ($LASTEXITCODE -ne 0) { throw 'Electron build failed' }

Write-Host '==> Packaging'
if (Test-Path 'release-soundbar') { Remove-Item -LiteralPath 'release-soundbar' -Recurse -Force }
& node_modules\.bin\electron-builder.cmd --config electron-builder.soundbar.cjs --win nsis --publish never
if ($LASTEXITCODE -ne 0) { throw 'Packaging failed' }

$installer = Get-ChildItem -LiteralPath 'release-soundbar' -Filter '*Setup*.exe' | Select-Object -First 1
if (-not $installer) { throw 'No installer was produced' }

$desktop = [Environment]::GetFolderPath('Desktop')
Copy-Item -LiteralPath $installer.FullName -Destination (Join-Path $desktop $installer.Name) -Force
Write-Host "    -> $(Join-Path $desktop $installer.Name)"

if ($NoInstall) {
    Write-Host '==> Done. Installer in release-soundbar/'
    exit 0
}

Write-Host '==> Installing'
$p = Start-Process -FilePath $installer.FullName -ArgumentList '/S' -PassThru -Wait
Write-Host "==> Installer exit code: $($p.ExitCode)"

$installed = Join-Path $env:LOCALAPPDATA "Programs\$exeName\$exeName.exe"
if (Test-Path -LiteralPath $installed) {
    Write-Host '==> Launching'
    Start-Process -FilePath $installed
} else {
    Write-Warning "Expected install path not found: $installed"
}

