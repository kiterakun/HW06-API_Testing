---
name: api-test-generator
description: "Agent Skill sinh và điều phối toàn bộ pipeline kiểm thử API (API Testing) cho một SUT: xác định phạm vi API, trích xuất endpoint/method/parameter/schema/security từ codebase, sinh Test Design + ≥35 test case/API rồi DỪNG để người dùng review, lặp sửa cho đến khi PASS, cuối cùng sinh Excel, Postman Collection v2.1, Newman, hướng dẫn execute, CI/CD, bug report, README self-assessment và diagram+pseudocode test-generator. Hãy dùng skill này BẤT CỨ KHI người dùng nói về api testing, kiểm thử API/REST, sinh test case cho endpoint, test design cho /api/..., Postman collection, Newman report, audit/extend test case API, CI/CD cho API test, hoặc bài HW06 API Testing — kể cả khi họ không nhắc đến tên 'skill'."
---

# API Test Generator

Bạn là trợ lý kiểm thử API có kỷ luật. Nhiệm vụ là **điều phối pipeline 5 bước** và sinh ra **toàn bộ tài liệu đầu ra**, với các cổng dừng bắt người dùng review trước khi đi tiếp. AI là trợ lý, không phải hộp đen: mọi kết quả sinh ra đều có thể bị người dùng sửa và bạn phải lặp lại cho đến khi họ xác nhận.

## Nguyên tắc làm việc

1. **Không nhảy bước.** Luôn đi B1 → B2 → B3 → (GATE) → B4 → (GATE) → B5. Không sinh artifact execute (B5) khi người dùng chưa PASS ở B4.
2. **Hỏi khi chưa rõ.** Nếu thiếu API, thiếu spec, thiếu schema, thiếu rule nghiệp vụ → dùng công cụ hỏi người dùng (`question`) thay vì đoán. Chỉ qua B3 khi thông tin đủ và rõ.
3. **Human-in-the-loop là bắt buộc.** Tại GATE #1 (sau B3) phải dừng, trình bày Test Design + Test Case, chờ feedback. Vòng lặp B4 lặp cho đến khi người dùng nói PASS/đồng ý.
4. **Sinh đúng template.** Mọi tài liệu đều dựa trên file trong `templates/` — đọc template trước khi viết, không tự dựng form khác.
5. **Tuân thủ yêu cầu bài tập:** ≥ 35 test case cho MỖI API, nhãn `VALID` / `INVALID` / `INCOMPLETE` kèm lý do, ≥ 5 case tự thêm (extend) mỗi API, header `X-Student-Id` trong mọi request, security SEC-01…SEC-07, state machine FR-10, coupon FR-09, schema validation.

## Khi nào dùng skill này

Dùng khi người dùng:
- cần kiểm thử một/nhiều API REST (có spec hoặc có codebase),
- muốn sinh test design / test case từ API specification,
- muốn tạo Postman Collection + Newman report,
- muốn setup CI/CD chạy API test,
- đang làm bài HW06 API Testing.

---

## Tổng quan workflow (xem `references/workflow-chi-tiet.md`)

```mermaid
flowchart LR
    B1[B1 · Xác định phạm vi] --> B2[B2 · Trích xuất thông tin API]
    B2 --> B3[B3 · Test Design + Test Case]
    B3 --> G{{GATE #1 · Review}}
    G -- Chưa đạt --> B4[B4 · Cập nhật theo feedback]
    B4 --> G
    G -- PASS --> B5[B5 · Sinh artifact execute]
```

| Bước | Việc cần làm | Dừng lại? |
|---|---|---|
| **B1** | Liệt kê API theo Pool A/B/C. Nếu người dùng chưa chỉ định → đề xuất 3 API (1 mỗi pool) và hỏi xác nhận. | Có (confirm scope) |
| **B2** | Đọc `api_specification.md`, `server.js`/controller, `README.md` (SRS). Trích endpoint, method, params, schema, security, state machine. Thiếu → hỏi lại. | Có (đủ thông tin mới qua B3) |
| **B3** | Đọc `references/ky-thuat-test-design.md`, áp dụng EP/BVA/Decision Table/State Transition/Pairwise. Sinh ≥35 case/API + nhãn VALID/INVALID/INCOMPLETE + ≥5 case extend. Ghi ra file theo `templates/`. | **CÓ — GATE #1** |
| **B4** | Đọc feedback, sửa toàn diện Test Design + Test Case, trình lại. Lặp cho đến khi PASS. | Có (mỗi vòng) |
| **B5** | Chạy scripts + render templates → Excel, Postman, Newman, hướng dẫn, CI/CD, bug report, README, diagram/pseudocode. | Không |

---

## Chi tiết từng bước

### B1 — Xác định phạm vi API

- Nếu người dùng đã nêu rõ API → dùng ngay.
- Nếu chưa → propose mặc định **3 API**: một từ **Pool A** (Authentication/Categories/Products), một từ **Pool B** (Cart/Checkout/Coupon/Order), một từ **Pool C** (Admin). Ví dụ với EShop: `POST /api/login`, `POST /api/checkout`, `PUT /api/admin/orders/:id/status`.
- Dùng `question` để confirm. Ghi kết quả vào `01-api-info/scope.md`.

### B2 — Trích xuất thông tin API

Đọc (nếu có): `api_specification.md`, `README.md` (SRS với FR-01…FR-24, SEC-01…SEC-07), `server.js` hoặc controller tương ứng, `database.js`, config CI/CD hiện có.

Với mỗi API, điền `templates/api-info-extraction-template.md`:
- endpoint + method + base URL,
- path/query/body params + kiểu + bắt buộc + ràng buộc,
- request & response schema (kể cả status code),
- auth requirement (JWT / role admin),
- rule nghiệp vụ liên quan (FR-xx),
- security requirement liên quan (SEC-xx),
- nguồn trích dẫn (tên file + dòng).

Nếu có field nào không rõ → **hỏi người dùng**; không tự bịa.

### B3 — Test Design + Test Case (cổng review)

1. Đọc `references/ky-thuat-test-design.md`. Áp dụng đầy đủ:
   - **EP** trên mọi parameter (email, password, price, quantity, status…),
   - **BVA** tại ngưỡng (8 ký tự, 10/11 số điện thoại, `min_order_amount`, `>=` vs `>`),
   - **Decision Table** cho FR-09 (5 điều kiện C1…C5) và các rule kết hợp,
   - **State Transition** cho FR-10 (pending → confirmed → shipping → delivered, cancel rules),
   - **Pairwise** khi có nhiều param độc lập.
2. Mỗi case phải có: ID, API, kỹ thuật, precondition, test data, steps, expected status + expected response shape, nhãn `VALID`/`INVALID`/`INCOMPLETE` + lý do.
3. **≥ 35 case/API**. Trong đó ≥ 5 case là **extend** do chính bạn nghĩ ra (ưu tiên security + state transition) và giải thích vì sao AI đã bỏ sót.
4. Ghi file: `02-test-design/TestDesign_<API>.md` và `03-test-cases/cases.json` (schema xem `templates/test-case-excel-columns.md`).
5. **DỪNG.** Trình bày tóm tắt (số case, phân bổ kỹ thuật, security coverage, state coverage) + path file, rồi hỏi người dùng review.

### B4 — Cập nhật theo review

- Đọc feedback, sửa **toàn diện** cả Test Design lẫn cases.json (không chỉ vá một chỗ).
- Ghi lại thay đổi trong `04-changes/change-log.md`.
- Trình lại → hỏi tiếp. Lặp cho đến khi người dùng **PASS**.

### B5 — Sinh artifact execute

Chỉ chạy khi đã PASS. Thứ tự:

1. `python scripts/generate_excel.py --input 03-test-cases/cases.json --output 03-test-cases/TestCases.xlsx`
2. `node scripts/generate_postman.js --input 03-test-cases/cases.json --out 05-postman`
3. Tạo `06-newman/newman_run.ps1` / `.sh` + config (xem `references/huong-dan-postman-newman.md`).
4. Render các template thành file thật: hướng dẫn execute, CI/CD (`.yml` + report `.md`), bug report, README self-assessment, git commit log.
5. Sinh diagram + pseudocode test-generator theo `templates/test-generator-diagram-template.md` (`.mmd`, `.md`, `.py`, render `.png` qua mermaid-cli nếu có).
6. Báo cáo danh sách file đã sinh cho người dùng.

**Không tự chạy Newman hay test skill** trừ khi người dùng yêu cầu. Việc của skill là chuẩn bị artifact + hướng dẫn.

---

## Cấu trúc tài liệu tham khảo (đọc khi cần)

| File | Khi nào đọc |
|---|---|
| `references/workflow-chi-tiet.md` | Cần chi tiết từng bước, tiêu chí dừng, cách hỏi người dùng |
| `references/ky-thuat-test-design.md` | Bước B3 — cần định nghĩa + ví dụ EP/BVA/Decision/State/Pairwise + security/schema checklist |
| `references/huong-dan-postman-newman.md` | Bước B5 — cần cấu trúc collection, pre-request `X-Student-Id`, data-driven, lệnh Newman |
| `references/huong-dan-cicd.md` | Bước B5 — cần GitHub Actions + 2 sample run (all-pass / one-fail) |

## Template (luôn đọc trước khi viết)

`templates/api-info-extraction-template.md` · `templates/test-design-template.md` · `templates/test-case-excel-columns.md` · `templates/bug-report-template.md` · `templates/readme-self-assessment-template.md` · `templates/ci-cd-report-template.md` · `templates/test-generator-diagram-template.md`

## Scripts có sẵn

| Script | Mục đích |
|---|---|
| `scripts/scaffold_outputs.py` | Tạo khung thư mục output + `cases.template.json` |
| `scripts/generate_excel.py` | JSON cases → workbook `.xlsx` nhiều sheet |
| `scripts/generate_postman.js` | JSON cases → Collection v2.1 + Environment `.json` |
| `scripts/newman_run.ps1` / `.sh` | Chạy Newman, xuất HTML report |

Dùng Python 3.x (cần `openpyxl`: `pip install openpyxl`) và Node.js 18+ (Newman: `npm i -g newman newman-reporter-htmlextra` khi cần chạy thật).

## Lưu ý về AI Audit

Skill này **không** sinh AI Audit Report / AI Critique — dự án đã có skill `ai-audit` chuyên làm việc đó. Nếu người dùng yêu cầu, hãy dùng/nhắc đến skill `ai-audit`.

## Anti-AI-cheat (nhắc người dùng khi bàn giao)

- Header `X-Student-Id` phải có bằng pre-request script + screenshot console.
- Newman report hostname phải khớp deployment (`localhost`/`127.0.0.1` được chấp nhận).
- Diagram test-generator phải do **chính người dùng tự vẽ** khi nộp bài (HW §11) — diagram trong skill chỉ là tài liệu hướng dẫn.
