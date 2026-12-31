# Đặc tả component · APPROVED · 2.0.0

Chuẩn chính thức toàn chương trình từ 13/12/2026. Mọi thay đổi nền tảng phải
theo [quy trình thay đổi D04](../DECISIONS.md) và đối chiếu
[mẫu chuẩn](../evidence/phase-03.md).

Áp dụng theo [D04](../DECISIONS.md). Phạm vi của THV2-DS-002 và THV2-DS-003 là
mẫu và tiêu chí duyệt. Kế thừa [token](DESIGN_SYSTEM.md),
[IA](INFORMATION_ARCHITECTURE.md) và [kiểm kê](../audit/ROUTE_INVENTORY.md). Các
tên dưới đây chỉ tới thành phần hiện hữu hoặc vai trò trong mẫu, chưa tạo API
mới.

| Mẫu và điểm áp dụng                                | Hành vi cần thể hiện                                                                                                      | Trường hợp nghiệm thu                                                                       |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Button trong frontend/src/components/ui/button.tsx | Giữ default, outline, ghost. Một primary trong vùng hành động, icon-only có tên, pending giữ chiều rộng và chặn gửi trùng | Enter, Space, chạm nhanh, disabled có lý do, lỗi trả focus hoặc đưa tới trường sai          |
| Tìm kiếm và lọc trong PublicLibrary                | Label luôn đọc được, hiển thị số filter, thao tác bỏ từng điều kiện và reset. Đồng bộ query theo hợp đồng hiện tại        | Không kết quả giữ từ khóa. Back từ detail khôi phục trang, cuộn và focus                    |
| Tác phẩm và CommunityFeed                          | Dành chỗ theo tỷ lệ ảnh, giữ tên tác giả và nguồn, tránh action lồng trong link chính                                     | Ảnh lỗi vẫn mở được nội dung. Đóng viewer trả focus, lưu lỗi trả lại trạng thái đã xác nhận |
| DashboardOverview và hàng đợi                      | Ưu tiên việc đủ quyền theo persona. Tách trạng thái và hạn xử lý, số liệu dùng căn cột                                    | Không việc khác lỗi tải. Gỡ quyền giữa phiên không giữ hành động nhạy cảm                   |
| DossierCreateForm và upload                        | Nhãn, gợi ý, lỗi theo trường, tiến độ tệp, scan và trạng thái lưu riêng biệt                                              | Khi ngắt mạng giữ draft hợp lệ, retry đúng tệp, không ghi nhận thành công trước server      |
| WalletWorkspace và PaymentReturnWorkspace          | Hiện số tiền, phí, thực nhận, tài khoản che, mã tham chiếu. Pending, cancel, failed và confirmed tách biệt                | Dữ liệu giả khớp journal, không suy ra thành công từ redirect, retry không tạo lệnh thứ hai |
| Dialog, thông báo, bảng và VerificationPanel       | Đặt tên, heading, focus đầu/cuối, Escape khi có thể hủy, thông báo có live region phù hợp                                 | Dùng bàn phím hoàn tất, lỗi mạng khác thu hồi, bảng dài cuộn trong vùng có nhãn             |

Mỗi mẫu cần frame mặc định, loading giữ chỗ, empty, error, disabled, success và
trạng thái tương tác thích hợp. Trường hợp không áp dụng ghi lý do. Đối chiếu
hai theme, text dài, zoom và [mobile](MOBILE_GUIDELINES.md). Ghi verdict theo
[A1–A7](../quality/ACCEPTANCE_CRITERIA.md). Chưa duyệt variant hoặc dependency
mới.

## Ma trận chuẩn hóa · APPROVED

Theo D11, dùng bố cục D09 với màu và nghiệp vụ gốc. Quy cách dưới đây là mục
tiêu sản phẩm. Chỉ các luồng ghi trong [E08](../evidence/phase-03.md) đã có
pilot. Ưu tiên Button, SelectControl, ConfirmationDialog, table, feedback,
UserAvatar và navigation-loading trong frontend/src/components/ui, ThemeToggle
của theme và phần tử HTML native. Không yêu cầu thư viện mới.

Kích thước theo CSS px, S/M/L tương ứng chiều cao 36/44/52. Trên touch mở rộng
vùng chạm tối thiểu 44, giữ khoảng cách để không chồng vùng. Mọi control có
label, focus-visible, disabled đúng ngữ nghĩa và phản hồi bàn phím. Nội dung
tiếng Việt ưu tiên động từ cụ thể, không lặp tiêu đề trong mô tả.

| Component                | Variant và kích thước                       | Tương tác và trạng thái                          | Trợ năng                                                      | Mobile                                                  |
| ------------------------ | ------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------- | ------------------------------------------------------- |
| Button                   | Primary, outline, ghost, destructive S/M/L  | Hover, pressed, pending chặn gửi trùng, disabled | Enter và Space, busy kèm tên giữ nguyên                       | M trở lên, full width nếu là bước tiếp theo             |
| Icon button              | Standard, toggle, close, 20–24 trong 44     | Hover, pressed, selected                         | Accessible name, aria-pressed cho toggle                      | Luôn chạm được không cần hover                          |
| Input                    | Text, email, number M/L                     | Empty, filled, invalid, readonly                 | Label, inputmode, describedby                                 | Chữ 16, bàn phím đúng kiểu                              |
| Textarea                 | Plain, giới hạn, 3–8 dòng                   | Counter, expand, lỗi quá dài                     | Nối giới hạn, không đọc từng phím                             | Cuộn field vào vùng thấy                                |
| Select                   | Native, compact S/M                         | Chọn, disabled option, invalid                   | Label và giá trị, giữ keyboard native                         | Dùng picker hệ thống                                    |
| Combobox                 | Local, async M, popup ≤320 cao              | Gợi ý, pending, không kết quả, retry             | Expanded, controls, active descendant, mũi tên, Enter, Escape | Sheet có input và danh sách, giữ IME                    |
| Search                   | Toàn trang, trong danh sách, M/L, rộng ≤604 | Clear, Enter, kết quả rỗng giữ query             | Search landmark và tên, công bố số lượng                      | Co input, giữ nút tìm 46                                |
| Checkbox                 | Đơn, nhóm, mixed, ô 20                      | Checked, mixed, disabled                         | Fieldset và legend, Space                                     | Chạm cả label                                           |
| Radio                    | Đơn lựa chọn, 20                            | Selected, unavailable                            | Cùng name, phím mũi tên                                       | Xếp dọc theo câu trả lời                                |
| Switch                   | On/off tức thời, 44×24                      | Pending, hoàn nguyên khi lỗi                     | Tên cố định và checked                                        | Cả hàng 48, hiện chữ trạng thái                         |
| Form field               | Required, optional, control M               | Help, error, success                             | Label và mô tả nối ID, focus lỗi đầu                          | Nhãn ở trên, không chia cột hẹp                         |
| Tabs                     | Inline, phân đoạn, 44                       | Active, disabled, focus                          | Tablist cho panel nội trang, link hiện tại cho URL            | Cuộn ngang vùng tab và hiện mục đang chọn               |
| Breadcrumb               | Đầy đủ, rút gọn, dòng 24                    | Link cha, current                                | Nav có tên, aria-current                                      | Chỉ hiện đường về cha và tiêu đề                        |
| Sidebar                  | 264 mở, 72 gọn                              | Nhóm mở, active, ẩn mục thiếu grant              | Nav có tên, expanded và nhãn khi thu gọn                      | Chuyển drawer, trả focus                                |
| Navigation               | Public, nghiệp vụ 66/76                     | Current, hover, menu mở                          | Skip link, landmark phân biệt                                 | Chuyển vùng chính xuống dưới                            |
| Mobile bottom navigation | 4–5 mục, hàng 60 + inset                    | Active, back, chuyển tab                         | Icon 20 kèm nhãn, aria-current                                | Chừa đáy, kiểm 320 và zoom                              |
| Dropdown                 | Action, chọn, rộng 200–320                  | Open, disabled, close ngoài                      | Button expanded, Escape trả focus, mũi tên cho menu           | Dùng sheet nếu thiếu chỗ                                |
| Dialog                   | Xác nhận ≤480, viewer ≤94vw                 | Modal, cancel, pending, error                    | Native dialog có tên, giữ focus, Escape, trả focus            | Vừa visual viewport, nút đóng 44                        |
| Drawer                   | Thông tin, bộ lọc 320–440                   | Open, apply, cancel, dirty                       | Modal có nhãn, khóa focus khi mở                              | Đổi full width, Back đóng trước                         |
| Bottom sheet             | Chọn nhanh, bộ lọc ≤90dvh                   | Mở, đóng, chọn, giữ draft                        | Nút đóng thay thao tác kéo, focus đầu                         | Inset và bàn phím, cuộn thân riêng                      |
| Tooltip                  | Nhãn bổ sung ≤240                           | Hover, focus, Escape                             | Describedby, không đặt action bên trong                       | Chuyển nội dung thiết yếu thành nhãn thật               |
| Popover                  | Help, chọn nhanh 240–360                    | Toggle, dismiss, tác vụ                          | Tên và controls, focus ra ngoài đóng phù hợp                  | Neo không che field, sheet nếu dài                      |
| Toast                    | Info, undo, success ≤400                    | Xếp hàng, tạm dừng khi focus, dismiss            | Status polite, không tự mất nếu cần quyết định                | Trên bottom nav, không che CTA                          |
| Alert                    | Info, warning, error 16 padding             | Inline hoặc chặn, có retry                       | Alert chỉ cho lỗi khẩn, mô tả cách sửa                        | Xếp action dưới chữ                                     |
| Card                     | Editorial, tóm tắt 16/24 padding            | Tĩnh hoặc một link, loading                      | Heading theo ngữ cảnh, không lồng nút trong link              | Bỏ khung khi nhóm không cần tách                        |
| Data table               | Compact 44, thường 56 mỗi hàng              | Sort, filter, selection, empty                   | Caption, th, scope, aria-sort                                 | Chuyển dòng ưu tiên hoặc cuộn vùng có tên               |
| Pagination               | Theo trang, tiếp/trước, nút 44              | Đầu, cuối, pending, lỗi                          | Nav và current page, công bố trang mới                        | Rút gọn còn trước, số trang, tiếp                       |
| Filter chips             | Đơn, nhiều, removable 32/44                 | Applied, removed, clear all                      | Tên chứa giá trị và hành động xóa                             | Wrap, giữ nút reset                                     |
| Avatar                   | 32/44/72, ảnh hoặc chữ                      | Loading, ảnh lỗi, fallback                       | Alt rỗng khi đã có tên, link có tên                           | Không phụ thuộc hover để mở profile                     |
| Status indicator         | Text, dấu kèm nhãn 12–14                    | Pending, confirmed, expired, failed              | Tên trạng thái, không chỉ màu                                 | Không cắt số tiền hoặc từ phủ định                      |
| Timeline                 | Dọc, thu gọn, mốc 16                        | Hoàn tất, hiện tại, chờ, lỗi                     | Ordered list và current step                                  | Chi tiết theo disclosure                                |
| File upload              | Đơn, nhiều, vùng chọn ≥96                   | Đọc, tiến độ, scan, lỗi, retry                   | Input có nhãn, loại và giới hạn đọc được                      | Picker native, tên dài wrap, hủy riêng                  |
| Progress indicator       | Xác định 6 cao, vô định 20                  | Chờ, tiến độ thật, dừng, hoàn tất                | Progress có tên, không bịa phần trăm                          | Kèm dòng tác vụ hiện tại                                |
| Skeleton                 | Dòng 16/24, ảnh theo tỷ lệ                  | Đang tải, thay bằng dữ liệu hoặc lỗi             | Ẩn khối giả, busy trên vùng                                   | Giữ kích thước cuối, không shimmer khi giảm chuyển động |
| Empty state              | Tìm kiếm, chưa có dữ liệu 24 padding        | Reset, tạo mới nếu đủ quyền                      | Heading và gợi ý riêng, status khi cập nhật                   | Một hành động tiếp theo                                 |
| Error state              | Field, section, toàn trang 12/24 padding    | Retry, liên hệ, quay lại                         | Giữ dữ liệu hợp lệ, thông báo lỗi không lộ chi tiết nội bộ    | Focus lỗi ngay trên bàn phím                            |
| Success state            | Inline, biên nhận 16/24 padding             | Xác nhận, xem chi tiết                           | Status và mã tham chiếu được phép, không tự chuyển bất ngờ    | Cho xem lại, tránh gửi lần hai                          |
| Media viewer             | Ảnh, video, PDF ≤94vw × 90dvh               | Loading, lỗi, zoom, đóng                         | Alt, caption, transcript, keyboard và Escape                  | Đóng rõ, pinch nếu hỗ trợ, giữ vị trí đọc               |
