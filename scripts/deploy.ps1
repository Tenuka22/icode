param(
  [string]$Tag = ""
)
$ErrorActionPreference = "Stop"
if (-not $Tag) { throw "Usage: scripts/deploy.ps1 -Tag vX.Y.Z" }
git tag $Tag
git push origin $Tag
Write-Host "Pushed tag $Tag. GitHub Actions will build the release."
