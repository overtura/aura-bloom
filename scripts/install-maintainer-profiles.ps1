#Requires -Version 5.1
[CmdletBinding()]
param([string]$BotHome = "")

$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..")).Path

function Resolve-BotHome {
  $candidates = @(
    $BotHome,
    $env:SELF_IMPROVING_BOT_HOME,
    (Join-Path $ProjectRoot "..\self-improving-maintainer-bot"),
    (Join-Path $ProjectRoot "..\..\self-improving-maintainer-bot")
  )
  foreach ($candidate in $candidates) {
    if ($candidate -and (Test-Path -LiteralPath (Join-Path $candidate "scripts\auto-improve-target-once.ps1") -PathType Leaf)) {
      return (Resolve-Path -LiteralPath $candidate).Path
    }
  }
  $clonePath = Join-Path (Split-Path -Parent $ProjectRoot) "self-improving-maintainer-bot"
  if (Test-Path -LiteralPath $clonePath) {
    throw "Central bot path exists but is incomplete: $clonePath"
  }
  gh repo clone okorion/self-improving-maintainer-bot $clonePath | Out-Host
  if ($LASTEXITCODE -ne 0) { throw "Failed to clone the central maintainer bot." }
  return (Resolve-Path -LiteralPath $clonePath).Path
}

$resolvedBotHome = Resolve-BotHome
$scaleModule = Join-Path $resolvedBotHome "scripts\lib\profile-goal.ps1"
if (-not (Test-Path -LiteralPath $scaleModule -PathType Leaf)) {
  throw "Central bot does not support changeScale yet. Update okorion/self-improving-maintainer-bot."
}
$destination = Join-Path $resolvedBotHome "profiles\overtura"
New-Item -ItemType Directory -Force -Path $destination | Out-Null
Copy-Item -LiteralPath (Join-Path $ProjectRoot "maintainer-bot\profiles\normal.json") -Destination (Join-Path $destination "aura-bloom-normal.json") -Force
Copy-Item -LiteralPath (Join-Path $ProjectRoot "maintainer-bot\profiles\major.json") -Destination (Join-Path $destination "aura-bloom-major.json") -Force
Write-Output $resolvedBotHome
