# Workflow chi tiết — api-test-generator

Tài liệu này mô tả chính xác 5 bước, CONDITIONS DỪNG và cách hỏi người dùng. Đọc kỹ trước khi bắt đầu pipeline.

## Sơ đồ tổng

```mermaid
flowchart TD
    A([Bắt đầu]) --> B1[B1 · Scope]
    B1 --> Q1{Scope rõ?}
    Q1 -- Không --> H1[Hỏi user · question tool]
    H1 --> B1
    Q1 -- Có --> B2[B2 · Trích xuất info]
    B2 --> Q2{Đủ info?}
    Q2 -- Không --> H2[Hỏi user]
    H2 --> B2
    Q2 -- Có --> B3[B3 · Test Design + Cases]
    B3 --> G{{GATE #1 · DỪNG review}}
    G -- Chưa đạt --> B4[B4 · Sửa theo feedback]
    B4 --> G
    G -- PASS --> B5[B5 · Sinh artifact]
    B5 --> Z([Bàn giao])
```

---

## B1 — Xác định phạm vi API

**Mục tiêu:** Có danh sách API cụ thể cần test, được người dùng xác nhận.

**Input:** Yêu cầu của người dùng + (nếu có) `api_specification.md` / codebase.

**Hành động:**
1. Đọc spec/codebase, liệt kê API theo pool:
   - **Pool A**: Authentication, Categories, Products (FR-01…FR-06)
   - **Pool B**: Cart, Checkout, Coupon, Order (FR-07…FR-11)
   - **Pool C**: Web Admin (FR-12…FR-19)
   - **Pool D**: Mobile — KHÔNG dùng cho homework này.
2. Nếu người dùng đã chỉ định → dùng danh sách đó.
3. Nếu chưa → đề xuất mặc định 3 API (1 mỗi Pool A/B/C), kèm lý do chọn.
4. Dùng `question` tool để hỏi xác nhận. Nếu người dùng đổi → cập nhật và hỏi lại.

**Definition of done:** Có `01-api-info/scope.md` với bảng:
| STT | Pool | API | Method | Lý do chọn | Trạng thái xác nhận |
|---|---|---|---|---|---|

**Lỗi thường gặp:** Chọn 2 API cùng pool, hoặc chọn API Pool D → phải sửa.

---

## B2 — Trích xuất thông tin API

**Mục tiêu:** Có đủ thông tin để thiết kế test mà không cần đoán.

**Nguồn cần đọc theo thứ tự ưu tiên:**
1. `api_specification.md` — endpoint, method, body, response mẫu.
2. `README.md` (SRS) — FR-xx, SEC-01…SEC-07, điều kiện nghiệp vụ.
3. `server.js` / controller — implementation thực tế (để biết bug tiềm ẩn, response shape thật).
4. `database.js` — schema, ràng buộc DB.
5. Tài liệu khác (Postman collection cũ, OpenAPI, issue tracker).

**Thông tin bắt buộc trích cho MỖI API:**

| Nhóm | Trường |
|---|---|
| Định danh | method, path, base URL, mô tả |
| Tham số | path param, query param, body field — kiểu, bắt buộc, ràng buộc, giá trị mẫu |
| Schema | request schema, response success schema, response error schema, status codes |
| Bảo mật | auth type (JWT / admin role), SEC-xx liên quan |
| Nghiệp vụ | FR-xx, state machine (nếu có), decision rules (nếu có) |
| Traceability | file nguồn + số dòng |

**Quy tắc dừng:** Nếu bất kỳ trường nào ở trên là `?`, `chưa rõ`, hoặc chỉ có trong implementation mà không có trong spec → **HỎI người dùng** (`question` tool). Không được tự suy diễn rồi ghi vào tài liệu như sự thật. Ghi rõ phần nào là "theo spec", phần nào là "theo implementation" để sau này audit.

**Definition of done:** Mỗi API có 1 file `01-api-info/<slug>.md` điền đầy theo `templates/api-info-extraction-template.md`.

---

## B3 — Test Design + Test Case

**Mục tiêu:** Tài liệu Test Design + ≥35 test case/API, có nhãn audit, sẵn sàng cho người dùng review.

**Hành động:**
1. Đọc `references/ky-thuat-test-design.md`.
2. Với mỗi API, lập:
   - bảng phân vùng tương đương (EP) cho từng param,
   - bảng giá trị biên (BVA),
   - decision table (nếu có rule kết hợp),
   - state transition table (nếu có state),
   - security test checklist (SEC-01…SEC-07),
   - schema validation matrix (status + shape).
3. Sinh case: mỗi case có ID duy nhất `<API>-TC-001`…, technique, precondition, data, steps, expected, AI label + reason.
4. Phân bổ tối thiểu (tham khảo, có thể điều chỉnh nhưng tổng ≥35):
   - Happy path: 3–5
   - EP/BVA: 12–15
   - Decision table / State transition: 6–10
   - Security: 5–7
   - Schema/format: 3–5
   - Extend (tự thêm): ≥5
5. Đánh nhãn: `VALID` (đúng & đủ), `INVALID` (sai expectation/spec), `INCOMPLETE` (thiếu bước/expected). Sửa INVALID/INCOMPLETE trước khi trình, nhưng vẫn giữ lại nhãn + lý do để audit trail.
6. Ghi file: `02-test-design/TestDesign_<slug>.md`, `03-test-cases/cases.json`.

**CỔNG DỪNG BẮT BUỘC (GATE #1):**
- Dừng mọi công việc khác.
- In ra màn hình: số API, số case/API, phân bổ kỹ thuật, số case security, số case state, số case extend, path file.
- Dùng `question` tool hỏi: "Anh/chị review Test Design + Test Case tại <path>. PASS hay cần sửa? Nếu sửa, nêu cụ thể."

---

## B4 — Cập nhật theo review (vòng lặp)

**Mục tiêu:** Đạt sự đồng ý cuối cùng của người dùng.

**Hành động:**
1. Đọc feedback. Phân loại: (a) sai kỳ vọng, (b) thiếu case, (c) sai format/schema, (d) góp ý chung.
2. Sửa **toàn diện**: cập nhật cả TestDesign_*.md lẫn cases.json, không chỉ sửa một case đơn lẻ.
3. Ghi change log: `04-changes/change-log.md` — vòng thứ N, feedback, thay đổi, file ảnh hưởng.
4. Trình lại → hỏi lại bằng `question` tool.
5. Lặp vô hướng cho đến khi người dùng trả lời **PASS / đồng ý / ok**.

**Không được:** Tự coi là PASS khi người dùng im lặng; tự sang B5 khi chưa có câu trả lời xác nhận.

---

## B5 — Sinh artifact execute

**Điều kiện vào:** Người dùng đã PASS ở B4.

**Thứ tự thực hiện:**

| # | Việc | Lệnh / file |
|---|---|---|
| 1 | Tạo khung output (nếu chưa có) | `python scripts/scaffold_outputs.py --out <output-dir>` |
| 2 | Sinh Excel | `python scripts/generate_excel.py --input cases.json --output TestCases.xlsx` |
| 3 | Sinh Postman | `node scripts/generate_postman.js --input cases.json --out <output-dir>/05-postman` |
| 4 | Sinh Newman script | copy `scripts/newman_run.ps1` / `.sh` + config |
| 5 | Render hướng dẫn execute | `templates/` → `06-execution-guide/HUONG_DAN_EXECUTE.md` |
| 6 | Render CI/CD | `templates/ci-cd-report-template.md` + `references/huong-dan-cicd.md` → `.yml` + `CI_CD_REPORT.md` |
| 7 | Bug report | `templates/bug-report-template.md` → `08-bug-reports/` (chỉ điền bug có evidence thật) |
| 8 | README | `templates/readme-self-assessment-template.md` → `README.md` |
| 9 | Diagram + pseudocode | `templates/test-generator-diagram-template.md` → `.mmd`, `.png`, `.py`, `.md` |
| 10 | Git log | `09-git-log/commit-log.txt` (hướng dẫn, không tự tạo commit) |

**Definition of done:** Có đủ 12 output như `SKILL.md` mục 5, và báo cáo danh sách file cho người dùng.

**Không làm:** Không tự chạy Newman, không tự commit, không tự tạo screenshot — những thứ đó cần evidence thật từ người dùng (HW §11).
