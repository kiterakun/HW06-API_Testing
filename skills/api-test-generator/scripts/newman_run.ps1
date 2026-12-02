# Chạy Newman với collection + environment và xuất HTML report.
# Usage: .\newman_run.ps1 -StudentId 25127001 -Collection ..\05-postman\EShop_API_Tests.postman_collection.json
param(
    [string]$StudentId = "25127001",
    [string]$Collection = "..\05-postman\EShop_API_Tests.postman_collection.json",
    [string]$Environment = "..\05-postman\EShop_Environment.postman_environment.json",
    [string]$Report = ".\NewmanReport.html",
    [string]$DataFile = ""
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command newman -ErrorAction SilentlyContinue)) {
    Write-Host "Chua co newman. Cai dat: npm i -g newman newman-reporter-htmlextra" -ForegroundColor Red
    exit 1
}

$args = @(
    "run", $Collection,
    "-e", $Environment,
    "--env-var", "studentId=$StudentId",
    "--reporters", "cli,htmlextra",
    "--reporter-htmlextra-export", $Report
)

if ($DataFile -ne "") {
    $args += @("-d", $DataFile)
}

Write-Host "Dang chay Newman voi X-Student-Id = $StudentId" -ForegroundColor Green
& newman @args
$code = $LASTEXITCODE
Write-Host "Newman exit code: $code"
Write-Host "HTML report: $Report"
exit $code
