# Finalize the TypeScript migration.
#   1) Deletes the temporary re-export shims (their real code already lives in .ts/.tsx)
#   2) Renames every remaining src/**/*.jsx  ->  .tsx
#   3) Strips relative-import extensions so imports resolve to the .ts/.tsx files
#   4) Points index.html at /src/main.tsx
#
# Run from the project root (commit first so you can review the diff):
#   powershell -ExecutionPolicy Bypass -File .\finalize-ts-migration.ps1

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$src  = Join-Path $root 'src'

Write-Host '== 1) Removing temporary shims (real code is already in .ts/.tsx) ==' -ForegroundColor Cyan
foreach ($shim in @('lib\api.js', 'lib\queries.js', 'lib\cart.jsx', 'lib\orders.jsx')) {
    $p = Join-Path $src $shim
    if (Test-Path $p) { Remove-Item -LiteralPath $p -Force; Write-Host "  removed src\$shim" }
}

Write-Host '== 2) Renaming remaining *.jsx -> *.tsx ==' -ForegroundColor Cyan
Get-ChildItem -Path $src -Recurse -Filter *.jsx | ForEach-Object {
    $target = [System.IO.Path]::ChangeExtension($_.FullName, '.tsx')
    Write-Host ("  {0} -> {1}" -f $_.Name, (Split-Path $target -Leaf))
    Move-Item -LiteralPath $_.FullName -Destination $target -Force
}

Write-Host '== 3) Stripping relative-import extensions ==' -ForegroundColor Cyan
Get-ChildItem -Path $src -Recurse -Include *.ts, *.tsx | ForEach-Object {
    $text = Get-Content -LiteralPath $_.FullName -Raw
    $new  = [regex]::Replace($text, "(from\s+['""])(\.{1,2}/[^'""]+?)\.(jsx|js|tsx|ts)(['""])", '$1$2$4')
    if ($new -ne $text) {
        Set-Content -LiteralPath $_.FullName -Value $new -NoNewline -Encoding utf8
        Write-Host ("  fixed imports in {0}" -f $_.Name)
    }
}

Write-Host '== 4) Updating index.html entry ==' -ForegroundColor Cyan
$index = Join-Path $root 'index.html'
if (Test-Path $index) {
    $html = Get-Content -LiteralPath $index -Raw
    $new  = $html -replace '/src/main\.jsx', '/src/main.tsx'
    if ($new -ne $html) { Set-Content -LiteralPath $index -Value $new -NoNewline -Encoding utf8; Write-Host '  index.html -> /src/main.tsx' }
}

Write-Host ''
Write-Host 'Done. Next:  npm install  ;  npm run typecheck' -ForegroundColor Yellow
Write-Host '(The dev server will hot-reload. Tell Claude to fix any type errors that typecheck reports.)' -ForegroundColor Yellow
