$ErrorActionPreference = 'Stop'
$baseDir = "C:\Users\acer\MY PROJECTS\Mirfashion"
$outDir = "$baseDir\frontend\out"
$zipPath = "$baseDir\frontend-new-layout.zip"

if (Test-Path $zipPath) { Remove-Item -Force $zipPath }

Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($outDir, $zipPath)

$sizeMB = [math]::Round((Get-Item $zipPath).Length / 1MB, 2)
Write-Output "Created: $zipPath"
Write-Output "Size: $sizeMB MB"
