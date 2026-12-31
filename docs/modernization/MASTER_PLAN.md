# Tinh Hoa Việt 2.0 · Master Plan

**Design System 2.0.0 · APPROVED · 13/12/2026**. Định hướng Phase 03 là chuẩn
chính thức cho Full Product Implementation. [D04](DECISIONS.md) ghi phạm vi,
commit nền và bằng chứng. Kế hoạch kỹ thuật và phát hành có cổng riêng.

## Tóm tắt điều hành và tầm nhìn

Ưu tiên đồng thời thiết kế lại toàn bộ trải nghiệm và cải thiện hiệu năng. Bắt
đầu bằng xác nhận source, sau đó duyệt mẫu theo vai trò và kiểm tra các ranh
giới dữ liệu trước khi nhân rộng. Đích đến là người xem tìm được tác phẩm, người
nộp biết bước tiếp theo và người xử lý ra quyết định đúng quyền. Đo bằng tỷ lệ
hoàn tất, thời gian đến hành động đầu tiên, lỗi theo bước và tỷ lệ phải nhập
lại. Chưa có telemetry hành vi để công bố tỷ lệ hiện tại.

Đầu phiên đọc [backlog](TASKS.md), [tiến độ](PROGRESS.md) và
[quyết định](DECISIONS.md). [Benchmark](audit/PRODUCT_BENCHMARK.md) và
[audit UX](audit/UIUX_AUDIT.md) dẫn đến [IA](design/INFORMATION_ARCHITECTURE.md)
và [hệ thiết kế](design/DESIGN_SYSTEM.md). Đối chiếu
[route](audit/ROUTE_INVENTORY.md) với [role](quality/ROLE_TEST_MATRIX.md). Các
kết luận kỹ thuật nằm ở [kiến trúc](engineering/TECHNICAL_ARCHITECTURE.md),
[hiệu năng](audit/PERFORMANCE_AUDIT.md), [cache](engineering/CACHE_STRATEGY.md),
[media](engineering/MEDIA_STRATEGY.md), [hạ tầng](audit/VPS_AUDIT.md) và
[an toàn](audit/SECURITY_AUDIT.md).

## Kiến trúc hiện tại và đích đến

Hiện tại Nginx chuyển yêu cầu đến Next.js App Router và FastAPI. SQLAlchemy dùng
PostgreSQL, Redis hỗ trợ cache và hàng đợi Celery. Media, chứng nhận và proof có
vòng đời riêng. [Kiến trúc](engineering/TECHNICAL_ARCHITECTURE.md) phân biệt
khai báo trong source với topology thực chưa xác minh.

Giữ VPS và stack hiện hành. Đích đến là shell ổn định theo vai trò, component
dùng chung và CSS theo phạm vi. Server quản lý quyền và trạng thái nghiệp vụ.
Cache công khai phải tôn trọng thu hồi, media tải theo nhu cầu, worker có khả
năng thử lại an toàn. Đo độ trễ theo lớp trước khi đổi thiết kế kỹ thuật.

## Phạm vi, giới hạn và hướng thiết kế

Bao phủ 110 trang đã kiểm kê, các luồng xuyên trang, mobile, tablet, desktop,
PWA, hai theme, trợ năng, API, DB, media, hạ tầng và diễn tập phục hồi. Không
viết lại toàn hệ thống, đổi URL, thay dịch vụ, thêm dependency, tích hợp FANOS
hoặc dùng Cloudflare. Phase 02 đã tổ chức tài liệu. Không đổi schema, nghiệp vụ,
quyền hoặc production.

Giữ nhận diện đỏ – vàng, ưu tiên nội dung di sản khi khám phá và số liệu rõ ràng
khi giao dịch. [Đặc tả component](design/COMPONENT_SPEC.md) và
[hướng dẫn mobile](design/MOBILE_GUIDELINES.md) cùng
[Design System](design/DESIGN_SYSTEM.md) và
[IA](design/INFORMATION_ARCHITECTURE.md) áp dụng cho mọi milestone. Không tự
thay đổi định hướng. Khi cần thay đổi nền tảng, ghi lý do, tác động và đề xuất
theo D04 trước khi áp dụng rộng.

## Đồ thị thực hiện

Bảng là đồ thị cấp milestone. Mũi tên chi tiết theo ID trong TASKS. Cạnh chỉ
chặn phần phụ thuộc, không yêu cầu làm xong toàn bộ nhánh trước khi bắt đầu đo.
M12 chạy từ đầu. M01 đã đạt D04 về thiết kế, còn kiểm chứng kỹ thuật. M08–11 có
thể đo song song, không được triển khai thay đổi giao diện diện rộng trước
THV2-DS-003.

| Mốc                        | Đầu vào                         | Đầu ra và chủ trì                                                                    |
| -------------------------- | ------------------------------- | ------------------------------------------------------------------------------------ |
| M00 Audit                  | D03, D05                        | QA chốt source, lab và baseline có thể lặp                                           |
| M12 Security & reliability | M00 runtime                     | Security xác nhận session, phạm vi, thu hồi, webhook, proof, HTML. Cắt nhánh nếu sai |
| M01 DS và IA               | M00 source                      | D04 APPROVED. FE và QA kiểm chứng mẫu, token và IA trên nguồn xác nhận               |
| M02 Public                 | M01 + M12                       | FE duyệt hero, discovery, nội dung và tra cứu                                        |
| M03 Community              | M01 + M12                       | FE kiểm feed, compose, profile, chat, lưu và tương tác                               |
| M04 Auth                   | M01 + M12 phiên                 | Identity kiểm login, setup, invitation và profile                                    |
| M05 Business               | M04 + M09 upload + M12 proof    | Domain kiểm workspace, hồ sơ, bổ sung, chứng nhận                                    |
| M06 Finance                | M01 + M12 phiên và webhook      | Finance kiểm ví, rút, voucher, membership và affiliate                               |
| M07 Operations             | M01 + M05 workspace + M12       | Ops kiểm reviewer, council, HR, data manager và quyền staff                          |
| M08 Mobile                 | M01 + M12 phiên                 | Mobile kiểm inset, offline và update, áp dụng lại từng luồng                         |
| M09 Frontend               | M00, M01 cho thay đổi nhìn thấy | Performance so trace, media, prefetch, CSS và hydration                              |
| M10 Backend                | M00 + M12 cache                 | Backend/DB xác định chi phí truy vấn, pool, miss và consistency                      |
| M11 VPS                    | M00 mapping, quyền telemetry    | Platform chốt năng lực và queue. Cảnh báo nâng cao P2 có thể theo sau                |
| M13 Release                | M02–10, M11 bắt buộc, M12       | QA, reviewer độc lập và Ops ký hồi quy, restore, go/no-go                            |

## Ưu tiên

P0 cho UI toàn sản phẩm, mobile, điểm nghẽn lớn và nguy cơ an toàn hoặc mất dữ
liệu. P1 cho kiến trúc, backend, cache, hạ tầng, tự động hóa và UX quan trọng.
P2 cho quan sát nâng cao hoặc nợ có tác động thấp. P3 chỉ khi có nhu cầu xác
nhận. P0 an toàn đã tái hiện chặn mọi thay đổi liên quan kể cả redesign.

## Chiến lược triển khai

Chọn task đủ điều kiện → xác nhận bằng chứng và giả thuyết → ca kiểm thử trước →
thay đổi nhỏ sau phê duyệt → so [ngân sách](engineering/PERFORMANCE_BUDGET.md)
và [nghiệm thu](quality/ACCEPTANCE_CRITERIA.md) → review → cập nhật TASKS,
PROGRESS và DECISIONS. Mỗi nhánh dùng [test plan](quality/TEST_PLAN.md). M13
theo [checklist](quality/RELEASE_CHECKLIST.md). Chưa ấn định ngày phát hành khi
chưa rõ năng lực, phạm vi staging và phê duyệt.

## Nghiệm thu milestone

Mỗi mốc phải có kết quả các task bắt buộc, bằng chứng A1–A7 áp dụng, người
review và quyết định cho từng ngoại lệ. Không mở cổng phụ thuộc bằng số lượng
tài liệu. Các tiêu chí dưới đây là điều kiện phải kiểm tra, không phải kết quả
đã đạt.

| Mốc | Tiêu chí thoát                                                                                                                                |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| M00 | Chủ repo xác nhận mapping và SHA. Lab đúng pin, có số liệu lặp cold/warm, môi trường và mẫu được ghi riêng với production.                    |
| M01 | D04 APPROVED. Đối chiếu token, chữ, IA, mẫu theo theme và viewport, ghi kết quả DS-001–003 và QA-004.                                         |
| M02 | Tìm kiếm giữ bộ lọc qua Back, đường nộp hồ sơ rõ, xác minh phân biệt lỗi mạng và thu hồi.                                                     |
| M03 | Giữ vị trí đọc, retry không nhân bài, tương tác khớp server và bàn phím không che composer.                                                   |
| M04 | Đúng đích sau đăng nhập, xử lý link hết hạn và không lộ profile phiên trước.                                                                  |
| M05 | Mở đúng draft, tệp đã scan mới được dùng, timeline chứng nhận và phiên bản khớp fixture.                                                      |
| M06 | Phí, số dư, lịch sử, voucher và affiliate khớp fixture. Retry không tạo giao dịch thứ hai.                                                    |
| M07 | Role, grant, scope và assignment được đối chiếu server. Quyết định bị khóa và nguồn biên tập được bảo vệ.                                     |
| M08 | Không tràn hoặc che focus trên ma trận thiết bị. Offline, hai tab và cập nhật không lộ dữ liệu hay mất draft đã lưu.                          |
| M09 | Đạt ngân sách đã duyệt hoặc có ngoại lệ ký duyệt, giảm chi phí đã đo và giữ quyền truy cập media.                                             |
| M10 | Có plan, số SQL và p95 theo bộ dữ liệu, không ghi generation cũ khi cache miss đồng thời.                                                     |
| M11 | Có telemetry theo digest, tuổi queue, retry và kết quả thử cảnh báo. Mọi phần P2 hoãn cần ghi rõ owner và mốc xem lại.                        |
| M12 | S1–S8 có verdict, không còn lỗi nghiêm trọng hoặc rủi ro toàn vẹn chưa xử lý. Restore S8 kiểm ở lần diễn tập QA trước ký phát hành.           |
| M13 | Ma trận hồi quy có verdict, restore đạt mục tiêu, reviewer độc lập ghi GO hoặc NO-GO theo digest. Chỉ GO mới đủ điều kiện xin lệnh phát hành. |

## Hiệu năng, an toàn và kiểm thử

Tách số đo lab và field. So cùng route, thiết bị, dữ liệu và mạng. Đo byte, phản
hồi tương tác và số SQL cùng chỉ số hiển thị. Chưa có p75 thì giữ NOT_TESTED.
Xác minh phiên, quyền từng đối tượng, invalidation, ledger và proof trước các
thay đổi liên quan. Khi sai bất biến, dừng nhánh phụ thuộc và yêu cầu phê duyệt
kế hoạch khắc phục.

Bắt đầu từ ca kiểm thử thất bại hoặc fixture có expected rõ, sau đó unit, tích
hợp, browser, thiết bị thật và diễn tập phục hồi theo rủi ro.
[Hồ sơ bằng chứng](evidence/README.md) nối phát hiện với mã task.

## Rủi ro, phê duyệt và phát hành

[Sổ rủi ro](PROGRESS.md#risk-register) là nguồn cập nhật duy nhất. D03 chốt
repo, D04 đã chốt mẫu, D05 chốt điều kiện đo và quyền telemetry, D06 chặn thay
đổi rủi ro cao khi chưa có kế hoạch riêng. Mỗi gate áp dụng trước phần việc
tương ứng. Đối chiếu digest CI với staging, backup và rollback trong
[checklist](quality/RELEASE_CHECKLIST.md). Sau review độc lập vẫn cần lệnh triển
khai riêng. Nếu có dấu hiệu sai quyền, mất dữ liệu hoặc lệch ledger, dừng phát
hành và thực hiện runbook được duyệt.

## Chuyển sang Full Product Implementation

[Backlog](TASKS.md) giữ thứ tự phụ thuộc. Các nhóm dưới đây là cách tổ chức thực
hiện, không thay đổi quyền triển khai.

1. D03 chốt workspace local. M01 đã kiểm chứng theo [E10](evidence/phase-04.md).
   Giữ [E09](evidence/design-2.0.0.sha256) làm mốc trước sửa. M00 chờ D05.
2. M02 đưa mẫu lên trang chủ và thư viện bằng dữ liệu thật đúng quyền.
   THV2-UI-001/002 phụ thuộc DS-003 và SEC-002. UI-003 cần DS-003 và SEC-004 cho
   tác phẩm, bằng xác lập và tra cứu. UI-004 cần DS-003 và SEC-005.
3. M03–M07 dùng cùng chuẩn cho cộng đồng, tài khoản, Hồ sơ, ví và vận hành. Lấy
   hành vi gốc làm đối chứng. Không sao chép fixture, quyền giả hoặc trạng thái
   tài chính mẫu. M08–M12 đi cùng từng thay đổi theo dependency.
4. Với từng route, ghi phiên bản thiết kế, ảnh đối chiếu hai theme, quyền, bàn
   phím, trạng thái dữ liệu và số đo trước/sau. Khi lệch chuẩn, sửa phần triển
   khai hoặc mở đề xuất theo D04. M13 chỉ xét phát hành khi đủ bằng chứng.
