$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

$base = "C:\Users\acer\MY PROJECTS\Mirfashion"

# 1. Frontend Zip
$frontendOut = "$base\frontend\out"
$frontendZip = "$base\frontend.zip"
$frontendCpanelZip = "$base\mirfashion_frontend_cpanel.zip"

if (Test-Path $frontendZip) { Remove-Item -Force $frontendZip }
if (Test-Path $frontendCpanelZip) { Remove-Item -Force $frontendCpanelZip }

Write-Output "Zipping Frontend from $frontendOut ..."
[System.IO.Compression.ZipFile]::CreateFromDirectory($frontendOut, $frontendZip)
Copy-Item $frontendZip $frontendCpanelZip
$fSize = [math]::Round((Get-Item $frontendZip).Length / 1MB, 2)
Write-Output "Frontend Zip created: $frontendZip ($fSize MB)"

# 2. Backend Zip
$backendDir = "$base\backend"
$backendZip = "$base\backend.zip"
$backendCpanelZip = "$base\mirfashion_backend_cpanel.zip"

if (Test-Path $backendZip) { Remove-Item -Force $backendZip }
if (Test-Path $backendCpanelZip) { Remove-Item -Force $backendCpanelZip }

Write-Output "Zipping Backend from $backendDir ..."
[System.IO.Compression.ZipFile]::CreateFromDirectory($backendDir, $backendZip)
Copy-Item $backendZip $backendCpanelZip
$bSize = [math]::Round((Get-Item $backendZip).Length / 1MB, 2)
Write-Output "Backend Zip created: $backendZip ($bSize MB)"
