$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$ExtensionDir = Join-Path $ProjectRoot "extension"
$ManifestPath = Join-Path $ExtensionDir "manifest.json"
$DistDir = Join-Path $ProjectRoot "dist"

if (!(Test-Path $ManifestPath)) {
  throw "Could not find extension manifest at $ManifestPath"
}

$Manifest = Get-Content $ManifestPath -Raw | ConvertFrom-Json
$ZipPath = Join-Path $DistDir ("cf-quick-submit-" + $Manifest.version + ".zip")

New-Item -ItemType Directory -Force -Path $DistDir | Out-Null

if (Test-Path $ZipPath) {
  Remove-Item -LiteralPath $ZipPath
}

Compress-Archive -Path (Join-Path $ExtensionDir "*") -DestinationPath $ZipPath -Force

Write-Host "Created $ZipPath"
