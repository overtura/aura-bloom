#Requires -Version 5.1
$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..")).Path
. (Join-Path $PSScriptRoot "lib\cadence.ps1")

$expected = @("normal", "normal", "normal", "normal", "major", "normal", "normal", "normal", "normal", "major")
for ($count = 0; $count -lt $expected.Count; $count += 1) {
  $actual = Get-NextChangeScale -MergedSelfImprovementCount $count
  if ($actual -ne $expected[$count]) { throw "Unexpected scale for merged count ${count}: $actual" }
}
if ((Get-NextChangeScale -MergedSelfImprovementCount 4) -ne "major") {
  throw "An unmerged major attempt must keep the major slot."
}

$normal = Get-Content -LiteralPath (Join-Path $ProjectRoot "maintainer-bot\profiles\normal.json") -Raw -Encoding utf8 | ConvertFrom-Json
$major = Get-Content -LiteralPath (Join-Path $ProjectRoot "maintainer-bot\profiles\major.json") -Raw -Encoding utf8 | ConvertFrom-Json
if ($normal.changeScale -ne "normal" -or $normal.maxFiles -ne 12 -or $normal.maxLines -ne 450) {
  throw "Normal profile is invalid."
}
if ($major.changeScale -ne "major" -or $major.maxFiles -ne 28 -or $major.maxLines -ne 2200) {
  throw "Major profile is invalid."
}
if (-not $normal.autoMerge -or -not $major.autoMerge) { throw "Profiles must request gated auto merge." }

Write-Host "self-improvement tests passed"
