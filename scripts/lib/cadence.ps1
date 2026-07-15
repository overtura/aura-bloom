function Get-NextChangeScale {
  param([int]$MergedSelfImprovementCount)
  if ($MergedSelfImprovementCount -lt 0) { throw "Merged count cannot be negative." }
  if (($MergedSelfImprovementCount % 5) -eq 4) { return "major" }
  return "normal"
}
