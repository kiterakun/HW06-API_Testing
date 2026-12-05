# Failure analysis — Newman baseline

Tổng: 32 request có assertion FAIL

| Case | Expected | Actual | bugId | AI label | Assertion fail |
|---|---:|---:|---|---|---|
| PRODUCTS-TC-019 | 200 | 200 | - | INCOMPLETE | Số item = 0 |
| PRODUCTS-TC-024 | 200 | 200 | BUG-01 | INCOMPLETE | Số item = 0 / Không lộ giá trị users |
| PRODUCTS-TC-038 | 200 | 200 | - | INCOMPLETE | Số item = 3 |
| PRODUCTS-TC-039 | 200 | 200 | BUG-01 | VALID | Số item = 0 / Không lộ giá trị users |
| PRODUCTS-TC-041 | 200 | 500 | BUG-02 | VALID | Status code = 200 / Content-Type khớp / Không chứa <h1> / Không chứa Database Error / Không chứa SQLITE_ERROR / Response là array |
| PRODUCTS-TC-042 | 200 | 200 | BUG-03 | INCOMPLETE | Số item = 0 |
| PRODUCTS-TC-044 | 200 | 500 | BUG-01 | VALID | Status code = 200 / Response là array / Số item = 0 / Không dump catalog |
| ORDERS-TC-019 | 400 | 200 | BUG-04 | VALID | Status code = 400 / Field error có kiểu string |
| ORDERS-TC-020 | 200 | 400 | BUG-05 | VALID | Status code = 200 / Field message có kiểu string |
| ORDERS-TC-022 | 400 | 200 | BUG-05 | VALID | Status code = 400 / Field error có kiểu string |
| ORDERS-TC-027 | 403 | 200 | BUG-06 | VALID | Status code = 403 / Field error có kiểu string |
| ORDERS-TC-028 | 404 | 200 | BUG-07 | INCOMPLETE | Status code = 404 / Field error có kiểu string |
| ORDERS-TC-039 | 401 | 200 | BUG-07 | VALID | Status code = 401 / Field error có kiểu string |
| ORDERS-TC-043 | 404 | 400 | BUG-07 | VALID | Status code = 404 |
| CATS-TC-008 | 400 | 200 | BUG-09 | VALID | Status code = 400 / Field error có kiểu string |
| CATS-TC-009 | 400 | 500 | BUG-09 | VALID | Status code = 400 / Field error có kiểu string |
| CATS-TC-010 | 400 | 200 | BUG-09 | VALID | Status code = 400 / Field error có kiểu string |
| CATS-TC-011 | 400 | 500 | BUG-09 | VALID | Status code = 400 / Field error có kiểu string |
| CATS-TC-013 | 400 | 200 | BUG-09 | VALID | Status code = 400 / Field error có kiểu string |
| CATS-TC-017 | 404 | 200 | BUG-10 | INCOMPLETE | Status code = 404 / Field error có kiểu string |
| CATS-TC-019 | 403 | 200 | BUG-08 | VALID | Status code = 403 / Field error có kiểu string |
| CATS-TC-020 | 403 | 200 | BUG-08 | VALID | Status code = 403 / Field error có kiểu string |
| CATS-TC-021 | 403 | 200 | BUG-08 | VALID | Status code = 403 / Field error có kiểu string |
| CATS-TC-023 | 404 | 200 | BUG-10 | INCOMPLETE | Status code = 404 / Field error có kiểu string |
| CATS-TC-028 | 403 | 200 | BUG-08 | VALID | Status code = 403 / Field error có kiểu string |
| CATS-TC-034 | 400 | 200 | BUG-11 | INCOMPLETE | Status code = 400 / Field error có kiểu string |
| CATS-TC-038 | 404 | 200 | BUG-10 | VALID | Status code = 404 / Field error có kiểu string |
| CATS-TC-039 | 403 | 200 | BUG-08 | VALID | Status code = 403 / Field error có kiểu string |
| CATS-TC-040 | 400 | 500 | BUG-09 | VALID | Status code = 400 / Field error có kiểu string |
| CATS-TC-041 | 400 | 200 | BUG-09 | VALID | Status code = 400 / Field error có kiểu string |
| CATS-TC-042 | 400 | 200 | BUG-11 | VALID | Status code = 400 / Field error có kiểu string |
| CATS-TC-043 | 400 | 200 | BUG-09 | VALID | Status code = 400 / Field error có kiểu string |
