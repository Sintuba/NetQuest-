$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$androidRoot = Join-Path $projectRoot "android"
$gradlewPath = Join-Path $androidRoot "gradlew.bat"
$localPropertiesPath = Join-Path $androidRoot "local.properties"

. (Join-Path $PSScriptRoot "android-env.ps1")

function Add-Check {
  param(
    [System.Collections.Generic.List[object]]$Checks,
    [string]$Name,
    [bool]$Ok,
    [string]$Value,
    [string]$Hint
  )

  $Checks.Add([pscustomobject]@{
      Name  = $Name
      Status = if ($Ok) { "OK" } else { "MISSING" }
      Value = $Value
      Hint  = $Hint
    })
}

function Safe-Value {
  param([string]$Value)

  if ([string]::IsNullOrWhiteSpace($Value)) {
    return "--"
  }

  return $Value
}

$checks = New-Object 'System.Collections.Generic.List[object]'

$javaHome = Resolve-AndroidStudioJbrPath
$javaCommand = Resolve-JavaExePath
$androidSdkRoot = Resolve-AndroidSdkPath
$sdkManager = Resolve-SdkManagerPath
$adbPath = Resolve-AdbPath
$localPropertiesContent = if (Test-Path $localPropertiesPath) { Get-Content $localPropertiesPath -Raw } else { $null }

Add-Check -Checks $checks -Name "gradlew.bat" -Ok (Test-Path $gradlewPath) -Value $gradlewPath -Hint "Run `npm.cmd run sync:mobile` if the Android project is missing."
Add-Check -Checks $checks -Name "JAVA_HOME" -Ok ([string]::IsNullOrWhiteSpace($javaHome) -eq $false) -Value (Safe-Value $javaHome) -Hint "Point JAVA_HOME to Android Studio's bundled jbr folder."
Add-Check -Checks $checks -Name "java" -Ok ($null -ne $javaCommand) -Value (Safe-Value $javaCommand) -Hint "Reopen the terminal after setting JAVA_HOME or adding java to PATH."
Add-Check -Checks $checks -Name "ANDROID_SDK_ROOT" -Ok ([string]::IsNullOrWhiteSpace($androidSdkRoot) -eq $false) -Value (Safe-Value $androidSdkRoot) -Hint "Point ANDROID_SDK_ROOT to your Android SDK folder, usually %LOCALAPPDATA%\Android\Sdk."
Add-Check -Checks $checks -Name "sdkmanager" -Ok ($null -ne $sdkManager) -Value (Safe-Value $sdkManager) -Hint "Install Android SDK Command-line Tools from Android Studio > SDK Manager."
Add-Check -Checks $checks -Name "adb" -Ok ($null -ne $adbPath) -Value (Safe-Value $adbPath) -Hint "Install Android SDK Platform-Tools from Android Studio > SDK Manager."
Add-Check -Checks $checks -Name "android/local.properties" -Ok (Test-Path $localPropertiesPath) -Value ($(if ($localPropertiesContent) { ($localPropertiesContent.Trim() -replace "`r?`n", "; ") } else { "--" })) -Hint "Open the Android project once in Android Studio to generate local.properties automatically."

Write-Host ""
Write-Host "NetQuest+ Android Doctor" -ForegroundColor Cyan
Write-Host "Project: $projectRoot"
Write-Host ""

foreach ($check in $checks) {
  $color = if ($check.Status -eq "OK") { "Green" } else { "Yellow" }
  Write-Host ("[{0}] {1}" -f $check.Status, $check.Name) -ForegroundColor $color
  Write-Host ("  Value: {0}" -f $check.Value)

  if ($check.Status -ne "OK") {
    Write-Host ("  Hint : {0}" -f $check.Hint) -ForegroundColor DarkYellow
  }
}

$missingRequired = $checks | Where-Object {
  $_.Status -ne "OK" -and $_.Name -in @("gradlew.bat", "JAVA_HOME", "java", "ANDROID_SDK_ROOT")
}

Write-Host ""

if ($missingRequired.Count -gt 0) {
  Write-Host "Android build is not ready yet." -ForegroundColor Yellow
  Write-Host "Required items missing: $($missingRequired.Name -join ', ')" -ForegroundColor Yellow
  exit 1
}

Write-Host "Android build prerequisites look good." -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Green
Write-Host "  1. npm.cmd run build"
Write-Host "  2. npm.cmd run sync:mobile"
Write-Host "  3. android\gradlew.bat assembleDebug"
