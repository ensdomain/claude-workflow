# Run from the repo folder:  powershell -ExecutionPolicy Bypass -File install.ps1
$C = "$env:USERPROFILE\.claude"
New-Item -ItemType Directory -Force "$C\skills" | Out-Null
foreach ($f in "CLAUDE.md","settings.json") {
  if (Test-Path "$C\$f") { Copy-Item "$C\$f" "$C\$f.bak" -Force; Write-Host "Backed up existing $f to $f.bak" }
  Copy-Item "claude\$f" "$C\$f" -Force
}
foreach ($s in "reverse-video","style-short") {
  if (-not (Test-Path "$C\skills\$s")) { git clone "https://github.com/kelano86/$s" "$C\skills\$s" }
}
Write-Host "Done. Restart Claude Code."
