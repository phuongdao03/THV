# Ma trận cache và thu hồi

Đường dẫn frontend từ frontend/src, backend từ backend/app. TTL mặc định theo
core/config.py, chưa đọc cấu hình live.

| Tầng             | Bằng chứng                                                                                                                                                                                         | Quy tắc                                                                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Browser và proxy | P01 / private no-store. infrastructure/nginx/production.conf.template có gzip, không thấy proxy_cache                                                                                              | Chỉ immutable với asset fingerprint. Không cache chung HTML có phiên, hồ sơ, số dư, giao dịch, session hoặc URL ký                              |
| PWA              | frontend/public/sw.js cài /offline, skipWaiting, activate dọn cache, navigation fetch fallback                                                                                                     | Không thêm API vào Cache Storage. Thử đổi tài khoản khi offline và nâng phiên bản hai tab                                                       |
| Next             | lib/api/public-catalog-server.ts dùng no-store cho cả hai phần của /works (D91). public-work-server.ts, community-post-server.ts, public-seo-server.ts và lib/auth/server-session.ts dùng no-store | Xác định trường nào công khai trong từng fetch. Không mặc định invalidation Redis xóa Next hoặc router cache                                    |
| Query            | lib/auth/user-context.tsx:100 staleTime 30s. components/providers/app-providers.tsx tắt refetchOnWindowFocus, retryDelay 400                                                                       | Tách key theo chủ thể, tổ chức, quyền, bộ lọc. Hủy request và xóa dữ liệu phiên khi logout, đổi grant, đổi tài khoản. Test response cũ đến muộn |
| Redis            | modules/public/catalog_cache.py dùng canonical digest và public:v1:g{generation}:{key}, TTL 60s. cache_events.py nhận cờ invalidate_cache. search/discovery_cache.py dùng NX có hạn                | Ghi theo generation hiện hành sau commit. Đo hit/miss, thời gian lock, số rebuild, tuổi sự kiện. Kiểm tra stale writer sau đổi generation       |
| Khác             | autocomplete 60s, sitemap 86400s, ranking/voting/verification 30s                                                                                                                                  | TTL chỉ giới hạn thời gian. Kiểm chứng thu hồi trên xác minh, gợi ý, social preview, sitemap và media                                           |

Theo [D91](../DECISIONS.md), /works nhận dữ liệu đầu từ máy chủ. Thời gian 60/30
giây của Query dùng để tránh đọc trùng khi khởi tạo danh sách và mục nổi bật.
Khi rời trang hoặc đổi bộ lọc, đánh dấu truy vấn đã ngừng dùng là cũ. Trình
duyệt đọc lại với no-store khi quay về, ẩn kết quả trong lúc chờ, mất mạng hoặc
lỗi. Không thay đổi Redis.

[D93](../DECISIONS.md) áp dụng cho hai API danh sách và nổi bật. Kiểm cả nhóm ID
khi đọc cache và sau khi chờ ghi cache. Nếu có ID không còn công khai sau ghi,
đọc lại từ DB một lần với cùng tham số, không ghi cache lần nữa. Giữ nguyên
generation, TTL và luồng không dùng cache.

[D95](../DECISIONS.md) áp dụng cho API chi tiết. Cache phụ thuộc phiên bản tác
phẩm chính. Xác nhận lại nhóm ID trong DB sau thao tác cache cuối, cả khi trúng
và trượt. Thẻ liên quan cần công khai, tác phẩm chính cho phép UNLISTED theo
link với noindex. Bước lọc không thay đổi nội dung Redis.

[D97](../DECISIONS.md) áp dụng cho tìm kiếm, gợi ý và API tác phẩm liên quan.
Khi có kết quả và bật cache, kiểm lại cả khi trúng lẫn trượt, sau khi chờ thao
tác cuối. Truy vấn lại trang tìm kiếm nếu có ID hoặc slug không còn hợp lệ. Lọc
gợi ý theo loại, nhãn và slug. Kiểm nguồn và thẻ liên quan trong cùng một truy
vấn. Không ghi lại kết quả lọc vào Redis. Đo cả thời gian kiểm cuối tại biên
dịch vụ vì thời gian ghi sự kiện chưa bao gồm bước này.

[D98](../DECISIONS.md) kiểm lại token QR và tác phẩm sau thao tác chờ. Ảnh chia
sẻ dùng lần đọc chi tiết mới ngoài memoization của React trước khi trả stream
hoặc tạo ảnh dự phòng. Cả ảnh và phản hồi 404 đều dùng no-store.

[D99](../DECISIONS.md) giữ kiểm tra trước khi truy cập nguồn, kiểm lại sau khi
chuẩn bị media và đối chiếu tệp trước khi gửi. Poster và chuyển hướng poster
dùng private, no-store tại dịch vụ. Bộ nhớ đệm nội dung trong tiến trình không
thay thế bước xác nhận quyền.

[D101](../DECISIONS.md) chỉ dùng cache để lấy proof. Đọc lại trạng thái bằng và
liên kết công khai từ DB sau bước chờ cuối. Không dùng proof cho phiên bản khác,
không suy ra mất hiệu lực bằng chỉ từ việc ẩn tác phẩm.

[D102](../DECISIONS.md) áp dụng riêng cho kết quả xác minh và lịch sử bằng. Ẩn
dữ liệu khi tab bị ẩn, mất mạng hoặc nhận pagehide có persisted. Khi thấy trang
và có mạng trở lại, đổi khóa truy vấn để tách phản hồi đến muộn. Thu hồi truy
vấn không còn được quan sát với gcTime bằng 0. Không dùng kết quả đã lưu để xác
nhận hiệu lực khi ngoại tuyến.

[D103 và D104](../DECISIONS.md) phân biệt khôi phục tài liệu với chuyển tab.
BFCache không chạy lại quá trình mount. Tab vẫn mở còn có thể quay lại mà không
phát pageshow. Trên /works, danh sách được coi là mới 60 giây và mục nổi bật 30
giây. D104 không đợi hết các thời hạn này khi quay về tab hay có mạng lại. Khi
tab ẩn hoặc ngoại tuyến, hủy lượt đang đọc, đánh dấu đúng khóa danh sách và mục
nổi bật (nếu có) hết hạn, không lấy lại trong nền. Chỉ cho phép đọc khi đang
hiển thị và có mạng. Lỗi từng vùng hiển thị riêng. Không thay cache Redis, TTL
hoặc mặc định của các trang khác.

[D107 và D108](../DECISIONS.md) · Worker v3 tải mới /offline khi cài. Chỉ dùng
HTML tự chứa trong cache của phiên bản này cho navigation mất mạng. Không lưu
API. Trang chi tiết và tra cứu bằng của tác phẩm dùng khóa mới khi quay lại tab,
khôi phục BFCache hoặc có mạng trở lại. Không hiện lại tác phẩm và tiêu đề tab
khi chờ, ngoại tuyến hoặc gặp lỗi. Không cộng lượt xem khi kiểm lại cùng tác
phẩm.

## Cổng an toàn C1 · P0 nếu vi phạm

Trên staging tạo bản công khai giả, làm ấm list, detail, search, share, ảnh và
token xác minh. Ẩn, thu hồi hoặc hạ quyền bằng fixture có thẩm quyền. Ngay sau
commit, đọc lại ở phiên cũ, mới, tab trở về, offline rồi online. Không render dữ
liệu cấm kể cả khi Redis lỗi hoặc invalidator chậm. Tách thông báo thu hồi được
phép khỏi nội dung đã ẩn.

Kiến nghị kiểm tra visibility tại nguồn trước khi trả dữ liệu có thể thu hồi,
bypass cache nếu không xác định. Phát invalidation sau commit, retry có dedupe,
quan sát age. Coalesce request theo key công khai với lease có chủ và timeout
hữu hạn. Không stale-while-revalidate cho quyền. Nếu lỗi, tắt đường đọc cache
liên quan sau phê duyệt, không flush Redis chung. D93 đã tái hiện và sửa tại
local lỗi trả thẻ cũ khi ghi cache. Chưa xác minh trên staging hoặc production.
