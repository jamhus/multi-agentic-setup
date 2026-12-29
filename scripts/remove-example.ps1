<#
.SYNOPSIS
    Removes the Books example slice: its folders, its tests, its plan and every line marked "example:books".

.EXAMPLE
    .\scripts\remove-example.ps1 -DryRun
    .\scripts\remove-example.ps1

.NOTES
    Works before and after rename.ps1. Nothing is changed if a file or marker is missing.
    Build afterwards to regenerate the client types. The script removes itself when it is done.
#>
param([switch]$DryRun)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$marker = 'example:books'

$tests = @(Get-ChildItem -Path (Join-Path $root 'tests') -Directory -Filter '*.Api.Tests')
if ($tests.Count -ne 1) { throw "Expected exactly one tests/*.Api.Tests folder, found $($tests.Count)." }

$toDelete = @(
    'api/Features/Books'
    'api/Models/Book.cs'
    'api/Models/BookGenre.cs'
    "tests/$($tests[0].Name)/Features/Books"
    'client/src/api/books.ts'
    'client/src/api/books.test.ts'
    'client/src/pages/books'
    'docs/plans/001-books-example.md'
    'scripts/remove-example.ps1'
)
$toEdit = @('api/Program.cs', 'client/src/App.tsx', 'README.md')

# 1. Check everything first, so the example is never half removed.
foreach ($path in $toDelete) {
    if (-not (Test-Path (Join-Path $root $path))) { throw "$path not found. Nothing was changed." }
}
foreach ($path in $toEdit) {
    if (-not (Select-String -Path (Join-Path $root $path) -Pattern $marker -SimpleMatch -Quiet)) {
        throw "No '$marker' line in $path. Nothing was changed."
    }
}

# 2. Remove the marked lines. Line endings and encoding (UTF-8 without BOM) are kept.
foreach ($path in $toEdit) {
    Write-Host "  edit   $path"
    if (-not $DryRun) {
        $file = Join-Path $root $path
        $text = [System.IO.File]::ReadAllText($file)
        $text = [regex]::Replace($text, "(?m)^.*$([regex]::Escape($marker)).*(\r?\n|\z)", '')
        [System.IO.File]::WriteAllText($file, $text, (New-Object System.Text.UTF8Encoding($false)))
    }
}

# 3. Delete the files.
foreach ($path in $toDelete) {
    Write-Host "  remove $path"
    if (-not $DryRun) { Remove-Item -Path (Join-Path $root $path) -Recurse -Force }
}

if ($DryRun) { Write-Host 'Dry run: nothing was changed.'; return }
Write-Host ''
Write-Host 'Done. Build the solution to regenerate the client types.'
