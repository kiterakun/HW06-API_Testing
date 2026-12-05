# Execute Report — HW06 API Testing (23120341)

> Kết quả **chạy thật** trên SUT `eshop-sut` tại `http://127.0.0.1:3000`, ngày 2026-12-05.
> Không fabricate: mọi số liệu lấy từ file JSON/HTML do Newman 6.2.3 sinh ra.

## 1. Môi trường & lệnh chạy

| Thông tin | Giá trị |
|---|---|
| Runner | Newman `6.2.3` + `newman-reporter-htmlextra@1.23.1` |
| Node | v24.10.0 (local), v20 (GitHub Actions) |
| SUT | `ttbhanh/eshop-sut/backend`, `node database.js` → `node server.js` |
| Hostname trong report | `http://127.0.0.1:3000` (đạt HW §11) |
| Student ID | `23120341` — gắn qua collection pre-request script |
| Script hỗ trợ | `06-newman/run_newman.js`, `06-newman/build_collections.js`, `06-newman/analyze_failures.js` |

```bash
# Full suite (phát hiện bug)
node 06-newman/run_newman.js --reset --sut <đường-dẫn-backend> \
  --collection 05-postman/EShop_API_Tests.postman_collection.json \
  --report 06-newman/Newman_FULL.html --json 06-newman/Newman_FULL.json \
  --log 06-newman/newman_full_baseline.log --title "HW06 Full Suite — 130 cases"

# Regression (CI all-pass)
node 06-newman/run_newman.js --reset --sut <đường-dẫn-backend> \
  --collection 05-postman/EShop_Regression.postman_collection.json \
  --report 06-newman/Newman_REGRESSION.html --json 06-newman/Newman_REGRESSION.json \
  --log 06-newman/newman_regression.log --title "HW06 Regression — 90 cases"
```

> Lưu ý kỹ thuật: wrapper `newman.ps1` trên Windows gộp sai đối số (`--reporters cli,htmlextra` thành `"cli htmlextra"`)
> và scaffold dùng sai cờ `--delay` (đúng là `--delay-request`). Script `run_newman.js` gọi thẳng
> `node <global>/newman/bin/newman.js` để tránh cả hai lỗi này.

## 2. Kết quả chạy

| Collection | Request | Assertion | Failed assertion | Kết luận |
|---|---:|---:|---:|---|
| **FULL** (130 case + 64 setup/auth) | 194 | 361 | 66 | 32 request FAIL — tất cả là bug SRS đã xác nhận (BUG-01…BUG-12) hoặc case `INCOMPLETE` mơ hồ |
| **REGRESSION** (90 case không dính bug + 50 setup/auth) | 140 | 249 | **0** | **ALL PASS** — dùng cho sample commit CI xanh |

Files: `Newman_FULL.html/.json`, `Newman_REGRESSION.html/.json`, `newman_full_baseline.log`, `newman_regression.log`, `failure_analysis.md`, `regression_failures.md`.

## 3. Header `X-Student-Id` (HW §11)

Collection-level pre-request script:

```javascript
var sid = pm.environment.get('studentId') || pm.collectionVariables.get('studentId') || '23120341';
pm.request.headers.upsert({ key: 'X-Student-Id', value: String(sid) });
console.log('[X-Student-Id]', sid);
```

Log Newman thật (đoạn trích):

```
  ┌
  │ '[X-Student-Id]', '23120341'
  └
```

Screenshot console/wire evidence: `09-bug-reports/screenshots/x-student-id.png`.

## 4. Phân tích failure (full suite)

`06-newman/failure_analysis.md` liệt kê 32 request FAIL kèm `bugId`, expected/actual và tên assertion.
Phân bổ theo bug:

| Bug | Case FAIL tiêu biểu | Expected → Actual |
|---|---|---|
| BUG-01 | PRODUCTS-TC-024/039/044 | `200 []` → lộ `admin@eshop.com/Admin123!` hoặc `500` |
| BUG-02 | PRODUCTS-TC-041 | `200 JSON` → `500 <h1>Database Error</h1>` |
| BUG-03 | PRODUCTS-TC-042 | `0 item` → `5 item` |
| BUG-04 | ORDERS-TC-019 | `400` → `200` |
| BUG-05 | ORDERS-TC-022 | `400` → `200` |
| BUG-06 | ORDERS-TC-027 | `403` → `200` |
| BUG-07 | ORDERS-TC-028/039 | `404/401` → `200` |
| BUG-08 | CATS-TC-019/020/021/028/039 | `403` → `200` |
| BUG-09 | CATS-TC-008…043 | `400` → `200`/`500` |
| BUG-10 | CATS-TC-017/023/038 | `404` → `200` |
| BUG-11 | CATS-TC-034/042 | `400` → `200` |
| BUG-12 | ORDERS-TC-020 | `200` → `400` *(bug bổ sung khi execute)* |

`PRODUCTS-TC-019/038` là case `INCOMPLETE` (spec im lặng) → **không báo bug**, chỉ loại khỏi regression.

## 5. Postman features đã dùng

| Feature | Cách dùng cụ thể |
|---|---|
| Workspace | Khuyến nghị tạo workspace riêng `HW06-23120341` (ghi trong README) |
| Collections | 2 collection: FULL (130) + REGRESSION (90), mỗi collection có folder `Auth` + 3 folder API |
| Folders | `Auth — lấy token thật`, `products`, `orders` (mỗi case stateful = 1 folder setup+case), `categories` |
| Variables | Collection vars: `baseUrl`, `studentId`, `token`, `adminToken`, `invalidToken`, `orderId`, `orderBId`, `tokenB` |
| Environments | `EShop_Environment.postman_environment.json`; Newman `--env-var` override |
| Pre-request scripts | Upsert `X-Student-Id` + `console.log` (mọi request) |
| Test scripts | Assertion thật từ `case.assert` (status, type, field, itemFields, notFields, custom) |
| Collection Runner / Newman | CLI + HTML report + JSON report; data-driven với `03-test-cases/data.csv` (`--data`) |
| Data-driven run | `data.csv` gồm `studentId,baseUrl`; dùng được với `-d/--data` trong Newman/Runner |
| Manual/E2E case | `ORDERS-TC-040` đánh dấu `disabled` — chạy tay kiểm tra stored XSS trên admin UI |
| Monitors | Chưa dùng (Postman cloud) — CI GitHub Actions đóng vai trò schedule/gating |
| Mock servers | Chưa dùng (SUT thật chạy local đáp ứng đủ nhu cầu) |

## 6. Link

- Collection: `05-postman/EShop_API_Tests.postman_collection.json`, `05-postman/EShop_Regression.postman_collection.json`
- Environment: `05-postman/EShop_Environment.postman_environment.json`
- Newman HTML: `06-newman/Newman_FULL.html`, `06-newman/Newman_REGRESSION.html`
- Bug reports + screenshot: `09-bug-reports/`
- CI/CD: `08-cicd/CI_CD_REPORT.md`
