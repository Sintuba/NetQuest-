$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$androidRoot = Join-Path $projectRoot "android"
$localPropertiesPath = Join-Path $androidRoot "local.properties"

. (Join-Path $PSScriptRoot "android-env.ps1")

function Escape-GradlePath {
  param([string]$PathValue)

  return ($PathValue -replace "\\", "\\\\")
}

if (-not (Test-Path $androidRoot)) {
  throw "android folder was not found. Run npm.cmd run sync:mobile first."
}

$sdkRoot = Resolve-AndroidSdkPath

if ([string]::IsNullOrWhiteSpace($sdkRoot)) {
  throw "ANDROID_SDK_ROOT or ANDROID_HOME is missing, and the default Android SDK folder was not found."
}

if (-not (Test-Path $sdkRoot)) {
  throw "Android SDK folder was not found: $sdkRoot"
}

$content = "sdk.dir={0}" -f (Escape-GradlePath -PathValue $sdkRoot)
$existing = if (Test-Path $localPropertiesPath) { (Get-Content $localPropertiesPath -Raw).Trim() } else { $null }

if ($existing -eq $content) {
  Write-Host "android/local.properties is already up to date." -ForegroundColor Green
  Write-Host "sdk.dir=$sdkRoot"
  exit 0
}

Set-Content -Path $localPropertiesPath -Value $content -Encoding ASCII

Write-Host "android/local.properties was created." -ForegroundColor Green
Write-Host "sdk.dir=$sdkRoot"
