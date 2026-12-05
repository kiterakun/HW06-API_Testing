# Chay Newman voi collection + environment, xuat HTML report.
# Usage:
#   .\newman_run.ps1
#   .\newman_run.ps1 -StudentId 23120341 -Folder "products — FR-05 Danh sách & tìm kiếm sản phẩm"
#   .\newman_run.ps1 -DataFile ..\03-test-cases\data.csv
param(
    [string]$StudentId = "23120341",
    [string]$Collection = "..\05-postman\EShop_API_Tests.postman_collection.json",
    [string]$Environment = "..\05-postman\EShop_Environment.postman_environment.json",
    [string]$Report = ".\NewmanReport.html",
    [string]$Folder = "",
    [string]$DataFile = "",
    [int]$Delay = 150
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command newman -ErrorAction SilentlyContinue)) {
    Write-Host "Chua co newman. Cai dat: npm i -g newman newman-reporter-htmlextra" -ForegroundColor Red
    exit 1
}

$newmanArgs = @(
    "run", $Collection,
    "-e", $Environment,
    "--env-var", "studentId=$StudentId",
    "--delay", "$Delay",
    "--reporters", "cli,htmlextra",
    "--reporter-htmlextra-export", $Report
)

if ($Folder -ne "") { $newmanArgs += @("--folder", $Folder) }
if ($DataFile -ne "") { $newmanArgs += @("-d", $DataFile) }

Write-Host "Dang chay Newman voi X-Student-Id = $StudentId" -ForegroundColor Green
& newman @newmanArgs
$code = $LASTEXITCODE
Write-Host "Newman exit code: $code"
Write-Host "HTML report: $Report"
exit $code
