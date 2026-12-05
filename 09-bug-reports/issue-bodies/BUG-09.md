# BUG-09 — POST/PUT /api/categories

**Severity:** High · **Student ID:** 23120341 · **Found by:** Newman full-suite + human review (2026-12-05)

## Summary
Response thực tế của SUT không khớp expectation theo đặc tả (SUT README / api_specification.md).

## Steps to reproduce
Xem chi tiết trong `09-bug-reports/BUG-09.md`. Tóm tắt: gửi request tới `http://127.0.0.1:3000` với header `X-Student-Id: 23120341` (mọi request đều có header này qua pre-request script).

## Expected
400 — tên danh mục không được rỗng/null

## Actual
- Status code: **200**
- Response (nguyên văn, cắt tối đa 400 ký tự):

```text
[{"id":1,"name":null},{"id":2,"name":"Laptop"},{"id":3,"name":"Phụ kiện"}]
```

## Test cases liên quan
CATS-TC-008/009/010/011/013/040/041/043

## Evidence (screenshot đính kèm)
![BUG-09 — request/response thật từ localhost](https://raw.githubusercontent.com/kiterakun/HW06-API_Testing/main/09-bug-reports/screenshots/BUG-09.png)

- Newman HTML report: https://github.com/kiterakun/HW06-API_Testing/blob/main/06-newman/Newman_FULL.html
- Chi tiết bug: https://github.com/kiterakun/HW06-API_Testing/blob/main/09-bug-reports/BUG-09.md
- Môi trường: EShop SUT `ttbhanh/eshop-sut`, backend chạy tại `127.0.0.1:3000`, DB seed bằng `node database.js`.
