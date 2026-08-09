$ErrorActionPreference = 'Stop'

$repositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$preferredWorkspaceRoot = 'C:\src\payload-mobile-consumer'
$workspaceRoot = if ($repositoryRoot -ne $preferredWorkspaceRoot -and (Test-Path $preferredWorkspaceRoot)) {
  $preferredWorkspaceRoot
} else {
  $repositoryRoot
}

$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCommand) {
  throw 'Node.js is not available on PATH. Install Node.js before running the Android E2E failure flow.'
}

$nodeExecutable = $nodeCommand.Source

if ($workspaceRoot -ne $repositoryRoot) {
  robocopy $repositoryRoot $workspaceRoot /E /XD '.git' 'android\build' 'android\.gradle' 'android\app\.cxx' 'node_modules\.cache' 'reports' /NFL /NDL /NJH /NJS /NP | Out-Null
  if ($LASTEXITCODE -gt 7) {
    throw "Failed to synchronize Android E2E workspace: $workspaceRoot"
  }
}

$reportsDirectory = Join-Path $repositoryRoot 'reports\maestro\android-unavailable-content'
$environmentFile = Join-Path $workspaceRoot '.env'
$failureEnvironmentFile = Join-Path $workspaceRoot 'maestro\.env.failure'
$environmentBackup = Join-Path $env:TEMP "mobile-restaurant-e2e-failure-$PID.env"
$failureServerLog = Join-Path $reportsDirectory 'failure-server.log'

if ($workspaceRoot -ne $repositoryRoot) {
  Copy-Item (Join-Path $repositoryRoot '.env') $environmentFile -Force
}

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

if (-not $env:ANDROID_HOME) {
  $env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
}
$env:Path = "$env:ANDROID_HOME\platform-tools;$env:Path"

if (-not (Get-Command maestro -ErrorAction SilentlyContinue)) {
  throw 'Maestro CLI is not available on PATH. Install it before running this command.'
}

if (-not (Test-Path $environmentFile)) {
  throw 'An untracked .env file is required before building the E2E failure variant.'
}

Copy-Item $environmentFile $environmentBackup -Force
$failureServer = $null

try {
  Copy-Item $failureEnvironmentFile $environmentFile -Force
  $failureServer = Start-Process -FilePath $nodeExecutable -ArgumentList (Join-Path $workspaceRoot 'scripts\e2e\failure-server.mjs') -RedirectStandardOutput $failureServerLog -PassThru

  Push-Location (Join-Path $workspaceRoot 'android')
  try {
    Remove-Item -Recurse -Force '.\app\.cxx' -ErrorAction SilentlyContinue
    & .\gradlew.bat app:installE2e
    if ($LASTEXITCODE -ne 0) { throw 'Failed to install the Android E2E failure build.' }
  } finally {
    Pop-Location
  }

  Push-Location $workspaceRoot
  try {
    & maestro test --format junit --output (Join-Path $reportsDirectory 'junit.xml') --debug-output $reportsDirectory 'maestro\android\unavailable-content.yaml'
    if ($LASTEXITCODE -ne 0) { throw 'Maestro unavailable-content flow failed.' }
  } finally {
    Pop-Location
  }
} finally {
  if ($failureServer) { Stop-Process -Id $failureServer.Id -Force -ErrorAction SilentlyContinue }
  if (Test-Path $environmentBackup) {
    Copy-Item $environmentBackup $environmentFile -Force
    Remove-Item $environmentBackup -Force
  }
}
