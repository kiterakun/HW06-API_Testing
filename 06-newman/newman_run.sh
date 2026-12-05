#!/usr/bin/env bash
# Chay Newman voi collection + environment, xuat HTML report.
# Usage:
#   bash newman_run.sh
#   bash newman_run.sh 23120341 ../05-postman/EShop_API_Tests.postman_collection.json
set -euo pipefail

STUDENT_ID="${1:-23120341}"
COLLECTION="${2:-../05-postman/EShop_API_Tests.postman_collection.json}"
ENVIRONMENT="${3:-../05-postman/EShop_Environment.postman_environment.json}"
REPORT="${4:-./NewmanReport.html}"
FOLDER="${5:-}"
DATA_FILE="${6:-}"

if ! command -v newman >/dev/null 2>&1; then
  echo "Chua co newman. Cai dat: npm i -g newman newman-reporter-htmlextra" >&2
  exit 1
fi

args=(run "$COLLECTION" -e "$ENVIRONMENT" --env-var "studentId=$STUDENT_ID" \
      --delay 150 --reporters cli,htmlextra --reporter-htmlextra-export "$REPORT")

if [ -n "$FOLDER" ]; then args+=(--folder "$FOLDER"); fi
if [ -n "$DATA_FILE" ]; then args+=(-d "$DATA_FILE"); fi

echo "Dang chay Newman voi X-Student-Id = $STUDENT_ID"
newman "${args[@]}"
echo "HTML report: $REPORT"
