# Định nghĩa cột Test Case & Schema `cases.json`

Dùng cho `scripts/generate_excel.py` và `scripts/generate_postman.js`.

---

## 1. Các cột trong file Excel

| # | Tên cột | Mô tả | Bắt buộc |
|---|---|---|---|
| 1 | `id` | Mã duy nhất `<API>-TC-001` | ✅ |
| 2 | `api.name` | Tên API | ✅ |
| 3 | `api.method` | HTTP method | ✅ |
| 4 | `api.path` | Endpoint | ✅ |
| 5 | `name` | Tiêu đề test case | ✅ |
| 6 | `technique` | EP / BVA / Decision Table / State Transition / Pairwise / Security / Schema / Happy path / Extend | ✅ |
| 7 | `category` | functional / security / schema / state | ✅ |
| 8 | `precondition` | Điều kiện tiên quyết | ✅ |
| 9 | `testData` | Dữ liệu đầu vào (chuỗi JSON) | ✅ |
| 10 | `body` | Request body (chuỗi JSON) | ✅ |
| 11 | `steps` | Các bước thực hiện | ✅ |
| 12 | `expectedStatus` | HTTP status mong đợi | ✅ |
| 13 | `expectedResponse` | Response shape/value mong đợi (chuỗi JSON) | ✅ |
| 14 | `aiLabel` | VALID / INVALID / INCOMPLETE | ✅ |
| 15 | `aiReason` | Lý do gán nhãn | ✅ |
| 16 | `isExtended` | true nếu case tự thêm (≥5/API) | ✅ |
| 17 | `extendReason` | Lý do AI bỏ sót (bắt buộc nếu isExtended) | ❌ |
| 18 | `actualResult` | Điền sau execute | ❌ |
| 19 | `status` | PASS / FAIL / NOT RUN | ❌ |
| 20 | `severity` | Critical / High / Medium / Low | ❌ |
| 21 | `bugId` | Link bug report | ❌ |
| 22 | `notes` | Ghi chú | ❌ |

---

## 2. Schema `cases.json`

```json
{
  "metadata": {
    "sut": "EShop",
    "studentId": "25127001",
    "baseUrl": "http://localhost:3000",
    "generatedAt": "2026-12-02T00:00:00"
  },
  "cases": [
    {
      "id": "LOGIN-TC-001",
      "api": {
        "slug": "login",
        "name": "Đăng nhập",
        "pool": "A",
        "method": "POST",
        "path": "/api/login"
      },
      "name": "Đăng nhập hợp lệ",
      "technique": "Happy path",
      "category": "functional",
      "precondition": "User test@eshop.com / Test1234! tồn tại",
      "testData": { "email": "test@eshop.com", "password": "Test1234!" },
      "body": { "email": "test@eshop.com", "password": "Test1234!" },
      "steps": "1. Gửi POST /api/login với body trên",
      "expectedStatus": 200,
      "expectedResponse": { "token": "<string>", "user": "<object>" },
      "aiLabel": "VALID",
      "aiReason": "Khớp FR-02",
      "isExtended": false,
      "extendReason": "",
      "severity": "",
      "bugId": ""
    }
  ]
}
```

---

## 3. Các sheet trong workbook `.xlsx`

| Sheet | Nội dung |
|---|---|
| `Summary` | Số API, số case, số VALID/INVALID/INCOMPLETE, số extend, số PASS/FAIL |
| `All Cases` | Toàn bộ case |
| `<slug API 1>` | Case của API 1 |
| `<slug API 2>` | Case của API 2 |
| `<slug API 3>` | Case của API 3 |
| `Security` | Các case có `category = security` |
| `State` | Các case có `technique = State Transition` |

Script tự tạo sheet theo `api.slug` tìm thấy trong cases.
