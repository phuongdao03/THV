# Audit UI và trải nghiệm

P = [số liệu lab](PERFORMANCE_AUDIT.md). T = quan sát tĩnh, H = giả thuyết cần
thử. Mức ưu tiên cho công việc, không phải số lỗi xác nhận.
[Kiểm kê](ROUTE_INVENTORY.md) nối từng URL với file.
[Hành trình](../design/INFORMATION_ARCHITECTURE.md) gồm cả trường hợp không có
route riêng.

| ID  | Mức | Đường dẫn và chứng cứ                                                                                                     | Tác động và cách kiểm chứng                                                                                                                |
| --- | --- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| U01 | P0  | / HomePage, (public)/page.tsx:145–156. 390 có tìm kiếm, gửi hồ sơ, khám phá và hai liên kết phụ cùng hero                 | Mục tiêu có thể cạnh tranh. Thử hai nhiệm vụ tìm tác phẩm và bắt đầu hồ sơ, đo click đầu đúng, giữ lối kiểm chứng                          |
| U02 | P0  | /works PublicLibrary, P03 13/20 RSC. /search dẫn qua page riêng                                                           | H. Back sau mở tác phẩm có nguy cơ mất filter. Thử deep link, 0 kết quả, reset và khôi phục focus                                          |
| U03 | P0  | /community CommunityFeed, P03 20/35 RSC, 11 ảnh DOM                                                                       | H. Media và prefetch cạnh tranh trên mạng yếu. Thử cuộn, mở profile, quay lại bài đang đọc, lỗi gửi comment                                |
| U04 | P0  | / globals.css:2699–2799 còn màu literal, 243 !important toàn file, / dark 768 ΣLS 0,04145                                 | T. Khó đoán precedence. Kiểm selector thực dùng, logo, contrast, font shift và biến theme trước thay. Không quy CLS cho CSS nếu chưa trace |
| U05 | P1  | /login LoginForm, /complete-profile, (dashboard)/layout.tsx:19–36 có redirect và refresh guard                            | H. Kiểm giữ đích, focus lỗi, invitation hết hạn, chuyển account và Back. Không hiển thị workspace cũ khi refresh                           |
| U06 | P0  | /dossiers/new ApplicantEntryGate và DossierCreateForm, /dossiers/[id]                                                     | H. Nhiều bước và upload. Mô phỏng ngắt kết nối, dùng bàn phím ảo, khôi phục draft và nhãn trạng thái đọc được                              |
| U07 | P0  | /payments/return có PaymentReturnWorkspace và WalletWorkspace. /wallet có BankAccountsPanel                               | H. Hai ngữ cảnh kết quả dễ nhầm. Phân biệt chờ đối soát, hủy, thành công, giữ mã tham chiếu và che tài khoản                               |
| U08 | P1  | /admin/reviews ReviewAssignmentQueue, /admin/payroll PayrollWorkspace, /admin/tasks TaskWorkspace không thấy goto literal | T. Thiếu bằng chứng cho các đường vào trực tiếp, không suy ra chưa có test. Kiểm URL, scope, bảng dài, focus và đổi quyền                  |
| U09 | P1  | /data-manager DataManagerContentWorkspace và /admin/certificates/corrections/[id]                                         | H. Nhầm bản nguồn với bản xuất bản có tác động lớn. Hiển thị nguồn, revision, trạng thái và nhãn hành động tách biệt                       |
| U10 | P0  | /install, /offline, frontend/public/sw.js:10–38 và navigation.css có safe area                                            | T. Có cơ chế dự phòng, chưa thử hai tab update, notch, bàn phím chat, mất mạng khi nhập. Đo trên máy thật                                  |
| U11 | P1  | /verify VerificationPanel và /verify/[token]                                                                              | H. Trạng thái lỗi mạng không được diễn đạt như giấy không hợp lệ. Kiểm nội dung và live region với fixture revoked                         |
| U12 | P1  | /workspace DashboardOverview, /membership MembershipWorkspace, /affiliate AffiliateWorkspace                              | H. Kiểm cạnh tranh giữa CTA hội viên, quảng bá và việc gần hạn. Ưu tiên tác vụ chính theo persona                                          |

## Kiểm tra xuyên suốt

Hai chiều rộng 390 và 1440 trên bốn trang P03 không tràn ngang, Tab đầu vào
link, không có violation theo tag đã chọn. 768 mới kiểm trang chủ dark. Hình
thức đánh giá chưa bao gồm screen reader, pinch zoom, keyboard loop hay iOS
thật. Ở / mobile thấy thanh dưới, không lặp lại kết luận audit cũ về menu
dashboard.

Mỗi màn hình cần ảnh đối chứng light và dark, trạng thái mặc định, skeleton giữ
kích thước, empty có việc tiếp, disabled giải thích điều kiện, lỗi có retry,
success không tạo lệnh thứ hai. Đánh dấu N/A có lý do. Kiểm card chứa card, icon
không nhãn hoặc trang trí thừa, glow/blur, gradient và shadow qua DOM đang
render. Không có bằng chứng để gán các lỗi này cho mọi trang. So thứ tự đọc, độ
dài thông báo, phân cấp heading và khả năng dùng một tay thay vì chỉ thu nhỏ
desktop.
