# Bug Reports — HW06 API Testing (23120341)

> Nguồn bằng chứng: human review probe (`review/02-audit-review.md`) + **Newman full-suite chạy thật 2026-12-05**
> (`06-newman/Newman_FULL.html`, `06-newman/failure_analysis.md`).
> Mọi screenshot được tạo bằng Playwright từ request/response **thật** tới `http://127.0.0.1:3000`.

| Bug | Severity | API | Cases | File | Screenshot | GitHub Issue |
|---|---|---|---|---|---|---|
| BUG-01 | Critical | `GET /api/products` | PRODUCTS-TC-023, 024, 033, 034, 039, 040, 044 | [BUG-01.md](BUG-01.md) | [BUG-01.png](screenshots/BUG-01.png) | [#1](https://github.com/kiterakun/HW06-API_Testing/issues/1) |
| BUG-02 | High | `GET /api/products` | PRODUCTS-TC-025, 035, 041 | [BUG-02.md](BUG-02.md) | [BUG-02.png](screenshots/BUG-02.png) | [#2](https://github.com/kiterakun/HW06-API_Testing/issues/2) |
| BUG-03 | Medium | `GET /api/products` | PRODUCTS-TC-010, 042 | [BUG-03.md](BUG-03.md) | [BUG-03.png](screenshots/BUG-03.png) | [#3](https://github.com/kiterakun/HW06-API_Testing/issues/3) |
| BUG-04 | High | `PUT /api/orders/:id/cancel` | ORDERS-TC-019 | [BUG-04.md](BUG-04.md) | [BUG-04.png](screenshots/BUG-04.png) | [#4](https://github.com/kiterakun/HW06-API_Testing/issues/4) |
| BUG-05 | High | `PUT /api/admin/orders/:id/status` | ORDERS-TC-022 | [BUG-05.md](BUG-05.md) | [BUG-05.png](screenshots/BUG-05.png) | [#5](https://github.com/kiterakun/HW06-API_Testing/issues/5) |
| BUG-06 | Critical | `PUT /api/admin/orders/:id/status` | ORDERS-TC-027, 039 | [BUG-06.md](BUG-06.md) | [BUG-06.png](screenshots/BUG-06.png) | [#6](https://github.com/kiterakun/HW06-API_Testing/issues/6) |
| BUG-07 | Critical | `GET /api/orders/:id (+ admin UI)` | ORDERS-TC-028, 029, 039, 040 | [BUG-07.md](BUG-07.md) | [BUG-07.png](screenshots/BUG-07.png) | [#7](https://github.com/kiterakun/HW06-API_Testing/issues/7) |
| BUG-08 | Critical | `POST/PUT/DELETE /api/categories` | CATS-TC-019, 020, 021, 028, 039 | [BUG-08.md](BUG-08.md) | [BUG-08.png](screenshots/BUG-08.png) | [#8](https://github.com/kiterakun/HW06-API_Testing/issues/8) |
| BUG-09 | High | `POST/PUT /api/categories` | CATS-TC-008, 009, 010, 011, 013, 040, 041, 043 | [BUG-09.md](BUG-09.md) | [BUG-09.png](screenshots/BUG-09.png) | [#9](https://github.com/kiterakun/HW06-API_Testing/issues/9) |
| BUG-10 | Low | `DELETE /api/categories/:id` | CATS-TC-017, 023, 038 | [BUG-10.md](BUG-10.md) | [BUG-10.png](screenshots/BUG-10.png) | [#10](https://github.com/kiterakun/HW06-API_Testing/issues/10) |
| BUG-11 | High | `DELETE /api/categories/:id` | CATS-TC-034, 042 | [BUG-11.md](BUG-11.md) | [BUG-11.png](screenshots/BUG-11.png) | [#11](https://github.com/kiterakun/HW06-API_Testing/issues/11) |
| **BUG-12** | High | `PUT /api/admin/orders/:id/status` | ORDERS-TC-020 | [BUG-12.md](BUG-12.md) | [BUG-12.png](screenshots/BUG-12.png) | [#12](https://github.com/kiterakun/HW06-API_Testing/issues/12) |

## Tổng hợp

| Mức | Số bug |
|---|---:|
| Critical | 4 (BUG-01, 06, 07, 08) |
| High | 6 (BUG-02, 04, 05, 09, 11, 12) |
| Medium | 1 (BUG-03) |
| Low | 1 (BUG-10) |

**Bug AI không sinh được case:** BUG-07 (IDOR + stored XSS), BUG-02 (kỳ vọng sai), BUG-03 (expectation vô căn cứ), BUG-10/11 (chỉ đánh INCOMPLETE).
**Bug bổ sung lúc execute:** BUG-12 (admin không hủy được đơn shipping — AI đã sinh case đúng expectation nhưng chưa gắn bug report).

## Bằng chứng chung

- Header `X-Student-Id`: [x-student-id.png](screenshots/x-student-id.png)
- Dữ liệu probe thật (status + response): `evidence.json`
- Script tạo evidence: `capture_evidence.js` (chạy lại được, không fabricate)
- Newman HTML: `06-newman/Newman_FULL.html`
