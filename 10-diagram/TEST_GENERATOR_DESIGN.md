# AI-Driven Test Generator — Thiết kế & Pseudocode

> CLO G9.5 (Create). **HW §11: diagram nộp bài phải do chính sinh viên tự vẽ** — file `.mmd` trong thư mục này là tài liệu mô tả thiết kế của skill, sinh viên phải tự thiết kế lại phiên bản nộp bài (dùng bất kỳ tool vẽ nào, nhưng không để AI tạo trực tiếp).

## 1. Mục tiêu

Input: API specification + SRS + codebase. Output: bộ test case tự động (≥35/API), có nhãn audit, có assertion thực thi được, sẵn sàng cho Postman/Newman.

## 2. Quyết định thiết kế

| Quyết định | Lý do |
|---|---|
| Parser tách Spec / SRS / Implementation | expectation ưu tiên `SRS > spec > implementation`; implementation chỉ để gợi ý bug, không được ghi thành requirement |
| 6 generator kỹ thuật chạy song song | EP/BVA/Decision/State/Security/Schema — đúng yêu cầu HW §6 (domain partition + state + security + schema) |
| Vòng lặp quota `>= 35` | Đảm bảo số lượng tối thiểu mà không sinh case rỗng |
| Assertion Builder tách riêng | Human review phát hiện placeholder `<string>`/`\<number>` không thực thi được → phải chuyển thành `pm.test` cụ thể |
| Human gate sau assertion | VALID/INVALID/INCOMPLETE + VALID\* — AI không được tự coi là PASS |
| Extend generator chạy SAU gate | Case tự thêm phải phản ánh feedback thật (16 case mới ở B4), không phải sinh ngay từ đầu |
| Setup folder trong collection | FR-10 stateful dùng `{{orderId}}` + request setup — tránh lẫn trạng thái giữa các case |
| Bug report tách artifact | Chỉ gắn `bugId` khi có evidence probe/execute thật; INCOMPLETE không tự báo bug |

## 3. Traceability thiết kế → artifact HW06

| Thành phần thiết kế | Artifact trong bài | Case minh chứng |
|---|---|---|
| EP/BVA | `02-test-design/TestDesign_*.md` §3–§4 | PRODUCTS-TC-004…016, CATS-TC-005…016 |
| Decision Table | FR-05 search rules, FR-14 authorization matrix | PRODUCTS-TC-017…022, CATS-TC-018…023 |
| State Transition | FR-10 T1–T12 + extend | ORDERS-TC-001…023, 034…036, 041…042 |
| Security Generator | SEC-01…07 + SQLi/IDOR/role/XSS | PRODUCTS-TC-023…029, 039/040/044; ORDERS-TC-027/039/040; CATS-TC-019…021/039 |
| Schema Validator | shape/type/length/HTML error | PRODUCTS-TC-030…032/041; ORDERS-TC-031…033; CATS-TC-031…033/041 |
| Assertion Builder | `case.assert` → `pm.test` trong collection | 130/130 case |
| Human gate | `04-changes/change-log.md`, `review/` | GATE #1 PASS có điều kiện → B4 → PASS |
| Artifact Emitter | Excel, Postman, Newman, CI/CD, bug reports | `03-test-cases/`, `05-postman/`, `06-newman/`, `08-cicd/`, `09-bug-reports/` |

## 4. Giới hạn đã biết

- Không tự chạy Newman / không tự chụp screenshot / không tự đăng GitHub Issue (HW §11).
- Không sinh AI Audit Report & AI Critique — dùng skill `ai-audit`.
- Case MANUAL/E2E (ORDERS-TC-040) bị disable trong Newman — cần thao tác tay.
- Race condition (ORDERS-TC-037) cần runner `Promise.all` riêng — Newman tuần tự không mô phỏng được.

## 5. File đồng hành

- `test_generator.mmd` — Mermaid source
- `test_generator.png` — render (xem lệnh bên dưới; nếu chưa có, tự render)
- `test_generator.py` — pseudocode
- `WORKFLOW.mmd` / `WORKFLOW.png` (trong `skills/`) — workflow 5 bước của skill

Render PNG:

```bash
npx -y @mermaid-js/mermaid-cli -i test_generator.mmd -o test_generator.png -b white
```
