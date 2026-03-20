$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$prepareScript = Join-Path $PSScriptRoot "write-android-local-properties.ps1"
$doctorScript = Join-Path $PSScriptRoot "check-android-env.ps1"
$androidProjectRoot = Join-Path $projectRoot "android"
$gradleWrapper = Join-Path $androidProjectRoot "gradlew.bat"
$nextCli = Join-Path $projectRoot "node_modules\.bin\next.cmd"
$capCli = Join-Path $projectRoot "node_modules\.bin\cap.cmd"

. (Join-Path $PSScriptRoot "android-env.ps1")

Apply-AndroidEnvironmentDefaults

Write-Host ""
Write-Host "NetQuest+ Android Debug Build" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path $nextCli)) {
  throw "next.cmd was not found. Run npm.cmd install first."
}

if (-not (Test-Path $capCli)) {
  throw "cap.cmd was not found. Run npm.cmd install first."
}

& powershell -ExecutionPolicy Bypass -File $prepareScript

if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

& powershell -ExecutionPolicy Bypass -File $doctorScript

if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

Push-Location $projectRoot

try {
  Write-Host ""
  Write-Host "1/3 next build" -ForegroundColor Green
  & $nextCli build

  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }

  Write-Host ""
  Write-Host "2/3 cap sync" -ForegroundColor Green
  & $capCli sync

  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }

  Write-Host ""
  Write-Host "3/3 assembleDebug" -ForegroundColor Green
  Push-Location $androidProjectRoot

  try {
    & $gradleWrapper assembleDebug
  }
  finally {
    Pop-Location
  }

  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }
}
finally {
  Pop-Location
}

$apkPath = Join-Path $projectRoot "android\app\build\outputs\apk\debug\app-debug.apk"

Write-Host ""
Write-Host "Android debug build completed." -ForegroundColor Green

if (Test-Path $apkPath) {
  Write-Host "APK: $apkPath" -ForegroundColor Green
}
