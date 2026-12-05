# BUG-10 — DELETE /api/categories/:id

**Severity:** Low · **Student ID:** 23120341 · **Found by:** Newman full-suite + human review (2026-12-05)

## Summary
Response thực tế của SUT không khớp expectation theo đặc tả (SUT README / api_specification.md).

## Steps to reproduce
Xem chi tiết trong `09-bug-reports/BUG-10.md`. Tóm tắt: gửi request tới `http://127.0.0.1:3000` với header `X-Student-Id: 23120341` (mọi request đều có header này qua pre-request script).

## Expected
404 — resource không tồn tại

## Actual
- Status code: **200**
- Response (nguyên văn, cắt tối đa 400 ký tự):

```text
{"message":"Category deleted"}
```

## Test cases liên quan
CATS-TC-017/023/038

## Evidence (screenshot đính kèm)
![BUG-10 — request/response thật từ localhost](https://raw.githubusercontent.com/kiterakun/HW06-API_Testing/main/09-bug-reports/screenshots/BUG-10.png)

- Newman HTML report: https://github.com/kiterakun/HW06-API_Testing/blob/main/06-newman/Newman_FULL.html
- Chi tiết bug: https://github.com/kiterakun/HW06-API_Testing/blob/main/09-bug-reports/BUG-10.md
- Môi trường: EShop SUT `ttbhanh/eshop-sut`, backend chạy tại `127.0.0.1:3000`, DB seed bằng `node database.js`.
