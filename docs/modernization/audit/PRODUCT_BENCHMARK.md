# Benchmark sản phẩm

Nguồn quan sát 12/12/2026, trang chủ công khai ở 390, 768, 1440 px.
[Bảng đo P01–03](PERFORMANCE_AUDIT.md). [FANOS](https://fanos.vn/) ưu tiên đọc
dòng tin. [THV](https://decu.tinhhoaviet.org.vn/) phục vụ cả khám phá, gửi hồ sơ
và kiểm chứng. Hai tác vụ khác nhau nên không xếp hạng chung.

| Trục                      | FANOS                                                                                                                                                    | THV                                                                          | Khoảng cách và quyết định                                                                         |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| IA, điều hướng            | Header gọn, tiếng Việt/Anh và login. Dòng tin hiện ngay                                                                                                  | Header hai tầng desktop, mobile có thanh dưới                                | THV có đường tới nghiệp vụ rõ hơn. Đưa lối xem tác phẩm lên trước phần giới thiệu dài             |
| Hierarchy, khoảng trắng   | Desktop cột bài hẹp, lề tối rộng, avatar → nguồn → thời gian → media → tương tác                                                                         | Hero chữ lớn và ấn đỏ, nhiều đường hành động                                 | Giữ nhận diện. Mỗi vùng một mục tiêu chính, dùng bề rộng cho thư viện thay vì kéo dài dòng chữ    |
| Typography, consistency   | CSS khai báo SF Pro 14px trên mẫu, khối bài trắng lặp nhịp                                                                                               | Newsreader 33,15px trên mobile, system-ui 12–16px                            | Tách nhãn, nội dung, tiêu đề. Không dùng font trưng bày cho số tiền                               |
| Community, profile, media | Cụm ảnh 2×2, avatar và tương tác dưới bài, thấy đầu bài kế trên mobile                                                                                   | /community có 11 ảnh trong DOM, / có 13 ở mẫu 390. Có trang thành viên riêng | Giữ tác giả và ngữ cảnh khi mở ảnh. Kiểm thử focus khi đóng, đếm tương tác sau thất bại           |
| Responsive                | Header thu về logo, login và menu. Nền tối cả ba mẫu                                                                                                     | 390 ưu tiên search và CTA, 768 dark vẫn có ấn, 1440 có navigation ngang      | Không overflow ở / THV. So lại điểm gãy khi tăng chữ và bàn phím mở                               |
| Tốc độ                    | 390 LCP 1904/480 ms, 1440 1972/396                                                                                                                       | 390 2092/892, 1440 1824/864                                                  | FANOS warm nhanh hơn trong mẫu dù JS cold lớn hơn nhiều. Không lấy chi phí script đó làm mục tiêu |
| Trạng thái, phản hồi      | Chưa thử profile sâu, loading, empty, error, success, hover, chuyển trang hay hành động cần login. Có console error ở một số mẫu, chưa xác định tác động | Click /works 125–142 ms tới URL. Chưa đo tới paint nội dung                  | Đo click → phản hồi → nội dung riêng. Không suy diễn độ mượt từ LCP                               |

**Xác minh** DOM cả hai có script /\_next/, HTML private/no-store. FANOS zstd,
cold h3 ở 390/1440 và h2 ở 768, nội dung công khai tham chiếu storage.fanos.vn.
THV cold h2/gzip. **Suy luận** FANOS có dấu hiệu Next.js, chưa xác minh phiên
bản, SSR từng trang hay chiến lược CDN. **Không xác định** backend, DB, cache
nội bộ, hosting và SLA. Không tích hợp hoặc sao chép tài sản.

## Áp dụng có chọn lọc

- [Apple](https://www.apple.com/) đặt một chủ thể và tiêu đề ngắn trong mỗi
  vùng. Dùng cho câu chuyện di sản.
  [Google Arts & Culture](https://artsandculture.google.com/) gắn tác phẩm với
  chủ đề và bộ sưu tập. Dùng liên kết khám phá tiếp theo, luôn ghi xuất xứ.
- [Linear](https://linear.app/) và [Notion](https://www.notion.com/) gợi cách
  đặt việc gần nhất cạnh điều hướng ổn định. Đo thời gian trở về hồ sơ và số lần
  mất bộ lọc.
- [Stripe](https://stripe.com/payments) gợi phân tách phương thức, số tiền và
  xác nhận. Đặt phí, trạng thái cuối và mã tham chiếu cạnh nhau.
  [Airbnb](https://www.airbnb.com/) gợi tìm kiếm theo ngữ cảnh và tiêu chí có
  thể sửa. Thử khôi phục URL sau Back.
- [Geist](https://vercel.com/geist/introduction) gợi tài liệu hoá token, variant
  và mẫu code cùng chỗ. [Instagram](https://about.instagram.com/features) và
  [Pinterest](https://www.pinterest.com/ideas/) chưa truy cập được qua công cụ
  web. Giả thuyết để thử là mở media giữ vị trí feed và lưu tác phẩm vào bộ sưu
  tập. Chưa coi đây là bằng chứng quan sát.
