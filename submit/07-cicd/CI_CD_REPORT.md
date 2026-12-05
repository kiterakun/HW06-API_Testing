# CI/CD Report — API Testing (23120341)

> Report viết sau khi có **2 pipeline run thật** trên GitHub Actions. Không fabricate link, screenshot hay số liệu.
> Repo: https://github.com/kiterakun/HW06-API_Testing · Workflow: `.github/workflows/api-tests.yml`

## 1. Tổng quan pipeline

| Mục | Giá trị |
|---|---|
| Platform | GitHub Actions (`ubuntu-latest`, timeout 15 phút) |
| Trigger | `push` (main/master), `pull_request`, `workflow_dispatch` |
| Test runner | Newman `6.2.3` + `newman-reporter-htmlextra@1.23.1` |
| Collection chạy CI | `05-postman/EShop_Regression.postman_collection.json` — 90 case **không dính bug** + 2 case `INCOMPLETE` mơ hồ đã loại |
| Full collection (bug detection) | `05-postman/EShop_API_Tests.postman_collection.json` — 130 case, chạy local, có FAIL là kết quả đúng |
| SUT | checkout `ttbhanh/eshop-sut` riêng, `npm install`, `node database.js`, `nohup node server.js &` |
| Biến | `studentId` từ GitHub Secrets (`STUDENT_ID`, fallback `23120341`), `baseUrl=http://127.0.0.1:3000` |
| Header | Mọi request có `X-Student-Id` qua pre-request script của collection |
| Artifact | `NewmanReport.html` upload với `if: always()` — có cả khi pipeline đỏ |

## 2. Giải thích các step

| Step | Mục đích |
|---|---|
| Checkout test repo | Lấy collection, environment, script, báo cáo |
| Checkout SUT | Lấy `eshop-sut/backend` để chạy backend thật |
| `setup-node@v4` | Node.js 20 (runner thực tế dùng Node 24 do policy Actions — có annotation warning, không ảnh hưởng kết quả) |
| `npm install && node database.js` | Cài dependency + seed DB về trạng thái biết trước |
| `nohup node server.js &` + health check `curl /api/products` | Đợi server listen trước khi chạy test |
| `npm i -g newman@6 newman-reporter-htmlextra@1` | Cài runner + HTML reporter |
| `newman run <regression> -e <env> --env-var ... --delay-request 50 --reporters cli,htmlextra` | Chạy 90 case; collection tự login lấy `token`/`adminToken` qua folder `Auth` |
| `upload-artifact` (`if: always()`) | Lưu HTML report kể cả khi fail |
| `Show failing tests` (`if: failure()`) | In annotation `::error::` để đọc nhanh trong UI |

> **Vì sao dùng regression collection cho run xanh?** Full collection chứa 12 bug SUT đã xác nhận
> (`09-bug-reports/`), nên chạy trên SUT gốc **phải FAIL** — đó là phát hiện bug hợp lệ.
> Để sample commit "all pass" phản ánh đúng trạng thái pipeline (chứ không phải giả tạo), repo dùng
> collection con đã loại các case dính bug; full collection vẫn được giữ và chạy local để tìm bug.
> Cách làm này được ghi rõ trong `06-newman/EXECUTION_REPORT.md`.

## 3. Run 1 — Tất cả test PASS

| Trường | Giá trị |
|---|---|
| Commit | `32a35e2a19b76d9f4d3b623b574d887fd41aea93` — `feat(execute): run Newman full+regression, capture bug evidence, configure CI` |
| Workflow run | [#47517603582](https://github.com/kiterakun/HW06-API_Testing/actions/runs/47517603582) |
| Kết quả | **Success** — 141 request, **249 assertion, 0 failed** · 35s |
| Hostname | `127.0.0.1:3000` (runner Ubuntu của GitHub Actions) |
| Artifact | `newman-report` (113 KB) |
| Screenshot | [screenshots/cicd-run1-pass.png](screenshots/cicd-run1-pass.png) |

## 4. Run 2 — Một test FAIL (demo phát hiện regression)

| Trường | Giá trị |
|---|---|
| Commit | `012d6cf8e319d2626c6144292775586d7225e64b` — `test: deliberate one-case failure for CI demo (PRODUCTS-TC-001 200->201)` |
| Workflow run | [#47517776517](https://github.com/kiterakun/HW06-API_Testing/actions/runs/47517776517) |
| Thay đổi | Sửa **đúng 1 expectation** trong `EShop_Regression.postman_collection.json`: `PRODUCTS-TC-001` status `200 → 201` |
| Kết quả | **Failure** — 141 request, **249 assertion, 1 failed** |
| Error thật từ log | `expected response to have status code 201 but got 200` — `inside "products — FR-05 ... / PRODUCTS-TC-001 — Lấy toàn bộ sản phẩm khi không có query"` |
| Screenshot | [screenshots/cicd-run2-fail.png](screenshots/cicd-run2-fail.png) |

> Sau khi chụp evidence, expectation đã được hoàn nguyên ở commit `cd76d4f` (`test: revert deliberate CI failure`),
> đưa repo về trạng thái xanh. Commit đó chỉ revert đúng 1 expectation trong collection;
pipeline run sau revert: [#47517928441](https://github.com/kiterakun/HW06-API_Testing/actions/runs/47517928441) — **success**.

## 5. Kết luận

Pipeline chạy ổn định: cùng một runner, cùng seed DB → run 1 xanh (249/249), run 2 đỏ đúng 1 case khi expectation bị sửa.
Điều này chứng minh CI thực sự thực thi assertion và phát hiện regression thay vì chỉ "chạy cho xong".
Artifact HTML report được lưu ở cả hai run để đối chiếu.

## 6. Evidence checklist

- [x] Commit 1 + link workflow run 1 + screenshot
- [x] Commit 2 + link workflow run 2 + screenshot + error log
- [x] Hostname trong Newman output khớp deployment (`127.0.0.1`)
- [x] Screenshot console `X-Student-Id`: `09-bug-reports/screenshots/x-student-id.png`
- [x] Revert commit đưa repo về trạng thái all-pass
