$ErrorActionPreference = "Stop"

function Resolve-AndroidStudioJbrPath {
  $candidates = @()

  if (-not [string]::IsNullOrWhiteSpace($env:JAVA_HOME)) {
    $candidates += $env:JAVA_HOME
  }

  $candidates += "C:\Program Files\Android\Android Studio\jbr"

  foreach ($candidate in $candidates) {
    if (-not [string]::IsNullOrWhiteSpace($candidate) -and (Test-Path (Join-Path $candidate "bin\java.exe"))) {
      return $candidate
    }
  }

  return $null
}

function Resolve-AndroidSdkPath {
  $candidates = @()

  if (-not [string]::IsNullOrWhiteSpace($env:ANDROID_SDK_ROOT)) {
    $candidates += $env:ANDROID_SDK_ROOT
  }

  if (-not [string]::IsNullOrWhiteSpace($env:ANDROID_HOME)) {
    $candidates += $env:ANDROID_HOME
  }

  if (-not [string]::IsNullOrWhiteSpace($env:LOCALAPPDATA)) {
    $candidates += (Join-Path $env:LOCALAPPDATA "Android\Sdk")
  }

  foreach ($candidate in $candidates) {
    if (-not [string]::IsNullOrWhiteSpace($candidate) -and (Test-Path $candidate)) {
      return $candidate
    }
  }

  return $null
}

function Resolve-JavaExePath {
  $javaCommand = Get-Command java -ErrorAction SilentlyContinue

  if ($javaCommand) {
    return $javaCommand.Source
  }

  $jbrPath = Resolve-AndroidStudioJbrPath

  if ($jbrPath) {
    return (Join-Path $jbrPath "bin\java.exe")
  }

  return $null
}

function Resolve-SdkManagerPath {
  $sdkRoot = Resolve-AndroidSdkPath

  if (-not $sdkRoot) {
    return $null
  }

  $candidates = @(
    (Join-Path $sdkRoot "cmdline-tools\latest\bin\sdkmanager.bat"),
    (Join-Path $sdkRoot "cmdline-tools\bin\sdkmanager.bat"),
    (Join-Path $sdkRoot "tools\bin\sdkmanager.bat")
  )

  foreach ($candidate in $candidates) {
    if (Test-Path $candidate) {
      return $candidate
    }
  }

  return $null
}

function Resolve-AdbPath {
  $sdkRoot = Resolve-AndroidSdkPath

  if (-not $sdkRoot) {
    return $null
  }

  $candidate = Join-Path $sdkRoot "platform-tools\adb.exe"

  if (Test-Path $candidate) {
    return $candidate
  }

  return $null
}

function Apply-AndroidEnvironmentDefaults {
  $jbrPath = Resolve-AndroidStudioJbrPath
  $sdkRoot = Resolve-AndroidSdkPath

  if ($jbrPath -and [string]::IsNullOrWhiteSpace($env:JAVA_HOME)) {
    $env:JAVA_HOME = $jbrPath
  }

  if ($sdkRoot -and [string]::IsNullOrWhiteSpace($env:ANDROID_SDK_ROOT)) {
    $env:ANDROID_SDK_ROOT = $sdkRoot
  }

  if ($sdkRoot -and [string]::IsNullOrWhiteSpace($env:ANDROID_HOME)) {
    $env:ANDROID_HOME = $sdkRoot
  }

  $pathEntries = @()

  if ($jbrPath) {
    $pathEntries += (Join-Path $jbrPath "bin")
  }

  if ($sdkRoot) {
    $pathEntries += (Join-Path $sdkRoot "platform-tools")
    $pathEntries += (Join-Path $sdkRoot "cmdline-tools\latest\bin")
  }

  $existingPath = @()

  if (-not [string]::IsNullOrWhiteSpace($env:PATH)) {
    $existingPath = $env:PATH -split ";"
  }

  foreach ($entry in [System.Linq.Enumerable]::Reverse([string[]]$pathEntries)) {
    if (-not [string]::IsNullOrWhiteSpace($entry) -and (Test-Path $entry) -and -not ($existingPath -contains $entry)) {
      $env:PATH = "$entry;$env:PATH"
      $existingPath = $env:PATH -split ";"
    }
  }
}
