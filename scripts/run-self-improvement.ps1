#Requires -Version 5.1
[CmdletBinding()]
param(
  [ValidateSet("normal", "major")]
  [string]$Scale = "",
  [switch]$DryRun,
  [switch]$AllowLocalPublisherAuth
)

$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..")).Path
$Repository = "overtura/aura-bloom"
$BranchPrefix = "codex/aura-bloom-improve"
$PowerShellHost = if ($PSVersionTable.PSEdition -eq "Core") { "pwsh" } else { "powershell.exe" }
. (Join-Path $PSScriptRoot "lib\cadence.ps1")

function Get-MergedSelfImprovementCount {
  $json = gh pr list --repo $Repository --state merged --limit 200 --json headRefName,mergedAt
  if ($LASTEXITCODE -ne 0) { throw "Failed to query merged pull requests from GitHub." }
  $items = @($json | ConvertFrom-Json)
  return @($items | Where-Object { $_.headRefName -like "$BranchPrefix*" }).Count
}

$botOutput = @(& $PowerShellHost -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "install-maintainer-profiles.ps1"))
if ($LASTEXITCODE -ne 0) { throw "Failed to install maintainer profiles." }
$BotHome = [string]($botOutput | Select-Object -Last 1)
$mergedBefore = Get-MergedSelfImprovementCount
$selectedScale = if ($Scale) { $Scale } else { Get-NextChangeScale -MergedSelfImprovementCount $mergedBefore }
$profileName = "aura-bloom-$selectedScale"
$profilePath = Join-Path $BotHome "profiles\overtura\$profileName.json"
$profile = Get-Content -LiteralPath $profilePath -Raw -Encoding utf8 | ConvertFrom-Json

Write-Host "Selected slot: $selectedScale"
Write-Host "Merged self-improvement PRs: $mergedBefore"
Write-Host "Profile: $profileName"
Write-Host "Budget: maxFiles=$($profile.maxFiles) maxLines=$($profile.maxLines)"
Write-Host "Auto merge requested: $(-not $DryRun.IsPresent)"

$arguments = @(
  "-NoProfile", "-ExecutionPolicy", "Bypass",
  "-File", (Join-Path $BotHome "scripts\auto-improve-target-once.ps1"),
  "-Profile", $profileName,
  "-Scope", "mixed",
  "-ImprovementKind", ([string]$profile.improvementKind),
  "-BranchPrefix", "$BranchPrefix/$selectedScale"
)
if ($DryRun) { $arguments += "-DryRun" } else { $arguments += "-AutoMerge" }
if ($AllowLocalPublisherAuth) { $arguments += "-AllowLocalPublisherAuth" }

& $PowerShellHost @arguments
if ($LASTEXITCODE -ne 0) { throw "Central self-improvement loop failed with exit code $LASTEXITCODE." }

$mergedAfter = Get-MergedSelfImprovementCount
$nextScale = Get-NextChangeScale -MergedSelfImprovementCount $mergedAfter
Write-Host "Merged self-improvement PRs after run: $mergedAfter"
Write-Host "Next cadence slot: $nextScale"
