# BUG-11 — DELETE /api/categories/:id

**Severity:** High · **Student ID:** 23120341 · **Found by:** Newman full-suite + human review (2026-12-05)

## Summary
Response thực tế của SUT không khớp expectation theo đặc tả (SUT README / api_specification.md).

## Steps to reproduce
Xem chi tiết trong `09-bug-reports/BUG-11.md`. Tóm tắt: gửi request tới `http://127.0.0.1:3000` với header `X-Student-Id: 23120341` (mọi request đều có header này qua pre-request script).

## Expected
400/rollback — không tạo product orphan

## Actual
- Status code: **200**
- Response (nguyên văn, cắt tối đa 400 ký tự):

```text
[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"description":"Điện thoại cao cấp của Apple","imageUrl":"https://placehold.co/300x300/png?text=iPhone+15","category_id":1},{"id":2,"name":"Samsung Galaxy S24 Ultra","price":28000000,"description":"Màn hình hiển thị xuất sắc, camera siêu zoom","imageUrl":"https://placehold.co/300x300/png?text=Samsung+S24","category_id":1},{"id":3,"name":"MacBook 
```

## Test cases liên quan
CATS-TC-034/042

## Evidence (screenshot đính kèm)
![BUG-11 — request/response thật từ localhost](https://raw.githubusercontent.com/kiterakun/HW06-API_Testing/main/09-bug-reports/screenshots/BUG-11.png)

- Newman HTML report: https://github.com/kiterakun/HW06-API_Testing/blob/main/06-newman/Newman_FULL.html
- Chi tiết bug: https://github.com/kiterakun/HW06-API_Testing/blob/main/09-bug-reports/BUG-11.md
- Môi trường: EShop SUT `ttbhanh/eshop-sut`, backend chạy tại `127.0.0.1:3000`, DB seed bằng `node database.js`.
