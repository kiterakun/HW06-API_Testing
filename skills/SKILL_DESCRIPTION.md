# SKILL DESCRIPTION — `api-test-generator`

> Tài liệu mô tả đầy đủ skill dành cho người mới. Bao gồm: skill là gì, workflow, sơ đồ Mermaid + PNG, pseudocode, cấu trúc, output và cách dùng.

---

## 1. Định nghĩa

**`api-test-generator`** là một Agent Skill (OpenCode) tự động hoá pipeline **API Testing** theo bài HW06. Nó nhận vào API specification / codebase của SUT và điều phối OpenCode sinh ra toàn bộ tài liệu: Test Design, Test Cases, Postman Collection, Newman, CI/CD, bug report, README self-assessment và diagram/pseudocode của test generator.

Skill được cài tại hai nơi:
- `.opencode/skills/api-test-generator/` — để OpenCode triệu hồi trực tiếp.
- `HW06-API_Testing/skills/api-test-generator/` — bản lưu trữ/copy để nộp bài.

**Bloom-AI level:** G9.2 (Apply) · G9.3 (Analyse) · G9.4 (Collaborate) · G9.5 (Create).

---

## 2. Triết lý thiết kế

Skill không phải "một prompt khổng lồ". Nó áp dụng đúng 4 nguyên tắc của bài:

1. **AI-First có kỷ luật:** dẫn AI đi từng bước của kỹ thuật kiểm thử, không dùng prompt kiểu "sinh hết test case rồi chạy luôn".
2. **Human review:** mọi output AI phải được người dùng soát; skill có cổng dừng bắt buộc.
3. **Ghi vết đầy đủ:** mỗi case có nhãn `VALID`/`INVALID`/`INCOMPLETE` + lý do, mỗi场 sửa có change log.
4. **Output là tài liệu text-based:** Markdown + Excel + JSON, đúng định dạng nộp bài.

---

## 3. Sơ đồ Workflow (Mermaid + PNG)

Nguồn: [`WORKFLOW.mmd`](WORKFLOW.mmd) · Ảnh: [`WORKFLOW.png`](WORKFLOW.png)

```mermaid
flowchart TD
    Start([Người dùng gọi skill]) --> S1
    subgraph B1["B1 · Xác định phạm vi"]
        S1["Liệt kê API theo Pool A/B/C"] --> S1b{"Đã chỉ định API?"}
        S1b -- Chưa rõ --> S1c["Đề xuất 3 API: 1 Pool A + 1 Pool B + 1 Pool C"]
        S1c --> S1d["Xác nhận với người dùng"]
        S1d --> S1e{"Đồng ý?"}
        S1e -- Không --> S1c
        S1b -- Rõ --> S2
        S1e -- Có --> S2
    end
    subgraph B2["B2 · Trích xuất thông tin API"]
        S2["Đọc api_specification.md, server.js, README.md SRS"] --> S2b["Trích endpoint, method, params, schema, SEC-01..07, FR-10, FR-09"]
        S2b --> S2c{"Đủ và rõ?"}
        S2c -- Thiếu --> S2d["Hỏi lại người dùng"]
        S2d --> S2b
        S2c -- Đủ --> S3
    end
    subgraph B3["B3 · Test Design + Test Case"]
        S3["EP · BVA · Decision Table · State Transition · Pairwise"] --> S3b["Sinh >=35 case/API + nhan VALID/INVALID/INCOMPLETE"]
        S3b --> GATE1{{"GATE #1 · DUNG REVIEW"}}
    end
    GATE1 -->|Chưa đạt| S4
    GATE1 -->|PASS| S5
    subgraph B4["B4 · Cap nhat theo review"]
        S4["Doc feedback nguoi dung"] --> S4b["Sua toan dien Test Design + Test Case"]
        S4b --> S4c{"Pass chua?"}
        S4c -- Chua --> GATE1
        S4c -- Roi --> S5
    end
    subgraph B5["B5 · Sinh artifact execute"]
        S5["Excel qua Python script"] --> S5b["Postman v2.1 + env + pre-request X-Student-Id qua Node"]
        S5b --> S5c["Newman config + script chay"]
        S5c --> S5d["Huong dan execute + CI/CD + bug report + README"]
        S5d --> S5e["Diagram + pseudocode test-generator"]
        S5e --> Done([Hoan tat ban giao])
    end
    style GATE1 fill:#ffd966,stroke:#bf9000,stroke-width:2px
    style Done fill:#93c47d,stroke:#274e13
    style Start fill:#93c47d,stroke:#274e13
```

**Giải thích cổng dừng:**
- **GATE #1** sau B3: skill dừng, trình Test Design + Test Case, hỏi người dùng.
- **Vòng B4**: lặp sửa → review cho đến khi người dùng nói PASS. Chỉ khi PASS mới sang B5.

---

## 4. Thiết kế AI-driven Test Generator (Mermaid + PNG + pseudocode)

Đây là phần ứng với CLO **G9.5 Create** (HW §7). Nguồn: [`TEST_GENERATOR.mmd`](TEST_GENERATOR.mmd) · Ảnh: [`TEST_GENERATOR.png`](TEST_GENERATOR.png) · Pseudocode: [`PSEUDOCODE.py`](PSEUDOCODE.py)

```mermaid
flowchart TD
    A([API Specification]) --> B["Spec Parser<br/>trich endpoint, param, schema"]
    B --> C["Requirement Mapper<br/>gan FR-xx, SEC-xx, state machine"]
    C --> D["Technique Selector"]
    D --> D1["EP Generator"]
    D --> D2["BVA Generator"]
    D --> D3["Decision Table Generator"]
    D --> D4["State Transition Generator"]
    D --> D5["Security Generator"]
    D --> D6["Schema Validator Generator"]
    D1 & D2 & D3 & D4 & D5 & D6 --> E["Case Combiner<br/>merge, dedupe, assign IDs"]
    E --> F{"Count per API >= 35?"}
    F -- No --> D
    F -- Yes --> G["Human-in-the-loop Gate<br/>VALID / INVALID / INCOMPLETE"]
    G --> H["Extend Generator<br/>+5 cases, uu tien security/state"]
    H --> I["Artifact Emitter<br/>Excel / Postman / Newman / CI-CD"]
    I --> Z([Test Suite])
    style G fill:#ffd966,stroke:#bf9000,stroke-width:2px
    style Z fill:#93c47d,stroke:#274e13
```

**Quyết định thiết kế chính:**

| Quyết định | Lý do |
|---|---|
| Tách Parser ↔ Mapper ↔ Selector | Spec (endpoint) và requirement (FR/SEC) là hai nguồn khác nhau; tách ra dễ audit traceability. |
| 6 generator kỹ thuật chạy song song | HW bắt buộc EP + BVA + decision table + state + security + schema; chạy riêng biệt để đếm quota từng nhóm. |
| Vòng lặp `while count < 35` | Đảm bảo hard requirement ≥35 case/API thay vì hy vọng AI sinh đủ. |
| Cổng human review trong generator | Phản ánh nguyên tắc "Human review" của bài; trước khi extend phải có PASS. |
| Extend generator riêng | ≥5 case do người/author thêm, có `extendReason` giải thích AI bỏ sót. |
| Artifact emitter tách script | Excel/Postman/CI-CD sinh bởi script deterministic, tránh AI tự viết JSON dễ lỗi. |

**Pseudocode tóm tắt** (đầy đủ trong `PSEUDOCODE.py`):

```python
def generate_api_tests(spec, sut_context):
    endpoints = parse_spec(spec)
    for ep in endpoints:
        ep.requirements = map_fr_sec(ep, sut_context)
        cases = []
        cases += ep_partition(ep) + boundary_values(ep)
        if ep.requirements.has_decision_rules: cases += decision_table(ep)
        if ep.requirements.has_state_machine:   cases += state_transitions(ep)
        cases += security_cases(ep) + schema_cases(ep)
        while count(cases, ep) < 35: cases += more_partitions(ep)
        decision = human_review(cases, audit_labels(cases))   # GATE
        while not decision.approved:
            cases = revise(cases, decision.feedback)
            decision = human_review(cases, audit_labels(cases))
        cases += extend_cases(ep, n=5)
    return emit(cases)
```

> **Lưu ý học thuật:** HW §11 yêu cầu diagram test-generator bạn nộp phải **tự vẽ** (self-drawn). Sơ đồ ở đây là tài liệu mô tả thiết kế của skill — khi nộp bài bạn phải tự thiết kế/vẽ lại phiên bản của mình.

---

## 5. Cấu trúc skill

```
api-test-generator/
├── SKILL.md                       # Frontmatter + điều phối + trigger
├── references/
│   ├── workflow-chi-tiet.md       # 5 bước, điều kiện dừng, cách hỏi user
│   ├── ky-thuat-test-design.md    # EP, BVA, decision table, state, pairwise, security, schema
│   ├── huong-dan-postman-newman.md# Collection v2.1, X-Student-Id, Newman, data-driven
│   └── huong-dan-cicd.md          # GitHub Actions + 2 sample run
├── templates/
│   ├── api-info-extraction-template.md
│   ├── test-design-template.md
│   ├── test-case-excel-columns.md
│   ├── bug-report-template.md
│   ├── readme-self-assessment-template.md
│   ├── ci-cd-report-template.md
│   └── test-generator-diagram-template.md
└── scripts/
    ├── scaffold_outputs.py        # tạo khung output + cases.template.json
    ├── generate_excel.py          # cases.json -> .xlsx (openpyxl)
    ├── generate_postman.js        # cases.json -> Collection + Environment
    ├── newman_run.ps1 / .sh       # chạy Newman + HTML report
```

---

## 6. Output đầu ra (12 loại)

Xem bảng chi tiết trong [`README.md`](README.md) mục 5. Tóm lại: Markdown (API info, Test Design, hướng dẫn, CI/CD, bug, README), Excel (`.xlsx`), JSON (Postman collection + environment + cases), PowerShell/Bash (Newman), YAML (GitHub Actions), và Mermaid/PNG/PY (diagram + pseudocode).

---

## 7. Cách render PNG

```bash
npx -y @mermaid-js/mermaid-cli -i WORKFLOW.mmd -o WORKFLOW.png -b white
npx -y @mermaid-js/mermaid-cli -i TEST_GENERATOR.mmd -o TEST_GENERATOR.png -b white
```

---

## 8. Tài liệu liên quan

| File | Nội dung |
|---|---|
| `README.md` | Hướng dẫn nhanh cho người mới |
| `WORKFLOW.mmd/.png` | Sơ đồ 5 bước + GATE |
| `TEST_GENERATOR.mmd/.png` | Sơ đồ thiết kế generator |
| `PSEUDOCODE.py` | Pseudocode dạng .py |
| `api-test-generator/` | Skill hoàn chỉnh |
