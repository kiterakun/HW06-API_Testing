# Hướng dẫn Postman + Newman

Dùng ở bước B5 để sinh artifact execute. Skill **không tự chạy Newman** — chỉ chuẩn bị collection/script và hướng dẫn.

---

## 1. Cấu trúc file sinh ra

```
05-postman/
├── EShop_API_Tests.postman_collection.json    # Collection v2.1
└── EShop_Environment.postman_environment.json # Environment
06-newman/
├── newman_run.ps1        # Windows PowerShell
├── newman_run.sh         # macOS/Linux
└── newman.config.json    # reporter config
```

---

## 2. Sinh collection bằng script

```bash
node scripts/generate_postman.js \
  --input 03-test-cases/cases.json \
  --out 05-postman \
  --student-id 25127001 \
  --base-url http://localhost:3000
```

Script đọc `cases.json`, gom theo `api.slug`, tạo folder mỗi API, mỗi case = 1 request + `event.test` script kiểm tra status/response shape.

### Schema `cases.json` tối thiểu

```json
{
  "metadata": { "sut": "EShop", "studentId": "25127001", "baseUrl": "http://localhost:3000" },
  "cases": [
    {
      "id": "LOGIN-TC-001",
      "api": { "slug": "login", "method": "POST", "path": "/api/login" },
      "name": "Đăng nhập hợp lệ",
      "technique": "Happy path",
      "precondition": "User test@eshop.com tồn tại",
      "data": { "email": "test@eshop.com", "password": "Test1234!" },
      "body": { "email": "test@eshop.com", "password": "Test1234!" },
      "expectedStatus": 200,
      "expectedResponse": { "token": "<string>", "user": "<object>" },
      "aiLabel": "VALID",
      "aiReason": "Khớp FR-02",
      "category": "functional",
      "isExtended": false
    }
  ]
}
```

---

## 3. Biến (Variables) & Environment

| Biến | Mô tả | Ví dụ |
|---|---|---|
| `baseUrl` | Base URL backend | `http://localhost:3000` |
| `studentId` | Mã sinh viên | `25127001` |
| `token` | JWT lấy sau login | set tự động bởi test script |
| `adminToken` | JWT admin | set thủ công hoặc login admin |

Environment file chứa các biến trên với `value` mặc định, `type: "default"`.

---

## 4. Pre-request script — header `X-Student-Id` (BẮT BUỘC)

Script được gắn ở collection level, áp dụng cho MỌI request:

```javascript
const sid = pm.environment.get("studentId") || "25127001";
pm.request.headers.upsert({ key: "X-Student-Id", value: sid });
console.log("X-Student-Id =", sid);
```

> HW §11 yêu cầu **screenshot console** từ pre-request script làm bằng chứng. Skill chỉ tạo script; người dùng tự chụp màn hình khi chạy.

Auth: request nào cần JWT thì dùng `Authorization: Bearer {{token}}`. Script login nên có test script lưu token:

```javascript
if (pm.response.code === 200) {
  const json = pm.response.json();
  if (json.token) pm.environment.set("token", json.token);
}
```

---

## 5. Test script mẫu (gắn mỗi request)

```javascript
pm.test("Status code đúng", () => {
  pm.response.to.have.status(200);
});
pm.test("Response shape khớp spec", () => {
  const body = pm.response.json();
  pm.expect(body).to.have.property("token").that.is.a("string");
  pm.expect(body).to.have.property("user").that.is.an("object");
});
```

Với case tiêu cực (expected 4xx), thay status và kiểm tra field `error`.

---

## 6. Chạy Newman

Cài đặt (chỉ khi người dùng muốn chạy thật):

```bash
npm i -g newman newman-reporter-htmlextra
```

Chạy cơ bản:

```bash
newman run 05-postman/EShop_API_Tests.postman_collection.json \
  -e 05-postman/EShop_Environment.postman_environment.json \
  --reporters cli,htmlextra \
  --reporter-htmlextra-export 06-newman/NewmanReport.html
```

Chạy data-driven (Collection Runner tương đương):

```bash
newman run collection.json -e env.json -d 03-test-cases/data.csv --reporters cli,htmlextra
```

Chạy qua script có sẵn:

```powershell
# Windows
.\06-newman\newman_run.ps1 -StudentId 25127001
```

```bash
# macOS/Linux
bash 06-newman/newman_run.sh 25127001
```

---

## 7. Tính năng Postman nên dùng & ghi vào báo cáo

HW §6 khuyến khích dùng nhiều tính năng; người dùng nên liệt kê trong report:
- Workspaces, Collections, Folders
- Variables & Environments
- Pre-request scripts (`X-Student-Id`)
- Tests scripts (assertions)
- Collection Runner / Newman data-driven (`-d`)
- Monitors
- Mock servers

---

## 8. Evidence bắt buộc (HW §11)

- Screenshot console pre-request script hiện `X-Student-Id`.
- Newman output với hostname khớp `localhost`/`127.0.0.1`.
- Không fabricate — TAs kiểm tra khi chấm.
