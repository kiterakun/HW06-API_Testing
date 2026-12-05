# Bug Report — Admin không hủy được đơn ở trạng thái shipping (state machine sai)

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-12` |
| Severity | High |
| API | `PUT /api/admin/orders/:id/status` |
| Test case ID | ORDERS-TC-020 |
| Phát hiện bởi | Newman full-suite execution 2026-12-05 (case có expectation theo SRS, AI đã sinh case nhưng chưa có bug report) |
| Trạng thái | Open — [GitHub Issue https://github.com/kiterakun/HW06-API_Testing/issues/12](https://github.com/kiterakun/HW06-API_Testing/issues/12) |

## 2. Mô tả

FR-10 (SUT README lines 141–161) mô tả rõ: ở trạng thái `shipping`, **Admin** được phép hủy đơn (`[User/Admin hủy]`); chỉ **User** bị cấm tự hủy. Tuy nhiên `server.js:547` chỉ cho phép chuyển `shipping → delivered`, không cho phép `shipping → canceled`, nên admin nhận `400 Invalid state transition`.

## 3. Steps to Reproduce

1. Reset DB (`node database.js`), khởi chạy backend, login lấy `adminToken` và `userToken`.
2. `POST /api/checkout` (user) → lưu `orderId`.
3. `PUT /api/admin/orders/{{orderId}}/status` body `{"status":"confirmed"}` → 200.
4. `PUT /api/admin/orders/{{orderId}}/status` body `{"status":"shipping"}` → 200.
5. `PUT /api/admin/orders/{{orderId}}/status` body `{"status":"canceled"}` với admin token + `X-Student-Id: 23120341`.

## 4. Expected Result

`200` + `{"message":"Order status updated"}`, đơn chuyển sang `canceled` (trạng thái kết thúc).

## 5. Actual Result

`400` + `{"error":"Invalid state transition from shipping to canceled"}`. Đơn vẫn ở `shipping`.

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug (thật, Playwright) | [BUG-12.png](screenshots/BUG-12.png) |
| GitHub Issue | https://github.com/kiterakun/HW06-API_Testing/issues/12 |
| Response thực tế | HTTP **400** — `{"error":"Invalid state transition from shipping to canceled"}` |
| Newman HTML report | [Newman_FULL.html](../06-newman/Newman_FULL.html) — case ORDERS-TC-020 |
| Newman log / phân tích | [failure_analysis.md](../06-newman/failure_analysis.md) |
| Script tạo evidence | `09-bug-reports/capture_evidence.js` (chạy lại được) |

> Mọi request mang header `X-Student-Id: 23120341` qua pre-request script; screenshot chụp từ response thật tại `127.0.0.1:3000`.

## 7. Root cause

`server.js:547`: `if (currentStatus === "shipping" && status === "delivered") isValidTransition = true;` — thiếu nhánh `(status === "delivered" || status === "canceled")` như các trạng thái `pending`/`confirmed`.

## 8. Gợi ý fix

```js
if (currentStatus === "shipping" && (status === "delivered" || status === "canceled")) isValidTransition = true;
```

## 9. Ghi chú

Đây là bug **bổ sung phát hiện trong lúc execute** — không nằm trong 11 bug của review trước đó. Case `ORDERS-TC-020` do AI sinh đúng expectation theo SRS nhưng chưa được gắn bug report; human review khi đối chiếu Newman log đã xác nhận và đặt nhãn `BUG-12`.
