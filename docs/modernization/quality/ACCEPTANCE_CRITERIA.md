# Tiêu chí nghiệm thu áp dụng từng task

| Cổng           | Bằng chứng bắt buộc                                                                                                                                                                | Không đạt khi                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| A1 Phạm vi     | ID, parent đã đạt, SHA, URL, persona, file, owner và chấp thuận D04/D06 nếu liên quan                                                                                              | Thay API, DB, quyền hoặc luồng không có quyết định                                     |
| A2 Nghiệp vụ   | Test thuận, biên, lỗi, retry và tính nhất quán sau reload                                                                                                                          | Sai trạng thái, trùng lệnh, mất draft đã lưu hoặc lộ dữ liệu                           |
| A3 Trải nghiệm | So mẫu đã duyệt ở mobile/tablet/desktop, cả theme và mọi trạng thái liên quan                                                                                                      | Tràn ngang, che input, không có đường phục hồi, CTA không rõ hoặc thay logo            |
| A4 Trợ năng    | [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/), axe và kiểm thủ công. Text thường 4.5:1, lớn 3:1, keyboard, focus, label, reduced motion, live region. Mục tiêu nội bộ hit area 44px | Vi phạm nghiêm trọng chưa giải quyết, phụ thuộc màu hoặc chỉ dùng chuột                |
| A5 Hiệu năng   | So trước/sau cùng điều kiện, [budget](../engineering/PERFORMANCE_BUDGET.md), console, API và trace liên quan                                                                       | Regression chưa giải thích và phê duyệt, console nghiêm trọng hoặc tuyên bố p75 từ lab |
| A6 An toàn     | Role × grant × owner, cache sau thu hồi, secret scan, rollback và test S1–8 liên quan                                                                                              | Sai quyền, mất dữ liệu, số dư lệch, proof sai hoặc còn blocker P0                      |
| A7 Bàn giao    | Test ID, command, môi trường, kết quả, artifact đã lọc, reviewer và quyết định                                                                                                     | Thiếu bằng chứng, CI chưa chạy mà ghi PASS hoặc chỉ có screenshot                      |

TODO → IN_PROGRESS → TESTING → REVIEW → DONE. BLOCKED nếu thiếu điều kiện.
NOT_TESTED là kết quả đo, không thay cho PASS. N/A cần lý do và người duyệt.
Task tài liệu dùng kiểm tra coverage, link, cấu trúc, diff và truy nguyên nguồn.
Cổng runtime không áp dụng cho thay đổi chỉ tài liệu, vẫn bắt buộc trước triển
khai.
