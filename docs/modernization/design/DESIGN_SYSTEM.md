# Design System 2.0 · APPROVED · 2.0.0

Chuẩn chính thức toàn chương trình từ 13/12/2026. Mọi thay đổi nền tảng phải
theo [quy trình thay đổi D04](../DECISIONS.md) và đối chiếu
[mẫu chuẩn](../evidence/phase-03.md).

Phase 03 · 13/12/2026 · [D04 và D11](../DECISIONS.md) ·
[Mẫu và bằng chứng](../evidence/phase-03.md)

## Hướng thiết kế theo [D11](../DECISIONS.md)

Giữ tiêu đề Newsreader lớn, tìm kiếm ở giữa và ba ảnh tỷ lệ cột 1:2:1 của
[pilot đầu tiên](../../../frontend/src/components/preview/heritage/pilot.tsx).
Thanh trên dùng đỏ đậm, logo và mục đang chọn dùng vàng. Trên nền sáng, tiêu đề
dùng đỏ. Trên nền tối, tiêu đề chuyển sang vàng. Dùng public-shell để kế thừa
màu và
[CSS riêng](../../../frontend/src/components/preview/heritage/pilot.module.css)
cho bố cục. Không thay trang gốc hoặc cấp quyền từ mẫu.

## Token ngữ nghĩa

Dùng [globals.css](../../../frontend/src/app/globals.css) và style của component
gốc. Đọc computed style tại phần tử trong từng vùng vì token có phạm vi riêng.
Giữ --theme-bg, --theme-surface, --theme-text, --theme-muted, --theme-border,
--theme-accent và --theme-gold. Không đặt lại màu trong pilot. Ở tiêu đề hero và
danh sách đề cử, --theme-accent đo được là #9d0000 (sáng) và #f6c515 (tối). Đây
là kết quả quan sát, không phải màu áp cho mọi vùng.

Theme theo thv-theme hiện hữu với system, light, dark. Không đảo màu ảnh. Đo
contrast theo cặp thực tế, mục tiêu 4,5:1 cho chữ thường, 3:1 cho chữ lớn và
biên tương tác cần thiết. Màu luôn đi kèm trạng thái bằng chữ.

## Chữ và bố cục

Mẫu THV2-DS-002 theo D04. Dùng Newsreader của dự án để giữ nhận diện trên các
tiêu đề văn hóa. Chữ giao diện ưu tiên Segoe UI Variable Text, Segoe UI, sau đó
đến font sans hệ thống. Không tải thêm font. Giữ nguyên kiểu chữ của bằng xác
lập. Cỡ dưới đây tính theo gốc 16px.

| Vị trí                      | Font và độ đậm | Cỡ chữ và giãn dòng                                         |
| --------------------------- | -------------- | ----------------------------------------------------------- |
| Tên trang chủ               | Newsreader 550 | 11,75vw mobile, 11,25vw tối đa 176px / 1,12                 |
| H1 khám phá, tác phẩm       | Newsreader 550 | 36–72px / 1,22                                              |
| H2 và H3 công khai          | Newsreader 550 | H2 26–44px, tiêu đề hàng nhỏ 21,6–28,8px, H3 23–32px / 1,22 |
| Bài chi tiết, bài cộng đồng | Sans 400       | 17–19px / 1,7, tối đa 62ch                                  |
| Nội dung và biểu mẫu        | Sans 400       | 16px / 1,5–1,625                                            |
| Chú thích, menu             | Sans 600       | Chú thích 14px, menu 15px, menu mobile 12–14px / 1,5        |
| Tiêu đề hồ sơ và ví         | Sans 600       | H1 32–48px, H2 22–30px / 1,3                                |
| Số dư                       | Sans 600       | 26–40px / 1,3, chữ số có độ rộng bằng nhau                  |

Thang khoảng cách 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 px. Lề clamp 16px, 3,2vw,
58px. Shell tối đa 1660px, nghiệp vụ 840px, feed 680px, tìm kiếm 604px. Header
66/76px. Từ 681px chuyển từ một cột sang lưới, trên 900px dùng điều hướng ngang.
Sidebar cho admin tương lai 264px, thu gọn 72px, không lấy cả hai bề rộng khi
viewport hẹp. Mật độ thường 56px/hàng, compact 44px; giữ khoảng chạm. Control
6px, search 12px, ảnh editorial cạnh thẳng, avatar tròn. Chỉ overlay có lớp nền
che, không cần bóng trên các hàng. Lucide 20–24px nhất quán.

## Motion và phản hồi

| Token chuyển động | ms  | Áp dụng                                                          |
| ----------------- | --- | ---------------------------------------------------------------- |
| focus             | 0   | Hiện focus ngay trên bàn phím                                    |
| press             | 80  | Dịch 1px, xác nhận chạm ngay                                     |
| hover             | 120 | Đổi màu, không di chuyển bố cục                                  |
| tab, state        | 120 | Đổi trạng thái chọn và thông báo                                 |
| menu, expand      | 160 | Opacity và translateY ≤4px. Details native không cần animation   |
| modal, navigation | 180 | Hiện nội dung sẵn sàng, không đợi hiệu ứng mới cho tương tác     |
| drawer, sheet     | 220 | Transform theo cạnh mở                                           |
| media             | 220 | Pilot zoom 1,025 trên thiết bị có hover                          |
| loading           | 900 | Nếu cần chỉ báo lặp, ưu tiên progress thật, không thêm delay giả |

Các thời lượng ngoài media là hướng dẫn cho component kế tiếp. Với
prefers-reduced-motion, bỏ dịch chuyển và transition không thiết yếu. Dành chỗ
ảnh trước paint, lazy ngoài màn hình, không tự chạy video. Không dùng chuyển
động để che lỗi hoặc độ trễ. Xem [component](COMPONENT_SPEC.md),
[mobile](MOBILE_GUIDELINES.md),
[ngân sách](../engineering/PERFORMANCE_BUDGET.md).

## Áp dụng chuẩn đã duyệt

D04 · APPROVED. Trước khi chuyển từng màn hình, đối chiếu trang chủ, khám phá,
Hồ sơ và ví ở hai theme. Giữ chữ Việt đầy đủ dấu, thứ bậc hành động, ảnh, focus
và trạng thái theo quyền. Kiểm lại zoom, bàn phím, dữ liệu dài và lỗi. Ghi chênh
lệch cùng ảnh đã lọc vào bằng chứng của task. Không xóa selector cũ theo một lần
đo coverage hoặc sửa chuẩn để hợp thức hóa sai lệch.
