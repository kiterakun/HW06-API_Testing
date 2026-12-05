# Failure analysis — Newman baseline

Tổng: 2 request có assertion FAIL

| Case | Expected | Actual | bugId | AI label | Assertion fail |
|---|---:|---:|---|---|---|
| ORDERS-TC-038 | 400 | 200 | - | VALID | Status code = 400 / Field error có kiểu string |
| ORDERS-TC-041 | 200 | 400 | - | VALID | Status code = 200 / Field message có kiểu string |
