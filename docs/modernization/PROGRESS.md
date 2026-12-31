# Tiến độ Tinh Hoa Việt 2.0 · 2026-12-31

**Phase 03 · Design System 2.0.0 APPROVED.** Người dùng đã duyệt thiết kế và
định hướng các màn hình hiện tại ngày 13/12/2026. [D04](DECISIONS.md) áp dụng
cho toàn chương trình. Đã chuyển sang Phase 04. D03 đã xác nhận nguồn local.
Chưa triển khai diện rộng hoặc phát hành.

## Phase 04 · Full Product Implementation · 31/12/2026

M12 · D224. Đã đẩy d0e8b493 lên main. Delivery lỗi audit frontend.
Bản vá đã đạt kiểm thử local, chờ kết quả Delivery trên commit sửa.
SEC-006 còn mở, QA-001 còn chặn. M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D222–223, kiểm trước commit local. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24
BLOCKED. 334 đường dẫn gồm 77 tệp mới, chưa stage hay commit. Backend 1636 ca,
Vitest 1497, Chrome 66 ca và 3 bài theo vai trò đạt. Cần chạy CI trên SHA mới,
quét lại image và xử lý Pillow. Thiết bị thật, D05 staging, diễn tập phục hồi và
ký độc lập còn mở. M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D220–221, đo bổ sung M10. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED.
PostgreSQL 17.6 local và 600 mẫu ASGI. Danh sách 500 trang đủ 10000 ID, p95
trang cuối 78,051 ms. Feed 5 SQL với 1–50 bài có 10 thẻ. Pytest 52/52, sau chỉnh
kiểu 11/11 ca liên quan. DB-001 và API-001 chờ AUD-003, D05 và staging. Tiếp
theo kiểm ảnh, nhiều bộ lọc và tải đồng thời được duyệt. SEC-006 còn Pillow và
CI, M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D218–219, kiểm M08/M09. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED.
Đã sửa thời gian mở form thành viên, Chrome 6/6 và Vitest 68/68. Image frontend
mới đạt Trivy offline DB 29/12 và smoke 3/3. Còn thiết bị thật, D05 staging,
Pillow và CI trên SHA sạch có đủ tệp untracked. M13 NO-GO.
[E10](evidence/phase-04.md).

M12 · D216–217, bổ sung M08/M09. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24
BLOCKED. SEC-006 đạt 12 ca ảnh, còn Pillow và CI trên SHA sạch. MOB-001 giảm
90687 byte JS trước thao tác ở hai trang mobile local, Chrome 6/6 và Vitest
65/65. Tiếp theo đo mở form thành viên trên mạng chậm, kiểm thiết bị thật và
dựng lại frontend kèm tệp SiteMobileNavigation chưa được Git theo dõi. D05
staging còn mở. M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D214–215, kiểm bổ sung M09. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24
BLOCKED. Kiểm hồi quy menu đạt trên bản gốc và bản thử đã sửa. 14/14 cặp ảnh
khớp. Giữ CSS hiện tại do preload mobile, chưa xác nhận cải thiện B.
PERF-001/003 còn AUD-003. SEC-006 còn Pillow và CI trên SHA sạch. M13 NO-GO.
[E10](evidence/phase-04.md).

M12 · D211–213, kiểm bổ sung M05, M09 và QA-001. 25/55 DONE, 1 IN_PROGRESS, 5
REVIEW, 24 BLOCKED. Bổ sung hồ sơ đạt Chrome 8/8, Vitest 81/81, pytest 14/14. Đã
kiểm ngắt truyền local và mất phản hồi. UI-014 còn MEDIA-001. Thử CSS khớp 8 cặp
ảnh, chưa áp dụng. PERF-001 cần truy nguyên Layout, PERF-003 cần kiểm chuyển
trang và theme. Cả hai còn AUD-003. SEC-006 còn Pillow và CI trên SHA sạch. M13
NO-GO. [E10](evidence/phase-04.md).

M12 · D209–210, bổ sung M09. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED.
MEDIA-001 và SEC-002 đã chặn chuyển hướng cũ trong lúc xử lý, 82/82 ca media
đạt. Tiếp theo kiểm URL đã cấp trước khi thu hồi tại kho staging được duyệt.
SEC-006 có image backend mới, còn Pillow MEDIUM và CI đúng SHA. Không có điện
thoại kết nối để kiểm IME và notch. M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D206–208, kiểm bổ sung M11 và QA-001 tại lab. 25/55 DONE, 1 IN_PROGRESS, 5
REVIEW, 24 BLOCKED. Node 76/76, pytest cấp và lưu bằng 22/22. Đã kiểm 5xx proxy,
retry và mô hình cảnh báo. Cần export INFRA-001 đã lọc, staging để đo hàng đợi
và kiểm Ops. SEC-006 còn Pillow và CI. M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D203–205. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED. SEC-006 còn
Pillow và CI. SEC-007 đã kiểm access log, đã xử lý error log 502 theo D205 tại
local (74/74 kiểm thử gốc đạt), còn đối chiếu INFRA-001 và parser Ops. M13
NO-GO. [E10](evidence/phase-04.md).

M12 · D201–202. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED. Đã kiểm phục
hồi ví và bằng qua hai image và sửa lỗi báo đạt khi bỏ qua kiểm thử. QA-002 cần
INFRA-002 và staging được duyệt. QA-001 chờ các phụ thuộc, gồm SEC-006/007. Tiếp
theo xử lý cảnh báo Pillow và kiểm parser log Ops. M13 NO-GO.
[E10](evidence/phase-04.md).

M12 · D198–200. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED. SEC-006 đã có
digest và scan local mới, còn Pillow MEDIUM và CI trên SHA sạch. SEC-007 đã sửa
429 và access log theo D199, cần INFRA-001 và kiểm parser Ops. QA-002 đã phục
hồi logic và đọc dữ liệu ví qua hai image. Khi rollback D176 phải kiểm HLS vì
thiếu CSP D197. Tiếp theo kiểm proof và khôi phục trên staging theo quyền được
cấp. M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D197. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED. Đã sửa CSP theo
duyệt local và phát được HLS hợp lệ trên hai viewport, kiểm fallback, audio, PDF
và hai mẫu Nginx. Đã khởi động Docker Desktop cho kiểm thử cách ly. MEDIA-003
còn AUD-003, staging và thiết bị. SEC-006 cần CI và digest mới, QA-001 còn phụ
thuộc và workspace lạnh. M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D195–196. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED. MEDIA-003 hủy
lượt tải PDF khi rời trang hoặc đổi bằng. Vitest 97/97, Chrome 12/12 về bằng và
4/4 media. Còn kiểm manifest HLS hợp lệ và AUD-003 theo D05. QA-001 còn các phụ
thuộc và workspace lạnh. SEC-006 cần CI trên SHA và digest mới. M13 NO-GO.
[E10](evidence/phase-04.md).

M12 · D194. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED. PERF-002 giảm 42
lượt RSC liên quan bài viết trên mẫu 20 thẻ. Chrome đạt 12/12 sau sửa, click tối
đa 85 ms. Chờ AUD-003 và D05. UI-007 chờ UI-005 và SEC-002. Cần CI cho
SHA/digest mới của SEC-006. M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D193. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED. UI-007 đã sửa đồng
bộ lưu và bảo toàn nháp, đạt 21 kiểm thử thành phần và 12 lượt Chrome. Chờ
UI-005 và SEC-002. SEC-006 cần CI và digest mới. M13 NO-GO.
[E10](evidence/phase-04.md).

M12 · D188–192. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED. Đã sửa UI-014
và kiểm thay minh chứng bị từ chối, nộp lại, Back trang 3, theo dõi, bảo toàn
nguồn xuất bản và phục hồi dữ liệu ví tổng hợp. Chrome hồ sơ đạt 4/4, profile
10/10. Workspace lạnh trên mobile vẫn vượt 15 giây. Tiếp theo kiểm lưu và bình
luận khi lỗi, xác nhận MEDIA-001, SEC-002 trên staging và log VPS theo D05.
SEC-006 cần CI, SHA và digest ứng viên mới. D183 chờ D06. M13 NO-GO.
[E10](evidence/phase-04.md).

M12 · D186–187. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED. SEC-007 đã bổ
sung mã HTTP vào log và X-Request-ID cho lỗi 500. Backend đạt 34 ca core và
audit cùng 13 ca giới hạn. Cần log proxy đã lọc và INFRA-001. SEC-006 chờ CI,
SHA và digest mới cho backend. QA-001 chưa tải trước đạt 24/25 ca áp dụng. Tiếp
theo đối chiếu độ trễ workspace mobile trên CI, kiểm bước dừng Next trên
Windows. D183 vẫn chờ duyệt theo D06. M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D184–185. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED. Đã tách tệp
Playwright khỏi thư mục Webpack theo dõi. Chrome Webpack có tải trước đạt 25/25
ca áp dụng, bỏ qua 1 theo viewport. Phiên standalone 14/14 và kiểm bổ sung 4/4.
QA-001 vẫn chờ các phụ thuộc, D183 chờ D06 cho chuyển trang khi JavaScript chậm.
MOB-002 cần hai build và thiết bị thật. SEC-006 cần SHA sạch, CI và digest ứng
viên. M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D182–183. 25/55 DONE, 1 IN_PROGRESS, 5 REVIEW, 24 BLOCKED. Chrome
standalone sau chỉnh điều kiện đầu vào đạt 12/12 ca PWA và soạn bài. Kiểm thêm
khóa và ID nháp khi đổi tài khoản đạt 4/4 lần chạy riêng. UI-006 và MOB-002 vẫn
cần thiết bị thật. QA-001 còn chặn. Webpack đạt 4/6, cần tách lỗi 500 dev và hai
lệnh điều hướng khi đăng xuất. D183 chờ duyệt D06. SEC-006 cần SHA sạch và
digest CI. M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D180–181. 25/55 DONE, còn 30 gồm 1 IN_PROGRESS, 5 REVIEW và 24 BLOCKED.
QA-001 còn chặn. Đăng nhập và ưu đãi đạt 25 ca dev có tải trước và tắt trace, 1
bỏ qua theo viewport. Standalone đạt 10/10. Chat đạt 60/60, soạn bài ban đầu
39/40, sau chỉnh bước cài PWA ca lỗi đạt 8/8 khi chạy riêng. UI-006 và UI-008
còn chờ bộ gõ điện thoại thật. Tiếp theo kiểm Webpack mặc định và mở hai tab lúc
cài PWA lần đầu. SEC-006 cần SHA sạch và digest CI. M13 NO-GO.
[E10](evidence/phase-04.md).

M12 và hồi quy local trước M13 · D175–179. SEC-006 IN_PROGRESS. 25/55 DONE, còn
30 task. Hai image local không có HIGH, CRITICAL hoặc secret theo Trivy. Backend
còn Pillow MEDIUM, xem D176. Chờ SHA sạch và CI có digest ứng viên. QA-001
BLOCKED. Backend 1610 đạt và 7 ca tách riêng đạt, root 70/70. Chrome standalone
10/10 cho nhóm đăng nhập và voucher theo D179. Dev còn timeout. Chạy riêng sau
bổ sung kiểm đăng xuất đạt 5/6, còn lỗi từ email đến workspace trên desktop.
Tiếp theo đối chiếu lỗi dev, duy trì yêu cầu staging và reviewer độc lập. Không
thay đổi nghiệp vụ. M13 NO-GO. [E10](evidence/phase-04.md).

M12 · D173–174. SEC-006 IN_PROGRESS, 25/55 DONE, còn 30 task. Đã duyệt và áp
dụng hai gói chạy thật tại local. npm audit đầy đủ và runtime đều 0. Vitest
1485/1485, root 69/69, bản sao cùng lockfile build 99 trang, Chrome 10/10. Tiếp
theo cần CI và quét image, secret theo đúng SHA và digest. Chú ý CLI
check-image-report.mjs và test image-report.test.mjs chưa track khi chuẩn bị ứng
viên. M13 NO-GO. [E10](evidence/phase-04.md).

M07 và M12 · D168–169. UI-021 đạt nghiệm thu local theo D147. Còn 30/55 task
chưa nghiệm thu. SEC-006 đang làm, cần CI đúng SHA và digest. SEC-002 và UI-003
chờ staging theo D05. UI-014 phụ thuộc MEDIA-001 và URL nhà cung cấp. MOB-001
còn kiểm bộ gõ trên thiết bị thật. M13 NO-GO.

Phiên D168–169 đạt 74 pytest, 65 Vitest và 30 Playwright sau khi sửa bản sao tài
nguyên trong môi trường thử. Chỉ đổi test và tài liệu, dùng lại build w280. Chưa
chạy lại toàn bộ suite. [E10](evidence/phase-04.md).

M04, M05 và M07 · D164–167. Nghiệm thu local UI-010, UI-012, UI-013 và UI-015
theo D147. D167 kiểm mất phân công khi tải lại.

Next 99 trang. Chrome bản cuối 10/10 và axe 8 tổ hợp. Trước đó 5 ca dashboard
đạt, bỏ qua một lượt mobile lặp, 6 ca phiên bản bằng và 6 ca thẩm định đạt.
Vitest 53 và 32 có trùng bộ kiểm thử. Pytest 28 ca đạt gồm ca PostgreSQL chạy
riêng. [E10](evidence/phase-04.md).

M04 · D163. UI-011 nghiệm thu local, 43/43 Vitest và Chrome ba cỡ với hồ sơ giả.
Test root 18/18. [E10](evidence/phase-04.md).

M12 và M04 · D161–162. SEC-006 đã kiểm cặp manifest, 23/23 Node. UI-009 nghiệm
thu local, 20/20 Chrome cùng trang tài khoản. CI đúng SHA và digest, D05 và M13
vẫn mở. [E10](evidence/phase-04.md).

M07 · D159 và UI-006 · D160. Nghiệm thu local UI-023 và UI-024 theo D147. Đã xử
lý D25 cho sáu trang quản trị HR, giữ nguyên quyền máy chủ và tự phục vụ. UI-006
vẫn REVIEW, cần kiểm bộ gõ tiếng Việt và PWA trên điện thoại thật. M13 NO-GO.

Pytest 51/51, Vitest 291/291 và 35/35, Chrome HR 24/24 và editor 10/10. Đối
chiếu 63 ca quyền và 12 tổ hợp kiểm tra khả năng tiếp cận. Next 99 trang.
[Bằng chứng D159–160](evidence/phase-04.md).

M07, M09, M12 · D156–158. MEDIA-001 đã sửa sáu ca trả tệp cũ, còn kiểm URL nhà
cung cấp đã cấp. SEC-006 từ chối manifest mâu thuẫn, chờ CI đúng SHA và digest.
Tiếp theo kiểm URL ký trong môi trường được phép và C1 staging.
[E10](evidence/phase-04.md).

M06 · D154–155. Đã nghiệm thu local UI-017–020. Pytest 15 và 11, Vitest 49 và 5,
Chrome ba kích thước. [E10](evidence/phase-04.md).

### Lịch sử đến 23/12/2026

M06 · D151–153. Đã nghiệm thu local UI-016 và UI-004 theo D147. UI-017, UI-018
và UI-019 chờ review tích hợp. Bản cuối đạt 93 Vitest, 25 pytest, 29 Playwright
và 5 lượt bỏ qua theo profile. Build lab đạt. Đã kiểm API đọc đơn 800 mẫu,
header ba vai trò và 4 trang bổ sung. Cần p95 ví, mất phản hồi sau commit qua
gateway, C1 staging, CI cùng SHA và thiết bị thật. M13 NO-GO.
[E10](evidence/phase-04.md).

M12 SEC-003 và SEC-005 đạt tiêu chí local theo D147–148. M02 UI-004 và M06
UI-016 đang TESTING. D149–150 sửa trùng h1 và tràn thanh công cụ. Build đạt, 14
ca Playwright đạt, hai lượt bỏ qua theo profile. Đã đo /help trước và sau. Tiếp
theo kiểm header theo vai trò và p95 đọc đơn. PWA cài trên Chrome desktop đã thử
tài khoản, nháp và ngoại tuyến. 92 ca backend và 4 ca PostgreSQL đạt.
[E10](evidence/phase-04.md). D05 staging, CI đúng SHA, thiết bị thật và M13 còn
mở. NO-GO.

M03 UI-006 REVIEW. D146 kiểm mất phản hồi sau ghi DB, 6/6 lượt ở ba chiều rộng
với FastAPI TestClient, PostgreSQL tạm và phiên giả. Tiếp theo kiểm PWA cài
thật, IME tiếng Việt và đường truyền qua gateway khi có môi trường được duyệt.
D05 chờ duyệt. SEC-006 cần CI đúng SHA và digest. M13 NO-GO.
[E10](evidence/phase-04.md).

M03 UI-006 REVIEW. D145 xử lý D41 trong cùng phiên soạn. Một ID khi thử lại cùng
khóa và nội dung, 409 khi khác hoặc sau chỉnh sửa. PostgreSQL tạm 17.6 kiểm song
song và nâng/hạ/nâng 0183. Webpack build đạt, Chrome 10/10. Tiếp theo kiểm trình
duyệt với API tích hợp có migration, IME và PWA thật. Chưa bảo đảm cùng khóa sau
reload hoặc mở tab mới. D05 chờ duyệt, SEC-006 cần CI đúng SHA và digest. M13
NO-GO. [E10](evidence/phase-04.md).

M13 QA-001 BLOCKED. D144 ma trận Chrome 6/6. Trên /workspace của người đề cử, 30
lượt ghi 26–31 tài nguyên ở h1, 35 sau 450 ms. Chưa tái hiện vượt 32 tại h1.
Tiếp theo dùng nhóm đếm khi vượt ở h1 để so với mốc muộn. Giữ D05, kiểm PWA cài
thật và CI đúng SHA/digest cho SEC-006. M13 NO-GO. [E10](evidence/phase-04.md).

M13 QA-001 BLOCKED. D143 áp dụng D131 đã duyệt tại local. Webpack đạt 6/6 vai
trò. Trong phép đo riêng còn 1/40 lượt vượt ngưỡng 32 ở applicant. Login tăng 4
KiB truyền. Đo tách nhóm riêng 10 lượt applicant không tái hiện. Tiếp theo đối
chiếu lần vượt kế tiếp theo nhóm, giữ nguyên ngưỡng. D05, PWA cài thật và CI
đúng SHA/digest còn thiếu. M13 NO-GO. [E10](evidence/phase-04.md).

M12 SEC-006 IN_PROGRESS. D142 đạt 23/23 kiểm thử báo cáo và cấu hình, đối chiếu
4 archive local. Cần báo cáo CI theo SHA ứng viên và digest độc lập. D131 vừa
được duyệt tại local. D05 chờ duyệt, M13 NO-GO. [E10](evidence/phase-04.md).

M04 UI-009 REVIEW. D141 kiểm nút chờ lưu, giữ hai tham số và một lần vào
workspace trước reload, đạt 6/6 trên Chrome standalone. Còn chờ D05, PWA cài
thật và theo dõi timeout D140. SEC-006 cần SHA và digest CI cùng ứng viên. D131
chưa duyệt, M13 NO-GO. [E10](evidence/phase-04.md).

M04 UI-009 REVIEW. D140 đạt 2/2 ca thử lại sau lỗi 503 và 2/2 ca Google dev. PWA
từng hết thời gian trên desktop, sau đồng bộ kiểm thử đạt 6/6 lượt riêng. Tiếp
theo kiểm PWA cài thật và p95 theo D05 khi được duyệt. M12 SEC-006 còn thiếu SHA
và digest CI tương ứng. D131 chưa duyệt. M13 NO-GO. [E10](evidence/phase-04.md).

M04 UI-009 REVIEW. D139 kiểm hồ sơ cũ khi đăng xuất từ tab khác, 4/4 ca mới đạt.
Chờ D05 cho p95 và kiểm thiết bị thật. M12 SEC-006 tiếp tục thiếu artifact CI
cùng SHA. D131 chưa duyệt, M13 NO-GO. [E10](evidence/phase-04.md).

M12 SEC-006 IN_PROGRESS. D138 thêm đối chiếu cặp báo cáo. Sau D137 đạt 3 luồng
Chrome với emulator và 6 ca trên gateway. Tiếp theo lấy bằng chứng CI đúng run
khi có ứng viên, đối chiếu --pair và quét theo digest. D05, D131 chưa duyệt. M13
NO-GO. [E10](evidence/phase-04.md).

M12 SEC-006 IN_PROGRESS. D137 đã duyệt và áp dụng local. Backend PyJWT 2.15.0
đạt 85 ca, kiểm phụ thuộc 2/2. Trivy không còn báo 2 MEDIUM của backend D120.
Tiếp theo đối chiếu cả hai image với commit, digest và báo cáo CI khi có ứng
viên. D05 và D131 vẫn chờ duyệt, M13 NO-GO. [E10](evidence/phase-04.md).

M12 SEC-006 IN_PROGRESS. D136 cập nhật hai bản vá semver. Image Alpine frontend
local không còn hai cảnh báo MEDIUM, quét bí mật đạt. Root 18/18, Vitest chọn
lọc 32/32, Chrome 14 cấu hình. Tiếp theo đối chiếu backend với DB mới và xác
minh cả hai image CI đúng SHA khi có ứng viên. M13 NO-GO.
[E10](evidence/phase-04.md).

M12 SEC-006 IN_PROGRESS. D135 đã kiểm Alpine Linux musl x64 thật tại local,
28/28 gói, bộ nạp và 2 tệp nhị phân khớp. Chrome 14 cấu hình, root 18/18. Tiếp
theo kiểm ứng viên CI đúng SHA, digest và báo cáo quét. M13 NO-GO.
[E10](evidence/phase-04.md).

M12 SEC-006 IN_PROGRESS. D134 kiểm tệp Sharp trong standalone. Root 18/18,
Chrome 14 cấu hình trên bản sao Windows đã bổ sung hai DLL. Bản gốc local vẫn
thiếu DLL. Tiếp theo đối chiếu gói Alpine với bộ cài sạch của đúng build khi có
SHA và digest CI. D05, D131 và release vẫn chưa duyệt.
[E10](evidence/phase-04.md).

D133 MEDIA-002 và QA-001 BLOCKED. Giảm 9.958 / 12.206 byte ảnh đầu trang ở 1440
px DPR 1/2, không tải trùng ở 14 cấu hình. PDF mẫu khớp baseline cùng đường dẫn.
Chrome 28/28, pytest 12/12, build và kiểm tra tĩnh đạt. Tiếp theo kiểm khả năng
xử lý ảnh trong artifact CI đúng digest khi có ứng viên. AUD-003 chờ D05, D131
chưa duyệt. [E10](evidence/phase-04.md).

D132 MEDIA-002 và QA-001 BLOCKED. Trang chủ giảm 294.782 byte ảnh trước khi cuộn
ở ba cỡ. Vitest 9/9, Chrome 26/26, build và kiểm tra tĩnh đạt. Tiếp theo so ảnh
1280 và 1920 cho desktop 2×, đối chiếu digest bản in. Chờ AUD-003, D05 và digest
CI cho SEC-006. [E10](evidence/phase-04.md).

D130–131 QA-001 và UI-024 BLOCKED. Turbopack đạt 27 ca, bỏ qua 5 trên mobile.
Webpack trước sửa thanh dưới đạt 11/14, ba ca vượt 32 khi API phản hồi sớm. D131
chờ duyệt theo D06. Đã khôi phục cấu hình mặc định ở bản sao, chưa sửa
next.config.ts của dự án. SEC-006 chờ digest CI. [E10](evidence/phase-04.md).

D129 không áp dụng cấu hình thử Webpack vì khách vẫn 33/32. Lượt ảnh thư viện
thứ hai truyền 0 byte trong trace. Tiếp theo kiểm thời điểm API hoàn tất ở hai
vai trò còn vượt ngân sách. SEC-006 tiếp tục chờ digest ứng viên CI.
[E10](evidence/phase-04.md).

D127–128 UI-024 và QA-001 BLOCKED. Turbopack đạt 25 ca, bỏ qua 5 ca chỉ dành cho
desktop trên mobile. Webpack 12/14, reviewer và super-admin 33/32. Giảm JS đăng
nhập 313 → 271 KiB và lượt RSC quản trị 31 → 2 trong mẫu Webpack. Kiểm toàn repo
format, lint và typecheck đã chạy lại đạt. [E10](evidence/phase-04.md).

D126 QA-001 BLOCKED. Đã kiểm trạng thái tải chậm và 6 vai trò, 10/10 desktop và
4/4 mobile. Typecheck đạt, kiểm toàn repo format và lint còn vướng quyền đọc thư
mục test cũ. [E10](evidence/phase-04.md).

D125 QA-001 BLOCKED. Turbopack Chrome đạt 26/26, khách 28/32. Máy tính giảm từ
18 xuống 2 lượt RSC trước thao tác. Tiếp theo kiểm Webpack và tách chi phí feed
khi AUD-003 được duyệt. [E10](evidence/phase-04.md).

D124 UI-022 và QA-001 BLOCKED. Tách mã trang hồ sơ khỏi công cụ công bố, giảm 11
tệp JS trên Webpack. Ba ca hồ sơ đạt, sáu vai trò vượt 32 trên Webpack.
Turbopack đạt 8/9, trang khách 34/32. Đã phân loại lượt tải trước ở D125. Còn
kiểm hai nguồn khi đủ quyền. [E10](evidence/phase-04.md).

D123 đã tách chi phí JS. Hai cấu hình thử còn vượt 32 ở quản lý dữ liệu.
[E10](evidence/phase-04.md).

D122 Chrome với mock đạt 6/6 vai trò trên image D120 và 6/6 với cấu hình dev của
QA. Webpack tối ưu đạt 2/6 do bốn ca vượt 32 tài nguyên. Không thay ngưỡng. Cần
kiểm cùng digest trước phát hành. [E10](evidence/phase-04.md).

M12 SEC-006 IN_PROGRESS. D121 đã kiểm ca Anvil và bản 1, 2 sau thu hồi. ABI lưu
tại releases/local cũ hơn ABI gateway. Cần đối chiếu registry và manifest ứng
viên trước phát hành. [E10](evidence/phase-04.md).

M04 UI-009 REVIEW. D120 sửa giới hạn đường về sau xác minh. Đăng ký, thư
Mailpit, xác minh, đăng nhập, hoàn thiện hồ sơ và reload giữ đúng đích trên
Chrome 390/768/1440 px. Chưa có D05, số đo p95 staging hoặc PWA thiết bị thật.

M12 SEC-006 IN_PROGRESS. D120 thay D117 cho kiểm chứng image local. Hai image
không có phát hiện secret hay HIGH/CRITICAL, khớp digest container và đạt smoke
liên dịch vụ. Cần CI đúng SHA và đối chiếu registry. Không phê duyệt push,
staging hay release. [E10](evidence/phase-04.md).

Kiểm thử tổng bắt đầu trước D120 đạt. Root 15 đạt và ca Gitleaks đạt riêng.
Backend 1.578 đạt, 7 bỏ qua, 359 cảnh báo. Đã kiểm riêng 6/6 PostgreSQL và 1/1
Anvil theo D121. Sau sửa D120, frontend 1.422/1.422, backend nhóm Firebase 40/40
và Chrome qua gateway 6/6. [Chi tiết](evidence/phase-04.md).

### Lịch sử D115–117

M04 UI-009 REVIEW. D115 được duyệt và đã sửa tại local cho thư THV qua
/auth/action. Vitest 182/182, pytest 37/37, Chrome 14/14. Cần kiểm thư trên môi
trường được duyệt theo D05, p95 và PWA thật. Khi được phép phát hành phải nâng
API trước frontend vì API cũ từ chối next.

M12 SEC-006 IN_PROGRESS. D117 thay D110–111 cho kiểm tra image local. Hai image
không có phát hiện secret hoặc HIGH/CRITICAL theo DB 21/12. Tiếp theo cần CI
đúng SHA ứng viên, đối chiếu digest và smoke liên dịch vụ. Không có phê duyệt
push, staging hoặc triển khai. [E10](evidence/phase-04.md).

### Lịch sử trước D115

M04 UI-009 chuyển từ BLOCKED sang REVIEW theo D19 và D114. Chrome giữ đích 20/20
lượt và đạt 10/10 ca tài khoản. M03 UI-008 vẫn REVIEW sau D113, vùng nhập khi
gửi lỗi tăng từ 36 lên 112 px. Vitest 49/49, format, lint, typecheck và build
webpack đạt. [Kiểm thử D113–114](evidence/phase-04.md). Cần xác nhận email thực
tế trên môi trường thử nghiệm được duyệt, p95 API, IME và PWA thật. D110 không
bao gồm sửa đổi mới. SEC-006 cần hai image cùng SHA và DB quét mới. Chưa phát
hành.

D112 · M08 MOB-002 BLOCKED. Chrome local đạt 6/6 desktop và 6/6 mobile mô phỏng
cho đăng xuất, bản nháp CMS đã lưu và cập nhật worker hai tab. MOB-001 còn
REVIEW. Cần kiểm hai build trên PWA cài thật với API thử nghiệm được phép. M12
SEC-006 còn IN_PROGRESS, cần CI đúng SHA với DB quét mới. D110–111 là kết quả
ngày 18/12. Chưa mở D05 hoặc M13. [E10](evidence/phase-04.md).

D111 · M12 SEC-006 IN_PROGRESS. DB Trivy mới phát hiện 3 HIGH của BusyBox trên
D101. Dựng lại backend D111 với bản vá r35. Trivy không báo secret hay
HIGH/CRITICAL trên D111. Smoke D111 và D110 tại local đạt 5/5. Cần CI cho cùng
SHA ứng viên, staging theo D05, review độc lập và M13.
[E10](evidence/phase-04.md).

D110 · M12 SEC-006 IN_PROGRESS. Đã dựng và quét image frontend chứa D107–108.
Chrome xác nhận lấy đúng tài liệu ngoại tuyến dù cache khác có cùng URL trên
desktop và mobile. MOB-002 vẫn chờ MOB-001, đăng xuất và thiết bị thật. Còn CI
đúng SHA, staging theo D05 và cổng M13. [E10](evidence/phase-04.md).

D107–D108 · Đã duyệt và sửa local. /offline độc lập với Next khi mất mạng. Trang
chi tiết ẩn nội dung cũ và kiểm lại khi trở về, giữ báo cáo đang nhập nếu cùng
tác phẩm còn công khai. SEC-002 và MOB-002 vẫn BLOCKED, SEC-006 IN_PROGRESS.
Chrome 84/84. Nâng D104 sang D108 và đổi tab thật đạt cả ba kích thước. Vitest
1.407/1.409, hai ca timeout đều đạt khi chạy riêng nhóm 4 ca, không tăng thời
hạn. Root 15 đạt và 1 bỏ qua, ca còn lại đạt khi chạy riêng. Format, lint,
typecheck và build đạt. D109 phân loại 5 cảnh báo trong manifest máy chủ của
lab, chưa có CI đúng SHA. [E10](evidence/phase-04.md).

D106 · M12 SEC-006 IN_PROGRESS. Ca gateway còn lại từ D105 đạt trên Anvil cục bộ
với artifact hiện có. Đã chạy bổ sung đủ 7 ca từng bị bỏ qua, chưa chạy lại toàn
suite trong một lượt. [E10](evidence/phase-04.md).

D105 · Hồi quy M12. Pytest 1.569 đạt, 7 bỏ qua trong lượt toàn bộ. Đã kiểm bổ
sung 6/6 trên PostgreSQL tạm sau sửa fixture quảng cáo, còn Anvil. Ba kiểm thử
webhook đạt, SEC-003 giữ REVIEW. Vitest 1.407/1.407 và Trivy frontend D104 đạt,
SEC-006 giữ IN_PROGRESS. [E10](evidence/phase-04.md).

D104 · M12 SEC-002 giữ BLOCKED. Đã duyệt và sửa tại local. Ba kích thước Chrome
kiểm lại mỗi vùng một lần sau chuyển tab, không còn thẻ bị gỡ. 41/41 Vitest thư
viện và 76/76 Playwright desktop, mobile. [E10](evidence/phase-04.md).

D103 · Trước sửa D104, M12 SEC-002 BLOCKED. Playwright 74/74 trên bản
standalone, Vitest 1.403/1.403. BFCache thật đạt trên HTML giả đủ điều kiện. Khi
chuyển tab thật, trang xác minh đã kiểm lại bằng. Trước D104, thư viện giữ thẻ
cũ ở 390, 768 và 1.440 px. [E10](evidence/phase-04.md).

D102 · M12 SEC-002 giữ BLOCKED, SEC-006 IN_PROGRESS. Giao diện xác minh ẩn kết
quả cũ và đọc lại khi quay về tab, khôi phục trang hoặc nối mạng. Vitest 58/58,
E2E 14/14, kiểm Chrome ba chiều rộng và hai tab với service worker tại local.
Image frontend đã quét lại. [E10](evidence/phase-04.md).

D101 · M12 SEC-002 giữ BLOCKED. Sau khi chờ cache hoặc gateway, API kiểm lại
trạng thái và phiên bản bằng trước khi ghi nhận kết quả. Pytest 62/62, wheel và
image backend D101 đạt trong lab. [E10](evidence/phase-04.md).

D100 · M12 SEC-006 IN_PROGRESS. Hai image local sau D99 đạt giới hạn dung lượng
và kiểm tra Trivy. Chưa có bằng chứng CI cùng SHA. [E10](evidence/phase-04.md).

D99 · M12 SEC-002 vẫn BLOCKED. Kiểm lại quyền phân phối media sau khi chuẩn bị
phản hồi, không lưu poster ở trình duyệt. Pytest chọn lọc 110/110, Chrome kiểm
thu hồi 200 → 404 → 404. E2E công khai D98 trên standalone đạt 4/4, lần chạy dev
ban đầu timeout. Format, lint, typecheck đạt. SEC-006 còn IN_PROGRESS.
[E10](evidence/phase-04.md).

D98 · M12 SEC-002 vẫn BLOCKED. QR và ảnh chia sẻ đã kiểm lại quyền sau thao tác
chờ. Backend 83/83, frontend 26/26, build Next.js 16.4.5 đạt trên bản cài D94.
[E10](evidence/phase-04.md).

D97 · M12 SEC-002 vẫn BLOCKED. Đã kiểm lại khả năng hiển thị sau cache tìm kiếm,
gợi ý và mục liên quan. PostgreSQL/Redis từ 0/24 lên 24/24. Chrome đạt trên ba
chiều rộng với API local. Pytest chọn lọc 160/160. [E10](evidence/phase-04.md).

D96 · M12 SEC-006 giữ IN_PROGRESS. Wheel và image backend chứa D95 đã kiểm tại
local. Cần xác nhận lại nếu mã backend đổi. [E10](evidence/phase-04.md).

D95 · M12 SEC-002 giữ BLOCKED. Người dùng duyệt xử lý cục bộ. Đã sửa API chi
tiết và lọc thẻ liên quan sau cache. PostgreSQL và Redis 24/24, pytest 89/89,
Chrome trên SQLite và Redis giả đạt ở ba chiều rộng. Chưa qua C1 staging.
[Bằng chứng D95](evidence/phase-04.md).

D94 · M12 SEC-006 giữ IN_PROGRESS. Bản sao sạch khớp 41/41 gói trực tiếp,
standalone 27/27, frontend 1.392/1.392. Image frontend và backend chứa thay đổi
D91–D93 đạt giới hạn dung lượng. Trivy không phát hiện secret hoặc HIGH/CRITICAL
trong hai image local. Chưa có CI đúng digest. [E10](evidence/phase-04.md).

D93 · M12 SEC-002 giữ BLOCKED. Người dùng duyệt sửa cục bộ. Đã kiểm lại trạng
thái công khai sau ghi cache. Cả 4 ca giao nhau đều đạt trên PostgreSQL và Redis
riêng. Pytest 34/34, Chrome Back và HTML ở 390/768/1440 px đạt. Chưa qua C1 trên
staging. [E10](evidence/phase-04.md).

D92 · M03 UI-008 giữ REVIEW. Cảnh báo gửi thất bại đã nằm trên bàn phím và vùng
an toàn ở cỡ chữ 200%. Vitest 8/8, Playwright chat 59/60 lần đầu, ca timeout đạt
khi chạy riêng. Kiểm lại D91 sau chỉnh khóa truy vấn đạt 20/20 ca điều hướng
chọn lọc. Format, lint, typecheck và build 99/99 đạt.
[Kiểm chứng cuối phiên](evidence/phase-04.md).

D91 · M12 SEC-002 giữ BLOCKED. Người dùng duyệt D86 tại local. Đã sửa HTML và
điều hướng trở lại thư viện, kiểm 76/76 Vitest, 52/52 Playwright và Chrome với
API giả. Thiếu kiểm chứng C1 trên staging. [E10](evidence/phase-04.md).

D90 · M12 SEC-003 giữ REVIEW. Đạt 3/3 trên bảng Alembic, 6/6 trong schema ORM và
48/48 kiểm thử liên quan. [E10](evidence/phase-04.md).

D89 · M12 SEC-003 chuyển REVIEW. Người dùng duyệt sửa tại local theo D06. Đã sửa
lỗi 23505 khi hai tiến trình xử lý cùng callback cho một đơn hồ sơ. PostgreSQL
17.6 đạt 6/6 lượt. Backend liên quan 102/102, toàn suite sau sửa chưa chạy.
Playwright 5 đạt, 1 bỏ qua đúng cấu hình.
[Bằng chứng D89](evidence/phase-04.md).

D88 · M03 UI-008 giữ REVIEW. Sửa cuộn chat, bố cục khi mở bàn phím và focus ở cỡ
chữ lớn. Chrome 21/21 tổ hợp, Vitest 47/47, Playwright chat 56/56 và 18/18 lượt
liên quan sau chỉnh khoảng cuộn. SEC-006 kiểm image frontend D88b tại lab, chưa
có bằng chứng CI cho bản phát hành. [Bằng chứng D88](evidence/phase-04.md).

D87 · M08 MOB-001 đã sửa điều hướng ở cỡ chữ 200% và khi xoay ngang. Vitest
182/182, Playwright 10 đạt, 4 lượt bỏ qua theo cấu hình desktop. Chrome lab đạt
20/20 tổ hợp. SEC-006 quét secret trên image D87 không có phát hiện. Kết quả
SEC-002 sau khi duyệt D86 ở D91. [Bằng chứng D87](evidence/phase-04.md).

D86 · M12 SEC-002 phát hiện P0 trên dữ liệu giả cục bộ. API thử nghiệm đã bỏ tác
phẩm, HTML và Back còn hiện bản cũ. 24/24 kiểm thử backend liên quan đạt. Chặn
thay đổi phụ thuộc và phát hành. [D86](DECISIONS.md) được duyệt local sau đó,
xem D91. SEC-006 còn hai phiên bản local lệch lockfile.
[Bằng chứng D86](evidence/phase-04.md).

D85 · M02 UI-002 đã sửa lỗi bảng lọc che nội dung khi Back/Forward giữa hai URL
thư viện. Vitest 157/157, Playwright 50/50. Đã khôi phục PostgreSQL tạm của lab
thv72 và kiểm lại với API local. UI-002 chờ SEC-002, SEC-006 chờ kiểm image và
CI. [Bằng chứng D85](evidence/phase-04.md).

D84 · M02 UI-002 đã sửa lỗi tự đặt lại bộ lọc khi nhận danh mục hoặc thẻ và lỗi
khóa cuộn khi chuyển sang thanh lọc desktop. Vitest 156/156, Playwright 48/48.
UI-002 còn chờ SEC-002. SEC-006 còn thiếu CI đúng digest.
[Bằng chứng D84](evidence/phase-04.md).

D83 · M02 UI-002 giữ bộ lọc trước khi React tiếp quản và tính thời gian chờ khi
nhận dữ liệu máy chủ. Vitest 153/153, Playwright 40/40. Khi tắt toàn bộ
JavaScript, nội dung nằm trong HTML nhưng Next vẫn hiện màn chờ. UI-002 chờ
SEC-002, SEC-006 thiếu CI. [Bằng chứng D83](evidence/phase-04.md).

D82 · M02 UI-002 đã tách lỗi tải phần nổi bật khỏi lưới. Khi thử lại chỉ tải
phần lỗi, trả focus đúng thẻ và giữ dữ liệu hợp lệ khi khởi tạo. Vitest 146/146,
Playwright 30/30. UI-002 chờ SEC-002. SEC-006 còn thiếu CI theo digest.
[Bằng chứng D82](evidence/phase-04.md).

D81 · M02 UI-002 giữ vị trí và bộ lọc qua lỗi tải lại. Đã kiểm thử lại bằng bàn
phím, kết quả trống, đổi focus trong khi chờ và độ tương phản. Vitest 138/138,
Playwright 24/24 và 4/4 ca liên quan sau chỉnh màu. UI-002 chờ SEC-002. SEC-006
còn thiếu CI theo digest. [Bằng chứng D81](evidence/phase-04.md).

D80 · M02 UI-002 đã sửa trường hợp danh sách và gợi ý trả về muộn. Đã kiểm gõ
dấu, Enter và Back → Forward → Back khi lượt đầu chưa xong. Vitest 135/135,
Chrome 20/20. UI-002 chờ SEC-002. SEC-006 vẫn chờ CI.
[Bằng chứng D80](evidence/phase-04.md).

D79 · M02 UI-002 đã sửa mất focus khi bấm ô tìm kiếm, kiểm lại danh sách sau
Back → Forward → Back và tải lại tài liệu. Vitest 96/96, Chrome 16/16. Chrome
lab không phục hồi từ BFCache do no-store. Đã mô phỏng khôi phục khi offline và
nối lại. UI-002 chờ SEC-002, SEC-006 chờ CI.
[Bằng chứng D79](evidence/phase-04.md).

D78 · M02 UI-002 kiểm lại dữ liệu khi Back từ chi tiết. Nếu không còn thẻ, focus
về tiêu đề kết quả. Trang cuối trống có lối về trang đầu giữ điều kiện lọc.
Chrome 10/10, Vitest 94/94. Mỗi lần Back có lọc thêm một yêu cầu danh sách.
UI-002 và SEC-002 vẫn BLOCKED, SEC-006 chờ CI.
[Bằng chứng D78](evidence/phase-04.md).

D77 · M02 UI-002 đã cập nhật [Thư viện đề cử](http://localhost:3000/works). Tìm
kiếm ở đầu trang, bỏ được từng điều kiện, Back về đúng thẻ trong danh sách.
Vitest 91/91, Playwright 12/12 khi tắt trace, 11/12 khi ghi trace và 1/1 khi
chạy riêng ca chậm, Chrome 20/20 tổ hợp responsive. UI-002 vẫn BLOCKED bởi
SEC-002. SEC-006 chờ CI đúng digest. [Kiểm chứng D77](evidence/phase-04.md).

D76 · M02 UI-001 căn giữa logo dưới ba chủ đề, phía trên tiêu đề giới thiệu.
Chrome kiểm 20/20 tổ hợp. SEC-002 và cổng CI giữ nguyên.
[E10](evidence/phase-04.md).

D75 · M02 UI-001 đã sửa hai vị trí logo trên
[bản local](http://localhost:3000/). Header công khai giữ chữ vàng, logo phần
giới thiệu hiển thị đủ hình tròn. Vitest 88/88, Playwright 7 đạt và 3 bỏ qua
theo thiết bị, Chrome kiểm 20/20 tổ hợp. UI-001 còn chờ SEC-002. SEC-006
IN_PROGRESS, thiếu CI đúng digest. [Kiểm chứng D75](evidence/phase-04.md).

D74 · M02 UI-001 đã tích hợp phần trình bày độc lập trên
[trang chủ](http://localhost:3000/). Tiêu đề Newsreader, tìm kiếm giữa trang, ba
liên kết chủ đề và nút theo phiên đã có trên route thật. Giữ danh sách công bố
và cache hiện có. UI-001 và UI-002 vẫn BLOCKED bởi SEC-002. M12 SEC-006
IN_PROGRESS. Vitest 86/86, Playwright 21 đạt và 5 bỏ qua theo thiết bị, 2 ca
riêng với máy chủ giả đạt. Build, lint, format:check, typecheck và Trivy local
đạt. Thiếu D05 và CI đúng digest.
[Xem so sánh trước và sau cùng giới hạn](evidence/phase-04.md).

D73 · M08 MOB-001 REVIEW, M12 SEC-006 IN_PROGRESS. Đã sửa hai vùng main lồng tìm
thấy ở D72. Vitest 78/78, PWA Chrome 2/2, 10 lượt kiểm tra hai trang, build,
lint, format:check, typecheck và quét lại frontend đạt trong lab. Đã mở
[trang local](http://localhost:3000/) bằng stack thv72. Dữ liệu giả tạm thời.
Còn kiểm notch, zoom, PWA trên máy thật, reviewer và CI đúng digest. Không push
hoặc deploy. [E10](evidence/phase-04.md).

D72 · M12 SEC-006 IN_PROGRESS, SEC-005 REVIEW. Đã mở Docker Desktop Linux, 8
dịch vụ local thv72, chỉ dùng dữ liệu giả. Backend từ 29 HIGH về 0 khi chạy lại
apk upgrade, cả hai image qua Trivy local. Root 38/38, lint:root đạt, sort
160/160 sau warmup. Chrome 28 lượt không tràn, phát hiện main lồng ở trang cài
đặt và đề cử không tồn tại. Chưa có bằng chứng CI đúng digest.
[E10](evidence/phase-04.md).

D71 · M03 UI-006 giữ REVIEW. Đã kiểm D34 trên PostgreSQL 17.6 local, cả DB trống
và sau Alembic head. Giữ nguyên nghiệp vụ đăng. Chrome 10/10 với API giả, pytest
API cộng đồng và hợp đồng công khai 41/41, wheel mới 12/12. Không cần chờ Docker
để lặp D34. Còn D05, thiết bị thật và D41 về tạo nháp khi mất phản hồi. D30 và
D06 giữ nguyên. M12 SEC-006 vẫn IN_PROGRESS, thiếu Docker Linux Engine và CI
đúng digest. [E10](evidence/phase-04.md).

D70 · M12 SEC-006 giữ IN_PROGRESS. Tách quét bí mật mọi mức khỏi quét lỗ hổng
HIGH,CRITICAL cho cả hai image Docker local. 37/37 test Node, 7/7 mô phỏng và
lint:root đạt. Bộ đọc đã kiểm bằng mẫu ghép từ Trivy 0.68.2. Docker vẫn thiếu
Linux Engine. Tiếp theo đo hai lượt quét trên CI được phép, xác minh từng digest
FE/BE cùng SHA ứng viên và chạy Compose cô lập. D05, D06, D41, D30, D34 và thiết
bị thật giữ nguyên. [E10](evidence/phase-04.md).

D69 · M12 SEC-006 giữ IN_PROGRESS. Workflow local lọc JSON Trivy và đối chiếu ID
cấu hình sau push. 4/4 mô phỏng Bash, 18/18 test root và image, 19/19 cấu hình,
lint:root đạt. Docker vẫn thiếu Linux Engine. Tiếp theo kiểm đầu ra Trivy thật,
manifest và báo cáo theo digest FE/BE trên SHA ứng viên được duyệt. Chưa kích
hoạt CI. D05, D06, D41, D30, D34 và thiết bị thật giữ nguyên.
[E10](evidence/phase-04.md).

D68 · M12 SEC-006 giữ IN_PROGRESS. Đã kiểm công cụ đối chiếu Trivy với manifest
bằng fixture, 17/17 test Node, lint:root đạt. Delivery quét theo tag trước push,
chưa lưu JSON tương ứng. Cần báo cáo và manifest linux/amd64 đúng digest FE/BE
từ CI tin cậy, đối chiếu SHA và xử lý từng cảnh báo. Docker thiếu Linux Engine,
chưa chạy Compose. D05, D06, D41, D30, D34 và thiết bị thật giữ nguyên.
[E10](evidence/phase-04.md).

D67 · M12 SEC-006 giữ IN_PROGRESS. Kiểm phụ thuộc backend 2/2, Ruff và mypy đạt.
Khớp ràng buộc cho 112 gói runtime, 126 khi tính dev trong venv Windows. Cảnh
báo D66 do Web3 dùng websockets.legacy, giữ pin và theo dõi khi nâng cấp. Chrome
kiểm 3/3 endpoint local trên wheel D66 với probe giả. Docker vẫn thiếu Linux
Engine. Tiếp theo kiểm image Linux, phiên trên Compose cô lập và báo cáo CI đúng
digest ứng viên. D05, D06, D41, D30, D34 và thiết bị thật giữ nguyên.
[E10](evidence/phase-04.md).

D66 · M12 SEC-006 giữ IN_PROGRESS. Đã xử lý hai script QA của D65. Gói mới khớp
530 tệp, danh mục 638 thao tác API giữ nguyên. Kiểm wheel 12/12, root 16/16,
pytest hợp đồng công khai 1/1 với một cảnh báo, Ruff, mypy và lint:root đạt.
Tiếp theo kiểm wheel trong image Linux cùng báo cáo CI theo digest. Docker chưa
khả dụng. D05, D06, D41, thiết bị thật, D30 và D34 giữ nguyên.
[E10](evidence/phase-04.md).

D65 · M12 SEC-006 giữ IN_PROGRESS. Wheel backend local khớp nguồn, pin và
RECORD. Hai lần build cùng hash. Kiểm wheel 10/10, root 16/16, Ruff, mypy và
lint:root đạt. Tiếp theo đối chiếu wheel cùng image Linux và báo cáo CI đúng
digest khi có ứng viên, rà soát hai script QA trong gói. Docker vẫn thiếu pipe.
D05, D06, D41, thiết bị thật, D30 và D34 chưa thay đổi.
[E10](evidence/phase-04.md).

D64 · M12 SEC-006 giữ IN_PROGRESS. Bản cài sạch Windows khớp 41/41 gói trực
tiếp. Workspace vẫn lệch hai gói Next 16.4.3. Root 16/16, lint:root đạt.
Playwright từ bản cài sạch chạy trên D60 đạt 16/16. Tiếp theo đối chiếu artifact
Linux và báo cáo CI theo digest khi có ứng viên. Docker còn vướng D62. M03/M08
còn thiết bị thật, D30 và D34. D05, D06 và D41 giữ nguyên.
[E10](evidence/phase-04.md).

D63 · M12 SEC-006 giữ IN_PROGRESS. 41 khai báo npm khớp lock. Máy phát triển vẫn
lệch next và eslint-config-next, dùng bản cô lập D60 cho kiểm thử. Root 16/16,
lint:root đạt, Playwright hồ sơ 6/6 trên D60. Tiếp theo kiểm bản cài sạch theo
lock và đối chiếu báo cáo CI theo digest khi có Docker và ứng viên. M03/M08 vẫn
chờ thiết bị thật, D30 và D34. D05, D06, D41 giữ nguyên.
[E10](evidence/phase-04.md).

D62 · M12 SEC-006 giữ IN_PROGRESS. Gitleaks 8.30.1 nhận đúng hai mẫu giả, phân
biệt dữ liệu sạch và lỗi cấu hình. 16/16 test root, 6/6 tình huống Bash mô
phỏng, lint:root đạt. Chưa có Docker Linux Engine và báo cáo CI gắn digest. Tiếp
theo đối chiếu kết quả container với mẫu cô lập và xử lý từng cảnh báo trên bản
ứng viên. D05, D41 và các giới hạn nghiệm thu M03/M08 vẫn giữ nguyên.
[E10](evidence/phase-04.md).

D61 · M12 SEC-006 giữ IN_PROGRESS. Kiểm trực tiếp gói standalone D60 khớp 41/41,
môi trường phát triển khớp 39/41 như D28. 15/15 test root, 84/84 Playwright chat
và trình soạn trên bản D60. Còn chờ scanner và bằng chứng CI cùng digest. M03
UI-006, UI-008 và M08 MOB-001 vẫn REVIEW. Tiếp theo kiểm thiết bị thật, D30 và
PostgreSQL D34 khi có môi trường. D05 và D41 chờ duyệt.
[E10](evidence/phase-04.md).

D60 · M03 UI-006 giữ REVIEW. Từ khóa mới không hiển thị kết quả cũ. Bản nháp giữ
tác phẩm đã liên kết cho tới khi người dùng đổi hoặc bỏ liên kết. 38/38 Vitest
mục tiêu, 1.351/1.351 Vitest toàn frontend, 14/14 test root, 32/32 Playwright
trình soạn và 8/8 lượt bổ sung. Tiếp theo kiểm IME và PWA trên máy thật cùng
MOB-001. D34 cần PostgreSQL cô lập. D41 và D05 chờ duyệt. UI-008 còn D30.
[E10](evidence/phase-04.md).

D59 · M03 UI-006 giữ REVIEW. Có thể thử tải lại chuyên mục tại chỗ và khôi phục
lần lượt khi cả hai truy vấn đọc thất bại. 36/36 Vitest, 14/14 test root, 30/30
Playwright trình soạn và 12/12 lượt bổ sung. Tiếp theo kiểm IME và PWA trên máy
thật cùng MOB-001. D34 cần PostgreSQL cô lập. D41 và D05 chờ duyệt. UI-008 còn
D30. [E10](evidence/phase-04.md).

D58 · M03 UI-006 giữ REVIEW. Sau lỗi mạng khi mở bài, Enter trên nút thử tải lại
đọc đúng bài và chuyển tiêu điểm vào Chuyên mục. Lưu thay đổi chỉ PATCH bản nháp
gốc. 35/35 Vitest, 14/14 test root, 26/26 Playwright và 8/8 lượt bổ sung. Tiếp
theo kiểm IME và PWA trên máy thật cùng MOB-001. D34 cần PostgreSQL cô lập. D41
và D05 chờ duyệt. UI-008 còn D30. [E10](evidence/phase-04.md).

D57 · M03 UI-006 giữ REVIEW. Khi xác nhận bài chưa đăng, người dùng bàn phím có
thể đọc thông báo rồi nhấn Tab để sửa. Phản hồi muộn giữ tiêu điểm ở liên kết đã
chọn. 32/32 Vitest, 14/14 test root, 24/24 Playwright trình soạn và 8/8 lượt bổ
sung. Tiếp theo kiểm thiết bị thật cùng MOB-001, xác minh D34 trên PostgreSQL cô
lập. D41 và D05 chờ duyệt. UI-008 còn D30. [E10](evidence/phase-04.md).

D56 · M03 UI-006 giữ REVIEW. Nút Hoàn tác và Làm lại không đưa chữ đang ghép vào
bản nháp tự lưu. 32/32 Vitest, 14/14 test root, 20/20 Playwright trình soạn và
16/16 lượt bổ sung. Tiếp theo kiểm bộ gõ và PWA trên máy thật cùng MOB-001. D34
cần PostgreSQL cô lập. D41 và D05 chờ duyệt. UI-008 còn D30.
[E10](evidence/phase-04.md).

D55 · M03 UI-008 và M08 MOB-001 giữ REVIEW. Đã sửa lỗi lệch 26 px ở cuối hội
thoại khi mép dưới thay đổi độc lập với chiều cao khung. Giữ vị trí đọc lịch sử
và nội dung nháp. 34/34 Vitest hội viên, 14/14 test root, 52/52 Playwright chat.
Tiếp theo kiểm IME và PWA trên máy thật, xác minh nguồn thông báo D30. UI-006
còn D34. D05 và D41 chờ duyệt. [E10](evidence/phase-04.md).

D54 · M03 UI-008 và M08 MOB-001 giữ REVIEW. Khung chat tránh phần khuyết khi
xoay ngang. 34/34 Vitest hội viên, 14/14 test root, 50/50 Playwright chat. Tiếp
theo kiểm bàn phím và PWA trên thiết bị thật, xác minh nguồn thông báo D30.
UI-006 còn D34. D05 và D41 chờ duyệt. [E10](evidence/phase-04.md).

D53 · M03 UI-008 giữ REVIEW. Chỉ hiển thị kết quả sao chép mới nhất trong phòng
hiện tại. 34/34 Vitest hội viên, 14/14 test root, 48/48 Playwright và 20/20 lượt
bổ sung. Tiếp theo kiểm IME và PWA trên máy thật cùng MOB-001, xác minh nguồn
thông báo D30. D05 và D41 chưa duyệt. UI-006 còn D34.
[E10](evidence/phase-04.md).

D52 · M03 UI-008 giữ REVIEW. Khi gỡ tin bằng bàn phím, tiêu điểm ở nút mở menu
trong lúc chờ. Khi gỡ thành công, lịch sử nhận tiêu điểm nếu người dùng vẫn ở
nút đó. 32/32 Vitest hội viên, 14/14 test root, 46/46 Playwright và 12/12 lượt
bổ sung. Còn kiểm IME và PWA thật cùng MOB-001 và nguồn thông báo D30. UI-006
còn D34 và D41. D05 chưa duyệt. [E10](evidence/phase-04.md).

D51 · M03 UI-008 giữ REVIEW. Sau lỗi mạng có thể nhấn Enter gửi lại với cùng mã
yêu cầu. Nếu người đọc đã chuyển tới lịch sử, tiêu điểm ở lại đó. 1.340/1.340
Vitest, 14/14 test root, 44/44 Playwright và 8/8 lượt bổ sung. npm test đạt.
Pytest 1.487 đạt, 4 bỏ qua (3 PostgreSQL, 1 Anvil), 359 cảnh báo. D34 vẫn thiếu
PostgreSQL cô lập. Tiếp theo kiểm bộ gõ và PWA trên thiết bị thật cùng MOB-001
và xác minh nguồn thông báo D30. D05 và D41 chờ duyệt.
[E10](evidence/phase-04.md).

D50 · M03 UI-006 giữ REVIEW. Đã kiểm Enter khi tìm tác phẩm liên quan. 29/29
Vitest, 14/14 test root, 18/18 Playwright và 4 lượt bổ sung. D34 chưa chạy vì
thiếu Docker engine cho PostgreSQL thử nghiệm. Tiếp theo kiểm IME và PWA trên
thiết bị thật cùng MOB-001. Chờ D41 và D05. [E10](evidence/phase-04.md).

D49 · M03 UI-006 giữ REVIEW. Tạm dừng lưu khi đang ghép chữ, dùng lại thời gian
chờ 1,2 giây sau khi xác nhận. Kiểm tra ở cả tiêu đề và nội dung. 28/28 Vitest,
14/14 test root, 16/16 Playwright, 8/8 lượt bổ sung ở bốn cỡ. Pytest chọn lọc
đạt 3, bỏ qua D34 do chưa có PostgreSQL thử nghiệm. Tiếp theo kiểm tra bộ gõ và
PWA thật cùng MOB-001, chờ quyết định D41 và D05. UI-008 còn D30.
[E10](evidence/phase-04.md).

D48 · M03 UI-008 giữ REVIEW. Sau khi tải hết lịch sử bằng Enter, Tab tiếp tục
đến thao tác trên tin cũ nhất. Nếu đã gõ tin mới, phản hồi không lấy lại tiêu
điểm. 32/32 Vitest hội viên, 14/14 test root, 4/4 pytest chat, 40/40 Playwright
Chrome và 8/8 lượt bổ sung trên bốn cỡ mô phỏng. Tiếp theo kiểm IME, PWA trên
thiết bị thật cùng MOB-001 và xác minh nguồn thông báo D30. D05 chưa được duyệt.
UI-006 còn D34 và D41. [E10](evidence/phase-04.md).

D47 · M03 UI-008 giữ REVIEW. Khi người đọc cuộn trong lúc tải thêm tin, danh
sách giữ vị trí mới sau khi nhận phản hồi. 32/32 Vitest hội viên, 14/14 test
root, 4/4 pytest chat, 40/40 Playwright Chrome và 8/8 lượt bổ sung trên bốn cỡ
mô phỏng. Tiếp theo kiểm IME và PWA trên thiết bị thật cùng MOB-001, đối chiếu
nguồn thông báo D30 và chờ D05. UI-006 còn D34 và D41.
[E10](evidence/phase-04.md).

D46 · M03 UI-008 giữ REVIEW. Khi tải tin cũ gặp lỗi mạng, 408, 429 hoặc 5xx, giữ
lịch sử hiện tại và cho phép thử lại đúng trang bằng Enter. Ca 403 vẫn ẩn lịch
sử. 32/32 Vitest hội viên, 14/14 test root, 4/4 pytest chat, 38/38 Playwright
Chrome desktop và mobile, 20/20 lượt trên bốn cỡ mô phỏng. Tiếp theo kiểm IME và
PWA trên thiết bị thật cùng MOB-001, đối chiếu D30 và chờ D05. UI-006 còn D34 và
D41. [E10](evidence/phase-04.md).

D45 · M03 UI-008 giữ REVIEW. Một lần gỡ tin thất bại chỉ hiện một cảnh báo trên
đúng tin. Có thể mở lại menu bằng Enter. Lỗi đến muộn không ngắt việc nhập tin
mới. 32/32 Vitest hội viên, 14/14 test root, 4/4 pytest chat, 28/28 Playwright
chat trên Chrome desktop và mobile, 8/8 lượt bổ sung trên bốn cỡ mô phỏng. Tiếp
theo kiểm IME và PWA trên thiết bị thật cùng MOB-001, đối chiếu D30 và chờ D05.
UI-006 còn D34 và D41. [E10](evidence/phase-04.md).

D44 · M03 UI-008 giữ REVIEW. Khi sửa tin cuối thất bại, có thể nhấn Enter để thử
lại. Phản hồi muộn không lấy tiêu điểm của ô soạn mới. 32/32 Vitest hội viên,
14/14 test root, 24/24 Playwright chat trên Chrome desktop và mobile, 12/12 lượt
bổ sung ở bốn cỡ mô phỏng. Pytest chọn lọc đạt 45 ca, bỏ qua PostgreSQL D34 vì
thiếu DB thử nghiệm, 2 cảnh báo API cũ từ Starlette và websockets. Tiếp theo
kiểm IME và PWA thiết bị thật cùng MOB-001, đối chiếu thông báo D30. UI-006 chờ
PostgreSQL D34 và đề xuất D41. D05 chưa được duyệt. [E10](evidence/phase-04.md).

D43 · M03 UI-008 giữ REVIEW. Mở sửa tin cuối đưa con trỏ vào vùng sửa và giữ nút
lưu trong tầm nhìn. Hủy trả tiêu điểm về đúng menu. Lưu xong khi đã gõ tin mới
không lấy lại tiêu điểm. 32/32 Vitest hội viên, 14/14 test root, 20/20
Playwright Chrome desktop và mobile, 8/8 lượt bổ sung ở bốn kích thước mô phỏng.
Tiếp theo kiểm IME, notch và PWA trên thiết bị thật cùng MOB-001, xác minh nguồn
thông báo D30 và đo khi D05 cho phép. UI-006 còn D34 và D41.
[E10](evidence/phase-04.md).

D42 · M03 UI-006 và M08 MOB-001 giữ REVIEW. Sau lỗi khi bấm lưu, tiêu điểm đến
thông báo ngay cả khi lỗi lặp lại. Tab tiếp tục vào trường chuyên mục. 26/26
Vitest, 14/14 test root, 12/12 Playwright trình soạn và 4/4 lượt kiểm theo kích
thước. Tiếp theo kiểm bàn phím, notch và PWA trên thiết bị thật. Còn PostgreSQL
D34, đề xuất D41 và đo D05. [E10](evidence/phase-04.md).

D41 · M03 UI-006 giữ REVIEW. Enter trong ô tiêu đề không tự tạo lại nháp khi
chưa xác nhận được kết quả tạo. 26/26 Vitest, 14/14 test root, 18/18 Playwright
trên Chrome desktop, mobile và tablet mô phỏng. Hai lần gọi dịch vụ tạo với cùng
dữ liệu trên SQLite cho hai ID. Cần quyết định về khóa chống trùng trước khi đổi
hợp đồng hoặc schema. Chờ PostgreSQL D34, thiết bị thật và điều kiện đo D05.
[E10](evidence/phase-04.md).

D40 · M03 UI-006 giữ REVIEW. Khi người viết bấm lưu hoặc đăng, các nút định
dạng, hoàn tác và làm lại cùng khóa với ô nội dung. Không chặn nhập khi tự lưu.
26/26 Vitest trình soạn và Markdown, 14/14 test root, 18/18 Playwright trên
Chrome desktop, mobile và tablet mô phỏng. Docker Desktop chưa có Linux engine
hoạt động. Tiếp theo kiểm D34 trên PostgreSQL cô lập hoặc lấy kết quả CI đúng
SHA, đánh giá trường hợp tạo nháp mất ID và đối chiếu hiệu năng khi D05 cho
phép. [E10](evidence/phase-04.md).

D39 · M03 UI-008 giữ REVIEW. Sau sao chép, khoảng cách tới cuối danh sách từ 24
px xuống tối đa 1 px khi đang xem tin mới nhất. Khi đọc ở đầu danh sách vẫn giữ
nguyên vị trí. 16/16 Playwright chat, 1/1 tablet mô phỏng, 32/32 Vitest hội viên
và 14/14 kiểm thử root đạt. Tiếp theo kiểm IME, PWA trên thiết bị thật cùng
MOB-001, đối chiếu D30 và chờ D05 để đo LCP cold. [E10](evidence/phase-04.md).

D38 · M03 UI-008 giữ REVIEW. Quay lại phòng sau lỗi gửi giữ đúng nháp và mã yêu
cầu. Sửa nội dung ẩn lỗi cũ. 32/32 Vitest hội viên và 14/14 Playwright chat đạt
trên Chrome desktop và mobile mô phỏng. Tiếp theo kiểm tra IME tiếng Việt và PWA
trên thiết bị thật, xác minh nguồn thông báo D30 và đo LCP cold khi đủ điều kiện
D05. [E10](evidence/phase-04.md).

D37 · M03 UI-008 giữ REVIEW. Đã tái hiện và sửa lỗi hiện nháp của người trước
sau khi đổi tài khoản trong chat. 31/31 Vitest nhóm hội viên, 12/12 Playwright
Chrome desktop và mobile mô phỏng. Chưa xác nhận phiên thật, IME thiết bị và
nguồn phát thông báo theo D30.

D36 · M03 UI-006 giữ REVIEW. Khi mất phản hồi tạo nháp, người viết có thể xem
các bản nháp đã lưu trong tab mới và giữ nguyên phần đang gõ. 25/25 Vitest,
12/12 Playwright trên Chrome desktop và mobile mô phỏng. Không tự gán ID hoặc
gửi lại.

D35 · M03 UI-006 giữ REVIEW. Đã sửa trạng thái lưu cũ sau khi chỉnh sửa và nối
mạng. 23/23 Vitest trình soạn, 10/10 Playwright Chrome desktop và mobile mô
phỏng. Chưa có PostgreSQL thử nghiệm cho D34.

D34 · M03 UI-006 giữ REVIEW. Chrome 10/10 khi thêm mất kết nối lúc đối soát ở
tab thứ hai. 3 pytest đạt, 1 bỏ qua do thiếu PostgreSQL thử nghiệm. 32 kiểm thử
repository và cấu hình triển khai đạt. Bước mới trong job migration của Delivery
chưa chạy trên CI. Test dùng schema tạm riêng.

D33 · Gói standalone Windows chạy ngoài repo bằng server.js. Chrome desktop và
mobile mô phỏng đạt 20/20 cho UI-006 và UI-008, gồm đổi tài khoản khi tạo nháp
chưa trả kết quả. SEC-006 khớp 41/41 phiên bản gói có manifest trong mẫu. Chưa
xác minh ảnh Linux của CI.

M03 UI-006 giữ REVIEW. D32. Cùng nội dung đã bấm lưu ngoại tuyến không còn tự
gửi lại khi có mạng. 22/22 Vitest trình soạn, 8/8 Playwright Chrome desktop và
mobile mô phỏng, 3/3 pytest được chọn. Chưa xác minh khóa hàng PostgreSQL.

D31. Ngăn tự tạo thêm nháp khi tiếp tục gõ sau lỗi mất phản hồi tạo nháp. 21/21
Vitest cho editor, 6/6 Playwright trên Chrome desktop và mobile mô phỏng. Chỉ
giữ nội dung trong phiên soạn. Chưa đối soát nháp không có ID ở server.

M03 UI-008 giữ REVIEW theo D30. Backend lọc liên kết chứa query. D29 chỉ kiểm
frontend với liên kết giả. Playwright 10/10, pytest 57/57, ESLint, Prettier,
TypeScript, Ruff và mypy đạt. Chưa xác nhận luồng phát thông báo vào từng phòng.

M12 SEC-006 đang đối chiếu phụ thuộc theo D27, D28 và D33. Test root đạt 14/14.
Lệnh `npm run check:installed` trả mã 1 tại workspace (39/41 khớp). Hai gói Next
ở workspace lệch lock. Bản build cô lập khớp 37/37 phụ thuộc trực tiếp frontend.
M07 UI-023 đã hoàn tất phần phân trang local D26 với 104 Vitest, 44 pytest và 6
Playwright. Còn D05, D25 và PWA thiết bị thật. UI-009 đã có D114. UI-024 chờ
D06. UI-003 chờ staging, UI-006/008 chờ review. Chưa phát hành.
[Bàn giao E10](evidence/phase-04.md).

## Baseline

- Branch modernization/thv-2.0 tách từ main, HEAD
  dba9011ae2c26cb147f25e7df9208209336b85b8. Origin
  phuongdao03/TMI_blockchain_project. D03 xác nhận dùng workspace này.
  Production SHA UNKNOWN.
- Đầu Phase 02 có 34 tệp đã sửa, gồm AGENTS.md từ Phase 00, và 26 tệp chưa
  track, gồm 20 tài liệu Phase 01. Phase 03 tạo nhánh local từ đúng HEAD, giữ
  thay đổi có sẵn. Chưa stage, commit hoặc deploy.

## Trạng thái backlog

| TODO | IN_PROGRESS | BLOCKED | REVIEW | TESTING | DONE | Tổng |
| ---- | ----------- | ------- | ------ | ------- | ---- | ---- |
| 0    | 1           | 24      | 5      | 0       | 25   | 55   |

P0 33 · P1 21 · P2 1 · P3 0. [Trạng thái từng task](TASKS.md). D04 đã đạt về
thiết kế. Trạng thái kỹ thuật được tính riêng.

## Kết quả và bằng chứng lịch sử · Phase 02–03

- [E09](evidence/design-2.0.0.sha256) định danh 17 tệp nguồn và tài nguyên trùng
  bản chạy local, 2 tệp test và 12 tệp bằng chứng ngoài Git. Xem
  [D04](DECISIONS.md) để phân biệt commit nền với bản duyệt chưa commit.

- THV2-DS-002 · REVIEW · [E08](evidence/phase-03.md) cập nhật chữ cho pilot.
  Chrome E2E đạt 8/8, 220 tổ hợp responsive đạt. Còn kiểm tra thiết bị thật.

- THV2-DS-003 · REVIEW · [E08](evidence/phase-03.md) bổ sung xem bằng minh họa
  theo tác phẩm, đổi Công việc thành Hồ sơ. 32 Vitest và 6 E2E đạt. D04
  APPROVED.

- [D11 · Bản đang xem](evidence/phase-03.md) · Khôi phục pilot, kế thừa theme.
  13 unit, 4 E2E và 220 tổ hợp responsive đạt. Chưa kiểm thử đủ vai trò hay đo
  lại hiệu năng. Kết quả D10, D09 dưới đây lưu để đối chiếu.
- [D10 và E08](evidence/phase-03.md) · Dùng route thật và theme gốc. 13 unit và
  4 E2E đạt, typecheck và lint phạm vi sửa đạt. Chưa đo lại hiệu năng hoặc xác
  minh toàn bộ vai trò. Các số liệu Phase 03 bên dưới thuộc D09 trước chỉnh sửa.
- Phase 03 · Format, lint, typecheck và build Webpack đạt. Root 10/10, frontend
  1.277 ca trong suite và 3 ca guard chạy riêng, E2E pilot 6/6. Backend chạy
  riêng với PYTHONPATH trỏ tới backend/.venv/thv-regression sau khi npm test
  dừng do thiếu openpyxl. Kết quả 1.476 đạt, 3 bỏ qua, 360 cảnh báo. Hai ca cần
  PostgreSQL cô lập và một ca Anvil chưa bật. Có
  PytestUnhandledThreadExceptionWarning khi event loop đã đóng. Chưa chẩn đoán
  nguyên nhân, không coi là bằng chứng sẵn sàng phát hành.
- Lab lặp 3 cặp mỗi viewport cho trang chủ. Desktop warm có phần long task vượt
  50 ms tăng 23 ms, tổng shift tăng khoảng 0,00434. THV2-PERF-001 cần trace
  trước khi kết luận. 198 tổ hợp responsive và 18 snapshot axe không phát hiện
  tràn trang hay vi phạm trong phạm vi đo.

- [E08 · Pilot Phase 03](evidence/phase-03.md) gồm đường dẫn chạy, phạm vi chức
  năng thật trong mẫu, ảnh đối chiếu, phép đo lab, test và giới hạn. D04
  APPROVED. Không dùng số đo dev để ký ngân sách production.
- Phase 02 chỉ thay đổi hướng dẫn và tài liệu. [E07](evidence/README.md) ghi
  phạm vi. Kiểm tra tài liệu đạt về cấu trúc, liên kết nội bộ, định dạng, 54 ID,
  DAG, 14 tiêu chí thoát, truy vết phát hiện và ma trận 110 trang. Không phát
  hiện secret qua Gitleaks hoặc thông tin cá nhân nhạy cảm qua rà soát mẫu trong
  phạm vi bàn giao.
- Ở Phase 02 không chạy lại build, unit, E2E hoặc benchmark vì chỉ sửa tài liệu.
  Báo cáo Phase 01 chỉ áp dụng tại thời điểm đo. Chưa có Lighthouse, field p75,
  API p95, plan DB, kiểm tra thiết bị thật hoặc bài test phân quyền thật ở đợt
  này.

## Bằng chứng Phase 01

- [110 page và 288 module TSX ngoài app](audit/ROUTE_INVENTORY.md),
  [5 mã role và guest](quality/ROLE_TEST_MATRIX.md).
  [34 module backend, 182 script migration, 638 decorator HTTP/WebSocket trong 53 file](engineering/TECHNICAL_ARCHITECTURE.md).
  Không đồng nhất số decorator với số operation đang chạy.
- [P01–03](audit/PERFORMANCE_AUDIT.md) có 12 lượt trang chủ và 8 snapshot THV
  gồm 4 route × 2 viewport. Đo ẩn danh được phép. Không lưu ảnh, trace thô hay
  token vào Git. Không thử tài khoản, giao dịch, tải lớn hoặc chỉnh production.
- Thay đổi Phase 01 chỉ là bộ 20 Markdown. Kiểm kê qua script
  export-qa-route-inventory.mjs có sẵn chưa track, đối chiếu cây App Router.
  Không chạy build hay suite nghiệp vụ cho thay đổi tài liệu. Skill
  security-auditing không tìm thấy, rà soát tĩnh theo security-and-hardening.
  Không có kết quả pentest.

## Risk register

| Rủi ro                                 | Mức và trạng thái      | Chủ trì, đầu vào cần nhận và xử lý                                                                                                     |
| -------------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Dữ liệu thư viện đã ẩn                 | P0 BLOCKED             | D104 và D108 đã xử lý tại local. Còn C1 staging và PWA thiết bị.                                                                       |
| Nhầm SHA local với production          | P1 OPEN                | D03 chốt nguồn local. Cần digest release riêng trước khi so sánh production.                                                           |
| Phiên bản lab                          | P1 đã xử lý local      | Dùng lab E10 đúng pin. Môi trường mặc định vẫn lệch phiên bản. Docker Linux lab D72 đã hoạt động.                                      |
| Quyền, ledger, cache và proof          | P0 kiểm chứng một phần | SEC-001 và SEC-004 đạt trên fixture. SEC-002 chờ C1 trên thiết bị và staging. SEC-003 đã sửa và kiểm tại local D89. Còn thiếu staging. |
| Suy rộng từ n=1                        | P1 OPEN                | Performance xác nhận D05, lặp lab, thêm Lighthouse khi được phép, cần field p75 và dữ liệu máy thật                                    |
| Chưa có số liệu VPS, DB, Redis, worker | P1 BLOCKED             | Ops cấp telemetry đã lọc và restore evidence theo [VPS](audit/VPS_AUDIT.md). Không cần SSH cho bước này                                |
| Sai lệch thiết kế sau D04              | P0 nếu phát sinh       | Đối chiếu E09, ghi lý do, tác động và đề xuất trong DECISIONS trước khi thay đổi nền tảng. Duy trì bản 2.0.0 trong lúc chờ duyệt.      |
| QA và export chưa track                | P1 OPEN                | QA xác nhận bản chuẩn chứa automation nào. Không sửa phần đang làm của người dùng                                                      |

## Việc tiếp theo

M12 đã review D89 theo D148. D05 cần đối chiếu cùng digest trên staging, kiểm
thời gian chờ khóa và hàng đợi thực. UI-016 đã đo API local. Cần kiểm lại
staging. QA-002 còn phụ thuộc INFRA-002. SEC-002 chờ C1 trên thiết bị và
staging. Chưa đủ điều kiện phát hành.

M03 sau D92, UI-008 và MOB-001 cần kiểm bàn phím tiếng Việt, chữ lớn hệ thống,
vùng khuyết và PWA cài trên thiết bị thật. Kiểm lại vùng nhập hẹp khi gửi lại,
cảnh báo dài và luồng sửa tin khi bàn phím mở. Giữ nguyên D30.

M12, SEC-002 chặn UI-001, UI-002 và UI-005. D93 và D95 đã kiểm đổi trạng thái
khi đang đọc hoặc ghi cache và timeout tại local. D97 đã kiểm tìm kiếm, gợi ý và
mục liên quan. D98 kiểm QR và ảnh chia sẻ, D99 kiểm phân phối media. D101 và
D102 kiểm xác minh, Back và offline trên Chrome. D103 kiểm BFCache thật trên
fixture. D104 đã kiểm lại chuyển tab thư viện. D108 đã sửa chi tiết và D107 đã
thay trang ngoại tuyến tại local. Còn PWA đã cài trên thiết bị và đối chiếu trên
staging cùng digest. Giữ D05, D06 và cổng phát hành. Nếu khởi động lại thv72,
kiểm bảng public và API trước khi đo vì PostgreSQL dùng tmpfs.

1. SEC-006 đã kiểm wheel D101 và hai image D120 tại local. D121 cần đối chiếu
   registry ứng viên. Workspace chính còn Next và eslint-config-next 16.4.3 so
   với 16.4.5 trong lock. Cần CI cho hai image cùng SHA ứng viên và đối chiếu
   digest theo D72. Chưa có phê duyệt push hoặc release. SEC-005 đã review tại
   local theo D148. UI-023 và UI-024 đã nghiệm thu local theo D159. D05 staging
   và PWA thật thuộc QA. UI-009 cần kiểm email và p95 API theo D05.
2. UI-006 đã kiểm PostgreSQL D71, D145–146 và hủy ghép chữ D160. Còn đối chiếu
   job migration đúng SHA. UI-006 và UI-008 chờ review. So lại hiệu năng cùng
   digest, xác nhận có yêu cầu phát thông báo cho từng phòng theo D30, kiểm tra
   IME, notch và PWA thật cùng MOB-001. UI-003 đã có profile desktop, chỉ tiếp
   tục phần staging khi D05 cho phép. Không tự duyệt hồi quy.
3. Xác nhận D05 về staging và telemetry, D07 về thứ tự. D03 đã chốt local. Xem
   [quyết định](DECISIONS.md) và [kế hoạch](MASTER_PLAN.md).

Sau mỗi task ghi ID, SHA, môi trường, test ID, kết quả, bằng chứng đã lọc,
blocker và quyết định. Chỉ ghi DONE khi đủ
[điều kiện](quality/ACCEPTANCE_CRITERIA.md).
