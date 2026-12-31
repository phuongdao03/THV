# Backlog · 55 task

Mã THV2-NHÓM-NNN là định danh cố định. Nhóm chỉ miền phụ trách, Mxx ở đầu thẻ là
milestone. Tiêu đề là mục tiêu. 52 thẻ kế thừa Phase 01 theo thứ tự cũ.
THV2-SEC-006 và THV2-SEC-007 là đề xuất bổ sung cho S7. Không tái sử dụng mã cũ.

TODO khi có thể bắt đầu, IN_PROGRESS khi đang làm, TESTING khi đang kiểm tra,
REVIEW khi chờ duyệt, DONE khi đủ bằng chứng và được duyệt. BLOCKED khi còn phụ
thuộc hoặc thiếu quyền. Khi gỡ chặn, kiểm tra lại các cổng D03–D06 và cập nhật
[tiến độ](PROGRESS.md). Xem [đối chiếu phát hiện](evidence/README.md). Thứ tự
theo phụ thuộc, sau đó P0 → P3. Các task triển khai là đề xuất. Chỉ làm thay đổi
khi giả thuyết đã được kiểm chứng. Nếu giả thuyết sai, ghi bằng chứng, đề xuất
đóng không thay đổi và xin duyệt. Không tự đánh DONE.

Bằng chứng tra theo [U](audit/UIUX_AUDIT.md), [P](audit/PERFORMANCE_AUDIT.md),
[C1](engineering/CACHE_STRATEGY.md), [S](audit/SECURITY_AUDIT.md),
[D](DECISIONS.md), [IA](design/INFORMATION_ARCHITECTURE.md),
[MEDIA](engineering/MEDIA_STRATEGY.md),
[TECH](engineering/TECHNICAL_ARCHITECTURE.md), [VPS](audit/VPS_AUDIT.md),
[ROLE](quality/ROLE_TEST_MATRIX.md), [RELEASE](quality/RELEASE_CHECKLIST.md).
Tên component tra qua [route](audit/ROUTE_INVENTORY.md) hoặc
frontend/src/components. Đường dẫn Python từ backend/app/modules nếu không ghi
khác. Mỗi task kế thừa [tiêu chí chung](quality/ACCEPTANCE_CRITERIA.md),
[budget](engineering/PERFORMANCE_BUDGET.md) và cổng D06. Evidence khi thực thi
gồm SHA, môi trường, test ID, kết quả và đường dẫn bằng chứng đã lọc.

**Full Product Implementation · Design System 2.0.0 APPROVED.** D04 đã đạt.
[D04](DECISIONS.md) và [mẫu chuẩn](design/DESIGN_SYSTEM.md) áp dụng cho mọi
task. REVIEW ở nhóm DS là kiểm chứng kỹ thuật còn lại, không yêu cầu duyệt lại
hướng thiết kế. D09 cho phép đối chiếu pilot local độc lập với việc xác nhận
D03.

| Lộ trình ban đầu | Công việc và điều kiện chuyển tiếp                                                                                                                         |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Khởi động        | QA-004 chuẩn bị kiểm thử hồi quy pilot song song AUD-001 đối chiếu nguồn.                                                                                  |
| Sau AUD-001      | DS-001 → DS-002 → DS-003 hoàn tất nghiệm thu kỹ thuật. AUD-002 → AUD-003 cho lab và benchmark.                                                             |
| Sau AUD-002      | SEC-001 → SEC-002 cho phiên và thu hồi. SEC-004 cho bằng, SEC-005 cho HTML.                                                                                |
| M02              | UI-001 đến UI-004 theo từng dependency bên dưới. Mỗi task phải giữ chức năng gốc, đối chiếu 2.0.0, test sáng/tối, desktop, tablet, mobile và ghi sai lệch. |

## THV2-QA-004 · Chuẩn bị kiểm thử hồi quy theo mẫu đã duyệt

M01 · P0 · DONE · Rủi ro thấp · Phụ thuộc không

- Mục tiêu và phạm vi — FE và QA lập ma trận đối chiếu 10 màn hình E08 với
  route, component, vai trò và trạng thái tương ứng trước khi áp dụng lên sản
  phẩm. Chỉ dùng pilot local, dữ liệu giả và
  [E09](evidence/design-2.0.0.sha256).
- Bằng chứng — [D04](DECISIONS.md), [E08](evidence/phase-03.md),
  [ma trận quyền](quality/ROLE_TEST_MATRIX.md). E08 có số đo responsive nhưng
  chưa có bộ ảnh chuẩn đủ tablet và hai theme sau đổi chữ.
- Nghiệm thu — Mỗi màn hình có ca so sánh ở 390, 768 và 1440 px, sáng và tối,
  cùng fixture, font, trạng thái tải, sai khác và liên kết ảnh đã lọc. Nêu phần
  chỉ minh họa và tác vụ phải giữ khi thay bằng dữ liệu ứng dụng.
- Test — Chạy heritage-pilot.spec.ts, kiểm tra thao tác bằng bàn phím, zoom
  200%, focus khi đóng bằng, quay lại Hồ sơ và số dư. Đối chiếu thủ công sai
  khác.
- Rủi ro — Ảnh cũ khác font hoặc dữ liệu gây kết luận sai. Giữ E09 bất biến, ghi
  riêng kết quả mới. Không tự duyệt thay đổi hình ảnh.
- Phase 04 — Đối chiếu ma trận, keyboard và zoom 200% Chrome trong E10. Mẫu E09
  không đổi. [E10](evidence/phase-04.md).

## THV2-AUD-001 · Chốt baseline

M00 · P1 · DONE · Rủi ro thấp · Phụ thuộc không

- Phạm vi và bằng chứng — D03, Git origin và HEAD. Tên remote khác brief.
- Giả thuyết — Có thể là tên cũ. Yêu cầu — Đối chiếu mapping và release
  manifest.
- Nghiệm thu — Chủ repo xác nhận SHA source và trạng thái dirty, ghi riêng
  production SHA hoặc unknown. Test — So ref và digest đọc được, giữ diff.
- Hiệu năng — Không đổi runtime, ghi chi phí đo riêng. An toàn — Chỉ fixture
  hoặc export đã lọc.
- Rollback — Dừng run, cách ly kết quả sai, giữ bản chuẩn trước.
- Phase 04 — Chủ repo xác nhận D03, đã kiểm tra ref và diff. SHA production
  UNKNOWN. [E10](evidence/phase-04.md).

## THV2-AUD-002 · Đồng bộ runtime lab

M00 · P1 · DONE · Rủi ro thấp · Phụ thuộc THV2-AUD-001

- Phạm vi và bằng chứng — package.json, frontend/package.json,
  backend/pyproject.toml. Next 16.4.3 và Python 3.12.8 lệch pin.
- Giả thuyết — Môi trường cũ. Yêu cầu — Chuẩn bị bản sao sạch theo pin sau
  duyệt.
- Nghiệm thu — Next và eslint-config-next 16.4.5, Python 3.12.13 đúng, lock
  không đổi. Test — In phiên bản và kiểm diff sau bootstrap.
- Hiệu năng — Không đổi runtime, ghi chi phí đo riêng. An toàn — Chỉ fixture
  hoặc export đã lọc.
- Rollback — Dừng run, cách ly kết quả sai, giữ bản chuẩn trước.
- Phase 04 — Lab tách biệt đúng pin Node/npm, Next, eslint-config-next và
  Python. Lock giữ nguyên. [E10](evidence/phase-04.md).

## THV2-AUD-003 · Lặp benchmark

M00 · P1 · REVIEW · Rủi ro thấp · Phụ thuộc THV2-AUD-002

- Phạm vi và bằng chứng — P01–03, frontend/playwright.config.ts. Mỗi ô chỉ một
  mẫu.
- Giả thuyết — Chưa có staging đồng bản. Yêu cầu — Thu năm cặp mỗi nhóm, gồm API
  và mạng chậm.
- Nghiệm thu — Có median, max, byte, trace và n theo SHA. Tách field p75 khỏi
  lab và ghi NOT_TESTED nếu thiếu telemetry. Test — Cold context mới, warm cùng
  URL, so với P01.
- Hiệu năng — Không đổi runtime, ghi chi phí đo riêng. An toàn — Chỉ fixture
  hoặc export đã lọc.
- Rollback — Dừng run, cách ly kết quả sai, giữ bản chuẩn trước.

Theo [D04](DECISIONS.md), cả ba task DS phải đối chiếu màu, menu, thao tác và
quyền với cùng route, theme, viewport và vai trò. Không thay token hay lược bỏ
chức năng.

- Phase 04 — Năm cặp cold/warm mỗi ô local, có profile mạng chậm. Chờ D05 và
  staging để so với P01. [E10](evidence/phase-04.md).

## THV2-DS-001 · Đối chiếu token màu hiện hành

M01 · P0 · DONE · Rủi ro thấp · Phụ thuộc THV2-AUD-001

- Phạm vi và bằng chứng — U04, frontend/src/app/globals.css. Màu literal cạnh
  biến theme.
- Giả thuyết — Nhiều lớp CSS. Yêu cầu — Lập bản đồ semantic, focus và invalid.
- Nghiệm thu — Mẫu text thường đạt 4.5:1 ở cả hai theme. Test — Kiểm contrast và
  forced colors.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — [E08](evidence/phase-03.md), D04 APPROVED.
- Phase 04 — Hai theme, Axe contrast sau ổn định và forced colors trên 10 màn
  hình. Không đổi token. [E10](evidence/phase-04.md).

## THV2-DS-002 · Mẫu chữ và hành động

M01 · P0 · DONE · Rủi ro thấp · Phụ thuộc THV2-DS-001

- Phạm vi và bằng chứng — U01, components/ui. Metadata nhỏ và CTA cạnh tranh.

  [Mẫu chữ pilot](design/DESIGN_SYSTEM.md) đã có kết quả trình duyệt ở
  [E08](evidence/phase-03.md).

- Giả thuyết — Thiếu thứ bậc dùng chung. Yêu cầu — Mẫu tiêu đề Việt, tiền, nút
  primary/secondary và lỗi.
- Nghiệm thu — Một primary mỗi vùng, chữ không cắt ở zoom 200%. Test — Chuỗi
  dài, pending, disabled, Enter.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — [E08](evidence/phase-03.md), D04 APPROVED.
- Phase 04 — Zoom 200% Chrome, thao tác Enter lưu nháp, lỗi tệp, chữ dài, phí
  bằng bàn phím và E08 đạt. [E10](evidence/phase-04.md).

## THV2-DS-003 · Duyệt mẫu đa ngữ cảnh

M01 · P0 · DONE · Rủi ro thấp · Phụ thuộc THV2-DS-002

- Phạm vi và bằng chứng — D04, PublicLibrary, DashboardOverview,
  WalletWorkspace. Mẫu 2.0.0 đã được duyệt. Khi kiểm thử đối chiếu cả bằng xác
  lập theo tác phẩm và đường quay lại Hồ sơ tại [E08](evidence/phase-03.md).
- Giả thuyết — Discovery khác nghiệp vụ. Yêu cầu — Trình ba keyframe và sơ đồ IA
  desktop/mobile.
- Nghiệm thu — Gắn D04 với kết quả kiểm tra các mẫu ở hai theme và tablet. Test
  — Tìm tác phẩm, mở bằng, quay về Hồ sơ và đọc phí. Không cấp quyền bằng query.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — [E08](evidence/phase-03.md), D04 APPROVED.
- Phase 04 — D04, 60 ảnh, 20 lượt Playwright và hai walkthrough tablet 768px từ
  tìm kiếm tới bằng, bản nháp và phí. [E10](evidence/phase-04.md).

## THV2-SEC-001 · Xác nhận biên phiên

M12 · P0 · DONE · Rủi ro cao · Phụ thuộc THV2-AUD-002

- Phạm vi và bằng chứng — S1 S2, auth/dependencies.py. Gate UI không chứng minh
  scope server.
- Giả thuyết — Grant thay đổi giữa phiên. Yêu cầu — Tạo test local hai chủ thể
  với refresh và logout.
- Nghiệm thu — Không đọc chéo hoặc ghi sau mất quyền. Test — A/B, token hết hạn,
  thiếu CSRF, multi-role.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger.
- Phase 04 — Các ca phạm vi A/B, CSRF, refresh, logout, hết hạn và quyền đạt
  trong nhóm 121 ca. [E10](evidence/phase-04.md).

## THV2-SEC-002 · Kiểm chứng thu hồi

M12 · P0 · BLOCKED · Rủi ro cao · Phụ thuộc THV2-SEC-001

- Phạm vi và bằng chứng — C1, public/catalog_cache.py và
  public-catalog-server.ts. Nhiều TTL không có bằng chứng đồng bộ.
- Giả thuyết — Cache độc lập. Yêu cầu — Làm ấm projection giả rồi ẩn và đổi
  quyền.
- Nghiệm thu — Không trả nội dung đã ẩn sau commit ở mọi projection thử. Test —
  Redis timeout, request đang bay, Back.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger.
- Phase 04 — Fixture cache đạt. Thiếu kiểm chứng thu hồi sau commit trên
  staging, khi outage, Back và offline. [E10](evidence/phase-04.md).
- Phase 04 — D78 mô phỏng API không còn tác phẩm, lỗi và truy vấn tạm dừng tại
  trình duyệt. Chưa xác nhận thu hồi sau commit ở nguồn, Redis, các bản sao hoặc
  PWA thật. [E10](evidence/phase-04.md).
- Phase 04 — D79 kiểm chuyển lịch sử và mất mạng bằng fixture. Chrome local tải
  lại tài liệu do no-store, sự kiện BFCache chỉ mô phỏng. Thiếu bằng chứng sau
  commit, phản hồi đến muộn và PWA thật. [E10](evidence/phase-04.md).
- Phase 04 — D80 kiểm phản hồi muộn phía giao diện bằng dữ liệu giả. Chưa xác
  minh nguồn SSR, thu hồi sau commit, Redis hoặc PWA thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D81 kiểm giao diện với lỗi 408 giả lập và kết quả rỗng. Chưa có
  bằng chứng thu hồi tại nguồn, SSR trước hydration, Redis và PWA thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D82 tách lỗi khi khởi tạo hai phần thư viện. HTML lab trống chưa
  chứng minh thu hồi trước hydration. Thiếu kiểm tra sau commit, Redis và PWA
  thật. [E10](evidence/phase-04.md).
- Phase 04 — D83 xác nhận React kiểm lại phần đã quá hạn khi khởi tạo chậm. HTML
  ban đầu có thể còn thẻ cũ. Chưa chứng minh thu hồi tại nguồn sau commit, lỗi
  Redis, PWA thật. [E10](evidence/phase-04.md).
- Phase 04 — D86 · P0 tái hiện trên fixture. API loại tác phẩm sau commit khi ẩn
  hoặc chuyển riêng tư, kể cả timeout giả lập. Trong phép thử frontend độc lập,
  HTML, Back và phiên Chrome mới vẫn hiện dữ liệu API giả đã bỏ. D86 được duyệt
  cục bộ ngày 17/12, xem D91. [E10](evidence/phase-04.md).
- Phase 04 — D91 sửa theo D86. HTML, Back và phiên mới loại thẻ đã ẩn trên API
  giả. Kiểm C1 trên nguồn thật ở staging và p95 còn thiếu.
  [E10](evidence/phase-04.md).
- Phase 04 — D93 tái hiện 4/4 phản hồi đang ghi cache còn thẻ bị thu hồi. Lần
  đọc sau đúng. Dừng nhánh phụ thuộc và xin duyệt xử lý tại local.
  [E10](evidence/phase-04.md).
- Phase 04 — D93 được duyệt và đã sửa tại local. Hai API đọc lại DB một lần nếu
  có tác phẩm bị thu hồi trong khi ghi cache. Còn kiểm chứng C1 trên các bề mặt
  khác và staging. [E10](evidence/phase-04.md).
- Phase 04 — D95 được duyệt và sửa tại local. API chi tiết kiểm lại tác phẩm và
  thẻ liên quan sau cache. Đạt 24/24 trên PostgreSQL và Redis, 89/89 pytest. Còn
  kiểm C1 trên các bề mặt khác và staging. [E10](evidence/phase-04.md).
- Phase 04 — D97 người dùng duyệt sửa và thử local. Tìm kiếm, gợi ý, thẻ liên
  quan và nguồn đạt PostgreSQL/Redis 24/24, pytest chọn lọc 160/160, Chrome đạt.
  Còn C1 trên các luồng khác và staging [E10](evidence/phase-04.md).
- Phase 04 — D98 duyệt và sửa tại local. QR và ảnh chia sẻ đạt 83 pytest, 26
  Vitest chọn lọc và 5 ca Chrome với API giả. Còn kiểm media D99 và C1 staging
  [E10](evidence/phase-04.md).
- Phase 04 — D99 duyệt và kiểm tại local. Đọc lại quan hệ, tệp, nguồn và quyền
  sau khi chuẩn bị media. Pytest chọn lọc 110/110. Chrome 200 rồi 404 hai lượt.
  E2E công khai standalone D98 4/4. Chờ xác minh, Back, PWA và staging
  [E10](evidence/phase-04.md).
- Phase 04 — D101 kiểm tra lại trạng thái bằng sau khi chờ proof, 17 ca mới và
  kiểm hai phiên DB đạt trong 62 pytest chọn lọc. Còn D102 và C1 staging
  [E10](evidence/phase-04.md).
- Phase 04 — D102 ẩn kết quả và lịch sử cũ khi ngoại tuyến hoặc rời tab, kiểm
  lại khi tiếp tục. Đạt 58 Vitest, 14 E2E và thử hai tab với service worker. Còn
  BFCache thật, PWA đã cài và C1 staging [E10](evidence/phase-04.md).
- Phase 04 — D103 kiểm riêng Back, offline và BFCache thật trên fixture đủ điều
  kiện. D104 tái hiện thư viện trả thẻ cũ khi quay lại tab đang mở ở 3/3 kích
  thước trước sửa. Còn PWA thiết bị và C1 staging [E10](evidence/phase-04.md).
- Phase 04 — D104 đã duyệt và sửa local. Chuyển tab thật trên Chrome
  390/768/1440 px không còn thẻ bị gỡ sau khi kiểm lại. Mỗi phần một GET. 41/41
  Vitest thư viện, còn C1 staging và PWA thiết bị [E10](evidence/phase-04.md).
- Phase 04 — D107 cập nhật service worker hai tab, chưa thấy dữ liệu cũ trong
  trang ngoại tuyến. Một lượt mobile bị lỗi tải JS. D108 trang chi tiết còn nội
  dung cũ khi chờ và mất mạng ở 3/3 kích thước trước sửa
  [E10](evidence/phase-04.md).
- Phase 04 — D108 đã duyệt và sửa local. Không hiện tác phẩm cũ khi chờ 404, mất
  mạng hoặc khôi phục BFCache. Kiểm lại bằng, lượt xem và báo cáo. Còn C1
  staging và thiết bị. [E10](evidence/phase-04.md).
- Phase 04 — D169, Chrome 20 và pytest 43 đạt tại local. Còn C1 trên staging
  theo D05. [E10](evidence/phase-04.md).
- Phase 04 — D209 kiểm lại video và poster khi dữ liệu thay đổi. Chưa có bằng
  chứng URL ngoài đã cấp và C1 staging. [E10](evidence/phase-04.md).

## THV2-SEC-003 · Đối soát webhook

M12 · P0 · DONE · Rủi ro cao · Phụ thuộc THV2-AUD-002

- Phạm vi và bằng chứng — S5, payments/service.py và wallet/service.py. Chưa
  chứng minh exactly-once về tác động.
- Giả thuyết — Callback song song. Yêu cầu — Kiểm thử sandbox duplicate, amount
  và chữ ký.
- Nghiệm thu — Một journal hợp lệ, sai amount không ghi, cân tổng. Test — Hai
  worker cùng ID, timeout và phát lại.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger.
- Phase 04 — Ca chữ ký, sai tiền và duplicate tuần tự đạt. Thiếu PostgreSQL cô
  lập với hai worker thực. [E10](evidence/phase-04.md).
- Phase 04 — D89 đã được duyệt và sửa tại local. Nạp ví, thanh toán hồ sơ và đơn
  chờ phản hồi đều đạt khi hai tiến trình nhận cùng callback trên PostgreSQL
  17.6. Đã kiểm timeout và phát lại. Chờ review và kiểm trên staging theo D05.
  [Ca kiểm](quality/TEST_PLAN.md). [E10](evidence/phase-04.md).
- Phase 04 — D90 kiểm thêm 3/3 luồng trực tiếp trên bảng Alembic head trong bản
  sao tạm. Dùng lại vai trò đã seed. Còn thiếu staging và review.
  [E10](evidence/phase-04.md).
- Phase 04 — D105 chạy lại ba ca webhook PostgreSQL trong nhóm 6/6 trên DB tạm
  đã migration. Vẫn chờ review và D05 [E10](evidence/phase-04.md).
- Phase 04 — D148 nghiệm thu đối soát sandbox theo D147, ba luồng đồng thời đạt
  và có so sánh API. M13 vẫn cần staging, hàng đợi và review độc lập.
  [E10](evidence/phase-04.md).

## THV2-SEC-004 · Đối chiếu proof

M12 · P0 · DONE · Rủi ro cao · Phụ thuộc THV2-AUD-002

- Phạm vi và bằng chứng — S6, blockchain/verification.py. Hai contract trong
  source.
- Giả thuyết — Có thể khác phiên bản active. Yêu cầu — Dùng fixture manifest và
  receipt giả.
- Nghiệm thu — Sai chain hoặc revoked không hiển thị hợp lệ. Test — Pending,
  confirmed, revoked và digest khác.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger.
- Phase 04 — Kiểm tra sai chain trước khi đọc, trạng thái pending, revoked,
  mismatch, valid và receipt sai hợp đồng. [E10](evidence/phase-04.md).

## THV2-SEC-005 · Rà soát nội dung HTML

M12 · P1 · DONE · Rủi ro cao · Phụ thuộc THV2-AUD-002

- Phạm vi và bằng chứng — S3, cms/sanitizer.py, GuideArticleReader. Preview và
  reader dùng HTML.
- Giả thuyết — Có thể khác chính sách. Yêu cầu — So allowlist ở hai đường render
  và kiểm binding sort.
- Nghiệm thu — Không thực thi nội dung ngoài policy, sort chỉ nhận enum. Test —
  Fixture rich text, link lạ, sort sai.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger.
- Phase 04 — Đã đối chiếu sanitizer, preview dạng text, reader và enum sort. Cần
  ca sort sai và xác nhận policy. [E10](evidence/phase-04.md).
- Phase 04 — API từ chối sort ngoài enum trước truy vấn. Fixture liên kết lạ và
  rich text đạt. Chờ review policy, chưa có p95 staging.
  [E10](evidence/phase-04.md).
- Phase 04 — D72 kiểm sort qua PostgreSQL, Redis và Nginx local. 120/120 lượt
  hợp lệ trả 200, 40/40 lượt ngoài enum trả 422. Còn review policy và D05.
  [E10](evidence/phase-04.md).
- Phase 04 — D148 nghiệm thu policy lab theo D147. Đã sửa host lỗi, đối chiếu
  đường render, sort D72 và đo POST trước/sau. Staging tách riêng.
  [E10](evidence/phase-04.md).

## THV2-UI-001 · Phân cấp hero

M02 · P0 · BLOCKED · Rủi ro vừa · Phụ thuộc THV2-DS-003, THV2-SEC-002

- Phạm vi và bằng chứng — U01, / HomePage. Dùng tiêu đề Newsreader, tìm kiếm
  giữa trang và ba ảnh nổi bật 1:2:1 theo D04. Giữ lối gửi đề cử và hành động
  theo phiên.
- Giả thuyết — Chưa tách ý định. Yêu cầu — Giữ một primary, nhóm link phụ dưới
  tìm kiếm.
- Nghiệm thu — Đến submit và works bằng một thao tác, CTA không che search. Test
  — 390, 768, desktop, keyboard.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — NOT_TESTED.
- Phase 04 — D74 đã tích hợp tiêu đề, một ô tìm và ba ảnh theo D04 tại /, kiểm
  thao tác theo phiên và điều hướng bàn phím. Ảnh dẫn tới tìm theo chủ đề, không
  giả lập đề cử thật. Giữ BLOCKED vì SEC-002 chưa đủ kiểm chứng thu hồi, chưa
  nghiệm thu dữ liệu nổi bật. [E10](evidence/phase-04.md).
- Phase 04 — D75 bỏ biểu trưng tròn trên header công khai theo yêu cầu, giữ chữ
  vàng và sửa khung biểu trưng dưới phần chủ đề. Kiểm 20/20 tổ hợp kích thước và
  theme. SEC-002 vẫn chặn nghiệm thu toàn task. [E10](evidence/phase-04.md).
- Phase 04 — D76 đã căn giữa biểu trưng giới thiệu trên trang chủ ở cả mobile và
  desktop. Kiểm khung vuông, tâm ngang và header D75 trong hai theme. Giữ phụ
  thuộc SEC-002. [E10](evidence/phase-04.md).

## THV2-UI-002 · Khôi phục thư viện

M02 · P0 · BLOCKED · Rủi ro vừa · Phụ thuộc THV2-DS-003, THV2-SEC-002

- Phạm vi và bằng chứng — U02, /works PublicLibrary. Dùng danh sách và ảnh từ
  nguồn công khai, giữ tìm kiếm, phân trang và bộ lọc. Không gắn dữ liệu pilot.
- Giả thuyết — State có thể chỉ lưu trong component. Yêu cầu — Đồng bộ filter
  với URL hiện hành và Back.
- Nghiệm thu — Khôi phục query, trang, focus của tác phẩm. Test — Mở detail,
  Back, zero result, clear.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Đã kiểm tra phần
  giao diện local, chưa nghiệm thu toàn bộ.
- Phase 04 — D77 /works đã đồng bộ bộ lọc, sắp xếp, trang, vị trí đọc và focus.
  Có ca kiểm thử kết quả rỗng và xóa lọc. Chờ SEC-002 về thu hồi nội dung khi
  quay lại và ngoại tuyến. [E10](evidence/phase-04.md).
- Phase 04 — D78 kiểm tra lại danh sách khi trở về từ thẻ, giữ bộ lọc khi trang
  cuối trống. Đã thử 13 đề cử mẫu có ảnh và kích thước nguồn ở 7 chiều rộng.
  Chưa đủ bằng chứng SEC-002. [E10](evidence/phase-04.md).
- Phase 04 — D79 giữ vị trí qua Back, Forward rồi Back và kiểm lại dữ liệu khi
  khôi phục tài liệu. Sửa lỗi ô tìm kiếm bị mất focus. Chờ SEC-002.
  [E10](evidence/phase-04.md).
- Phase 04 — D80 hủy lượt tải không còn dùng, kiểm lại khi Back nhanh và bỏ gợi
  ý cũ khi sửa từ khóa hoặc gõ dấu. Chờ SEC-002. [E10](evidence/phase-04.md).
- Phase 04 — D81 giữ mốc tác phẩm khi kiểm tra lỗi, khôi phục focus sau Thử lại
  hoặc về tiêu đề nếu trang trống. Đã kiểm bộ lọc, bàn phím và tương phản
  sáng/tối. Chờ SEC-002. [E10](evidence/phase-04.md).
- Phase 04 — D82 hiển thị lỗi và thử lại riêng phần nổi bật, không tải lại lưới.
  Đã kiểm trùng thẻ, chuyển focus và kết quả rỗng. Chờ SEC-002.
  [E10](evidence/phase-04.md).
- Phase 04 — D83 kiểm HTML trước hydration với 13 tác phẩm mẫu, giữ danh mục và
  thẻ khi biểu mẫu gửi sớm, kiểm lại dữ liệu đã quá hạn. Còn phụ thuộc SEC-002.
  [E10](evidence/phase-04.md).
- Phase 04 — D84 giữ lựa chọn đang sửa và focus khi danh mục hoặc thẻ về muộn.
  Đổi sang màn hình rộng sẽ đóng bảng lọc mobile và trả cuộn. Chờ SEC-002.
  [E10](evidence/phase-04.md).
- Phase 04 — D85 đóng bảng lọc và trả focus khi Back/Forward giữa các URL thư
  viện. Kiểm cuộn, hủy bản nháp, mở lại và giữ bộ lọc theo URL. Còn chờ SEC-002.
  [E10](evidence/phase-04.md).
- Phase 04 — D86 giữ kết quả điều hướng D85. Nội dung cũ vẫn xuất hiện khi Back
  về URL đã đọc. Dừng nghiệm thu và thay đổi phụ thuộc SEC-002.
  [E10](evidence/phase-04.md).
- Phase 04 — D91 kiểm lại Back qua bộ lọc, ẩn thẻ khi chờ, lỗi và thử lại. Vẫn
  phụ thuộc SEC-002. [E10](evidence/phase-04.md).

## THV2-UI-003 · Diễn đạt xác minh

M02 · P0 · BLOCKED · Rủi ro vừa · Phụ thuộc THV2-DS-003, THV2-SEC-004

- Phạm vi và bằng chứng — U11, PublicWorkDetail → /verify/[token],
  VerificationPanel. Giữ bằng được công bố đúng tác phẩm, lịch sử nếu có và
  trạng thái chưa công bố. Lỗi provider có thể bị hiểu là invalid.
- Giả thuyết — Thiếu trạng thái phân biệt. Yêu cầu — Tách pending, revoked,
  unavailable và hợp lệ theo API.
- Nghiệm thu — Mỗi fixture có nhãn đúng và live region. Test — Mất mạng, retry,
  token hết hiệu lực, liên kết đúng số bằng, không hiện bằng khi thiếu quyền
  công bố.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft.
- Phase 04 — Giao diện và kiểm thử local đạt. LCP tăng trong lần đo theo lô. Cần
  tách chi phí JS và layout trước nghiệm thu. [E10](evidence/phase-04.md).
- Phase 04 — D14 đã sửa ba ca báo chờ khi thiếu số bằng. 32 Vitest và 10 E2E
  đạt. Ảnh mobile giảm 119.154 byte. So lại LCP desktop và chi phí long task
  trước nghiệm thu. [E10](evidence/phase-04.md).
- Phase 04 — Đã đo lại bản tích hợp D15. Còn cổng hiệu năng desktop, long task
  và D05. Không coi kết quả lab là duyệt regression.
  [E10](evidence/phase-04.md).
- Phase 04 — Đã bổ sung 10 CPU profile desktop. D05 chưa chốt staging, không ký
  kết luận từ lab. [E10](evidence/phase-04.md).

## THV2-UI-004 · Mục lục nội dung

M02 · P1 · DONE · Rủi ro vừa · Phụ thuộc THV2-DS-003, THV2-SEC-005

- Phạm vi và bằng chứng — IA, /guide /help /events /process /policies. Nhiều lối
  vào nội dung.
- Giả thuyết — Chưa xác nhận đường quay lại. Yêu cầu — Đặc tả breadcrumb và link
  cha dùng chung.
- Nghiệm thu — Các trang có tiêu đề duy nhất và quay lại đúng mục. Test — Deep
  link, slug thiếu, zoom.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — NOT_TESTED.
- Phase 04 — D149 phát hiện hai h1 ở /help và tràn header khi chữ 200%. Kiểm các
  đường về theo phạm vi công khai và tài khoản. [E10](evidence/phase-04.md).
- Phase 04 — D150 sửa header, kiểm 5 đường nội dung, link về, lỗi và chữ lớn. Có
  5 cặp đo /help mỗi build. Còn kiểm hiệu năng các trang khác và thiết bị thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D153 nghiệm thu lab D147 theo 5 trang, role giả, 404, deep link,
  zoom và so sánh trước/sau. Giữ kiểm thiết bị ở MOB-001.
  [E10](evidence/phase-04.md).

## THV2-UI-005 · Giữ vị trí feed

M03 · P0 · BLOCKED · Rủi ro vừa · Phụ thuộc THV2-DS-003, THV2-SEC-002

- Phạm vi và bằng chứng — U03, /community CommunityFeed. Có 11 ảnh và nhiều
  request.
- Giả thuyết — Kích thước media có thể đổi khi load. Yêu cầu — Giữ tỷ lệ ảnh và
  anchor bài khi Back.
- Nghiệm thu — Bài cũ trở lại viewport không mất filter. Test — Ảnh lỗi, cuộn ba
  trang, profile và Back.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — NOT_TESTED.
- Phase 04 — D188 giữ bộ lọc, trang 3 và vị trí tác giả sau Back khi ảnh lỗi
  trên hai viewport. Chờ SEC-002. [E10](evidence/phase-04.md).

## THV2-UI-006 · Khôi phục soạn bài

M03 · P0 · REVIEW · Rủi ro vừa · Phụ thuộc THV2-DS-003, THV2-SEC-001

- Phạm vi và bằng chứng — IA, /community/new và mine. Đã kiểm sửa ngoại tuyến
  trong lab theo D32 và D35.
- Giả thuyết — Pending có thể bị gửi lại. Yêu cầu — Bảo toàn nội dung trong
  phiên, hiển thị retry.
- Nghiệm thu — Không đăng hai lần và không lộ draft khi đổi người. Test —
  Offline, retry, sửa, logout.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft.
- Phase 04 — Kiểm tra retry sau mất phản hồi, bảo toàn nội dung và cô lập phiên
  khi đổi người. [E10](evidence/phase-04.md).
- Phase 04 — 21 tests Vitest đạt. Chờ Chrome offline và đối chiếu mất phản hồi,
  chưa xác nhận idempotency phía server. [E10](evidence/phase-04.md).
- Phase 04 — D17, 23 Vitest, Chrome 4/4, đổi người và logout hai cỡ đạt. LCP
  desktop tăng trên lab. Chưa có staging hay bằng chứng giao dịch đồng thời.
  [E10](evidence/phase-04.md).
- Phase 04 — D31 tạm dừng tự lưu sau lỗi tạo nháp chưa rõ kết quả. Chrome tái
  hiện hai POST trước khi sửa. 21 Vitest cho editor, 6/6 Playwright trên Chrome
  desktop và mobile mô phỏng. Chưa đảm bảo chống trùng khi người dùng chủ động
  gửi lại hoặc mở nhiều tab. [E10](evidence/phase-04.md).
- Phase 04 — D32 chặn bộ hẹn giờ cũ tự gửi lại sau thao tác lưu ngoại tuyến. 22
  Vitest trình soạn, 8/8 Playwright Chrome desktop và mobile mô phỏng, 3 pytest.
  Đã kiểm hai tab với API giả và gửi lại tuần tự qua FastAPI. Chưa kiểm giao
  dịch đồng thời PostgreSQL. [E10](evidence/phase-04.md).
- Phase 04 — D33 xác minh đổi tài khoản trong lúc chờ tạo nháp và đăng xuất trên
  gói standalone Windows. 10/10 Playwright trình soạn. PostgreSQL đồng thời và
  mất ID vẫn mở. [E10](evidence/phase-04.md).
- Phase 04 — D34 thêm kiểm thử hai giao dịch trong job migration của Delivery và
  thử lại khi đối soát bị mất kết nối. Chrome 10/10, pytest 3 đạt và 1 bỏ qua.
  Chưa chạy PostgreSQL thực. [E10](evidence/phase-04.md).
- Phase 04 — D35 ẩn xác nhận lưu khi nội dung thay đổi, xóa lỗi lưu sau tự lưu
  thành công và giữ lỗi đăng. 23 Vitest, 10/10 Playwright Chrome desktop và
  mobile mô phỏng. Chưa xác minh giao dịch PostgreSQL D34 hoặc chống trùng khi
  mất ID. [E10](evidence/phase-04.md).
- Phase 04 — D36 mở danh sách nháp của tài khoản trong tab mới khi thiếu ID. 25
  Vitest, 12/12 Playwright trên Chrome desktop và mobile mô phỏng. Đối chiếu thủ
  công, chưa bảo đảm chống trùng khi tự gửi lại. PostgreSQL D34 chưa chạy.
  [E10](evidence/phase-04.md).
- Phase 04 — D40 đồng bộ trạng thái khóa thanh định dạng và nội dung khi chờ lưu
  hoặc đăng. 26/26 Vitest, 12/12 Playwright desktop và mobile, 6/6 tablet. Còn
  D34, chống trùng khi mất ID và D05. [E10](evidence/phase-04.md).
- Phase 04 — D41 chặn Enter ở tiêu đề tự gửi lại khi mất ID. SQLite xác nhận hai
  lần tạo có thể sinh hai nháp. Còn D34, quyết định chống trùng phía máy chủ và
  D05. [E10](evidence/phase-04.md).
- Phase 04 — D42 đưa lỗi lưu thủ công vào vùng nhìn thấy, giữ ưu tiên nút kiểm
  tra khi chưa xác nhận đăng. Kiểm tra lặp lại bằng bàn phím, còn PostgreSQL
  D34, chống trùng D41 và D05. [E10](evidence/phase-04.md).
- Phase 04 — D49 hoãn lưu trong khi bộ gõ đang ghép chữ ở tiêu đề hoặc nội dung.
  28/28 Vitest, 16/16 Playwright và 8/8 lượt bổ sung. Còn D34, D41, D05 và IME
  thật. [E10](evidence/phase-04.md).
- Phase 04 — D50 để bộ gõ xử lý Enter trong ô tìm tác phẩm liên quan. Xác nhận
  chữ không gửi truy vấn. Giữ REVIEW vì còn D34, D41, D05 và thiết bị thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D56 hoàn tác cả lần ghép chữ trong nội dung. Hủy ghép chữ giữ được
  lịch sử làm lại. 32/32 Vitest, 20/20 Playwright và 16/16 lượt bổ sung. Còn
  D34, D41, D05 và bộ gõ thật. [E10](evidence/phase-04.md).
- Phase 04 — D57 khôi phục tiêu điểm sau khi kiểm tra trạng thái đăng bài. Tab
  tiếp tục vào Chuyên mục nếu người dùng vẫn chờ tại nút kiểm tra. 32/32 Vitest,
  24/24 Playwright và 8/8 lượt bổ sung. Còn D34, D41, D05 và bộ gõ thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D58 thử đọc lại bài của chủ sở hữu khi kết nối gián đoạn. Lỗi 403
  và 404 vẫn đóng biểu mẫu. 35/35 Vitest, 26/26 Playwright và 8/8 lượt bổ sung.
  Còn D34, D41, D05 và thiết bị thật. [E10](evidence/phase-04.md).
- Phase 04 — D59 thử tải lại riêng chuyên mục, giữ nội dung khi làm mới danh
  sách thất bại. 36/36 Vitest, 30/30 Playwright và 12/12 lượt bổ sung. Còn D34,
  D41, D05 và thiết bị thật. [E10](evidence/phase-04.md).
- Phase 04 — D60 ẩn kết quả và nút thử lại khi đổi từ khóa tác phẩm, giữ liên
  kết đã chọn trong bản nháp. 38/38 Vitest mục tiêu, 32/32 Playwright và 8/8
  lượt bổ sung. Còn D34, D41, D05 và thiết bị thật. [E10](evidence/phase-04.md).
- Phase 04 — D71 giải quyết kiểm chứng D34 trên PostgreSQL 17.6 tạm, gồm DB
  trống và đã migration. Một lần đăng, một xung đột, một log và một sự kiện.
  Chrome 10/10 với API giả. Còn D41, D05 và thiết bị thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D145 đã duyệt và áp dụng local, chống tạo trùng khi thử lại cùng
  khóa. PostgreSQL 17.6 và Chrome 10/10 đạt. Còn D05, IME và PWA thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D146 kiểm sau commit với FastAPI TestClient và PostgreSQL 0183,
  Chrome 6/6. Thêm hồi quy thử lại cùng nội dung. Còn D05, PWA và IME thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D147 kiểm lại trong PWA cài trên Chrome desktop. Đã giữ khóa và nội
  dung sau lỗi phản hồi. Thiếu IME và thiết bị di động.
  [E10](evidence/phase-04.md).
- Phase 04 — D160 xác nhận hủy ghép chữ không tạo thêm nháp sau mất phản hồi.
  Còn bộ gõ và PWA điện thoại thật. [E10](evidence/phase-04.md).
- Phase 04 — D181 cô lập bước cài worker trước ca cập nhật khi tự lưu. Còn IME
  và PWA điện thoại thật. [E10](evidence/phase-04.md).
- Phase 04 — D182 xác nhận hai tài khoản dùng khóa tạo và ID nháp khác nhau khi
  đổi sau nâng worker. Còn thiết bị và IME thật. [E10](evidence/phase-04.md).

## THV2-UI-007 · Phản hồi tương tác

M03 · P1 · BLOCKED · Rủi ro vừa · Phụ thuộc THV2-UI-005

- Phạm vi và bằng chứng — U03, community-feed.tsx và
  community-member-profile.tsx. Chưa xác nhận rollback UI.
- Giả thuyết — Update lạc quan. Yêu cầu — Đồng bộ lưu, theo dõi và bình luận khi
  lỗi.
- Nghiệm thu — Counter và trạng thái saved khớp server sau refresh. Test — Chạm
  nhanh, lỗi, mở saved và profile.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — NOT_TESTED.
- Phase 04 — D188 kiểm lỗi 503, chặn bấm lặp, theo dõi và bỏ theo dõi qua
  reload. Còn lưu, bình luận và UI-005. [E10](evidence/phase-04.md).
- Phase 04 — D193 sửa danh sách lưu cũ và mất nháp khi phản hồi đến muộn. Đã
  kiểm thử lại, bộ đếm, Back và reload. Chờ UI-005. [E10](evidence/phase-04.md).

## THV2-UI-008 · Bàn phím chat

M03 · P0 · REVIEW · Rủi ro vừa · Phụ thuộc THV2-DS-003, THV2-SEC-001

- Phạm vi và bằng chứng — U10, /community/chat community-chat.css. Đã mô phỏng
  IME và vùng an toàn trong Chrome. Chưa kiểm trên máy thật.
- Giả thuyết — Composer cố định. Yêu cầu — Giữ composer và tin cuối trong visual
  viewport.
- Nghiệm thu — Không che nút gửi khi đổi chiều. Test — IME tiếng Việt,
  landscape, mở từ notifications.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft.
- Phase 04 — Kiểm tra đổi chiều, bàn phím tiếng Việt và tin cuối trên Chrome với
  phòng thử. [E10](evidence/phase-04.md).
- Phase 04 — Chrome 844×390, visual viewport 260 px. Trước sửa 10/10 lượt không
  chạm được nút gửi. Đã chỉnh media query và vị trí cuộn khi đang xem tin mới
  nhất. 3 Vitest đạt. [E10](evidence/phase-04.md).
- Phase 04 — D18 sau ResizeObserver. 6/6 Chrome, 10/10 ca phòng dài giữ nút gửi
  và tin cuối trong vùng nhìn thấy. Cần IME thật và đối chiếu LCP cold.
  [E10](evidence/phase-04.md).
- Phase 04 — D29 kiểm đường dẫn từ thông báo giả, chờ quyền, cho phép và từ chối
  trên hai cấu hình Chrome. 8/8 Playwright đạt với dữ liệu giả. Giới hạn của
  fixture được xác định ở D30. [E10](evidence/phase-04.md).
- Phase 04 — D30 xác nhận API lọc đường dẫn kèm query cả khi liệt kê và đánh dấu
  đã đọc. Chrome 10/10. Chưa tìm thấy nguồn phát liên kết phòng trong backend.
  Chờ xác nhận phạm vi thông báo, IME thật và hiệu năng.
  [E10](evidence/phase-04.md).
- Phase 04 — D33 đạt 10/10 Playwright chat trên gói standalone Windows. Giữ giới
  hạn thông báo D30, còn thiết bị thật và D05. [E10](evidence/phase-04.md).
- Phase 04 — D37 cô lập bản nháp và trạng thái gửi theo ID tài khoản. 31/31
  Vitest nhóm hội viên, 12/12 Playwright Chrome desktop và mobile mô phỏng. Còn
  D30, thiết bị thật và đối chiếu LCP cold theo D05.
  [E10](evidence/phase-04.md).
- Phase 04 — D38 khôi phục nút thử lại đúng phòng và nội dung. 32/32 Vitest hội
  viên và 14/14 Playwright chat đạt. Còn IME thật, D30 và D05.
  [E10](evidence/phase-04.md).
- Phase 04 — D39 giữ tin cuối khi hiện phản hồi sao chép, bảo toàn vị trí đọc
  tin cũ. 16/16 Playwright chat và 1/1 ca tablet đạt. Còn IME, PWA thật, D30 và
  D05. [E10](evidence/phase-04.md).
- Phase 04 — D43 giữ tiêu điểm khi sửa tin cuối, không làm gián đoạn nháp mới
  khi phản hồi lưu đến muộn. 32/32 Vitest hội viên, 20/20 Playwright Chrome
  desktop và mobile, 8/8 lượt bổ sung ở bốn kích thước mô phỏng. Chờ IME và PWA
  thật, D30 và D05. [E10](evidence/phase-04.md).
- Phase 04 — D44 giữ cảnh báo và nút lưu trong vùng nhìn thấy khi sửa tin cuối
  thất bại. Giữ tiêu điểm ở nháp mới nếu đã chuyển sang soạn tin. 24/24
  Playwright chat trên Chrome desktop và mobile, 12/12 lượt bổ sung ở bốn cỡ mô
  phỏng. Còn thiết bị thật, D30 và D05. [E10](evidence/phase-04.md).
- Phase 04 — D45 chỉ cảnh báo trên tin gỡ thất bại và giữ thao tác bàn phím.
  28/28 Playwright chat trên Chrome desktop và mobile, 8/8 lượt bổ sung trên bốn
  cỡ mô phỏng. Còn thiết bị thật, D30 và D05. [E10](evidence/phase-04.md).
- Phase 04 — D46 giữ tin đã tải và nháp khi lỗi tạm thời lúc tải tin cũ. Enter
  thử lại đúng trang. 38/38 Playwright và 20/20 lượt bổ sung. Còn IME và PWA
  thật, D30, D05. [E10](evidence/phase-04.md).
- Phase 04 — D47 giữ vị trí đọc khi người dùng cuộn trong lúc tải thêm lịch sử.
  Độ lệch từ 754 px trên Chrome mobile mô phỏng xuống tối đa 1 px trong ca thử.
  Còn IME, PWA thật, D30 và D05. [E10](evidence/phase-04.md).
- Phase 04 — D48 chuyển tiêu điểm về lịch sử khi nút tải đang được chọn biến
  mất. Giữ ô soạn và vị trí đọc nếu người dùng đã chuyển đi. Còn IME, PWA thật,
  D30 và D05. [E10](evidence/phase-04.md).
- Phase 04 — D51 trả tiêu điểm cho nút thử lại sau lỗi gửi bằng bàn phím và cho
  ô nhập sau khi gửi thành công. Không giành tiêu điểm từ lịch sử. 44/44
  Playwright và 8/8 lượt bổ sung. Còn thiết bị thật, D30 và D05.
  [E10](evidence/phase-04.md).
- Phase 04 — D52 giữ tiêu điểm bàn phím khi gỡ tin. Nếu đã chuyển sang viết
  nháp, phản hồi muộn không kéo tiêu điểm về lịch sử. 46/46 Playwright và 12/12
  lượt bổ sung. Còn thiết bị thật, D30 và D05. [E10](evidence/phase-04.md).
- Phase 04 — D53 bỏ phản hồi sao chép cũ sau khi đổi phòng hoặc sao chép tiếp.
  Enter trả tiêu điểm về nút mở menu. 48/48 Playwright và 20/20 lượt bổ sung.
  Còn thiết bị thật, D30 và D05. [E10](evidence/phase-04.md).
- Phase 04 — D54 chừa vùng an toàn hai bên khung chat và phía trên tiêu đề khi
  xoay ngang. 50/50 Playwright, gồm kiểm tra năm cấu hình vùng an toàn. Còn D30,
  D05 và thiết bị thật. [E10](evidence/phase-04.md).
- Phase 04 — D55 theo dõi chiều cao danh sách tin nhắn để giữ tin cuối khi vùng
  an toàn đổi mà khung ngoài không đổi. 52/52 Playwright chat. Còn D30, D05 và
  thiết bị thật. [E10](evidence/phase-04.md).
- Phase 04 — D88 giữ tin cuối khi phóng chữ và xoay máy, bảo toàn vị trí cuộn
  khi đang đọc. Ô soạn và nút Gửi nằm trong vùng an toàn mô phỏng. Còn kiểm IME,
  PWA trên thiết bị thật và luồng thông báo D30. [E10](evidence/phase-04.md).
- Phase 04 — D92 giữ thông báo lỗi gửi, tin ngắn cuối và nút thử lại trong vùng
  nhìn thấy khi chữ 200%. Còn thiếu PWA và thiết bị thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D113 tăng vùng nhập khi lỗi gửi ở 320 px và chữ 200%. Còn IME và
  PWA thật. [E10](evidence/phase-04.md).
- Phase 04 — D147 nhóm chat hai profile đạt. Chưa có kết quả IME trên điện thoại
  thật. [E10](evidence/phase-04.md).
- Phase 04 — D181 đạt 30/30 ca chat ở mỗi profile Chrome. Chờ IME thật.
  [E10](evidence/phase-04.md).

## THV2-UI-009 · Trả người dùng về đích

M04 · P0 · DONE · Rủi ro cao · Phụ thuộc THV2-DS-003, THV2-SEC-001

- Phạm vi và bằng chứng — U05, LoginForm và DashboardAuthGuard. Redirect qua
  nhiều bước.
- Giả thuyết — Hai lớp session. Yêu cầu — Chuẩn hóa trạng thái chờ và link nội
  bộ sau setup.
- Nghiệm thu — Đến đích một lần, không ló dữ liệu cũ. Test — Register, verify,
  login, complete-profile và refresh.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger.
- Phase 04 — Kiểm tra luồng register, verify, login, setup và refresh bằng
  fixture D06. Chưa đổi auth. [E10](evidence/phase-04.md).
- Phase 04 — 39 Vitest và 4 Chrome đạt trên phạm vi đã thử. Liên kết đăng nhập
  sau xác minh mất next 20/20 lượt. Đã được duyệt và sửa tại D114.
  [E10](evidence/phase-04.md).
- Phase 04 — D19 đã được duyệt tại local. D114 giữ next 20/20, tránh chuyển hai
  lần, ẩn form khi lưu xong. Cần đối chiếu email và API thử nghiệm theo D05, PWA
  thật. [E10](evidence/phase-04.md).
- Phase 04 — D115 phát hiện thư Firebase dùng /auth/action, không có next. Đã
  duyệt riêng theo D06. Kiểm thử hết hạn, lỗi lưu và thử lại đạt tại local.
  [E10](evidence/phase-04.md).
- Phase 04 — D115 đã triển khai cho thư THV, xác minh và gửi lại. API cũ cần
  nâng trước frontend. Chờ thử thư trên môi trường D05 và đo p95, thiết bị thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D118–120 kiểm xuyên luồng qua Mailpit và Firebase Emulator ở ba
  chiều rộng. Lọc đích theo giới hạn đăng nhập 512. Chờ D05, p95, PWA thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D138 xác minh lại luồng Firebase Emulator sau nâng PyJWT, phiên cá
  nhân và phiên khách ở ba cỡ, 6 ca gateway đạt. [E10](evidence/phase-04.md).
- Phase 04 — D139 kiểm đăng xuất chéo tab khi phản hồi chậm và 503. Chrome đạt
  4/4 trường hợp mới. Còn D05 và PWA trên thiết bị thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D140 kiểm lưu lại sau 503, tách điều kiện chạy Google giả lập. Còn
  chờ D05 và PWA cài thật. [E10](evidence/phase-04.md).
- Phase 04 — D141 kiểm trạng thái chờ lưu và một lần về đích có query trên
  Chrome 6/6. Chờ D05 và PWA cài thật. [E10](evidence/phase-04.md).
- Phase 04 — D147 PWA desktop giữ đích qua đăng ký và đăng nhập. Shim Google đạt
  trên dev sau một timeout desktop. Còn kiểm phiên thật trên môi trường QA.
  [E10](evidence/phase-04.md).
- Phase 04 — D162 nghiệm thu local theo D147. Đã kiểm Enter khi chờ, lỗi và
  retry, một lần về đích và reload. D05 staging và PWA điện thoại thật còn ở QA.
  [E10](evidence/phase-04.md).

## THV2-UI-010 · Link mời và khôi phục

M04 · P1 · DONE · Rủi ro cao · Phụ thuộc THV2-UI-009

- Phạm vi và bằng chứng — IA, /staff-invitation /employee-invitation
  /reset-password. Nhiều loại link có thể hết hạn.
- Giả thuyết — Thiếu mẫu recovery chung. Yêu cầu — Tạo thông báo hết hạn và hành
  động xin lại đúng loại.
- Nghiệm thu — Không lộ thông tin tài khoản và không lặp redirect. Test — Link
  dùng rồi, forgot-password, invitation hết hạn.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Kết quả local bên dưới.
- Phase 04 — D162 đã gỡ phụ thuộc UI-009. Kiểm link hết hạn, đã dùng và quên mật
  khẩu trước khi xem xét thay đổi D06. [E10](evidence/phase-04.md).
- Phase 04 — D165 nghiệm thu local. Hai loại lời mời và đặt lại mật khẩu qua 6
  ca Chrome, kiểm mã đã dùng, PostgreSQL đồng thời. Còn đo D05 trên QA.
  [E10](evidence/phase-04.md).

## THV2-UI-011 · Cập nhật hồ sơ

M04 · P0 · DONE · Rủi ro cao · Phụ thuộc THV2-UI-009

- Phạm vi và bằng chứng — IA, /account AccountSettings. Avatar xuất hiện nhiều
  bề mặt.
- Giả thuyết — Ảnh cũ có thể còn sau lưu. Yêu cầu — Đồng bộ avatar và tên từ kết
  quả đã xác nhận.
- Nghiệm thu — Header và profile cùng phiên khớp sau reload. Test — Hủy, lỗi
  file, đổi tài khoản.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Bằng chứng local D163.
- Phase 04 — D163 nghiệm thu chức năng local, avatar và tên khớp sau reload,
  kiểm hủy, lỗi và đổi phiên. Dữ liệu giả. [E10](evidence/phase-04.md).

## THV2-UI-012 · Ưu tiên việc gần hạn

M05 · P0 · DONE · Rủi ro cao · Phụ thuộc THV2-UI-009

- Phạm vi và bằng chứng — U12, /workspace DashboardOverview. Người nộp thấy Hồ
  sơ → Hồ sơ của tôi và lối tiếp tục bản nháp. Giữ tác vụ và nhãn đúng vai trò
  cho các persona khác.
- Giả thuyết — CTA phụ có thể lấn việc chính. Yêu cầu — Sắp xếp hành động theo
  việc cần làm và quyền.
- Nghiệm thu — Viewer, user và moderator có primary đúng grant. Test — Không
  việc, quá hạn, nhiều vai trò.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Kết quả local bên dưới.
- Phase 04 — D162 đã gỡ phụ thuộc UI-009. Kiểm hành động chính theo vai trò và
  hạn xử lý. [E10](evidence/phase-04.md).
- Phase 04 — D164 nghiệm thu local. CTA viewer, người nộp và USER cùng MODERATOR
  đúng đích. Kiểm việc quá hạn ở trang phân công, nơi có dữ liệu hạn.
  [E10](evidence/phase-04.md).

## THV2-UI-013 · Tiếp tục hồ sơ

M05 · P0 · DONE · Rủi ro cao · Phụ thuộc THV2-UI-012

- Phạm vi và bằng chứng — U06, DossierCreateForm /dossiers/new. Khôi phục form
  theo D166.
- Giả thuyết — Draft và phiên khác vòng đời. Yêu cầu — Cho biết thời điểm lưu và
  bước tiếp tục.
- Nghiệm thu — Mở lại đúng bước đã lưu và không nhân hồ sơ. Test — Reload, mất
  mạng, quay lại danh sách.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Kết quả local bên dưới.
- Phase 04 — D166 nghiệm thu local. Hiện thời điểm lưu, mở đúng bước, 4 ca
  Chrome và 2 pytest. UI-014 còn cần MEDIA-001. [E10](evidence/phase-04.md).

## THV2-UI-014 · Trạng thái tệp bổ sung

M05 · P0 · BLOCKED · Rủi ro cao · Phụ thuộc THV2-UI-013, THV2-MEDIA-001

- Phạm vi và bằng chứng — U06, /dossiers/[id] và modules/media. Upload và scan
  không đồng thời.
- Giả thuyết — Dễ nhầm đã gửi với được nhận. Yêu cầu — Tách progress, scan, lỗi
  và retry trên từng file.
- Nghiệm thu — Chỉ file đã đủ điều kiện được chọn làm bằng chứng. Test — Ngắt
  giữa chừng, scan fail, submit lại.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Bằng chứng xác minh — NOT_TESTED.
- Phase 04 — D189 và D192 đã phân biệt tệp bị từ chối với lỗi tạm thời, thay tệp
  và nộp lại trên Chrome. Còn MEDIA-001 và gián đoạn truyền thực.
  [E10](evidence/phase-04.md).
- Phase 04 — D211 kiểm ngắt socket và mất phản hồi, Chrome 8/8. Backend chặn tệp
  không còn đủ điều kiện. Còn MEDIA-001 và staging. [E10](evidence/phase-04.md).

## THV2-UI-015 · Dòng thời gian xác lập

M05 · P0 · DONE · Rủi ro cao · Phụ thuộc THV2-UI-012, THV2-SEC-004

- Phạm vi và bằng chứng — IA, /certificates/[id] và dossiers. Bản scan và proof
  có ý nghĩa khác.
- Giả thuyết — Có nhiều phiên bản. Yêu cầu — Nối timeline hồ sơ với certificate
  và tình trạng proof.
- Nghiệm thu — Thấy revision đúng và tra cứu được phiên bản cũ theo quyền. Test
  — Correction, pending, revoked.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Kết quả local bên dưới.
- Phase 04 — D164 nghiệm thu local cùng SEC-004. Đã kiểm URL riêng, đang chờ, đã
  thu hồi, từ chối truy cập và tạo revision khi sửa nội dung.
  [E10](evidence/phase-04.md).

## THV2-UI-016 · Kết quả thanh toán

M06 · P0 · DONE · Rủi ro cao · Phụ thuộc THV2-DS-003, THV2-SEC-003, THV2-SEC-001

- Phạm vi và bằng chứng — U07, PaymentReturnWorkspace. Return không xác thực
  settlement.
- Giả thuyết — Webhook có thể đến sau. Yêu cầu — Phân biệt cancel, pending và
  confirmed dựa API.
- Nghiệm thu — Không báo thành công khi chỉ có redirect. Test — Callback muộn,
  reload, cancel.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Bằng chứng xác minh — NOT_TESTED.
- Phase 04 — D149 đạt pending, reload, hủy và callback muộn trên fixture. Còn đo
  API đọc và đối chiếu tích hợp. [E10](evidence/phase-04.md).
- Phase 04 — D151 nghiệm thu lab theo D147. Hai API đọc cùng đơn trước và sau
  callback, 800 mẫu đo và kiểm số lần cấp bằng. Còn staging M13.
  [E10](evidence/phase-04.md).

## THV2-UI-017 · Xác nhận rút và ngân hàng

M06 · P0 · DONE · Rủi ro cao · Phụ thuộc THV2-UI-016

- Phạm vi và bằng chứng — S5, wallet/bank-accounts-panel.tsx và
  withdrawal_service.py. Chưa có bằng chứng chống gửi lại.
- Giả thuyết — Mạng có thể timeout. Yêu cầu — Hiện phí, thực nhận, tài khoản che
  và trạng thái đối soát.
- Nghiệm thu — Một yêu cầu hợp lệ, không rút lặp khi chờ. Test — Double click,
  bank đổi, timeout.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Bằng chứng xác minh — NOT_TESTED.
- Phase 04 — D151 tái hiện mất mã khi nhập lại sau timeout. Kiểm lại xác nhận,
  tài khoản, phí và retry. [E10](evidence/phase-04.md).
- Phase 04 — D151 thử lại đúng mã trong màn hình, chặn bấm lặp và đổi ngân hàng.
  Còn p95 API và đối chiếu khi mất phản hồi sau ghi thực.
  [E10](evidence/phase-04.md).
- Phase 04 — D154 nghiệm thu local. Rút tiền sau mất phản hồi, cùng ID và chỉ
  giữ tiền một lần. [E10](evidence/phase-04.md).

## THV2-UI-018 · Lịch sử giao dịch

M06 · P0 · DONE · Rủi ro cao · Phụ thuộc THV2-UI-016

- Phạm vi và bằng chứng — U07, /wallet WalletWorkspace. Cần phân biệt pending và
  posted.
- Giả thuyết — Các luồng cùng số tiền. Yêu cầu — Hiện thời điểm, dấu, trạng thái
  và mã tham chiếu.
- Nghiệm thu — Khớp journal fixture, không cộng pending hai lần. Test — Phân
  trang, hoàn, rỗng.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Bằng chứng xác minh — NOT_TESTED.
- Phase 04 — D151 đã gỡ phụ thuộc UI-016. Chỉ kiểm fixture theo D147, giữ D06.
  [E10](evidence/phase-04.md).
- Phase 04 — D152 đã phân trang và ghi rõ ID bút toán. Chờ kiểm tra trên trình
  duyệt. [E10](evidence/phase-04.md).
- Phase 04 — D152 đạt kiểm thử UI phân trang, hoàn phí, giao dịch chờ, rỗng.
  Chưa có p95 và đối chiếu journal tích hợp. [E10](evidence/phase-04.md).
- Phase 04 — D154 nghiệm thu local. Đối chiếu 11 bút toán PostgreSQL, không cộng
  khoản nạp đang chờ. [E10](evidence/phase-04.md).

## THV2-UI-019 · Giá hội viên và voucher

M06 · P1 · DONE · Rủi ro cao · Phụ thuộc THV2-UI-016

- Phạm vi và bằng chứng — U12, MembershipWorkspace /vouchers/[id]. Giá có thể
  đổi khi voucher hết hạn.
- Giả thuyết — Nhiều nguồn trạng thái. Yêu cầu — Hiện tổng từ server trước xác
  nhận.
- Nghiệm thu — Không dùng giá cũ sau hết hạn. Test — Voucher hết hạn, đã dùng,
  gia hạn.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Bằng chứng xác minh — NOT_TESTED.
- Phase 04 — D151 đã gỡ phụ thuộc UI-016. Chỉ kiểm fixture theo D147, giữ D06.
  [E10](evidence/phase-04.md).
- Phase 04 — D152 hai fixture báo giá lỗi vẫn bật xác nhận khi có cache. Kiểm
  lại trạng thái chờ và retry. [E10](evidence/phase-04.md).
- Phase 04 — D152 sửa chặn báo giá cache khi refetch lỗi hoặc đang chờ. Kiểm
  tiếp gia hạn trong Chrome. [E10](evidence/phase-04.md).
- Phase 04 — D152 chặn xác nhận khi báo giá chưa sẵn sàng, lỗi hoặc paused. Đã
  kiểm thử lại và gia hạn. Cần p95 và đối chiếu API với voucher thực trên
  staging giả lập. [E10](evidence/phase-04.md).
- Phase 04 — D154 nghiệm thu local. Kiểm giá do server cấp, từ chối voucher hết
  hạn trước khi mua. [E10](evidence/phase-04.md).

## THV2-UI-020 · Hoa hồng affiliate

M06 · P1 · DONE · Rủi ro cao · Phụ thuộc THV2-UI-018

- Phạm vi và bằng chứng — U12, AffiliateWorkspace. Chưa phân biệt hoa hồng chờ.
- Giả thuyết — Trạng thái chưa đối soát. Yêu cầu — Tách pending, available và
  reversal theo API.
- Nghiệm thu — Số liệu khớp fixture theo kỳ. Test — Không dữ liệu, đảo giao
  dịch, filter kỳ.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Bằng chứng xác minh — NOT_TESTED.
- Phase 04 — D154 gỡ phụ thuộc UI-018, kiểm bộ lọc theo tháng và trạng thái
  trong 50 dòng gần nhất. [E10](evidence/phase-04.md).
- Phase 04 — D155 nghiệm thu local. Lọc theo tháng ghi nhận và trạng thái trên
  50 khoản gần nhất, giữ nguyên tổng từ máy chủ. [E10](evidence/phase-04.md).

## THV2-UI-021 · Hàng đợi thẩm định

M07 · P0 · DONE · Rủi ro cao · Phụ thuộc THV2-UI-012, THV2-SEC-001

- Phạm vi và bằng chứng — U08, ReviewAssignmentQueue và /reviews/[assignmentId].
  Assignment thay đổi giữa phiên.
- Giả thuyết — Queue và detail tải khác lúc. Yêu cầu — Phản ánh xung đột và mất
  phân công trước submit.
- Nghiệm thu — Không ra quyết định khi mất quyền, hiển thị kết quả hội đồng
  đúng. Test — Hai reviewer, đã khóa, conflict.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Kết quả local bên dưới.
- Phase 04 — D167 sau D164. Đã kiểm mất phân công sau reload. Còn hai reviewer,
  chủ động gửi khi quyền đổi và kết quả hội đồng. [E10](evidence/phase-04.md).
- Phase 04 — D168, Codex nghiệm thu local theo D147 sau D167. Hai reviewer, mất
  quyền, hủy trước gửi, xung đột và kết quả hội đồng. Pytest 31, Vitest 65,
  Chrome 10 đạt. [E10](evidence/phase-04.md).

## THV2-UI-022 · Phân biệt nguồn và bản xuất bản

M07 · P0 · BLOCKED · Rủi ro cao · Phụ thuộc THV2-DS-003, THV2-SEC-001,
THV2-SEC-002

- Phạm vi và bằng chứng — U09, DataManagerContentWorkspace. Nguồn legacy và
  current cùng UI.
- Giả thuyết — Nhầm sửa bản gốc. Yêu cầu — Gắn nguồn, trạng thái draft và
  preview riêng.
- Nghiệm thu — Publish không thay nguồn hoặc cấp chứng chỉ. Test — Hai nguồn,
  archive, correction.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Bằng chứng xác minh — NOT_TESTED.
- Phase 04 — D124 tách mã hai trang, giảm 100 KiB JS truyền trung vị ở danh sách
  trên Webpack. Chưa kiểm publish và bảo toàn nguồn.
  [E10](evidence/phase-04.md).
- Phase 04 — D189 đối chiếu trường nguồn, hàng hồ sơ và bằng sau thao tác xuất
  bản. Còn lưu trữ và SEC-002. [E10](evidence/phase-04.md).

## THV2-UI-023 · Phạm vi HR

M07 · P1 · DONE · Rủi ro cao · Phụ thuộc THV2-DS-003, THV2-SEC-001

- Phạm vi và bằng chứng — U08, PayrollWorkspace và /admin/hr. Role tĩnh thiếu
  scope phòng ban.
- Giả thuyết — Grant theo nhân viên. Yêu cầu — Tách điều hướng tự phục vụ và
  quản lý.
- Nghiệm thu — Không hiện payroll khi chỉ có grant chấm công. Test — Đổi bộ
  phận, đơn nghỉ, tăng ca, bảng dài.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger.
- Phase 04 — Đã xác minh menu và trang lương khi quyền thay đổi trên fixture. Đã
  thử sự kiện đồng bộ phiên khi người dùng mất quyền lương trên fixture.
  [E10](evidence/phase-04.md).
- Phase 04 — D22 khôi phục tiêu điểm khi phân trang chấm công. Fixture đổi bộ
  lọc phòng ban và bảng 120 dòng. Còn đồng bộ quyền khi điều chuyển nhân viên,
  API thật và PWA. [E10](evidence/phase-04.md).
- Phase 04 — D23 xử lý danh sách HR cũ sau điều chuyển. Kiểm chứng bằng SQLite
  trong bộ nhớ và fixture trình duyệt. Chrome không còn dòng cũ trong 6/6 lượt
  sau sửa. Còn đồng bộ phiên thật, đo API và thiết bị thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D24 cập nhật hồ sơ nhân viên trên phiên riêng khi quay lại tab, giữ
  bản nháp. Chrome desktop và mobile chặn bảng lương với quyền chỉ đọc chấm
  công. Có p95 cục bộ. Chờ D05 để đo trên staging, D25 về phạm vi HR và thiết bị
  thật. [E10](evidence/phase-04.md).
- Phase 04 — 14/12/2026 · D26 đã phân trang hai danh sách đơn nghỉ và tăng ca.
  104 Vitest, 44 pytest và 6 Playwright đạt. Còn D05, D25 và PWA cài trên thiết
  bị thật. [E10](evidence/phase-04.md).
- Phase 04 — D159 nghiệm thu local theo D147. Tách quản trị và cá nhân, kiểm 12
  ca dịch vụ giới hạn vai trò, Chrome 24/24 gồm bảng dài, chuyển phòng ban, nghỉ
  và tăng ca. [E10](evidence/phase-04.md).

## THV2-UI-024 · Điều hướng quản trị

M07 · P1 · DONE · Rủi ro cao · Phụ thuộc THV2-DS-003, THV2-SEC-001

- Phạm vi và bằng chứng — S2, role-workspaces.ts và AdminUserWorkspace. Đường
  vào động theo permission.
- Giả thuyết — Menu có thể khác gate. Yêu cầu — Đối chiếu từng link admin với
  grant catalog và direct URL.
- Nghiệm thu — Không có link chết hoặc action ngoài quyền. Test — Staff có một
  grant, super admin, audit, moderation.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger.
- Phase 04 — 43 Vitest đạt. 5 mã quyền dẫn tới trang chỉ dành cho SUPER_ADMIN và
  staff.read chuyển tiếp sang trang yêu cầu quyền khác. Chờ xác nhận catalog và
  D06 theo D20. [E10](evidence/phase-04.md).
- Phase 04 — D25 bổ sung trường hợp trang chấm công quản trị cho qua theo grant
  nhưng dịch vụ từ chối USER và MODERATOR. Cần xác nhận cùng D20.
  [E10](evidence/phase-04.md).
- Phase 04 — D128 kiểm tải trước thanh bên và điều hướng bằng Enter với mock
  super-admin. Vẫn thiếu ma trận grant và direct URL.
  [E10](evidence/phase-04.md).
- Phase 04 — D130 gắn tải trước với đích đang chọn, kiểm link về trang cha. Còn
  thiếu grant catalog và direct URL. [E10](evidence/phase-04.md).
- Phase 04 — D158 đã xử lý sáu điểm vào, ba liên kết phụ và đường dẫn cha. Kiểm
  trực tiếp 63 lượt trước và sau. D25 còn sai khác giữa trang và dịch vụ chấm
  công nhóm. [E10](evidence/phase-04.md).
- Phase 04 — D158–159 nghiệm thu local theo D147. Đã xử lý D25, kiểm lại 63 ca
  truy cập và liên kết về workspace. Sáu trang không còn gọi API quản trị khi
  chỉ có grant. [E10](evidence/phase-04.md).

## THV2-MOB-001 · Thanh điều hướng và safe area

M08 · P0 · REVIEW · Rủi ro vừa · Phụ thuộc THV2-DS-003

- Phạm vi và bằng chứng — U10, navigation.css. Chưa đo notch và zoom.
- Giả thuyết — Fixed bar với viewport thấp. Yêu cầu — Áp dụng inset và dòng
  focus nhìn thấy.
- Nghiệm thu — Không tràn hoặc che CTA ở mọi cỡ. Test — 320, 390, tablet,
  landscape, zoom.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Gỡ quy tắc scroll-padding-bottom mới của public-shell.
- Phase 04 — D15 sửa khoảng cuộn sau khi phát hiện footer bị thanh điều hướng
  che khi Tab. Kiểm tra Chrome đủ cỡ, inset và zoom. Thiết bị thật chưa kiểm
  chứng. [E10](evidence/phase-04.md).
- Phase 04 — Cả hai cấu hình Chrome đạt test footer. 210 lượt Tab trên bản cuối
  không che tâm mục tiêu. Chờ notch, IME, bàn phím thật và PWA.
  [E10](evidence/phase-04.md).
- Phase 04 — D42 đối chiếu lỗi lưu ở cuối trình soạn trên bốn cỡ Chrome mô
  phỏng. Chờ notch, IME và PWA thật. [E10](evidence/phase-04.md).
- Phase 04 — D54 kiểm riêng khung chat toàn màn hình khi đổi cạnh có phần
  khuyết, xoay dọc và trở về màn hình không có phần khuyết. Chưa kiểm notch,
  zoom và PWA trên máy thật. [E10](evidence/phase-04.md).
- Phase 04 — D55 kiểm vùng tránh dưới khi bàn phím mở ở màn hình ngang, gồm
  trường hợp đã cuộn lên trên. Chưa kiểm trên thiết bị thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D73 bỏ main lồng trong trang cài đặt và đề cử không tồn tại. Chrome
  kiểm CTA, liên kết và bố cục trên năm kích thước, E2E PWA 2/2. Chờ thiết bị
  thật, notch và zoom. [E10](evidence/phase-04.md).
- Phase 04 — D87 sửa menu và chân trang tràn khi tăng cỡ chữ, tránh vùng khuyết
  ngang, giữ focus giữa hai thanh cố định. Chrome local đạt 20 tổ hợp. Cần kiểm
  tra zoom hệ thống, notch và PWA cài trên thiết bị thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D147 đã thử offline và nối lại trên PWA cài desktop. Còn notch và
  zoom hệ thống di động. [E10](evidence/phase-04.md).
- Phase 04 — D150 kiểm focus đăng xuất tại bốn chiều rộng sau sửa header. Không
  thay nghiệm thu thiết bị thật. [E10](evidence/phase-04.md).
- Phase 04 — D153 kiểm header ba persona desktop. Thiếu notch và IME trên thiết
  bị thật. [E10](evidence/phase-04.md).
- Phase 04 — D217 tắt prefetch gửi hồ sơ ở thanh mobile, 6/6 Chrome và 65/65
  Vitest. Còn thiết bị thật. [E10](evidence/phase-04.md).
- Phase 04 — D218 sửa hồi quy mạng chậm D217. Trung vị mở form thành viên 1180
  ms so đối chứng 1178 ms. Còn thiết bị thật. [E10](evidence/phase-04.md).

## THV2-MOB-002 · Cập nhật PWA

M08 · P0 · BLOCKED · Rủi ro vừa · Phụ thuộc THV2-MOB-001, THV2-SEC-001

- Phạm vi và bằng chứng — C1, frontend/public/sw.js. skipWaiting ảnh hưởng hai
  tab.
- Giả thuyết — Version mới thay tab đang nhập. Yêu cầu — Kiểm soát thông báo cập
  nhật và offline fallback.
- Nghiệm thu — Không mất draft đã lưu hoặc hiện dữ liệu cũ khi offline. Test —
  Hai tab, logout, nâng build rồi reconnect.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — Một phần tại local, xem [E10](evidence/phase-04.md).
- Phase 04 — D107 bổ sung kiểm chứng C1 bằng Chrome, lỗi tải JS khi ngoại tuyến
  chưa ổn định. Phụ thuộc MOB-001. Chưa xác nhận logout, draft hoặc nâng build
  trên thiết bị [E10](evidence/phase-04.md).
- Phase 04 — D107 đã duyệt và sửa local. Worker v3 dùng HTML độc lập tại
  /offline. Nâng D104 sang D108 hai tab trên Chrome đạt 3/3 kích thước, giữ báo
  cáo chưa gửi. Còn MOB-001, đăng xuất, nháp đã lưu và PWA cài trên thiết bị.
  [E10](evidence/phase-04.md).
- Phase 04 — D110 thêm ca cache khác có cùng khóa /offline. Chrome desktop và
  mobile trên Docker D104 đều sai, D110 đạt cả hai. Chưa thay cho thiết bị cài
  thật và đăng xuất. [E10](evidence/phase-04.md).
- Phase 04 — D112 đã kiểm đăng xuất và nháp CMS với worker mới, offline rồi nối
  mạng trên Chrome và API giả. Còn MOB-001, hai build với phiên thực trên thiết
  bị và kiểm đổi tài khoản. [E10](evidence/phase-04.md).
- Phase 04 — D182 kiểm cài khi đang điều hướng, offline, kết nối lại và đổi tài
  khoản giả sau cập nhật. Còn MOB-001 và hai build trên thiết bị thật.
  [E10](evidence/phase-04.md).
- Phase 04 — D184 kiểm điều hướng đến hồ sơ sau đăng xuất, offline và nối lại.
  Chờ MOB-001, phiên thật và hai build trên thiết bị.
  [E10](evidence/phase-04.md).

## THV2-PERF-001 · Đo và giảm long task

M09 · P0 · BLOCKED · Rủi ro vừa · Phụ thuộc THV2-AUD-003

- Phạm vi và bằng chứng — P01, / HomePage và app-providers.tsx. B desktop 953
  ms.
- Giả thuyết — Có thể do evaluate hoặc hydrate. Yêu cầu — Trace xác định task
  lớn nhất, thử trì hoãn một module phụ.
- Nghiệm thu — B median giảm so cùng build gốc và không làm chậm CTA. Test — CPU
  4×, click sớm, so hydrate.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — NOT_TESTED.
- Phase 04 — D213 thử hoãn service worker không giảm B. Ba trace có Layout
  779–841 ms trong tác vụ lớn nhất. Còn AUD-003 và xác định phần tử gây layout.
  [E10](evidence/phase-04.md).
- Phase 04 — D215 đo 7 trace loại trừ, chưa đủ kết luận về B và CTA. Chờ
  AUD-003. [E10](evidence/phase-04.md).

## THV2-PERF-002 · Giới hạn prefetch feed

M09 · P0 · BLOCKED · Rủi ro vừa · Phụ thuộc THV2-AUD-003

- Phạm vi và bằng chứng — P03, CommunityFeed. 35 RSC desktop.
- Giả thuyết — Nhiều link hiện trong viewport. Yêu cầu — Đo initiator, thử loại
  prefetch link ít dùng.
- Nghiệm thu — Giảm byte RSC trước tương tác, click vẫn trong budget. Test —
  Cold, warm, cuộn, Back.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — NOT_TESTED.
- Phase 04 — D194 giảm tải trước sau cuộn, Chrome local chuyển URL dưới 200 ms
  và giữ Back. Chờ AUD-003 và đo staging. [E10](evidence/phase-04.md).

## THV2-MEDIA-001 · Kiểm media riêng tư

M09 · P0 · REVIEW · Rủi ro cao · Phụ thuộc THV2-AUD-002

- Phạm vi và bằng chứng — S4, media/service.py. TTL delivery và scan có vòng đời
  riêng.
- Giả thuyết — URL có thể sống sau khi ẩn. Yêu cầu — Fixture upload và thu hồi
  trước và sau scan.
- Nghiệm thu — Không đọc derivative khi không còn quyền. Test — Owner khác, scan
  fail, URL cũ và Range.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger.
- Phase 04 — Kiểm tra media và catalog local đạt. Thiếu bằng chứng từ chối URL
  cũ sau ẩn hoặc thay đổi kết quả scan. [E10](evidence/phase-04.md).
- Phase 04 — D156 sửa 6 ca trạng thái cũ trong khi đọc tệp. Đã kiểm đường nội
  bộ. Còn xác minh vòng đời URL chuyển hướng nhà cung cấp khi chưa hết hạn.
  [E10](evidence/phase-04.md).
- Phase 04 — D209 chặn đích 307 cũ trước khi trả. Còn vòng đời URL ngoài ứng
  dụng trên kho thử được duyệt. [E10](evidence/phase-04.md).

## THV2-MEDIA-002 · Ảnh hero theo slot

M09 · P0 · BLOCKED · Rủi ro vừa · Phụ thuộc THV2-AUD-003, THV2-DS-003

- Phạm vi và bằng chứng — P02, public/assets/brand và HomePage. Ảnh nguồn lớn và
  trùng hash.
- Giả thuyết — Có thể chọn sai variant. Yêu cầu — Kiểm currentSrc, đo byte font
  trước LCP để tách chi phí ảnh và chữ. Điều chỉnh một slot nếu lệch.
- Nghiệm thu — Không nhân request ảnh LCP và giữ digest bản in. Test — DPR 1/2,
  desktop và mobile.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — NOT_TESTED.
- Phase 04 — D132 tách lượt tải ảnh thư viện khỏi lần mở trang chủ. Kiểm slot
  ảnh đầu trang ở DPR 1 và 2. Còn chờ AUD-003 và đối chiếu bản in.
  [E10](evidence/phase-04.md).
- Phase 04 — D133 điều chỉnh sizes của ba ảnh chủ đề. 14 cấu hình không tải
  trùng, PDF mẫu trùng baseline cùng đường dẫn. Còn phụ thuộc AUD-003.
  [E10](evidence/phase-04.md).

## THV2-PERF-003 · Chi phí CSS

M09 · P1 · BLOCKED · Rủi ro vừa · Phụ thuộc THV2-DS-001, THV2-AUD-003

- Phạm vi và bằng chứng — P02, globals.css. Hơn nửa ký tự chưa chạm trên /.
- Giả thuyết — Style theo feature nạp chung. Yêu cầu — Đo coverage liên route,
  tách một nhóm đã xác minh.
- Nghiệm thu — CSS đầu giảm, theme và dialog không đổi ngoài duyệt. Test —
  Print, modal, dark, mobile.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — NOT_TESTED.
- Phase 04 — D212 đo 10 ô, tách thử 287 quy tắc trong lab, 8/8 cặp ảnh khớp. Còn
  AUD-003, build và các trạng thái khác. [E10](evidence/phase-04.md).
- Phase 04 — D214 kiểm thử drawer bắt lỗi 44/42 px. Bản thử sửa khớp 14 cặp ảnh,
  còn tăng tải 610 byte và chờ AUD-003. [E10](evidence/phase-04.md).
- Phase 04 — D217 xác định preload do /dossiers/new. Chỉ sửa thanh mobile, chưa
  chuyển CSS. Còn AUD-003. [E10](evidence/phase-04.md).
- Phase 04 — D218 giới hạn tối ưu D217 ở khách. Thành viên có thể tải trước CSS
  nếu tách gói. Giữ CSS chung, chờ AUD-003. [E10](evidence/phase-04.md).

## THV2-MEDIA-003 · Tải media theo nhu cầu

M09 · P1 · BLOCKED · Rủi ro vừa · Phụ thuộc THV2-AUD-003

- Phạm vi và bằng chứng — MEDIA, adaptive-video.tsx và
  certificate-pdf-viewer.tsx. Chưa biết byte trước play.
- Giả thuyết — Player hoặc viewer có thể nạp sớm. Yêu cầu — Đo chunk và trì hoãn
  một player nếu cần.
- Nghiệm thu — Listing không tải viewer không dùng, play vẫn hoạt động. Test —
  HLS fallback, audio, PDF, hủy.
- Hiệu năng — Đo byte, LCP và phản hồi theo nhóm route. An toàn — Không thêm dữ
  liệu riêng vào DOM hoặc shared cache.
- Rollback — Khôi phục component và token cũ, giữ URL và draft. Bằng chứng xác
  minh — NOT_TESTED.
- Phase 04 — D195–196 đã sửa hủy PDF và kiểm tải theo nhu cầu, fallback, audio ở
  hai viewport. Chờ AUD-003, HLS thành công và staging.
  [E10](evidence/phase-04.md).
- Phase 04 — D197 đã kiểm HLS.js với manifest hợp lệ, CSP Next và hai mẫu Nginx.
  Thay thế phần còn thiếu về manifest D195–196. Chờ AUD-003, staging và thiết
  bị. [E10](evidence/phase-04.md).

## THV2-DB-001 · Chi phí trang sâu

M10 · P1 · BLOCKED · Rủi ro cao · Phụ thuộc THV2-AUD-003

- Phạm vi và bằng chứng — TECH, public/catalog_repository.py:609. Offset có thể
  quét nhiều.
- Giả thuyết — Cardinality thay đổi theo filter. Yêu cầu — So plan trang đầu và
  sâu trước đề xuất index.
- Nghiệm thu — Có rows/buffers, p95 và thứ tự ổn định không thiếu mục. Test — Dữ
  liệu seed, sort bằng nhau, trang rỗng.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Bằng chứng xác minh — [Lab local](evidence/phase-04.md),
  staging NOT_TESTED.
- Phase 04 — D220 đo đủ 500 trang, 10000 ID đúng thứ tự. p95 API local trang 1
  và 500 là 33,840 và 78,051 ms. Chờ AUD-003 và dữ liệu staging.
  [E10](evidence/phase-04.md).

## THV2-API-001 · Query theo trang feed

M10 · P1 · BLOCKED · Rủi ro cao · Phụ thuộc THV2-AUD-003

- Phạm vi và bằng chứng — P03, community/repository.py:882. Có mẫu API 663 ms.
- Giả thuyết — Có thể chờ pool hoặc tải quan hệ. Yêu cầu — Đếm SQL và thời gian
  chờ pool theo page size.
- Nghiệm thu — Phân rã thời gian và xác định query tăng theo item nếu có. Test —
  1, 20, 100 item và tag nhiều.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Bằng chứng xác minh — [Lab local](evidence/phase-04.md),
  staging NOT_TESTED.
- Phase 04 — D221 đo 5 SQL với 1/20/50 bài qua API và 100 ở service, 10 thẻ mỗi
  bài. Còn AUD-003, tải đồng thời và ảnh. [E10](evidence/phase-04.md).

## THV2-CACHE-001 · Chống rebuild trùng

M10 · P1 · BLOCKED · Rủi ro cao · Phụ thuộc THV2-SEC-002, THV2-AUD-003

- Phạm vi và bằng chứng — C1, search/discovery_cache.py. Chưa đo lock
  contention.
- Giả thuyết — Nhiều miss đồng thời. Yêu cầu — Test lease và generation bằng
  Redis staging.
- Nghiệm thu — Không ghi generation cũ, có timeout hữu hạn và số rebuild. Test —
  Lock hết hạn, writer chậm, Redis lỗi.
- Hiệu năng — So p95 API, số request và thời gian chờ với baseline. An toàn —
  Không mở rộng grant, so trạng thái trước/sau, D06.
- Rollback — Dừng đường mới, phục hồi phiên bản tương thích, đối soát phát sinh,
  không đảo ledger. Bằng chứng xác minh — NOT_TESTED.

## THV2-INFRA-001 · Đọc năng lực VPS

M11 · P1 · BLOCKED · Rủi ro thấp · Phụ thuộc THV2-AUD-001

- Phạm vi và bằng chứng — VPS, compose.production.yaml. Chưa có CPU và RAM thực.
- Giả thuyết — Thiếu telemetry được phép. Yêu cầu — Xin export ẩn danh theo
  digest và peak.
- Nghiệm thu — Đủ 24h, phân biệt edge, origin, managed DB và queue. Test — So
  healthcheck và restart với spike.
- Hiệu năng — Không đổi runtime, ghi chi phí đo riêng. An toàn — Chỉ fixture
  hoặc export đã lọc.
- Rollback — Dừng run, cách ly kết quả sai, giữ bản chuẩn trước.
- Phase 04 — Không có dữ liệu VPS 24 giờ đã lọc hoặc quyền telemetry. Không truy
  cập production. [E10](evidence/phase-04.md).

## THV2-INFRA-002 · Đo hàng đợi

M11 · P1 · BLOCKED · Rủi ro thấp · Phụ thuộc THV2-INFRA-001

- Phạm vi và bằng chứng — S8, workers/celery_app.py. Chưa có tuổi job.
- Giả thuyết — Concurrency 2 có thể không phù hợp. Yêu cầu — Đo enqueue → start
  → finish và retry ở staging.
- Nghiệm thu — Có lag theo queue và chứng minh retry hữu hạn. Test — Worker gián
  đoạn, job trùng.
- Hiệu năng — Không đổi runtime, ghi chi phí đo riêng. An toàn — Chỉ fixture
  hoặc export đã lọc.
- Rollback — Dừng run, cách ly kết quả sai, giữ bản chuẩn trước. Chưa kiểm toàn
  bộ ma trận trên staging.
- Phase 04 — D207 đo queue celery local, retry dừng sau năm lần. Cần INFRA-001
  và số liệu staging. [E10](evidence/phase-04.md).

## THV2-INFRA-003 · Cảnh báo bão hòa

M11 · P2 · BLOCKED · Rủi ro thấp · Phụ thuộc THV2-INFRA-002

- Phạm vi và bằng chứng — VPS, infrastructure/monitoring. Chưa có ngưỡng theo
  baseline.
- Giả thuyết — Peak khác tải nền. Yêu cầu — Đề xuất cảnh báo queue age theo SLO
  đã duyệt.
- Nghiệm thu — Cảnh báo có owner và runbook, hết tải tự đóng. Test — Replay
  telemetry giả, kiểm dedupe.
- Hiệu năng — Không đổi runtime, ghi chi phí đo riêng. An toàn — Chỉ fixture
  hoặc export đã lọc.
- Rollback — Dừng run, cách ly kết quả sai, giữ bản chuẩn trước. Chưa kiểm toàn
  bộ ma trận trên staging.
- Phase 04 — D208 kiểm hai runbook và mô hình 10/10. Chờ INFRA-002, SLO và xác
  minh cảnh báo thực. [E10](evidence/phase-04.md).

## THV2-SEC-006 · Kiểm tra dependency và bí mật trong bản phát hành

M12 · P1 · IN_PROGRESS · Rủi ro vừa · Phụ thuộc THV2-AUD-002

- Phạm vi và bằng chứng — S7, .github/workflows/delivery.yml, manifest và lock
  của frontend, backend và contracts. Chưa có kết quả quét cho SHA ứng viên.
- Giả thuyết — Tool cài trên máy khác bản được đóng gói. Yêu cầu — Đối chiếu
  pin, lock và báo cáo CI đúng digest trong môi trường được phép.
- Nghiệm thu — Có danh sách phiên bản lệch và quyết định xử lý từng cảnh báo.
  Chặn release nếu còn lỗi nghiêm trọng hoặc secret. Test — So artifact với
  manifest và kiểm tra scanner bằng fixture giả trong sandbox.
- Hiệu năng — Đo thời gian CI riêng. An toàn — Không đưa giá trị phát hiện vào
  báo cáo.
- Rollback — Cách ly artifact sai, giữ bản đã xác nhận.
- Phase 04 — Đã so 41 khai báo npm với lock, đối chiếu 29 gói Python trực tiếp
  của ứng dụng và dev, bổ sung test root. D27 ghi hai lệch phiên bản cục bộ.
  Chưa quét artifact ứng viên hoặc kiểm scanner. [E10](evidence/phase-04.md).
- Phase 04 — D28 thêm `npm run check:installed` để đối chiếu phiên bản đã cài
  với lockfile. Workspace khớp 39/41, mẫu metadata dùng frontend cô lập khớp
  41/41. Còn chờ bằng chứng CI và scanner. [E10](evidence/phase-04.md).
- Phase 04 — D33 đối chiếu phiên bản tại 41 đường dẫn gói có manifest trong
  standalone Windows với lockfile. Đây là mẫu lab. Chưa có digest và kết quả
  kiểm tra bản phát hành từ CI. [E10](evidence/phase-04.md).
- Phase 04 — D61 bổ sung chế độ --standalone cho check:installed. Cả thư mục
  build và bản chạy D60 khớp 41/41 tên và phiên bản theo đường dẫn. Workspace
  vẫn lệch hai gói D28. Còn thiếu kiểm scanner và đối chiếu digest ứng viên CI.
  [E10](evidence/phase-04.md).
- Phase 04 — D62 tách mã phát hiện mẫu giả khỏi lỗi chạy Gitleaks. 16/16 test
  root có binary 8.30.1, 6/6 tình huống Bash mô phỏng. Còn Docker và báo cáo CI
  theo digest ứng viên. [E10](evidence/phase-04.md).
- Phase 04 — D63 đối chiếu khai báo package.json với lock trong cả hai chế độ.
  41/41 khai báo khớp, bản cài 39/41, standalone D60 khớp 41/41. Chưa có CI cùng
  digest. [E10](evidence/phase-04.md).
- Phase 04 — D64 kiểm tên gói và phiên bản, kể cả bí danh npm. Bản cài sạch
  41/41 trực tiếp, 813/813 mục metadata khớp. Root và Playwright cùng đạt 16/16.
  Còn CI đúng digest và Docker. [E10](evidence/phase-04.md).
- Phase 04 — D65 hai lần build wheel backend cùng hash. Khớp 21 pin runtime, 8
  dev và 532 tệp. Từ chối 9/9 bản sửa. Còn Docker, báo cáo CI theo digest và rà
  soát hai script QA đi kèm. [E10](evidence/phase-04.md).
- Phase 04 — D66 loại hai lệnh QA chỉ dùng từ nguồn khỏi wheel. 12/12 kiểm
  wheel, 638 thao tác API trùng, 1/1 pytest hợp đồng công khai trên gói mới. Còn
  Docker và CI theo digest. [E10](evidence/phase-04.md).
- Phase 04 — D67 kiểm phụ thuộc bắc cầu trong venv Windows, 112 gói runtime và
  126 khi tính dev. Xác định cảnh báo Web3, Chrome đạt 3/3 kiểm tra API trên
  wheel D66. Còn Docker và CI theo digest. [E10](evidence/phase-04.md).
- Phase 04 — D68 công cụ ngoại tuyến đối chiếu manifest và báo cáo Trivy, phân
  biệt khớp cấu hình với khớp digest. 17/17 test Node. Thiếu báo cáo JSON và
  digest thực của hai image, Docker chưa khả dụng. [E10](evidence/phase-04.md).
- Phase 04 — D69 thêm bản tóm tắt CI gắn SHA và ID cấu hình với digest sau push.
  4/4 mô phỏng, 18/18 test root và image, 19/19 cấu hình. Chưa có lần chạy thật
  hoặc quét theo digest. [E10](evidence/phase-04.md).
- Phase 04 — D70 tách quét secret mọi mức khỏi lọc HIGH,CRITICAL cho lỗ hổng.
  37/37 test Node, 7/7 mô phỏng. Còn CI thật, Docker và báo cáo đúng digest.
  [E10](evidence/phase-04.md).
- Phase 04 — D71 đóng gói lại wheel sau đồng bộ tên ràng buộc ORM với migration
  0102, kiểm wheel 12/12. Chưa có Docker Linux Engine và báo cáo CI theo digest.
  [E10](evidence/phase-04.md).
- Phase 04 — D72 quét thật hai image Linux trước và sau khi làm mới lớp Alpine.
  Backend từ 29 HIGH xuống 0, frontend 0, cả hai không có CRITICAL hay bí mật do
  Trivy phát hiện. Đã chống dùng lại lớp cũ trong Delivery. Chờ CI đúng digest
  và review. [E10](evidence/phase-04.md).
- Phase 04 — D73 đã quét lại image frontend sau sửa landmark, hai lượt trả 0.
  Kết quả local không thay thế đối chiếu registry và báo cáo CI.
  [E10](evidence/phase-04.md).
- Phase 04 — D74 frontend mới đã qua hai lượt Trivy và --summary local. Chờ báo
  cáo CI và digest ứng viên. [E10](evidence/phase-04.md).
- Phase 04 — D75 đã quét lại frontend local sau sửa logo. Còn thiếu CI gắn
  digest ứng viên. [E10](evidence/phase-04.md).
- Phase 04 — D76 đã kiểm image frontend local sau chỉnh vị trí logo. Chờ CI theo
  digest. [E10](evidence/phase-04.md).
- Phase 04 — D77 đã kiểm tra lại image frontend local sau khi cập nhật thư viện.
  Chờ CI theo digest ứng viên và đối chiếu môi trường.
  [E10](evidence/phase-04.md).
- Phase 04 — D78 kiểm tra image frontend local. Chưa có báo cáo CI theo digest
  ứng viên. [E10](evidence/phase-04.md).
- Phase 04 — D79 xác nhận Next và eslint-config-next local 16.4.3, lock 16.4.5.
  Build Docker Next 16.4.5. Chưa có CI theo digest ứng viên.
  [E10](evidence/phase-04.md).
- Phase 04 — D80 build frontend local riêng. Không dùng lại kết quả kiểm image
  D79. Thiếu CI theo digest ứng viên và đồng bộ môi trường máy phát triển.
  [E10](evidence/phase-04.md).
- Phase 04 — D81 chỉ kiểm bản dựng giao diện local. Còn thiếu kiểm tra image và
  đối chiếu báo cáo CI theo digest ứng viên. [E10](evidence/phase-04.md).
- Phase 04 — D82 dựng image frontend local, chưa xác minh theo digest ứng viên
  và CI. Không thay dependency. [E10](evidence/phase-04.md).
- Phase 04 — D83 đã đối chiếu phiên bản frontend trên máy và trong bản dựng
  local. Chưa có kết quả kiểm image và CI đúng digest ứng viên.
  [E10](evidence/phase-04.md).
- Phase 04 — D84 đối chiếu lại Next và eslint-config-next trên máy với lockfile,
  ghi image frontend cục bộ. Chưa có kết quả kiểm image và CI theo digest ứng
  viên. [E10](evidence/phase-04.md).
- Phase 04 — D85 ghi ID image frontend thử nghiệm. Không thay manifest hoặc
  lockfile. Còn thiếu kiểm image và kết quả CI đúng digest ứng viên.
  [E10](evidence/phase-04.md).
- Phase 04 — D86 kiểm phiên bản và báo cáo secret ngoại tuyến của frontend D85.
  Trivy không phát hiện bí mật trong image local. Chưa có bằng chứng CI theo
  digest ứng viên. [E10](evidence/phase-04.md).
- Phase 04 — D87 đối chiếu ID cấu hình của image frontend local với báo cáo
  Trivy secret ngoại tuyến, 0 phát hiện. Còn lệch hai gói D86 và thiếu báo cáo
  CI theo digest ứng viên. [E10](evidence/phase-04.md).
- Phase 04 — D88 đối chiếu cấu hình và quét secret ngoại tuyến image frontend
  D88b local, 0 phát hiện. Còn lệch phiên bản cục bộ D86 và thiếu báo cáo CI
  theo digest ứng viên. [E10](evidence/phase-04.md).
- Phase 04 — D94 bản cài sạch 41/41, standalone 27/27. Trivy secret và
  HIGH/CRITICAL trên hai image cục bộ không phát hiện. Wheel và giới hạn dung
  lượng đạt. Máy chính còn 2 gói lệch, chưa có CI và cặp digest ứng viên.
  [E10](evidence/phase-04.md).
- Phase 04 — D95 thay đổi mã backend sau khi dựng image D94. Không dùng kết quả
  quét D94 để nghiệm thu backend mới. [E10](evidence/phase-04.md).
- Phase 04 — D96 kiểm wheel và image backend sau D95, 153/320 MiB, Trivy không
  phát hiện secret hoặc HIGH/CRITICAL. Còn thiếu digest từ CI cùng SHA
  [E10](evidence/phase-04.md).
- Phase 04 — D97 đã đóng gói lại backend sau sửa tìm kiếm. Wheel đạt, image khớp
  4 file, Trivy không phát hiện secret hoặc HIGH/CRITICAL. Còn thiếu bằng chứng
  CI cùng SHA [E10](evidence/phase-04.md).
- Phase 04 — D98 và D99 làm thay đổi cả hai đầu ra. Wheel D99 đạt kiểm tra nội
  dung và 11 ca thay đổi. Chưa có digest image mới trên CI
  [E10](evidence/phase-04.md).
- Phase 04 — D100 đã dựng và quét lại hai image local chứa D98 và D99. Không
  phát hiện secret hay HIGH/CRITICAL, chưa có cặp digest CI cùng SHA
  [E10](evidence/phase-04.md).
- Phase 04 — D101 kiểm wheel và image backend sau sửa xác minh, không có phát
  hiện HIGH/CRITICAL hoặc secret trong lần quét local. Chờ CI và D05
  [E10](evidence/phase-04.md).
- Phase 04 — D102 đã quét lại image frontend local sau sửa giao diện xác minh.
  Chưa có cặp digest ứng viên CI và đối chiếu staging
  [E10](evidence/phase-04.md).
- Phase 04 — D104 thay image frontend D102. Trivy local không phát hiện secret
  hoặc HIGH/CRITICAL. Chưa có CI và staging cùng digest
  [E10](evidence/phase-04.md).
- Phase 04 — D106 khớp 7 tệp nguồn, ABI và bytecode chạy của CertificateRegistry
  trong lab. Gateway đạt trên Anvil 31337. Không thay kết quả CI còn thiếu
  [E10](evidence/phase-04.md).
- Phase 04 — Build frontend D107–D108 khớp nguồn ứng dụng và lock trong lab.
  Image D104 chưa bao gồm thay đổi này. Cần quét lại image, CI và digest ứng
  viên. [E10](evidence/phase-04.md).
- Phase 04 — D109 phân loại 5 cảnh báo Gitleaks của standalone D108. Giữ khóa
  sinh khi build trong lab. Chưa cấp ngoại lệ hay ký phát hành.
  [E10](evidence/phase-04.md).
- Phase 04 — D110 dựng frontend sau D107–108 từ 965 tệp đã kiểm. Trivy không báo
  secret hoặc HIGH/CRITICAL trên image frontend local. Vẫn cần CI đúng SHA và so
  digest. [E10](evidence/phase-04.md).
- Phase 04 — D111 thay bằng chứng D101 cho backend. DB mới báo 3 HIGH cùng CVE ở
  D101. Dựng lại với bước cập nhật Alpine sẵn có, D111 đạt hai lượt Trivy và
  smoke cùng D110. Chờ CI cùng SHA và đối chiếu digest.
  [E10](evidence/phase-04.md).
- Phase 04 — D117 đạt hai lượt quét mỗi image với DB 21/12 sau D115, còn CI đúng
  SHA và đối chiếu digest. [E10](evidence/phase-04.md).
- Phase 04 — D120 kiểm hai digest, quét offline và smoke liên dịch vụ đạt. Cần
  CI đúng SHA, so digest registry và review phát hành.
  [E10](evidence/phase-04.md).
- Phase 04 — D121 chạy ca Anvil còn thiếu và mở rộng kiểm tra phiên bản sau thu
  hồi. ABI hiện tại khớp artifact local, bản lưu releases/local cũ hơn. Chưa
  chứng minh registry của môi trường phát hành. [E10](evidence/phase-04.md).
- Phase 04 — D134 bổ sung đối chiếu tệp Sharp theo nền tảng. Đã phát hiện hai
  DLL thiếu dù khớp 27/27 phiên bản. Chờ gói CI, SHA, digest và báo cáo quét
  cùng ứng viên. [E10](evidence/phase-04.md).
- Phase 04 — D135 Alpine x64 local khớp 28/28 gói, bộ nạp và 2 tệp nhị phân.
  Chrome đạt 14 cấu hình. Chưa có SHA và báo cáo quét theo digest CI.
  [E10](evidence/phase-04.md).
- Phase 04 — D136 vá semver 6.3.2 và 7.8.6 trong lock frontend. Trivy local từ 2
  MEDIUM về 0, quét bí mật đạt. Còn thiếu báo cáo CI đúng SHA và digest ứng viên
  FE/BE. [E10](evidence/phase-04.md).
- Phase 04 — D137 được duyệt local. PyJWT 2.15.0, 85 ca xác thực và phân quyền
  đạt. Backend local không còn hai cảnh báo MEDIUM. Cần bằng chứng độc lập theo
  digest CI. [E10](evidence/phase-04.md).
- Phase 04 — D138 thêm --pair kiểm hai báo cáo CI cùng SHA với hai manifest độc
  lập. Fixture đạt, chưa có artifact ứng viên thật. [E10](evidence/phase-04.md).
- Phase 04 — D142 kiểm cấu trúc config và layer trong manifest, 4/4 archive
  local tương thích. Chờ bằng chứng CI cùng SHA và digest.
  [E10](evidence/phase-04.md).
- Phase 04 — D157 đối chiếu kích thước blob cùng digest, bộ test CLI và cấu hình
  đạt. Chưa có bằng chứng CI cho SHA và digest ứng viên.
  [E10](evidence/phase-04.md).
- Phase 04 — D161 kiểm kích thước blob dùng chung giữa hai image. Vẫn thiếu CI
  đúng SHA và digest. [E10](evidence/phase-04.md).
- Phase 04 — D170–172. CLI kiểm byte theo digest, bộ test root 69/69. Frontend
  hiện tại còn 1 Critical và 8 High. Lab không còn High/Critical, còn Moderate.
  Chờ D06 và CI đúng SHA, digest. [E10](evidence/phase-04.md).
- Phase 04 — D173–174 thay thế mốc D172. Đã áp dụng local. npm audit tổng và
  runtime đều 0. Còn kiểm tra image, secret và CI đúng SHA, digest.
  [E10](evidence/phase-04.md).
- Phase 04 — D175–176 kiểm byte 2 image linux/amd64 và Trivy local. Không có
  secret, HIGH hoặc CRITICAL. Theo dõi Pillow MEDIUM. Chưa có CI đúng SHA/digest
  ứng viên. [E10](evidence/phase-04.md).
- Phase 04 — D186 thay đổi source backend. Digest image backend D176 chỉ còn là
  bằng chứng lịch sử. Cần build, quét CI theo SHA và digest ứng viên.
  [E10](evidence/phase-04.md).
- Phase 04 — D197 kiểm scanner 8.30.1 và 10 tệp sửa. Cần CI và quét lại digest
  frontend sau thay đổi CSP, backend sau D186. [E10](evidence/phase-04.md).
- Phase 04 — D198 đã dựng và quét lại cả hai image, khớp 21 pin backend và 28
  manifest frontend. Còn Pillow MEDIUM, CI và digest ứng viên.
  [E10](evidence/phase-04.md).
- Phase 04 — D203 kiểm phụ thuộc qrcode và hai cách xuất PNG. Chưa miễn cảnh báo
  Pillow, còn CI đúng SHA. [E10](evidence/phase-04.md).
- Phase 04 — D210 dựng backend sau D209 và quét hai archive với DB 29/12. Còn
  Pillow MEDIUM và CI trên SHA sạch. [E10](evidence/phase-04.md).
- Phase 04 — D216 kiểm 12/12 ca xử lý ảnh trong backend D210. Còn Pillow và CI.
  D217 cần dựng lại frontend theo SHA ứng viên. [E10](evidence/phase-04.md).
- Phase 04 — D219 dựng và quét thành công frontend sau D218. Còn CI, DB mới và
  Pillow backend. [E10](evidence/phase-04.md).
- Phase 04 — D223 kiểm tập tệp dự kiến commit và scanner bằng fixture. Thiếu CI
  trên commit, còn Pillow và quét image ứng viên. [E10](evidence/phase-04.md).
- Phase 04 — D224 · Đã vá ws và js-yaml theo phê duyệt. Audit local không còn HIGH/CRITICAL. Chờ CI và quét image. [E10](evidence/phase-04.md).


## THV2-SEC-007 · Xác nhận giới hạn truy cập và lọc log

M12 · P1 · BLOCKED · Rủi ro vừa · Phụ thuộc THV2-AUD-002, THV2-INFRA-001

- Phạm vi và bằng chứng — S7, infrastructure/nginx/production.conf.template và
  backend/app/main.py. Chưa biết cấu hình hiệu lực và dạng log khi lỗi.
- Giả thuyết — Host và container có thể dùng giới hạn khác nhau. Yêu cầu — So
  cấu hình đã lọc, kiểm tra phản hồi và log bằng fixture local.
- Nghiệm thu — Quy tắc theo location được ghi rõ, 429 có cách thử lại và log đối
  chiếu được bằng mã sự kiện, không có nội dung riêng. Test — Mô phỏng 429 và
  5xx, kiểm log theo dữ liệu giả, không tạo tải trên production.
- Hiệu năng — So độ trễ khi có và không ghi log. An toàn — Không đưa header
  phiên hoặc stack vào bằng chứng.
- Rollback — Dừng fixture, giữ nguyên cấu hình đang chạy. Bằng chứng xác minh —
  NOT_TESTED.
- Phase 04 — D186 đã kiểm log ứng dụng local và hai mẫu Nginx. Thiếu cấu hình
  hiệu lực, log proxy đã lọc và INFRA-001. [E10](evidence/phase-04.md).
- Phase 04 — D199 đã xác nhận proxy 429, Retry-After và 36/36 mã khớp log ở hai
  mẫu. Chờ INFRA-001, parser và log thực đã lọc. [E10](evidence/phase-04.md).
- Phase 04 — D204 kiểm 76 dòng access log. D205 tái hiện error log chứa dữ liệu
  khi 502. Còn INFRA-001. [E10](evidence/phase-04.md).
- Phase 04 — D205 đã duyệt và sửa local. Hai ca 502 có ID trong access log,
  không còn dấu thử ở stderr. Chờ INFRA-001 và Ops. [E10](evidence/phase-04.md).
- Phase 04 — D206 đã kiểm tỷ lệ 5xx toàn proxy trên hai mẫu. Còn INFRA-001 và
  kiểm tín hiệu API độc lập. [E10](evidence/phase-04.md).

## THV2-QA-001 · Hồi quy theo quyền

M13 · P1 · BLOCKED · Rủi ro cao · Phụ thuộc THV2-SEC-006, THV2-SEC-007,
THV2-UI-001, THV2-UI-002, THV2-UI-003, THV2-UI-004, THV2-UI-006, THV2-UI-007,
THV2-UI-008, THV2-UI-010, THV2-UI-011, THV2-UI-014, THV2-UI-015, THV2-UI-017,
THV2-UI-019, THV2-UI-020, THV2-UI-021, THV2-UI-022, THV2-UI-023, THV2-UI-024,
THV2-MOB-002, THV2-PERF-001, THV2-PERF-002, THV2-MEDIA-002, THV2-PERF-003,
THV2-MEDIA-003, THV2-DB-001, THV2-API-001, THV2-CACHE-001, THV2-INFRA-002

- Phạm vi và bằng chứng — ROLE, frontend/e2e. 71 trang chưa thấy goto literal.
- Giả thuyết — Spec điều hướng gián tiếp. Yêu cầu — Gắn route vào kết quả thực
  thi và kiểm app với API staging.
- Nghiệm thu — Mỗi trang và quyền liên quan có verdict hoặc N/A duyệt. Test —
  Mock serial, staging isolated, viewport matrix.
- Hiệu năng — Không đổi runtime, ghi chi phí đo riêng. An toàn — Chỉ fixture
  hoặc export đã lọc.
- Rollback — Dừng run, cách ly kết quả sai, giữ bản chuẩn trước. Chưa kiểm toàn
  bộ ma trận trên staging.
- Phase 04 — D122 đối chiếu sáu vai trò với mock, cấu hình mặc định và D120 đạt
  6/6 mỗi lượt. Webpack tối ưu vượt ngưỡng ở bốn vai trò. Còn phụ thuộc, kiểm
  API staging và ma trận toàn tuyến. [E10](evidence/phase-04.md).
- Phase 04 — D123 thêm số liệu JS vào ma trận. Không giữ hai cấu hình Webpack
  thử nghiệm do còn vượt 32. [E10](evidence/phase-04.md).
- Phase 04 — D124 ba ca lưu và quay lại đạt. Webpack còn vượt 32 ở cả sáu vai
  trò. Turbopack đạt 8/9, trang khách 34/32. [E10](evidence/phase-04.md).
- Phase 04 — D125 giới hạn tải trước ở trang chủ. Turbopack Chrome đạt 26/26,
  khách 28/32. Chưa đủ phụ thuộc M13. [E10](evidence/phase-04.md).
- Phase 04 — D126 đã sửa vai trò trợ năng khi chờ hồ sơ. Chrome desktop 10/10,
  mobile 4/4, còn phụ thuộc M13. [E10](evidence/phase-04.md).
- Phase 04 — D127–128 giảm mã khung trang và tải trước. Turbopack đạt 25 ca, bỏ
  qua 5 ca chỉ dành cho desktop trên mobile. Webpack 12/14, reviewer và
  super-admin 33/32. [E10](evidence/phase-04.md).
- Phase 04 — D129 thử nghiệm Webpack 5/6 chưa đạt, không áp dụng. Giữ kết quả
  D127–128 cho mã hiện tại. [E10](evidence/phase-04.md).
- Phase 04 — D130 theo dõi số phản hồi tại h1, D131 thử nghiệm Webpack đạt 6/6
  trên bản sao D128. Turbopack đạt 27 ca, bỏ qua 5 trên mobile. Webpack trước
  sửa thanh dưới đạt 11/14, ba ca vượt 32 khi API phản hồi sớm.
  [E10](evidence/phase-04.md).
- Phase 04 — D132 bổ sung kiểm tra yêu cầu ảnh trước khi cuộn, tải thật và phục
  hồi lỗi. Chưa đủ điều kiện M13. [E10](evidence/phase-04.md).
- Phase 04 — D133 kiểm tra bằng Chrome số lần tải và bề rộng ảnh đầu trang ở
  1440×900 DPR 2. Còn chờ các điều kiện M13. [E10](evidence/phase-04.md).
- Phase 04 — D143 áp dụng D131 đã duyệt local. Ma trận Webpack 6/6, đo lặp còn
  1/40 vượt 32. Chưa đủ các phụ thuộc hoặc staging. [E10](evidence/phase-04.md).
- Phase 04 — D144 thêm phân nhóm tài nguyên ở h1. Ma trận 6/6, mốc muộn 35 tài
  nguyên trong 30 lượt. Còn phụ thuộc M13 và D05. [E10](evidence/phase-04.md).
- Phase 04 — D177, 1610 ca backend đạt trong lượt chính, 7 ca tích hợp đạt
  riêng. Đã sửa mock 401 sau đăng nhập. E2E dev còn timeout và thiếu staging,
  chưa đủ ký hồi quy. [E10](evidence/phase-04.md).
- Phase 04 — D178 bổ sung đường tên người dùng cho voucher, 10/10 Chrome
  standalone. Giữ kiểm email trên dev và cổng D05. [E10](evidence/phase-04.md).
- Phase 04 — D179 kiểm đăng xuất sau đăng nhập bằng tên người dùng và Firebase
  giả. Standalone 10/10, còn điều tra timeout dev, thiếu staging.
  [E10](evidence/phase-04.md).
- Phase 04 — D180 kiểm POST và URL song song, nhận ưu đãi đúng một lần. Dev
  Turbopack tắt trace đạt 25, bỏ qua 1 theo viewport. Standalone đạt 10/10. Chưa
  có kết quả tương đương trên Webpack mặc định. [E10](evidence/phase-04.md).
- Phase 04 — D181 đã kiểm thêm chat và soạn bài trên standalone. Không thay
  nghiệm thu thiết bị thật. [E10](evidence/phase-04.md).
- Phase 04 — D182 kiểm hồi quy PWA và đổi chủ nháp. D183 ghi nhận chuyển trang
  cạnh tranh khi đăng xuất. [E10](evidence/phase-04.md).
- Phase 04 — D184 kiểm phiên 14/14. D185 Webpack giữ trace đạt 25 ca áp dụng sau
  tách thư mục. Còn D183 và các phụ thuộc M13. [E10](evidence/phase-04.md).
- Phase 04 — D187 Webpack chưa tải trước đạt 24/25 ca áp dụng, còn timeout
  username mobile. Giữ riêng D183 và D185. [E10](evidence/phase-04.md).
- Phase 04 — D191 xác nhận chậm mở workspace lạnh trên mobile. D192 Chrome hồ sơ
  đạt 4/4. Cần CI và các phụ thuộc. [E10](evidence/phase-04.md).
- Phase 04 — D195–196 kiểm 12 ca bằng và 4 lượt media trên Chrome local. Còn ma
  trận phụ thuộc, thiết bị và CI. [E10](evidence/phase-04.md).
- Phase 04 — D197 kiểm lại HLS và dự phòng 4/4, lịch sử bằng 12/12, Nginx local
  2/2. Giữ cổng release. [E10](evidence/phase-04.md).
- Phase 04 — D202 chặn PASS khi pytest bỏ qua hoặc chạy sai ca. Ba mô phỏng đạt
  tại local, còn phụ thuộc và ma trận quyền. [E10](evidence/phase-04.md).
- Phase 04 — D207 kiểm phát lại sau lỗi PDF, một bằng và một audit. Còn ma trận
  và phụ thuộc. [E10](evidence/phase-04.md).
- Phase 04 — D211 bổ sung hồi quy người nộp hồ sơ trên desktop và mobile. Còn
  phụ thuộc và ma trận đầy đủ. [E10](evidence/phase-04.md).
- Phase 04 — D222–223 đạt 1636 ca backend kể cả PostgreSQL và Anvil, Vitest
  1497, 66 ca Chrome và 3 bài theo vai trò. Còn dependency và staging.
  [E10](evidence/phase-04.md).

## THV2-QA-002 · Diễn tập phục hồi

M13 · P0 · BLOCKED · Rủi ro cao · Phụ thuộc THV2-INFRA-002, THV2-SEC-003

- Phạm vi và bằng chứng — S8, docs/runbooks/backup-and-restore.md. Chưa có
  restore drill đợt này.
- Giả thuyết — Không thể suy ra từ backup. Yêu cầu — Restore bản sao và rollback
  image staging.
- Nghiệm thu — RTO/RPO đạt duyệt và ledger, proof khớp. Test — So count, digest,
  journal và schema cũ.
- Hiệu năng — Không đổi runtime, ghi chi phí đo riêng. An toàn — Chỉ fixture
  hoặc export đã lọc.
- Rollback — Dừng run, cách ly kết quả sai, giữ bản chuẩn trước. Chưa kiểm toàn
  bộ ma trận trên staging.
- Phase 04 — D190 phục hồi và đối chiếu bốn bảng PostgreSQL local. Chờ
  INFRA-002, SEC-003 và diễn tập staging độc lập. [E10](evidence/phase-04.md).
- Phase 04 — D200 đã phục hồi logic 212 bảng, đối chiếu bốn bảng ví với image
  mới/cũ/mới. D176 thiếu CSP D197. Còn proof, staging, INFRA-002 và SEC-003.
  [E10](evidence/phase-04.md).
- Phase 04 — D201 đã đối chiếu chín bảng, ba cách xác minh và phát hiện sai
  metadata trên clone. Chờ INFRA-002 và staging. [E10](evidence/phase-04.md).

## THV2-QA-003 · Review độc lập

M13 · P0 · BLOCKED · Rủi ro cao · Phụ thuộc THV2-QA-001, THV2-QA-002

- Phạm vi và bằng chứng — RELEASE, .github/workflows/delivery.yml. Chưa có
  verdict theo digest.
- Giả thuyết — CI không thay thế duyệt nghiệp vụ. Yêu cầu — Reviewer độc lập đối
  chiếu bằng chứng và ký quyết định.
- Nghiệm thu — Không còn P0, regression chưa duyệt hoặc check thiếu bắt buộc.
  Test — Truy ngược artefact tới commit và rehearsal.
- Hiệu năng — Không đổi runtime, ghi chi phí đo riêng. An toàn — Chỉ fixture
  hoặc export đã lọc.
- Rollback — Dừng run, cách ly kết quả sai, giữ bản chuẩn trước. Chưa kiểm toàn
  bộ ma trận trên staging.
