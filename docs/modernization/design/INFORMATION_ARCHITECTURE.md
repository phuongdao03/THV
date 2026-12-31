# Kiến trúc thông tin và hành trình

Chuẩn chính thức toàn chương trình từ 13/12/2026. Mọi thay đổi nền tảng phải
theo [quy trình thay đổi D04](../DECISIONS.md) và đối chiếu
[mẫu chuẩn](../evidence/phase-03.md).

**APPROVED · 2.0.0 · D04.** [Nhật ký quyết định](../DECISIONS.md).

[110 URL và file](../audit/ROUTE_INVENTORY.md) là nguồn kiểm kê. Đây là cách
nhóm tác vụ, không đổi URL hay tự tạo tính năng.
[Quyền cần thử](../quality/ROLE_TEST_MATRIX.md).

| Vùng                | Điểm vào và chuyển tiếp                                                                                                                                                   | Khi bị gián đoạn                                                                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tìm hiểu            | / → phần giới thiệu và văn bản thành lập → /process → /guide/[slug], /help/[slug], /events, /policies                                                                     | URL nội dung cũ cần link về mục cha. Không thấy page /about riêng                                                                                                |
| Khám phá            | /search → /works → /works/[slug] → /verify hoặc /verify/[token]                                                                                                           | Giữ query, trang, focus, vị trí cuộn. Phân biệt không tìm thấy, chưa công khai và đã thu hồi theo policy                                                         |
| Danh tính           | /register hoặc /login → /auth/action, /verify-email → /complete-profile → /workspace. /forgot-password → /reset-password. /staff-invitation và /employee-invitation riêng | Link hết hạn có cách xin lại. Session hết hạn giữ đích nội bộ an toàn. /account quản lý hồ sơ                                                                    |
| Cộng đồng           | /community → /community/posts/[slug] → tác giả /community/members/[username] hoặc /u/[username]. /community/new, mine, saved, chat, /notifications                        | Kiểm tra edit, comment, follow, bookmark và avatar tại component. Không suy ra route edit riêng. /cong-dong chuyển đến /community. Giữ riêng /cong-dong/hoi-vien |
| Hồ sơ               | /dashboard, /workspace → /dossiers/new → /dossiers/[id] → upload, bổ sung, phí, tiến trình → /certificates/[id]                                                           | Mở lại draft, không gửi trùng, chỉ hiển thị hành động hợp lệ. Blockchain proof tách khỏi văn bản                                                                 |
| Xử lý nội bộ        | /admin/reviews → /reviews/[assignmentId] → kiểm xung đột, thẩm định, hội đồng, phê duyệt → /admin/certificates và corrections, /admin/registry                            | Xác nhận từng chuyển trạng thái ở server. Không suy ra hội đồng có URL hay role riêng                                                                            |
| Biên tập            | /data-manager → /data-manager/records/[recordId] → /data-manager/content. Admin quản lý historical-nominations, nomination-records, publications, content, guide, events  | Tách nguồn, draft, publish, archive và correction. Không đổi bản gốc khi sửa public work                                                                         |
| Tài chính           | /wallet → ngân hàng, rút, lịch sử. /payments/[orderId] → return hoặc cancel. /membership, /vouchers/[id], /affiliate và /advertising                                      | Pending và failed khác nhau. /admin/payments/history, /admin/withdrawals và đối soát cần kiểm quyền độc lập                                                      |
| Nhân sự và quản trị | /attendance, /leave, /overtime, /tasks, /work-allocations → hàng đợi theo grant. Admin HR, payroll, staff, users, audit, reports, moderation, notifications, promotions   | Phân biệt tự phục vụ và quản lý. Thay tổ chức phải tính lại scope                                                                                                |
| Hệ thống            | /install, /offline, /coming-soon/[feature], /preview-tabs, /ui-preview, sitemap và local-preview handler                                                                  | Kiểm release mode, deep link, PWA update. Không đưa preview vào menu mặc định                                                                                    |

Theo quy tắc điều hướng đã duyệt, người xem bắt đầu từ khám phá, người nộp từ
việc cần làm, người xử lý từ hàng đợi, DATA_MANAGER từ nguồn dữ liệu. Không hiện
liên kết tắt nếu chưa có grant tương ứng. Với nhiều vai trò, cho biết ngữ cảnh
hiện tại và đường quay lại. Tên nghiệp vụ theo [CONTEXT](../../../CONTEXT.md).

## Alias và guard đã xác minh trong page.tsx

- /search:18 chuyển tới /works kèm query. /works/[slug]:52 canonical redirect
  khi slug đổi. /blockchain:4 chuyển /admin/registry, /reviews/similarity:8 về
  /reviews, /admin/staff:4 về /admin/employees. Kiểm link cũ và quyền tại đích.
- /community/new:36, mine:32 và saved:19 chuyển tới login khi thiếu user và
  refresh cookie. Editor nhận postId, relatedWorkId và relatedWorkSlug.
  /complete-profile:34–36 chuyển login khi thiếu user hoặc về đích an toàn nếu
  đã hoàn tất.

## Phase 03 · Kiến trúc điều hướng đã duyệt

### Lối vào công khai

Trang chủ đặt tên thương hiệu, tìm kiếm và đề cử nổi bật trước phần tổ chức. Từ
tìm kiếm đến kết quả, mở chi tiết rồi tới tác giả. Dùng query đã mã hóa cho từ
khóa và bộ lọc. Back khôi phục query, focus và vị trí đọc. Không gọi tìm kiếm
khi đang ghép dấu IME. Loại trùng giữa /search và /works bằng một mục menu Khám
phá, giữ cả hai URL. Không gộp kiểm chứng vào tìm kiếm thông thường. QR
/verify/[token] phải đi thẳng tới kết quả tương ứng.

Giữ lối nộp hồ sơ và xác minh trực tiếp khi chuyển giao diện thật. Đặt giới
thiệu, sự kiện, quy trình, hướng dẫn, văn bản thành lập và pháp lý trong mục
thông tin và footer. Bảo toàn anchor, nội dung công bố, bản dịch và liên kết cũ.
Pilot chỉ minh họa hai liên kết quy trình và chính sách. Trang công khai hiện
hành chưa bị thay thế.

### Điều hướng theo ngữ cảnh

| Người dùng           | Đích chính                                                | Hành động và trạng thái tiếp theo                                                    |
| -------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Khách                | Trang chủ, Khám phá, Cộng đồng, Xác minh                  | Đọc trước, chỉ yêu cầu đăng nhập cho thao tác cần tài khoản. Trả về đúng đích nội bộ |
| Thành viên           | Bài mới, Đã lưu, bài của tôi, tác giả, chat               | Mở media giữ bài, quay về đúng vị trí, pending và lỗi không tăng đếm                 |
| Người nộp            | Hồ sơ → hồ sơ cần xử lý → bước hiện tại                   | Ưu tiên deadline, cho biết trạng thái lưu, tiến độ từng tệp và yêu cầu bổ sung       |
| Reviewer và hội đồng | Hàng đợi → hồ sơ được giao → tài liệu, quyền quyết định   | Giữ filter và trang khi quay lại. Phân biệt chờ xem, xung đột, khóa và mất phân công |
| Data Manager         | Nguồn → biên tập → preview                                | Tách nhãn nguồn, revision và trạng thái xuất bản                                     |
| Admin, staff, HR     | Nhóm theo grant, tách tự phục vụ khỏi quản lý             | Chọn đúng phạm vi tổ chức, không dựa trên menu để cấp quyền                          |
| Ví và hội viên       | Số dư khả dụng, giao dịch, tài khoản ngân hàng, quyền lợi | Xem chi tiết phí và trạng thái trước thao tác. Không gộp chờ vào số dư               |

Breadcrumb trên desktop đi từ không gian → danh sách → chi tiết. Mobile giữ một
đường về cha, tôn trọng lịch sử khi đi từ tìm kiếm. Menu tài khoản chứa hồ sơ,
theme, quản lý phiên và đăng xuất. Thông báo mở đúng đối tượng sau kiểm quyền,
cho xem lại nếu chưa đọc, giải thích khi mục không còn khả dụng. Trạng thái hiện
tại được biểu thị bằng chữ và aria-current. Không hiện nhiều đường cho cùng một
tác vụ trong cùng cấp.

### Phạm vi mẫu

Menu **Hồ sơ** mở **Hồ sơ của tôi** tại `?pilot=workspace`. Giữ đường dẫn cũ,
bản nháp và lối tắt thẩm định, ví, bài đã lưu. Tác phẩm → Xem bằng xác lập mở
bản minh họa đúng tác phẩm. Khi chưa công bố, chỉ hiện thông báo và tra cứu.
Bằng công khai trong ứng dụng gốc dùng /verify/[token] theo số bằng được trả về.

Theo D11, /ui-preview?pilot=home mở mẫu riêng. Menu dẫn đến bản mẫu từng vùng.
Liên kết cuối mỗi trang dẫn đến chức năng gốc theo quyền của phiên. Tìm kiếm
trong mẫu chỉ xét bốn đề cử minh họa. Từ trang kết quả có thể tra cứu cùng từ
khóa trong danh sách thật. Không cấp quyền qua query. Xem
[ánh xạ](../../../frontend/src/app/ui-preview/page.tsx) và
[kiểm kê](../audit/ROUTE_INVENTORY.md).
