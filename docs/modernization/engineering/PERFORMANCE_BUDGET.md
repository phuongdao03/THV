# Ngân sách hiệu năng đề xuất

[P01–03](../audit/PERFORMANCE_AUDIT.md) là mẫu quan sát. Ngưỡng dưới áp dụng cho
ứng viên, chưa cam kết SLA. Đo field theo nhóm route, loại máy, cửa sổ 28 ngày,
báo n và độ phủ. [Core Web Vitals](https://web.dev/articles/vitals) p75 LCP
≤2.500 ms, INP ≤200 ms, CLS ≤0,1. Thiếu dữ liệu thì ghi NOT_TESTED. Lab public
Lighthouse Performance ≥90, Accessibility ≥95, TTFB ≤800 ms, phản hồi đầu ≤100
ms, TBT đề xuất ≤200 ms. Không có lỗi console nghiêm trọng hoặc overflow ngang.

| Nhóm                       | JS cold KiB | Ảnh đầu KiB             | API đọc p95 ms  | Click → URL ms | Căn cứ                                              |
| -------------------------- | ----------- | ----------------------- | --------------- | -------------- | --------------------------------------------------- |
| /                          | 305         | 210 mobile, 355 desktop | chưa thấy /api/ | 160 tới works  | 302 JS, ảnh 206/352, 125–142 ms                     |
| /works, /search, detail    | 320         | 355                     | 550             | 180            | shell +18, API mẫu cao nhất 506, click 142          |
| /community, profile        | 330         | 400                     | 700             | 200            | JS tăng 10, API 663, cần đo media cold              |
| /verify, guide, auth       | 315         | 210                     | 550             | 180            | verify tăng 7, API mượn mốc works                   |
| Workspace, admin, HR       | 350         | 210                     | 700             | 250            | tạm mượn mốc feed, hiệu chỉnh M00                   |
| Ví, thanh toán, chứng nhận | 330         | 210                     | 700             | 200            | tạm theo feed, tách trả lời ban đầu khỏi settlement |

Dùng encoded bytes trước tương tác, CSS ≤80 KiB và font ≤215 KiB từ 76 và 211
KiB ở /. API mẫu là thời gian trình duyệt, không phải p95. Mục tiêu đọc trên
staging cùng RTT, báo riêng server; chưa áp cho ghi, upload, RPC hoặc callback.
Không cộng JS tăng thêm như kích thước bundle chính xác.

Đo 5 cặp cold/warm mỗi URL trên production build staging, cùng thiết bị, seed,
theme và mạng. Báo median, max và từng mẫu. Chạy riêng profile giới hạn CPU 4×,
RTT 150 ms, down 1,6 Mbps, up 750 Kbps. Tối thiểu 100 mẫu mỗi endpoint staging
theo tải đã duyệt trước p95. Tách lỗi, timeout, cache hit/miss. Mọi regression
cần giải thích và duyệt dù còn dưới trần. Đo lại cùng SHA nếu nhiễu, không loại
mẫu tùy ý.

D214–215 · Đếm riêng CSS áp dụng và preload đã tải, dùng tổng byte tải cho ngân
sách. So kích thước menu và chuông ở 390 px khi tách quy tắc chung. Tách Layout
khỏi B khi đọc trace. [Thử nghiệm local](../evidence/phase-04.md).

D220–221 · [Phép đo PostgreSQL và ASGI local](../evidence/phase-04.md) tách thời
gian lấy kết nối, cursor và toàn tuyến. Giữ giới hạn cỡ trang API bảng tin 50.
Mẫu 100 chỉ dùng service. Đo riêng trang rỗng, trang cuối và trang đầu trước khi
so truy vấn, ghi cả số hàng trước Limit và shared hit. Không dùng số local để ký
ngân sách staging.
