# Mobile, tablet và PWA · APPROVED · 2.0.0

Chuẩn chính thức toàn chương trình từ 13/12/2026. Mọi thay đổi nền tảng phải
theo [quy trình thay đổi D04](../DECISIONS.md) và đối chiếu
[mẫu chuẩn](../evidence/phase-03.md).

Áp dụng theo [D04](../DECISIONS.md). Áp dụng khi làm mẫu, kiểm lại tại
THV2-MOB-001 và THV2-MOB-002. Kế thừa [thiết kế](DESIGN_SYSTEM.md) và
[ma trận thiết bị](../quality/TEST_PLAN.md).

| Tình huống             | Tiêu chí quan sát                                                                                                                           | Bằng chứng cần lưu                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 320–390 px và chữ 200% | Ưu tiên nội dung chính, filter thu gọn có số điều kiện, không tràn ngang trang. CTA không che field. Mục tiêu vùng chạm 44×44 CSS px        | Kích thước viewport, overflow và thứ tự focus                                    |
| Tablet và landscape    | Chọn số cột theo bề rộng khả dụng. Sidebar thu lại trước khi ép dòng số tiền hoặc nhãn. Bảng cuộn trong vùng có tiêu đề                     | Xoay máy khi mở chi tiết, giữ bộ lọc và vị trí                                   |
| Safe area và bàn phím  | Đối chiếu navigation.css, community-chat.css và globals.css. Tính inset một lần. Giữ composer, lỗi đầu tiên và nút gửi trong vùng nhìn thấy | IME tiếng Việt, mở/đóng bàn phím, notch, focus sau đổi chiều                     |
| Touch và trợ năng      | Không yêu cầu hover. Cử chỉ có nút tương đương. Không chặn zoom. Tôn trọng reduced motion, phản hồi đầu mục tiêu ≤100 ms                    | Kiểm keyboard, screen reader, hai theme, mạng yếu và chạm liên tiếp              |
| Install và offline     | Thử /install, deep link, /offline và khởi chạy standalone. Không cache chung dữ liệu riêng hoặc báo ghi thành công khi offline              | Kiểm logout, đổi tài khoản, mất mạng, nối lại và Back                            |
| Cập nhật hai tab       | Kiểm frontend/public/sw.js với hai phiên bản staging. Cảnh báo khi có nguy cơ mất dữ liệu chưa lưu                                          | Tab nhập draft, tab nhận update. Kiểm tính nhất quán sau reload và thu hồi quyền |

Mẫu Chrome 390/768 của Phase 01 chỉ phản ánh các trang đã đo. iOS Safari,
Android thực, standalone, IME và cập nhật nhiều tab đang NOT_TESTED. Ghi máy,
OS, theme, trạng thái mạng và kết quả theo
[quy ước bằng chứng](../evidence/README.md).

## Phase 03 · D11

Khôi phục bố cục D09. Thanh dưới dùng màu nền và màu nhấn của theme hiện tại.
Các chức năng gốc tiếp tục dùng điều hướng theo vai trò khi rời bản mẫu.

### D09 · Phân vùng theo thao tác

- 320–680px dùng một cột, tìm kiếm co theo chữ và nút 46px. Ưu tiên ảnh đầu
  trong luồng đọc, giữ tỷ lệ 1,26 ở trang chủ. 681–900px dùng lưới rộng hơn
  nhưng giữ điều hướng ở đáy. Trên 900px chuyển nav lên header. Mỗi màn hình có
  một vùng cuộn chính.
- Thanh đáy cố định có 5 mục kèm chữ. Dành khoảng đáy tính cả
  safe-area-inset-bottom. Cuộn field vào vùng nhìn thấy và không đặt hành động
  tài chính bên dưới bàn phím. Trên thiết bị thật, thử IME tiếng Việt, chuyển
  app, quay ngang, zoom và focus ở cuối form.
- Với bộ lọc phức tạp dự kiến dùng bottom sheet. Khi mở, đặt focus vào tiêu đề
  hoặc field đầu, giữ lựa chọn tạm. Nút Áp dụng mới cập nhật URL. Đóng hoặc Back
  hủy thay đổi tạm trước khi rời trang. Không bắt buộc kéo để đóng.
- Back từ ảnh đóng viewer nếu đang mở, sau đó mới rời bài. Trong pilot dùng
  Escape hoặc nút đóng. Cần kiểm riêng Android Back, vị trí cuộn khi feed thay
  đổi và cập nhật service worker hai tab trước rollout.
- [E08](../evidence/phase-03.md) ghi kiểm thử Chrome, trạng thái lỗi, bàn phím
  và giới hạn. Chưa kiểm chứng chu trình cài đặt, bàn phím ảo thật, màn hình
  khuyết vật lý hoặc PWA offline.
