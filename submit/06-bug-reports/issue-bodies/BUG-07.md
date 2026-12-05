# BUG-07 — GET /api/orders/:id

**Severity:** Critical · **Student ID:** 23120341 · **Found by:** Newman full-suite + human review (2026-12-05)

## Summary
Response thực tế của SUT không khớp expectation theo đặc tả (SUT README / api_specification.md).

## Steps to reproduce
Xem chi tiết trong `09-bug-reports/BUG-07.md`. Tóm tắt: gửi request tới `http://127.0.0.1:3000` với header `X-Student-Id: 23120341` (mọi request đều có header này qua pre-request script).

## Expected
401 — phải có token và là chủ đơn

## Actual
- Status code: **200**
- Response (nguyên văn, cắt tối đa 400 ký tự):

```text
{"id":1,"user_id":2,"total_amount":500000,"status":"pending","shipping_address":"<script>alert(document.cookie)</script>","created_at":"2026-12-05 12:00:48"}
```

## Test cases liên quan
ORDERS-TC-028/029/039/040

## Evidence (screenshot đính kèm)
![BUG-07 — request/response thật từ localhost](https://raw.githubusercontent.com/kiterakun/HW06-API_Testing/main/09-bug-reports/screenshots/BUG-07.png)

- Newman HTML report: https://github.com/kiterakun/HW06-API_Testing/blob/main/06-newman/Newman_FULL.html
- Chi tiết bug: https://github.com/kiterakun/HW06-API_Testing/blob/main/09-bug-reports/BUG-07.md
- Môi trường: EShop SUT `ttbhanh/eshop-sut`, backend chạy tại `127.0.0.1:3000`, DB seed bằng `node database.js`.
