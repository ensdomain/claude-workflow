# Run from the repo folder:  powershell -ExecutionPolicy Bypass -File install.ps1
$C = "$env:USERPROFILE\.claude"
New-Item -ItemType Directory -Force "$C\skills" | Out-Null
foreach ($f in "CLAUDE.md","settings.json") {
  if (Test-Path "$C\$f") { Copy-Item "$C\$f" "$C\$f.bak" -Force; Write-Host "Backed up existing $f to $f.bak" }
  Copy-Item "claude\$f" "$C\$f" -Force
}
# reverse-video: original skill. style-short: OUR enhanced version from this repo (BornRich engine, production playbook)
if (-not (Test-Path "$C\skills\reverse-video")) { git clone "https://github.com/kelano86/reverse-video" "$C\skills\reverse-video" }
$ss = "$C\skills\style-short"
if (Test-Path $ss) {
  # back up OUTSIDE skills\, or Claude Code would load the old copy as a second style-short
  $bak = "$C\skill-backups\style-short-" + (Get-Date -Format yyyyMMddHHmmss)
  New-Item -ItemType Directory -Force "$C\skill-backups" | Out-Null; Move-Item $ss $bak; Write-Host "Old style-short moved to $bak"
}
Copy-Item -Recurse "skills\style-short" $ss

# Starter memory: copy into the memory folder of each project folder she works in
$proj = Read-Host "Your main work folder for Claude (e.g. D:\Projects), or press Enter to skip"
if ($proj) {
  $full = (Resolve-Path $proj -ErrorAction Stop).Path.TrimEnd('\')
  $name = ($full.Substring(0,1).ToLower() + $full.Substring(1)) -replace '[:\\/ ]','-'
  $mem = "$C\projects\$name\memory"
  New-Item -ItemType Directory -Force $mem | Out-Null
  foreach ($f in Get-ChildItem "memory-starter\*.md") {
    if ($f.Name -eq "MEMORY.md" -and (Test-Path "$mem\MEMORY.md")) {
      $have = @(Get-Content "$mem\MEMORY.md")
      $new = @(Get-Content $f.FullName | Where-Object { $have -notcontains $_ })
      if ($new.Count) { Add-Content "$mem\MEMORY.md" $new }
    } elseif (-not (Test-Path "$mem\$($f.Name)")) { Copy-Item $f.FullName $mem }
  }
  Write-Host "Starter memory installed in $mem"
}
Write-Host "Done. Restart Claude Code."
