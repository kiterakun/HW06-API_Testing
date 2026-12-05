# Hướng dẫn Execute — HW06 API Testing (23120341)

> Skill **không tự chạy Newman**. File này hướng dẫn sinh viên tự chạy và tự chụp evidence theo HW §11.

## 1. Chuẩn bị

```bash
# 1) Cài runner (chỉ cần làm 1 lần)
npm i -g newman newman-reporter-htmlextra

# 2) Khởi chạy SUT (terminal riêng)
cd eshop-sut/backend
npm install
node database.js     # reset DB về seed: 3 category, 5 product, 0 order, 2 user
node server.js       # http://localhost:3000
```

Tài khoản seed: `admin@eshop.com / Admin123!`, `test@eshop.com / Test1234!`.

## 2. Cấu trúc artifact B5

| File | Mục đích |
|---|---|
| `03-test-cases/TestCases.xlsx` | 7 sheet: Summary · All Cases · API-products · API-orders · API-categories · Security · State |
| `03-test-cases/cases.json` | 130 case, mỗi case có `assert` (assertion thật) + `xStudentId` |
| `03-test-cases/data.csv` | Data-driven run (`studentId,baseUrl`) |
| `05-postman/EShop_API_Tests.postman_collection.json` | Collection v2.1 — 1 Setup folder + 3 API folders, 130 request (1 disabled = MANUAL/E2E) |
| `05-postman/EShop_Environment.postman_environment.json` | Environment: baseUrl, studentId, token, adminToken, invalidToken, orderId, orderBId, tokenB |
| `06-newman/newman_run.ps1` / `.sh` / `newman.config.json` | Script chạy Newman + HTML report |

## 3. Chạy Newman

```powershell
# Windows — toàn bộ collection
cd HW06-API_Testing\06-newman
.\newman_run.ps1 -StudentId 23120341
```

```bash
# macOS/Linux
bash newman_run.sh 23120341
```

Chạy theo từng API (khuyến nghị để tránh lẫn state):

```powershell
.\newman_run.ps1 -Folder "products — FR-05 Danh sách & tìm kiếm sản phẩm" -Report .\Newman_FR05.html
.\newman_run.ps1 -Folder "categories — FR-14 Quản lý danh mục" -Report .\Newman_FR14.html
```

Data-driven:

```powershell
.\newman_run.ps1 -DataFile ..\03-test-cases\data.csv
```

## 4. State isolation (FR-10) — BẮT BUỘC

Các case FR-10 dùng biến `{{orderId}}`, **không dùng cứng id=1**. Trước mỗi case stateful:

1. Chạy request `Setup — Create order → {{orderId}}` (trong folder `Setup`) — lưu `orderId` từ response.
2. Chạy `Setup — Set order → <trạng thái>` tương ứng (`confirmed` / `shipping` / `delivered` / `canceled`).
3. Mỗi case có field `setup` mô tả đúng chuỗi request này; `setupFolder` chỉ tên folder cần chạy.
4. Reset DB (`node database.js` + restart server) giữa các nhóm stateful nếu chạy cả collection một lèo.

> `ORDERS-TC-043` cần thêm setup: register user B → login (`{{tokenB}}`) → checkout (`{{orderBId}}`). Có sẵn trong folder `Setup`.

## 5. Header `X-Student-Id` (HW §11)

Collection-level pre-request script:

```javascript
var sid = pm.environment.get('studentId') || pm.collectionVariables.get('studentId') || '23120341';
pm.request.headers.upsert({ key: 'X-Student-Id', value: String(sid) });
console.log('[X-Student-Id]', sid);
```

👉 **Sinh viên tự mở Postman Console (View → Show Postman Console), chạy 1 request, chụp màn hình dòng `[X-Student-Id] 23120341`** và lưu vào `09-bug-reports/screenshots/x-student-id.png`. Không fabricate.

## 6. Case MANUAL / E2E

`ORDERS-TC-040` (stored XSS từ `shipping_address` tới admin UI) bị `disabled: true` trong collection — Newman không chạy. Phải:

1. Tạo đơn với `shipping_address = <script>alert(document.cookie)</script>`.
2. Đăng nhập admin, mở trang quản trị đơn hàng (`frontend-admin/src/App.jsx:801-804` dùng `dangerouslySetInnerHTML`).
3. Quan sát/không quan sát script thực thi → chụp screenshot → đính kèm GitHub Issue BUG-07.

## 7. Case SQLi cần raw URL

`PRODUCTS-TC-044` đã đặt `rawUrl: true` trong generator. Nếu chỉnh tay trong Postman, dùng **raw URL** `{{baseUrl}}/api/products?search=%27%20OR%201%3D1`; nếu nhắn vào field Query Param, Postman sẽ encode `%` thành `%25` → payload vô hiệu → pass giả.

## 8. Expected FAIL ≠ lỗi test

Các case có `bugId` (BUG-01…BUG-11) được thiết kế expectation **theo SRS**. Khi SUT có bug, Newman sẽ báo FAIL — đó là **phát hiện bug hợp lệ**, không phải test sai. Ngược lại, các case có `aiLabel = INCOMPLETE` (spec im lặng) chỉ ghi nhận behavior, **không được báo bug**.

## 9. Postman features đã dùng

Collections · Folders (Setup + 3 API) · Variables/Environments (`baseUrl`, `studentId`, `token`, `adminToken`, `invalidToken`, `orderId`, `orderBId`, `tokenB`) · Pre-request scripts (`X-Student-Id`) · Test scripts (assertion thật từ `case.assert`) · Collection Runner / Newman data-driven (`data.csv`) · Manual/E2E case (`disabled`).

> Monitors & Mock servers: chưa dùng — có thể bổ sung nếu muốn tăng điểm §6.

## 10. Evidence checklist

- [ ] Screenshot Postman Console hiển thị `X-Student-Id: 23120341`
- [ ] `NewmanReport.html` với hostname `localhost` / `127.0.0.1`
- [ ] 2 sample CI/CD run (all-pass + one-fail) — xem `08-cicd/CI_CD_REPORT.md`
- [ ] 11 bug report + screenshot đính kèm GitHub Issue
