#!/usr/bin/env bash
# Chạy Newman với collection + environment và xuất HTML report.
# Usage: bash newman_run.sh 25127001 ../05-postman/EShop_API_Tests.postman_collection.json
set -euo pipefail

STUDENT_ID="${1:-25127001}"
COLLECTION="${2:-../05-postman/EShop_API_Tests.postman_collection.json}"
ENVIRONMENT="${3:-../05-postman/EShop_Environment.postman_environment.json}"
REPORT="${4:-./NewmanReport.html}"
DATA_FILE="${5:-}"

if ! command -v newman >/dev/null 2>&1; then
  echo "Chua co newman. Cai dat: npm i -g newman newman-reporter-htmlextra" >&2
  exit 1
fi

args=(run "$COLLECTION" -e "$ENVIRONMENT" --env-var "studentId=$STUDENT_ID" \
      --reporters cli,htmlextra --reporter-htmlextra-export "$REPORT")

if [ -n "$DATA_FILE" ]; then
  args+=(-d "$DATA_FILE")
fi

echo "Dang chay Newman voi X-Student-Id = $STUDENT_ID"
newman "${args[@]}"
echo "HTML report: $REPORT"
