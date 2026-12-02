# Test-Generator Diagram & Pseudocode — Template

> Dùng ở bước B5 để tạo artifact cho CLO G9.5 (Create / Agent Skill).
> **Lưu ý quan trọng:** HW §11 yêu cầu diagram nộp bài phải do **chính sinh viên tự vẽ** (self-drawn), không phải AI tạo trực tiếp. Diagram trong skill này là **tài liệu mô tả thiết kế của skill**, sinh viên phải tự thiết kế lại phiên bản của mình khi nộp.

---

## 1. Mermaid diagram (source — copy vào file `.mmd`)

```mermaid
flowchart TD
    A([API Specification]) --> B[Spec Parser<br/>trích endpoint, param, schema]
    B --> C[Requirement Mapper<br/>gắn FR-xx, SEC-xx, state machine]
    C --> D[Technique Selector]
    D --> D1[EP Generator]
    D --> D2[BVA Generator]
    D --> D3[Decision Table Generator]
    D --> D4[State Transition Generator]
    D --> D5[Security Generator]
    D --> D6[Schema Validator Generator]
    D1 & D2 & D3 & D4 & D5 & D6 --> E[Case Combiner<br/>merge, dedupe, assign IDs]
    E --> F{Count per API >= 35?}
    F -- No --> D
    F -- Yes --> G[Human-in-the-loop Gate<br/>VALID / INVALID / INCOMPLETE]
    G --> H[Extend Generator<br/>+5 cases, ưu tiên security/state]
    H --> I[Artifact Emitter<br/>Excel · Postman · Newman · CI/CD]
    I --> Z([Test Suite])
```

---

## 2. Pseudocode (copy vào file `.py` — dạng mô tả, không cần chạy)

```python
def generate_api_tests(spec, sut_context):
    endpoints = parse_spec(spec)                    # endpoint, method, params, schema
    for ep in endpoints:
        ep.requirements = map_fr_sec(ep, sut_context)   # FR-xx, SEC-xx

    cases = []
    for ep in endpoints:
        cases += ep_partition(ep)                   # EP
        cases += boundary_values(ep)                # BVA
        if ep.has_decision_rules():
            cases += decision_table(ep)             # FR-09
        if ep.has_state_machine():
            cases += state_transitions(ep)          # FR-10
        cases += security_cases(ep)                 # SEC-01..07
        cases += schema_cases(ep)                   # response shape

        while count(cases, ep) < 35:                # enforce quota
            cases += more_partitions(ep)

        label = audit_labels(cases)                 # VALID/INVALID/INCOMPLETE
        confirm = human_review(cases, label)        # GATE - bắt buộc
        while not confirm.approved:
            cases = revise(cases, confirm.feedback)
            confirm = human_review(cases, label)

        cases += extend_cases(ep, n=5)              # do người dùng/aut hoàn thiện

    return emit(cases)                              # Excel, Postman, Newman, CI/CD
```

---

## 3. File đầu ra

| File | Nội dung |
|---|---|
| `test_generator.mmd` | Mermaid source (mục 1) |
| `test_generator.png` | Ảnh render từ `.mmd` (qua mermaid-cli) |
| `test_generator.py` | Pseudocode dạng .py (mục 2) |
| `TEST_GENERATOR_DESIGN.md` | Giải thích thiết kế + quyết định + traceability |

## 4. Render PNG

```bash
npx -y @mermaid-js/mermaid-cli -i test_generator.mmd -o test_generator.png -b white
```
