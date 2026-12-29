<#
.SYNOPSIS
    Renames the project (solution, API project, namespaces and client names) after creating a repo from this template.

.EXAMPLE
    .\scripts\rename.ps1 -Name Tvattstuga
    .\scripts\rename.ps1 -Name Tvattstuga -DryRun

.NOTES
    The current name is read from api/<Name>.Api.csproj, so the script can be run again later.
    Close Visual Studio and stop the API and client before running it. Rebuild afterwards.
#>
param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[A-Z][A-Za-z0-9]*$')]
    [string]$Name,

    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

$csproj = @(Get-ChildItem -Path (Join-Path $root 'api') -Filter '*.Api.csproj' -File)
if ($csproj.Count -ne 1) { throw "Expected exactly one api/*.Api.csproj, found $($csproj.Count)." }
$oldName = $csproj[0].BaseName -replace '\.Api$', ''

if ($oldName -ceq $Name) { Write-Host "The project is already named '$Name'."; return }

$oldLower = $oldName.ToLowerInvariant()
$newLower = $Name.ToLowerInvariant()
Write-Host "Renaming '$oldName' -> '$Name'$(if ($DryRun) { ' (dry run)' })"

# 1. File contents. Generated files, dependencies and build output are skipped.
$excludedDirs = @('node_modules', 'bin', 'obj', 'dist', '.vs', '.git', '.vite')
$extensions = @('.cs', '.csproj', '.sln', '.json', '.ts', '.tsx', '.mjs', '.js', '.html', '.md', '.sh', '.ps1', '.yml', '.yaml')
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$utf8Bom = New-Object System.Text.UTF8Encoding($true)

$files = Get-ChildItem -Path $root -Recurse -File | Where-Object {
    $relative = $_.FullName.Substring($root.Length + 1)
    $parts = $relative -split '[\\/]'
    ($extensions -contains $_.Extension.ToLowerInvariant()) -and
    -not ($parts | Where-Object { $excludedDirs -contains $_ }) -and
    (@('schema.d.ts', 'paths.d.ts') -notcontains $_.Name)
}

foreach ($file in $files) {
    $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
    $hasBom = $bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF
    $text = $utf8NoBom.GetString($bytes, $(if ($hasBom) { 3 } else { 0 }), $bytes.Length - $(if ($hasBom) { 3 } else { 0 }))

    $updated = $text.Replace($oldName, $Name).Replace($oldLower, $newLower)
    if ($updated -cne $text) {
        Write-Host "  edit   $($file.FullName.Substring($root.Length + 1))"
        if (-not $DryRun) {
            [System.IO.File]::WriteAllText($file.FullName, $updated, $(if ($hasBom) { $utf8Bom } else { $utf8NoBom }))
        }
    }
}

# 2. Build output still carries the old assembly name.
$buildDirs = @(Get-ChildItem -Path (Join-Path $root 'api'), (Join-Path $root 'tests') -Directory -Recurse -ErrorAction SilentlyContinue |
    Where-Object { @('bin', 'obj') -contains $_.Name -and $_.FullName -notmatch '[\\/]node_modules[\\/]' })
foreach ($dir in $buildDirs) {
    if (Test-Path $dir.FullName) {
        Write-Host "  remove $($dir.FullName.Substring($root.Length + 1))"
        if (-not $DryRun) { Remove-Item -Path $dir.FullName -Recurse -Force }
    }
}

# 3. File and folder names containing the old name (e.g. the .sln, api/<Name>.Api.csproj,
#    tests/<Name>.Api.Tests/). Deepest paths first so parent folders are renamed last.
$toRename = Get-ChildItem -Path $root -Recurse | Where-Object {
    $relative = $_.FullName.Substring($root.Length + 1)
    $parts = $relative -split '[\\/]'
    $_.Name.Contains($oldName) -and
    -not ($parts | Where-Object { $excludedDirs -contains $_ })
} | Sort-Object { $_.FullName.Length } -Descending
foreach ($item in $toRename) {
    $newItemName = $item.Name.Replace($oldName, $Name)
    Write-Host "  rename $($item.FullName.Substring($root.Length + 1)) -> $newItemName"
    if (-not $DryRun) { Rename-Item -Path $item.FullName -NewName $newItemName }
}

if ($DryRun) { Write-Host 'Dry run: nothing was changed.'; return }
Write-Host ''
Write-Host "Done. Open $Name.sln and build to regenerate client types."
