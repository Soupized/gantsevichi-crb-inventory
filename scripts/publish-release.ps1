param(
  [string]$Version = '1.5.0',
  [string]$Runtime = 'win-x64'
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$clientDir = Join-Path $root 'client'
$project = Join-Path $root 'server\LibraryInventory.Api.csproj'
$releaseDir = Join-Path $root 'release'
$publishDir = Join-Path $releaseDir "LibraryInventory-$Version-$Runtime"
$zipPath = Join-Path $releaseDir "LibraryInventory-$Version-$Runtime.zip"
$readme = Join-Path $PSScriptRoot 'release-readme.txt'

if (Test-Path -LiteralPath $publishDir) { Remove-Item -LiteralPath $publishDir -Recurse -Force }
New-Item -ItemType Directory -Path $publishDir -Force | Out-Null

$npmCommand = Get-Command npm.cmd -ErrorAction SilentlyContinue
if ($npmCommand) {
  $npm = $npmCommand.Source
} else {
  $npm = Join-Path $env:ProgramFiles 'nodejs\npm.cmd'
}
if (-not (Test-Path -LiteralPath $npm)) { throw 'npm.cmd not found.' }

if (-not (Test-Path -LiteralPath (Join-Path $clientDir 'node_modules'))) {
  & $npm --prefix $clientDir install
  if ($LASTEXITCODE -ne 0) { throw 'npm install failed.' }
}

& $npm --prefix $clientDir run build
if ($LASTEXITCODE -ne 0) { throw 'npm build failed.' }

$dotnet = Join-Path $env:USERPROFILE '.dotnet\dotnet.exe'
if (-not (Test-Path -LiteralPath $dotnet)) { $dotnet = 'dotnet' }

& $dotnet publish $project -c Release -r $Runtime --self-contained true -p:PublishSingleFile=true -p:PublishTrimmed=false -p:DebugType=none -p:AssemblyName=LibraryInventory -p:Version=$Version -o $publishDir --nologo
if ($LASTEXITCODE -ne 0) { throw 'dotnet publish failed.' }

Copy-Item -LiteralPath $readme -Destination (Join-Path $publishDir 'README.txt') -Force

if (Test-Path -LiteralPath $zipPath) { Remove-Item -LiteralPath $zipPath -Force }
Compress-Archive -Path (Join-Path $publishDir '*') -DestinationPath $zipPath -CompressionLevel Optimal

"zip=$zipPath"
"size=$((Get-Item -LiteralPath $zipPath).Length)"
"exe=$(Join-Path $publishDir 'LibraryInventory.exe')"
