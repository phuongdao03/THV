# Vòng đời media

## Bằng chứng

- frontend/public/assets/brand có thv-brand-emblem.png,
  thv-public-header-seal.png và thv-certificate-seal.png cùng 1.580.405 byte,
  cùng tiền tố SHA-256 2E0189E0336E. Đây là dữ liệu nguồn. / cold thực tải tổng
  ảnh 210.924 B trên mobile và 360.222 B trên desktop, font khoảng 216 KB. Không
  kết luận tải ba lần. Giữ nguyên URL và bản in chứng nhận.
- backend/app/modules/media/service.py:269–391 kiểm intent, session dùng lại,
  kích thước và MIME. core/config.py đặt signature 3.600s, delivery 300s. Đây là
  mặc định. modules/public/media_service.py và retained_video_cache.py cần đối
  chiếu với Cloudinary và proxy cũ theo từng nguồn.
- frontend/src/components/public/adaptive-video.tsx tách warmed, active, failed,
  loading. certificates/certificate-pdf-viewer.tsx và
  public/decision-document-viewer.tsx cần kiểm chunk và worker. Chưa đo play,
  audio, PDF, upload hay hàng đợi xử lý.

## Đường xử lý đề xuất

| Loại                                              | Hành động                                                                                     | Nghiệm thu                                                                                             |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Ấn, logo, font                                    | Trace currentSrc, DPR, face dùng trước LCP. Kiểm kê liên kết trước tạo derivative             | Không đổi logo in, không tải hai biến thể hero cùng viewport. Kiểm đủ dấu Việt và fallback             |
| Avatar, thumbnail, tác phẩm                       | Chọn kích thước theo slot × DPR, giữ tỷ lệ và alt, lazy ngoài màn hình, chỉ ưu tiên LCP       | So srcset 390/768/1440, không nhảy layout, fallback ảnh lỗi và ẩn                                      |
| Video HLS, audio                                  | Poster trước, tải player khi có ý định, hỗ trợ caption/transcript, dừng khi rời feed          | Range, seek, mạng yếu, HLS native/fallback, hủy và thử lại không nhân player                           |
| PDF và proxy cũ                                   | Tách viewer khỏi listing. Rà authorization, MIME và Range từng đường legacy trước hợp nhất    | Tệp lớn, hết hạn URL, không cho bản riêng xuất hiện qua cache hoặc thumbnail                           |
| Upload → quarantine → scan → derivative → publish | Đối chiếu owner, size, loại thực, checksum, trạng thái job và retry; không công khai mặc định | Ngắt mạng rồi tiếp tục, gửi trùng, scan lỗi, hủy, dọn orphan dry run. Thu hồi cả derivative và link cũ |

Giữ nguyên bản gốc và digest proof. Không sửa file đã ký. Đo byte theo loại và
tỷ lệ tải lại, time-to-first-frame, backlog và lỗi chuyển mã. Nếu sai lệch,
chuyển selector về variant cũ còn được phép.

## D209 · Giới hạn thu hồi

D209 kiểm đích ở thời điểm API chuẩn bị trả 307. URL ký qua /download do
PublicMediaDeliveryService tạo với expires_at sau 300 giây.
[Cloudinary mô tả URL tải tạm](https://cloudinary.com/documentation/control_access_to_media)
được kiểm ở API nhà cung cấp. Ảnh trích từ video sẵn có có thể dùng URL
/video/upload/ trực tiếp, không áp thời hạn 300 giây của nhánh /download.
[Cơ chế xóa cache CDN](https://cloudinary.com/documentation/invalidate_cached_media_assets_on_the_cdn)
phụ thuộc dạng URL và cấu hình tài khoản.

Không suy từ private, no-store của 307 rằng nội dung tại đích đã bị thu hồi.
Trên kho staging được cấp phép, kiểm riêng URL gốc ứng dụng, URL tải đã ký và
URL poster sau gỡ, trước và sau hạn. Dùng fixture tổng hợp, ghi mã trạng thái và
số byte, không lưu URL hoặc chữ ký. Nếu còn tải được khi hết quyền, giữ chặn
nghiệm thu và trình phương án kiểm quyền ở mỗi lượt tải kèm chi phí băng thông
VPS trước khi sửa.
