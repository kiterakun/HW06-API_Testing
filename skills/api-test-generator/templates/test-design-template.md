# Test Design — <TÊN API>

> Sinh ở bước B3. Phải áp dụng đầy đủ: EP, BVA, Decision Table, State Transition, Pairwise, Security, Schema.
> Mục 8 là tóm tắt để trình người dùng ở GATE #1.

## 1. Thông tin chung

| Mục | Giá trị |
|---|---|
| API | <method> <path> |
| Pool | A / B / C |
| Nguồn thiết kế | API spec + SRS (FR-xx, SEC-xx) |
| Số test case | <≥35> (trong đó extend: <≥5>) |
| Người thiết kế | AI (đã review bởi: <tên>) |

## 2. Giả định & phạm vi

- <giả định về data seed, user test, admin account>
- <API nào KHÔNG test và lý do>

## 3. Phân vùng tương đương (EP)

| Parameter | Lớp hợp lệ | Lớp không hợp lệ | ID case |
|---|---|---|---|
| <email> | <user@domain.com> | <thiếu @, rỗng, SQLi> | TC-001… |

## 4. Giá trị biên (BVA)

| Parameter | Ngưỡng | min-1 | min | min+1 | max-1 | max | max+1 | ID case |
|---|---|---|---|---|---|---|---|---|
| <password length> | 8 | 7 | 8 | 9 | – | – | – | TC-0xx |

## 5. Decision Table (nếu có rule kết hợp)

| Rule | C1 | C2 | C3 | C4 | C5 | Expected | ID case |
|---|---|---|---|---|---|---|---|
| R1 | T | T | T | T | T | Success | TC-0xx |

> FR-09 coupon dùng 5 điều kiện C1…C5. Xem `ky-thuat-test-design.md`.

## 6. State Transition (nếu có state)

| # | Từ | Sang | Actor | Expected | ID case |
|---|---|---|---|---|---|
| T1 | pending | confirmed | admin | 200 | TC-0xx |

## 7. Security & Schema

### Security (SEC-01…SEC-07)

| SEC | Case ID | Kỳ vọng |
|---|---|---|
| SEC-02 | TC-0xx | 401 khi thiếu token |

### Schema validation

| Case ID | Status | Shape kỳ vọng |
|---|---|---|
| TC-0xx | 200 | `{token:string, user:object}` |

## 8. Tóm tắt phân bổ (trình review)

| Nhóm | Số case |
|---|---|
| Happy path | <3> |
| EP | <8> |
| BVA | <5> |
| Decision/State | <6> |
| Security | <7> |
| Schema | <3> |
| Extend | <5> |
| **Tổng** | **<≥35>** |

**Coverage đặc thù:**
- Security: <SEC-01…07 đã phủ những cái nào>
- State: <chuyển đổi nào đã test>
- Extend: <5 case tự thêm + lý do AI bỏ sót>

## 9. Kết luận thiết kế

<Đánh giá mức độ rủi ro, bug tiềm ẩn phát hiện khi đối chiếu spec vs implementation (ghi chú, chưa tính là bug cho đến khi execute).>
