# Hướng dẫn tích hợp CI/CD

Dùng ở bước B5. Skill sinh file cấu hình + template báo cáo; người dùng tự commit và chụp screenshot 2 lần chạy.

---

## 1. GitHub Actions workflow mẫu

Đường dẫn: `.github/workflows/api-tests.yml`

```yaml
name: API Tests (Newman)

on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:

jobs:
  api-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Cài đặt Newman & reporter
        run: npm i -g newman newman-reporter-htmlextra

      - name: Khởi chạy backend EShop
        working-directory: ./eshop-sut/backend
        run: |
          npm install
          node database.js
          node server.js &
          sleep 5

      - name: Chạy API tests
        run: |
          newman run tests/05-postman/EShop_API_Tests.postman_collection.json \
            -e tests/05-postman/EShop_Environment.postman_environment.json \
            --env-var "studentId=${{ secrets.STUDENT_ID }}" \
            --reporters cli,htmlextra \
            --reporter-htmlextra-export newman/NewmanReport.html

      - name: Upload report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: newman-report
          path: newman/NewmanReport.html
```

**Biến:** `STUDENT_ID` nên để trong GitHub Secrets, không hard-code trong collection.

---

## 2. Hai sample commit bắt buộc (HW §6)

| Commit | Mục đích | Kết quả pipeline |
|---|---|---|
| `feat: add API tests for login, checkout, admin order status` | Sample 1 — tất cả case PASS | ✅ Green |
| `test: deliberately break expected status for one case` | Sample 2 — 1 case FAIL | ❌ Red |

Với sample 2, chỉ đổi **1 expectation** (ví dụ expected `200` → `201`) trong `cases.json`, regenerate collection, commit. Sau khi chụp evidence thì revert.

---

## 3. Báo cáo CI/CD (`CI_CD_REPORT.md`)

Điền theo `templates/ci-cd-report-template.md`. Phải có:
1. **Pipeline config** — giải thích từng step trong YAML.
2. **Run 1 (all passing)** — link commit, link workflow run, screenshot summary (số request/pass/fail), hostname trong output.
3. **Run 2 (one failing)** — link commit, link workflow run, screenshot case fail + thông báo lỗi.
4. **Kết luận** — pipeline_DEV đang hoạt động, phát hiện được regression.

---

## 4. Lưu ý

- Không tự tạo commit (HW yêu cầu git commit log do người dùng thực hiện). Skill chỉ sinh file `09-git-log/commit-log.txt` dạng hướng dẫn.
- Không tự fabricate screenshot/link — TAs kiểm tra.
- Nếu SUT không chạy được trên runner (SQLite path), thêm step seed DB như workflow mẫu.
- Với Karate/RestAssured: dùng JUnit + Maven/Gradle thay Newman, nhưng vẫn giữ 2 sample run.
