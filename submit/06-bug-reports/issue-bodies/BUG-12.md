# BUG-12 — PUT /api/admin/orders/:id/status

**Severity:** High · **Student ID:** 23120341 · **Found by:** Newman full-suite + human review (2026-12-05)

## Summary
Response thực tế của SUT không khớp expectation theo đặc tả (SUT README / api_specification.md).

## Steps to reproduce
Xem chi tiết trong `09-bug-reports/BUG-12.md`. Tóm tắt: gửi request tới `http://127.0.0.1:3000` với header `X-Student-Id: 23120341` (mọi request đều có header này qua pre-request script).

## Expected
200 — admin được hủy đơn shipping theo FR-10

## Actual
- Status code: **400**
- Response (nguyên văn, cắt tối đa 400 ký tự):

```text
{"error":"Invalid state transition from shipping to canceled"}
```

## Test cases liên quan
ORDERS-TC-020

## Evidence (screenshot đính kèm)
![BUG-12 — request/response thật từ localhost](https://raw.githubusercontent.com/kiterakun/HW06-API_Testing/main/09-bug-reports/screenshots/BUG-12.png)

- Newman HTML report: https://github.com/kiterakun/HW06-API_Testing/blob/main/06-newman/Newman_FULL.html
- Chi tiết bug: https://github.com/kiterakun/HW06-API_Testing/blob/main/09-bug-reports/BUG-12.md
- Môi trường: EShop SUT `ttbhanh/eshop-sut`, backend chạy tại `127.0.0.1:3000`, DB seed bằng `node database.js`.
