$ErrorActionPreference = 'Stop'

$repositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$preferredWorkspaceRoot = 'C:\src\payload-mobile-consumer'
$workspaceRoot = if ($repositoryRoot -ne $preferredWorkspaceRoot -and (Test-Path $preferredWorkspaceRoot)) {
  $preferredWorkspaceRoot
} else {
  $repositoryRoot
}

if ($workspaceRoot -ne $repositoryRoot) {
  robocopy $repositoryRoot $workspaceRoot /E /XD '.git' 'android\build' 'android\.gradle' 'android\app\.cxx' 'node_modules\.cache' 'reports' /NFL /NDL /NJH /NJS /NP | Out-Null
  if ($LASTEXITCODE -gt 7) {
    throw "Failed to synchronize Android E2E workspace: $workspaceRoot"
  }
  Copy-Item (Join-Path $repositoryRoot '.env') (Join-Path $workspaceRoot '.env') -Force
}

$reportsDirectory = Join-Path $repositoryRoot 'reports\maestro\android-live'
New-Item -ItemType Directory -Force -Path $reportsDirectory | Out-Null

$javaHome = Get-ChildItem 'C:\Program Files\Eclipse Adoptium' -Directory -ErrorAction SilentlyContinue |
  Where-Object Name -like 'jdk-17*' |
  Select-Object -First 1 -ExpandProperty FullName

if ($javaHome) {
  $env:JAVA_HOME = $javaHome
  $env:Path = "$env:JAVA_HOME\bin;$env:Path"
}

$maestroBin = 'C:\maestro\maestro\bin'
if (Test-Path $maestroBin) {
  $env:Path = "$maestroBin;$env:Path"
}

$env:ANDROID_HOME = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA\Android\Sdk" }
$env:Path = "$env:ANDROID_HOME\platform-tools;$env:Path"

if (-not (Get-Command maestro -ErrorAction SilentlyContinue)) {
  throw 'Maestro CLI is not available on PATH. Install it before running this command.'
}

Push-Location (Join-Path $workspaceRoot 'android')
try {
  Remove-Item -Recurse -Force '.\app\.cxx' -ErrorAction SilentlyContinue
  & .\gradlew.bat app:installE2e
  if ($LASTEXITCODE -ne 0) { throw 'Failed to install the Android E2E live build.' }
} finally {
  Pop-Location
}

Push-Location $workspaceRoot
try {
  & maestro test --format junit --output (Join-Path $reportsDirectory 'home-to-menu.junit.xml') --debug-output (Join-Path $reportsDirectory 'home-to-menu') 'maestro\android\home-to-menu.yaml'
  if ($LASTEXITCODE -ne 0) { throw 'Maestro Home-to-Menu flow failed.' }

  & maestro test --format junit --output (Join-Path $reportsDirectory 'privacy.junit.xml') --debug-output (Join-Path $reportsDirectory 'privacy') 'maestro\android\privacy.yaml'
  if ($LASTEXITCODE -ne 0) { throw 'Maestro Privacy flow failed.' }
} finally {
  Pop-Location
}
