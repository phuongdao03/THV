# Giao diện ví, tài khoản ngân hàng và rút hoa hồng

## Thay đổi

- Tổng quan tách số dư ví thanh toán và hoa hồng khả dụng, kèm lối tắt đến thao
  tác tương ứng.
- Hộp thoại chọn ngân hàng hiển thị nhóm phổ biến, tìm theo tên tiếng Việt có
  dấu hoặc không dấu, tên viết tắt và BIN. Các lựa chọn đến từ
  `GET /wallet/banks` của THV.
- Form lưu tài khoản giữ số 0 đầu, báo lỗi theo trường và chặn gửi trùng trong
  khi lưu. Thẻ tài khoản dùng số đã che, trạng thái xác minh và trạng thái mặc
  định hoặc đang chọn.
- Form rút hỗ trợ số tiền định dạng VND, mức gợi ý trong giới hạn và bước xác
  nhận. Phí phần trăm dự kiến làm tròn xuống theo quy tắc của backend. Lịch sử
  hiển thị phí, số tiền sau phí và trạng thái từ API.
- Quản trị hiển thị ngân hàng trong danh sách, chi tiết và khu vực xác minh,
  dùng quyền và thao tác hiện hành.

## Nguồn và cách đăng ký logo

Đã đối chiếu BIN và tên gọi với
[API Bank của VietQR](https://www.vietqr.io/api-bank),
[danh mục JSON](https://api.vietqr.io/v2/banks) và
[trang demo](https://www.vietqr.io/api-bank/demo). Theo yêu cầu, đã tải logo
ngang của 10 ngân hàng dùng trong bản xem trước từ trường `logo` của danh mục
VietQR. Ảnh được tối ưu thành WebP trong `frontend/public/banks/`.
`bank-logo-map.ts` ánh xạ BIN sang tên tệp nội bộ. `BankLogo` dùng
`fallback.svg` khi thiếu ánh xạ hoặc ảnh không tải được.

Nguồn tải công khai phục vụ việc kiểm tra giao diện cục bộ. Quyền phân phối lại
ảnh trong bản phát hành công khai của THV vẫn cần xác nhận riêng.

Tài khoản đã lưu, lịch sử nạp và chi tiết quản trị dùng BIN từ dữ liệu hiện có.
Danh sách yêu cầu rút thành viên và quản trị chỉ nhận tên ngân hàng snapshot.
Giao diện tìm một kết quả trùng tên duy nhất trong danh mục THV và dùng biểu
tượng mặc định nếu không xác định được BIN. Danh mục VietQR chỉ được đọc khi
chuẩn bị tài nguyên, ngoài luồng xử lý ứng dụng.

Thiết kế tham khảo cách Viora dùng hộp thoại tìm kiếm, chọn tài khoản và kiểm
tra thông tin trước khi gửi.
[Bộ chọn Viora](https://github.com/MHX-Viora/Viora-App/blob/main/components/wallet/bank-picker.tsx),
[màn hình rút Viora](https://github.com/MHX-Viora/Viora-App/blob/main/features/wallet/wallet-withdraw-screen.tsx).

## File trong phạm vi

| Khu vực                       | File                                                                                                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ví                            | `wallet-workspace.tsx`, `wallet-withdrawal-workspace.tsx`, `bank-accounts-panel.tsx`, `bank-account-card.tsx`, `bank-selector.tsx`, `bank-logo.tsx` trong `frontend/src/components/wallet/` |
| Quản trị                      | `admin-withdrawals-workspace.tsx`, `withdrawal-verification-panel.tsx` trong `frontend/src/components/admin/`                                                                               |
| Ánh xạ, tìm kiếm và định dạng | `bank-logo-map.ts`, `bank-search.ts`, `summary.ts`, `withdrawal-preview.ts` trong `frontend/src/lib/wallet/`                                                                                |
| Tài nguyên                    | 10 ảnh `<BIN>.webp` và `fallback.svg` trong `frontend/public/banks/`                                                                                                                        |
| Kiểm thử                      | `bank-logo.test.tsx`, `wallet-withdrawal-workspace.test.tsx`, `withdrawal-preview.test.ts`, `frontend/e2e/wallet-banking.spec.ts`                                                           |
| Bàn giao                      | Tài liệu này và allowlist tương ứng trong `.gitignore`                                                                                                                                      |

## Kiểm tra lại

Chạy `npm test`, `npm run lint`, `npm run typecheck`,
`npm run test:e2e -- wallet-banking.spec.ts membership-wallet.spec.ts` và
`npm --prefix frontend run build`.

Đặt `WALLET_EVIDENCE_DIR=test-results-wallet-evidence` khi chạy Playwright để
lưu ảnh trong thư mục cục bộ của frontend, ở 1440 px, 768 px và 390 px với giao
diện sáng và tối. Dùng thêm `WALLET_EVIDENCE_BASELINE=1` khi chạy riêng
`wallet-banking.spec.ts` trên phiên bản trước thay đổi. Các yêu cầu lưu tài
khoản và rút tiền dùng dữ liệu giả lập.
