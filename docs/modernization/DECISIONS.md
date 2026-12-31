# Nhật ký quyết định

Ngày ghi nhận theo Asia/Bangkok. Ràng buộc do người dùng đặt áp dụng ngay. Đề
xuất của agent chỉ được chuyển sang đã duyệt khi có người duyệt, ngày, phạm vi
và bằng chứng. Khi thay đổi, thêm bản ghi dẫn tới ID được thay thế, giữ nguyên
lịch sử.

## D01 · Phạm vi sản phẩm và hạ tầng

- Ngày — 2026-12-12. Trạng thái — RÀNG BUỘC NGƯỜI DÙNG.
- Bối cảnh — Nâng cấp toàn nền tảng đang vận hành.
- Quyết định — Ưu tiên Full UI/UX Redesign và Performance Engineering. Giữ nhận
  diện đỏ – vàng, VPS, nghiệp vụ, dữ liệu, tính toàn vẹn và phân quyền. Không
  tích hợp FANOS, không dùng Cloudflare.
- Phương án khác — Chỉ sửa trang chủ, chuyển host hoặc viết lại toàn bộ đều
  ngoài phạm vi.
- Lý do — Bảo toàn giá trị sản phẩm và tính liên tục của dịch vụ.
- Hệ quả — Giữ URL, API, schema và stack hiện hành. Đo trước và sau từng thay
  đổi.
- Phê duyệt — Thay đổi ràng buộc cần chỉ thị mới của người dùng. Dependency,
  dịch vụ trả phí và hạ tầng mới cần lý do và phê duyệt.

## D02 · Giới hạn truy cập

- Ngày — 2026-12-12. Trạng thái — CHỈ ÁP DỤNG PHASE 01.
- Bối cảnh — Cần benchmark trang công khai và đối chiếu source.
- Quyết định — Người dùng cho phép Chrome ẩn danh đo trang công khai THV theo
  chế độ chỉ đọc trong Phase 01. FANOS chỉ tham khảo công khai.
- Phương án khác — Chỉ đo local nếu không có quyền.
- Lý do — Tách kết quả web public khỏi source và dữ liệu tài khoản.
- Hệ quả — Không suy ra quyền truy cập VPS, tài khoản, ghi dữ liệu hay quyền đo
  mới.
- Phê duyệt — Xin phép riêng trước lần truy cập production khác.

## D03 · Xác nhận nguồn và revision

- Ngày — 13/12/2026 · APPROVED cho Phase 04. Người dùng trả lời “Xác nhận dùng
  workspace hiện tại”.
- Bối cảnh — Origin phuongdao03/TMI_blockchain_project khác tên THV trong brief.
- Quyết định — Giữ origin và nhánh modernization/thv-2.0 tại
  `dba9011ae2c26cb147f25e7df9208209336b85b8` cùng thay đổi local hiện có. SHA
  production UNKNOWN.
- Phương án khác — Chờ đối chiếu repo khác. Lý do chọn workspace này — Chủ repo
  xác nhận đúng phạm vi và giữ nguyên công việc đang có.
- Hệ quả — THV2-AUD-001 đạt đối chiếu Git local theo
  [E10](evidence/phase-04.md). Không suy ra SHA production, quyền triển khai
  hoặc quyền sửa nghiệp vụ nhạy cảm.
- Phê duyệt — Chỉ áp dụng nguồn local Phase 04. D04 và D06 vẫn có hiệu lực.

## D04 · Design System 2.0 · APPROVED

- Ngày đề xuất — 12/12/2026. Người dùng phê duyệt ngày 13/12/2026 (Asia/Bangkok)
  trong phiên Phase 03. Phiên bản tài liệu **2.0.0** là mốc đầu tiên cho thiết
  kế 2.0.
- Bối cảnh — D09 tạo pilot riêng, D10 giữ màu và nghiệp vụ, D11 khôi phục bố cục
  biên tập. Bản duyệt bao gồm các chỉnh sửa sau D11 về bằng xác lập, Hồ sơ và
  chữ.
- Xác nhận trực tiếp của người dùng

  > Tôi phê duyệt Design System 2.0 và định hướng thiết kế của các màn hình mẫu
  > hiện tại.

- Quyết định — Áp dụng [Design System](design/DESIGN_SYSTEM.md),
  [IA](design/INFORMATION_ARCHITECTURE.md),
  [component](design/COMPONENT_SPEC.md) và [mobile](design/MOBILE_GUIDELINES.md)
  làm chuẩn chung cho toàn bộ chương trình. Giữ bố cục biên tập, nhận diện đỏ –
  vàng và theme sáng/tối của dự án. Newsreader cho thương hiệu và tiêu đề nội
  dung. Segoe UI Variable Text, Segoe UI rồi sans hệ thống cho văn bản, biểu
  mẫu, Hồ sơ và tiền. Giữ mục Hồ sơ, tiêu đề Hồ sơ của tôi và quyền xem bằng
  theo từng tác phẩm.
- Phương án khác — Loại phương án chỉ đổi khoảng cách trên trang cũ (D10) và
  bảng màu độc lập của mẫu D09. Không dùng ảnh D09 làm chuẩn hồi quy.
- Lý do — Giữ khác biệt thị giác của mẫu đã duyệt, độ dễ đọc tiếng Việt và tính
  liên tục của nghiệp vụ, điều hướng và quyền truy cập.
- Hệ quả — Mỗi milestone phải đối chiếu D04. Khi tích hợp, thay dữ liệu minh họa
  bằng dữ liệu đúng quyền của ứng dụng, giữ URL, API và hành vi. Không đưa mã
  bằng, số dư hoặc bản nháp minh họa vào hệ thống thật.
- Phê duyệt — D04 đã đạt về thiết kế. Không cần duyệt lại cùng định hướng cho
  từng màn hình. Các kiểm tra kỹ thuật, D03, D05–D07 và quyền triển khai vẫn độc
  lập. Không suy ra từng thiết bị hay từng nghiệp vụ đã được nghiệm thu.

### Phiên bản và bằng chứng phê duyệt

- Branch `modernization/thv-2.0`. Commit nền Git tại thời điểm duyệt
  `dba9011ae2c26cb147f25e7df9208209336b85b8`. Pilot nằm trong working tree, chưa
  có commit chứa trọn bản duyệt. SHA production chưa xác minh. Khi có commit
  chứa pilot, đối chiếu E09 rồi bổ sung SHA ở đây, giữ nguyên mốc nền.
- [E09 · Danh sách SHA-256](evidence/design-2.0.0.sha256) định danh bản local.
  SHA-256 của 17 dòng nguồn và tài nguyên đầu tiên, UTF-8, LF kể cả dòng cuối,
  là `9954c248feb336cfda38bbca8a18ba13e25fdb21edad32744bff9b936e47494c`. Đã đối
  chiếu từng tệp với bản chạy local. Các dòng tiếp theo định danh hai tệp test,
  kết quả đo và ảnh cục bộ. Đây là đối chiếu nội dung, không phải Git SHA.
- [E08 · Phase 03](evidence/phase-03.md) ghi 8/8 Chrome E2E và 220 tổ hợp
  responsive của bản cuối. Ảnh font-\* ở 390 và 1440 px là ảnh sáng của trang
  chủ, tác phẩm, hồ sơ, biểu mẫu và ví. Bằng chứng D09/D10 và ảnh trước đổi font
  chỉ dùng để truy lịch sử. Không dùng benchmark cũ ký ngân sách mới.
- [Nguồn pilot](../../frontend/src/components/preview/heritage/pilot.tsx) và
  [kiểm thử](../../frontend/e2e/heritage-pilot.spec.ts) bao phủ các luồng mẫu.
  Mười màn hình gồm home, works, detail, community, saved, profile, workspace,
  form, wallet và review. Đối chiếu các giới hạn trong E08 trước khi nhân rộng.

### Kiểm soát thay đổi nền tảng

Giữ nguyên D04. Nếu phát hiện vấn đề về màu, chữ, điều hướng, bố cục, thành phần
dùng chung hoặc hành vi cốt lõi, lập quyết định mới dẫn về D04 **trước khi thay
đổi**. Ghi vấn đề, lý do và bằng chứng, tác động lên màn hình, vai trò, trợ năng
và hiệu năng, phương án giữ nguyên, đề xuất kèm mẫu có phạm vi hẹp, cách kiểm
thử và hoàn tác. Chờ người dùng chấp thuận thay đổi định hướng trước khi áp dụng
diện rộng. Ghi phiên bản mới, người duyệt, ngày, commit và bằng chứng, giữ lại
hồ sơ 2.0.0. Trong lúc chờ, các phần độc lập vẫn theo D04.

## D05 · Phương pháp đo

- Ngày — 2026-12-12. Trạng thái — ĐỀ XUẤT, CHỜ DUYỆT.
- Bối cảnh — Lab n=1 cho từng điều kiện, thiếu field p75 và dữ liệu server.
- Quyết định — Đề nghị lặp trên staging cùng digest theo
  [ngân sách](engineering/PERFORMANCE_BUDGET.md), xin telemetry tối thiểu đã
  lọc.
- Phương án khác — Giữ lab quan sát và để chỉ số thiếu ở NOT_TESTED.
- Lý do — Tách ảnh hưởng của mạng, cache và bản build.
- Hệ quả — Chưa xác lập SLA bằng dữ liệu một lần đo.
- Phê duyệt — QA và Platform xác nhận profile, ngưỡng, dữ liệu giả và quyền đọc
  trước khi chạy.

## D06 · Cổng rủi ro cao

- Ngày — 2026-12-12. Trạng thái — RÀNG BUỘC REPOSITORY.
- Bối cảnh — Thay đổi sai có thể ảnh hưởng quyền, tính toàn vẹn hoặc tài chính.
- Quyết định — Lập kế hoạch riêng và xin duyệt trước khi đổi auth, thanh toán,
  webhook, ví, sổ cái, rút tiền, quyết định thẩm định, migration, smart contract
  hoặc cấu hình production.
- Phương án khác — Giới hạn ở kiểm tra tĩnh và fixture cô lập trước duyệt.
- Lý do — Cần kiểm soát tác động và khả năng phục hồi.
- Hệ quả — Dừng phần phụ thuộc khi phát hiện P0, lưu bằng chứng đã lọc và kiểm
  thử hồi quy trước khi mở lại.
- Phê duyệt — Người có thẩm quyền duyệt theo từng phạm vi. Phát hành cần lệnh
  riêng.

## D07 · Thứ tự các mốc

- Ngày — 2026-12-12. Trạng thái — ĐỀ XUẤT.
- Bối cảnh — M12 có các bất biến mà UI, media và giao dịch phụ thuộc.
- Quyết định — Đề xuất kiểm tra từ M00, đưa M08–11 vào từng lát công việc khi đủ
  điều kiện.
- Phương án khác — Làm tuần tự theo số milestone.
- Lý do — Phát hiện sai quyền và hồi quy hiệu năng sớm.
- Hệ quả — Ưu tiên theo dependency trong TASKS. Không dùng thứ tự số để bỏ gate.
- Phê duyệt — Technical Lead và chủ sản phẩm xác nhận kế hoạch trước triển khai.

## D08 · Hồ sơ điều phối

- Ngày — 2026-12-13. Trạng thái — ÁP DỤNG CHO TÀI LIỆU PHASE 02.
- Bối cảnh — Phase 01 đã tạo 20 tệp phẳng và 52 task.
- Quyết định — Theo yêu cầu Phase 02, giữ bốn tệp điều phối và một bản chính cho
  từng tài liệu chuyên môn. Chuẩn hóa mã THV2. Hai task S7 bổ sung là đề xuất
  của agent.
- Phương án khác — Giữ cấu trúc phẳng và tạo tệp liên kết.
- Lý do — Hạn chế tài liệu trùng và giúp truy ngược bằng chứng.
- Hệ quả — Cập nhật liên kết tương đối và số lượng task khi trạng thái thay đổi.
- Phê duyệt — Không có phê duyệt thiết kế, thay đổi source hoặc phát hành từ
  quyết định này.

## D09 · Ranh giới pilot Phase 03

- Ngày — 2026-12-13. Trạng thái ban đầu — Đề xuất, đã được D04 phê duyệt với
  điều chỉnh D11. Phạm vi làm pilot do người dùng yêu cầu.
- Bối cảnh — Cần trải nghiệm chạy được trước khi duyệt D04. Tên origin và
  revision production vẫn chưa đối chiếu.
- Quyết định — Tạo nhánh modernization/thv-2.0 tại HEAD local hiện hữu và dùng
  nhánh development của /ui-preview. Dựng mẫu M01 độc lập trong phạm vi
  Phase 03. Giữ nguyên màn hình và quyền thật, không đóng D03.
- Phương án khác — Thay trực tiếp trang chủ, workspace và ví hoặc tạo ứng dụng
  ngoài repository. Cả hai làm khó việc đối chiếu hệ thống hiện hữu.
- Lý do — Dùng lại Next.js App Router, ảnh tối ưu, Newsreader, ThemeToggle và
  Button. Cô lập media minh họa và sessionStorage theo tab, không gọi API ghi.
- Hệ quả — Bản mẫu chỉ minh họa tương tác. Không có upload máy chủ, thanh toán,
  phán quyết hoặc quyền thật. Quay lại giao diện cũ bằng URL gốc không có pilot.
  Chưa xác minh production bundle.
- Phê duyệt — D04 đã xác nhận hướng thiết kế sau D11. Cần D03, D05 và D06 theo
  phạm vi trước khi thay đổi nghiệp vụ hoặc triển khai diện rộng.

## D10 · Giữ màu và chức năng hiện hành (cách triển khai đã được D11 thay thế)

- Ngày — 13/12/2026. Trạng thái — Ràng buộc do người dùng xác định.
- Bối cảnh — D09 dùng màu và chức năng mô phỏng riêng.
- Quyết định — Giữ màu của từng theme, menu, hành động, đường dẫn, dữ liệu,
  trạng thái và phân quyền của ứng dụng. Thay thế phần mô phỏng của D09.
- Phương án khác — Duy trì giao diện song song và đồng bộ thủ công.
- Lý do — Dùng chung component và route tránh lệch chức năng theo vai trò.
- Hệ quả — Mẫu chỉ thử khoảng cách bố cục. Phải kiểm tra cả hai theme và cùng
  phiên đăng nhập khi đối chiếu. Không dùng benchmark cũ cho bản này.
- Phê duyệt — Bố cục được chốt theo D11 và D04. Thay màu hay chức năng cần yêu
  cầu mới.

## D11 · Bố cục pilot đầu tiên và màu của ứng dụng hiện hành

- Ngày — 13/12/2026. Trạng thái — Người dùng làm rõ yêu cầu. Xem bản duyệt cuối
  tại D04.
- Bối cảnh — Cách chuyển thẳng về ứng dụng trong D10 làm mất bố cục mới.
- Quyết định — Khôi phục mẫu D09, lấy màu từ theme hiện hành theo D10. Giữ chức
  năng, dữ liệu và kiểm tra quyền của các trang gốc.
- Phương án khác — Chỉ thu hẹp khoảng cách trên trang gốc như D10.
- Lý do — Người dùng muốn thấy lại kiểu chữ, ảnh và bố cục đầu tiên.
- Hệ quả — Pilot có tương tác minh họa và liên kết riêng sang chức năng thật.
  Đây là lựa chọn triển khai của agent. Chưa tích hợp hết nghiệp vụ vào mẫu.
- Phê duyệt — D04 đã duyệt bố cục. Vẫn áp dụng cổng kỹ thuật theo từng task.

## D12 · Tra cứu theo lần gửi · 13/12/2026

- Trạng thái — Đã áp dụng local trong THV2-UI-003, đang kiểm chứng hiệu năng.
- Bối cảnh — Đổi loại mã có thể gửi lại giá trị trước đó. Lỗi tải lịch sử dễ bị
  hiểu là chưa có phiên bản.
- Quyết định — Tách giá trị đang nhập khỏi truy vấn đã gửi. Khi đổi loại, bỏ kết
  quả cũ. Cho thử lại lịch sử độc lập.
- Phương án khác — Tự tra khi đổi loại và hiển thị lịch sử rỗng khi tải lỗi.
- Lý do — Tránh gửi sai định danh và giữ kết luận xác minh khi một nguồn phụ
  lỗi.
- Hệ quả — Thêm trạng thái giao diện và ca hồi quy trong
  [E10](evidence/phase-04.md). Giữ URL, API, quyền công bố và D04.
- Phê duyệt — Lựa chọn kỹ thuật của agent trong phạm vi Phase 04. Mọi thay đổi
  quy tắc xác minh vẫn qua D06.

## D13 · Kiểm tra tham số danh mục · 13/12/2026

- Bối cảnh — SEC-005 cần kiểm tra binding sort, nhưng lab chưa có Redis.
- Quyết định — Dùng ứng dụng FastAPI và router thật trong test, thay riêng dịch
  vụ danh mục và giới hạn tần suất bằng fixture cục bộ.
- Phương án khác — Chỉ gọi service trực tiếp hoặc chờ staging.
- Lý do — Đi qua bước kiểm tra tham số HTTP và ghi nhận có gọi danh mục hay
  không.
- Hệ quả — Không suy ra trạng thái Redis, p95 hoặc quyền trên staging từ ca này.
- Trạng thái — Đã áp dụng trong test [E10](evidence/phase-04.md).
- Phê duyệt — Trong phạm vi kiểm thử local. D06 còn hiệu lực với thay đổi hành
  vi.

## D14 · Ảnh và lịch sử bằng · 13/12/2026

- Bối cảnh — Profile Chrome trên bằng mẫu cho thấy trống đồng là phần tử LCP. Ở
  390 px ảnh hiển thị 320 px. Truy vấn lịch sử bị tắt khi thiếu số bằng nhưng
  giao diện vẫn báo đang tải.
- Quyết định — Khai báo kích thước theo breakpoint sẵn có, tải ảnh khi kết quả
  tra cứu được hiển thị. Giữ cách tải mặc định của bằng lịch sử. Hiển thị lịch
  sử khi có định danh cho truy vấn theo D12.
- Phương án khác — Tải ảnh từ đầu mọi trang và luôn hiển thị khung lịch sử.
- Lý do — Tránh tải ảnh trước khi biết có bằng, tránh trạng thái chờ vô hạn.
- Hệ quả — Không thay file ảnh, font, màu, QR, nội dung bằng, API hoặc quyền.
  Cần so sánh dịch chuyển và LCP từng viewport.
- Trạng thái — Đang kiểm chứng local, xem [E10](evidence/phase-04.md).
- Phê duyệt — Quyết định kỹ thuật trong D04. D05 chưa được duyệt.

## D15 · Khoảng cuộn khi dùng Tab · 13/12/2026

- Bối cảnh — Trên trang công khai, phần đệm cuối trang cho phép cuộn thủ công,
  nhưng khi dùng Tab một số liên kết nằm phía sau thanh điều hướng cố định.
- Quyết định — Chỉ trên viewport di động có thanh điều hướng trong public-shell,
  dùng scroll-padding-bottom ở phần tử cuộn gốc, tính inset hiện có một lần và
  cộng 0,75 rem cho vòng focus.
- Phương án khác — Tự cuộn bằng JS mỗi lần đổi focus.
- Lý do — Dùng hành vi cuộn của trình duyệt và giữ nguyên thứ tự Tab.
- Hệ quả — Có thể ảnh hưởng vị trí cuộn tới anchor trên trang công khai. Không
  đổi chiều cao thanh, liên kết, phân quyền hoặc bố cục dashboard.
- Trạng thái — Kiểm chứng local cho MOB-001 trong [E10](evidence/phase-04.md).
- Phê duyệt — Điều chỉnh kỹ thuật theo hướng dẫn mobile D04, chưa duyệt release.

## D16 · Đánh giá LCP · 13/12/2026

- Bối cảnh — Các đợt desktop của D14 và D15 khác chiều.
- Quyết định — Giữ D14, ghi riêng thời gian tải và vẽ ảnh. Chờ D05 trước khi ký
  hiệu năng.
- Phương án khác — Tiếp tục đổi font hoặc ảnh để cố giảm thời gian tải.
- Lý do — CPU profile cho thấy ảnh về sớm nhưng được vẽ muộn sau khi tải.
- Hệ quả — UI-003 chờ staging. Không thay đổi thiết kế, chưa kết luận nguyên
  nhân.
- Trạng thái — Ghi nhận kỹ thuật [E10](evidence/phase-04.md).
- Phê duyệt — D05 và release chưa được duyệt.

## D17 · Khôi phục phiên soạn cộng đồng · 13/12/2026

- Bối cảnh — Sau lỗi truyền tải khi đăng, trình duyệt có thể mất phản hồi dù bài
  đã được đăng. Đổi tài khoản khi tạo nháp có thể kích hoạt bước đăng muộn.
- Quyết định — Tách editor và truy vấn chủ bài theo tài khoản và bài. Bỏ dữ liệu
  truy vấn chủ bài khi hết quan sát. Kiểm tra phiên còn hoạt động trước bước
  đăng và điều hướng. Giữ nội dung trong bộ nhớ khi editor còn mở. Khi mất kết
  quả đăng, cho kiểm tra lại qua myPost. Chỉ mở lại thao tác nếu bài là DRAFT
  hoặc REJECTED. Lỗi dữ liệu 422 vẫn cho sửa.
- Phương án khác — Tự gửi lại sau lỗi mạng hoặc lưu bản nháp vào localStorage.
- Lý do — Tránh gửi lại yêu cầu đã có kết quả và tránh để lại nội dung trên máy
  dùng chung. Không thay chính sách kiểm duyệt.
- Hệ quả — Không khôi phục phần chưa lưu khi đóng trang hay kết thúc phiên. Mất
  phản hồi khi tạo nháp trước khi nhận ID vẫn cần server hỗ trợ nếu muốn đảm bảo
  chỉ tạo một nháp. Đối soát phía client không thay thế tính idempotent của
  server.
- Trạng thái — Áp dụng local, chờ nghiệm thu [UI-006](evidence/phase-04.md).
- Phê duyệt — Trong phạm vi giao diện D04. D06 vẫn bắt buộc nếu thay đổi phiên,
  quyền hoặc hợp đồng phía server.

## D18 · Chat khi xoay ngang · 13/12/2026

- Bối cảnh — Khi xoay từ 390 sang 844 px, ở chiều cao 390 px trang chat bỏ theo
  dõi visualViewport vì chỉ kiểm chiều rộng. Nút gửi nằm dưới bàn phím mô phỏng.
- Quyết định — Layout hội thoại riêng tiếp tục áp dụng khi rộng tối đa 1.023 px
  và cao tối đa 500 px, ngoài điều kiện cũ tới 767 px. Khớp điều kiện CSS và
  matchMedia. Đồng bộ visualViewport qua resize và scroll. Dùng ResizeObserver
  sau khi khung đổi kích thước, chỉ cuộn tới cuối nếu đang xem tin mới nhất. Thử
  nghiệm dùng frame trước layout còn lệch 130 px với 24 tin.
- Phương án khác — Đổi mọi màn hình dưới 1.024 px sang giao diện điện thoại hoặc
  luôn kéo người đọc xuống cuối.
- Lý do — Giữ layout tablet cao và vị trí người dùng đang đọc lịch sử.
- Hệ quả — Màn hình thấp hiển thị từng phòng. Giữ điều hướng quay lại, bản nháp
  theo phòng, quyền truy cập, mã tin và luồng gửi cũ.
- Trạng thái — Triển khai local theo [E10](evidence/phase-04.md).
- Phê duyệt — Kỹ thuật theo hướng dẫn mobile D04. Chưa xác nhận trên bàn phím hệ
  điều hành hoặc phê duyệt release.

## D19 · Đường về sau xác minh email · 13/12/2026

- Bối cảnh — [E10](evidence/phase-04.md) ghi nhận UI-009 mất next sau xác minh.
- Đề xuất — Chuyển riêng next dạng chuỗi qua safeLocalDestination, mã hóa một
  lần vào liên kết đăng nhập. Thiếu hoặc không hợp lệ thì về /login. Không
  chuyển token. Hiện trạng thái chờ sau khi lưu hồ sơ, kiểm tra điều hướng trùng
  trước khi thêm chặn.
- Phương án khác — Giữ nguyên đường về cố định và để người dùng mở lại trang.
- Lý do — Giữ bộ lọc và trang đang xem qua các bước đăng nhập.
- Hệ quả — Thay đổi điều hướng frontend. Không đổi API, cookie, quyền hay bộ lọc
  URL. Nếu lỗi, hoàn tác riêng thay đổi điều hướng và chạy lại fixture.
- Trạng thái — APPROVED tại local ngày 21/12/2026. Xem D114.
- Phê duyệt — Người dùng duyệt D19 theo D06 để sửa và kiểm thử local.

## D20 · Liên kết quản trị và quyền tại trang đích · 13/12/2026

- Bối cảnh — UI-024 tại [E10](evidence/phase-04.md) có sáu trường hợp quyền đơn
  lẻ không đủ mở đích mà hàm chọn liên kết trả về.
- Đề xuất — Xác nhận catalog đã lọc với chủ nghiệp vụ. Nếu trang đích giữ giới
  hạn hiện tại, bỏ qua đích không truy cập được khi chọn liên kết và tiếp tục
  tìm đích hợp lệ. Giữ nguyên RoleGate và kiểm tra phía server.
- Phương án khác — Giữ liên kết và hiển thị thông báo từ chối như hiện tại.
- Lý do — Tránh điều hướng vào ngõ cụt. Riêng vị trí chấm công có giới hạn
  SUPER_ADMIN rõ ràng ở dịch vụ HR.
- Hệ quả — Có thể thay đổi điểm vào mặc định của tài khoản có nhiều quyền. Phải
  so lại menu desktop, mobile, URL trực tiếp và tài khoản không có đích hợp lệ.
  Nếu lỗi hoàn tác riêng logic chọn liên kết.
- Trạng thái — ĐỀ XUẤT. Chưa sửa runtime.
- Phê duyệt — D06 trước khi đổi hành vi liên quan phân quyền.

## D21 · Kiểm thử quyền HR khi đổi phạm vi · 13/12/2026

- Bối cảnh — UI-023 cần phân biệt quyền chấm công với xem bảng lương.
- Quyết định — Kiểm tra lại menu và trang trực tiếp sau khi cùng tài khoản mất
  quyền lương, giữ quyền chấm công.
- Phương án khác — Chỉ kiểm tra tài khoản mới đăng nhập.
- Lý do — Phát hiện mục menu hoặc nội dung lương còn giữ lại khi quyền thay đổi.
- Hệ quả — [Fixture E10](evidence/phase-04.md) chứng minh phản ứng của giao diện
  sau khi nhận quyền mới. Còn kiểm tra đồng bộ phiên và thay đổi phòng ban.
- Trạng thái — Đã áp dụng trong kiểm thử local.
- Phê duyệt — Không đổi quyền hay nghiệp vụ. D06 vẫn áp dụng khi sửa hành vi.

## D22 · Tiêu điểm khi chuyển trang chấm công · 13/12/2026

- Bối cảnh — UI-023 có 100 hàng mỗi trang. Khi chuyển trang, nút phân trang rời
  DOM trong lúc tải. Chrome mất tiêu điểm và dòng đầu hoàn toàn ngoài khung
  nhìn.
- Quyết định — Đưa tiêu điểm về vùng lịch sử đã có tên ngay khi nhấn Trang trước
  hoặc Trang sau. Cuộn về đầu bảng, đặt lại vị trí ngang và đánh dấu aria-busy
  trong lúc tải. Đổi bộ lọc vẫn giữ tiêu điểm tại bộ lọc.
- Phương án khác — Cuộn sau mọi lần truy vấn thành công. Cách này có thể kéo
  người dùng khỏi ô lọc khi dữ liệu cập nhật nền.
- Lý do — Thao tác bàn phím phải tiếp tục từ đầu trang vừa chọn theo
  [đặc tả bảng](design/COMPONENT_SPEC.md).
- Hệ quả — Vùng bảng nhận Tab. Không thay đổi truy vấn, quyền, thao tác điều
  chỉnh hoặc dữ liệu. Có thể hoàn tác riêng phần tiêu điểm trong
  AdminAttendanceWorkspace.
- Trạng thái — Triển khai local theo [E10](evidence/phase-04.md).
- Phê duyệt — Trong phạm vi D04, không thay đổi nền tảng thiết kế hay hành vi
  thuộc D06. Chưa phê duyệt release.

## D23 · Làm mới danh sách nhân sự sau điều chuyển · 13/12/2026

- Bối cảnh — UI-023. Sau khi lưu, EmployeeWorkspace chỉ đánh dấu danh sách nhân
  viên hết hạn. Trong lần đọc tiếp theo, phòng cũ còn hiển thị nhân viên đã
  chuyển. HrService cũng bỏ liên kết trưởng phòng khi người quản lý chuyển phòng
  hoặc không còn làm việc ở trạng thái ACTIVE.
- Quyết định — Đối chiếu hồ sơ lúc gửi với kết quả lưu thành công. Khi phòng
  hoặc trạng thái thay đổi, xóa các truy vấn không hoạt động trong phạm vi bị
  ảnh hưởng và yêu cầu các truy vấn đang hoạt động đọc lại. Áp dụng cho danh
  sách phòng, tổng quan HR, thành viên và tổng quan hai phòng, danh sách nhân
  viên, chấm công, nghỉ và tăng ca của hai phòng hoặc chưa lọc phòng.
- Phương án khác — Chỉ đánh dấu hết hạn hoặc xóa mọi truy vấn HR. Cách đầu còn
  hiển thị dữ liệu cũ khi mạng chậm. Cách sau làm mất cả dữ liệu phòng khác và
  bảng lương.
- Lý do — Tránh hiển thị lại danh sách sai trong lúc tải. Giữ cache hợp lệ nếu
  lưu thất bại.
- Hệ quả — Có thể tăng lượt đọc các danh sách đang mở. Cần cập nhật kiểm thử nếu
  đổi cấu trúc query key. Phạm vi là QueryClient hiện tại. Phiên của người được
  điều chuyển cần kiểm chứng riêng. Khi cần, hoàn tác riêng thay đổi
  EmployeeWorkspace.
- Trạng thái — Triển khai local, xem [E10](evidence/phase-04.md).
- Phê duyệt — Theo D04 và chiến lược cache. Không đổi quyền, phiên đăng nhập,
  API hoặc nghiệp vụ. D05, D06 và phê duyệt release còn hiệu lực.

## D24 · Hồ sơ nhân viên khi trở lại tab · 13/12/2026

- Bối cảnh — D23 cập nhật phía quản trị. Phiên nhân viên độc lập vẫn hiện phòng
  cũ sau khi quay lại tab. AppProviders tắt đọc lại khi tab được hiển thị.
- Quyết định — Trong AccountSettings, cho phép TanStack Query đọc lại hồ sơ khi
  tab hiện trở lại nếu người dùng đang xem hồ sơ cá nhân và dữ liệu có thông tin
  việc làm. Giữ nguyên form để bảo toàn bản nháp.
- Phương án khác — Đọc định kỳ hoặc bật đọc lại toàn ứng dụng. Cả hai tăng tải
  cho màn hình không liên quan.
- Lý do — Cập nhật thông tin việc làm chỉ đọc tại thời điểm người dùng quay lại.
- Hệ quả — Thêm một GET hồ sơ khi quay lại trong ca thử. Không tự đồng bộ khi
  tab luôn hiển thị hoặc hồ sơ trước đó chưa liên kết nhân viên. Có thể hoàn tác
  riêng tùy chọn refetchOnWindowFocus.
- Trạng thái — Triển khai local theo [E10](evidence/phase-04.md).
- Phê duyệt — Trong phạm vi D04. Không cập nhật phiên đăng nhập, cấp quyền hay
  thay đổi API. Chưa duyệt release.

## D25 · Điểm vào quản trị chấm công · 13/12/2026

- Bối cảnh — RoleGate trang /admin/attendance cho phép hr.attendance.read.
  HrService.list_admin_attendance gọi \_require, yêu cầu cả vai trò SUPER_ADMIN.
  Hai test độc lập với USER và MODERATOR chỉ có quyền đọc chấm công đều nhận
  HR_FORBIDDEN.
- Đề xuất — Xác minh catalog cùng D20. Nếu giữ giới hạn máy chủ, đồng bộ liên
  kết quản trị và trang trực tiếp theo giới hạn này. Giữ riêng /attendance tự
  phục vụ.
- Phương án khác — Giữ hiện trạng và báo lỗi sau yêu cầu dữ liệu.
- Lý do — Tránh gửi người dùng đến màn hình không thể đọc dữ liệu. Không suy
  diễn quyền từ tên grant.
- Hệ quả — Có thể đổi đích quản trị mặc định, phải đối chiếu cả menu, URL trực
  tiếp và người dùng nhiều quyền. Hoàn tác riêng phần chọn liên kết và hiển thị
  nếu phát sinh lỗi.
- Trạng thái — ĐỀ XUẤT. Chỉ bổ sung kiểm thử, chưa sửa hành vi.
- Phê duyệt — Chờ chủ nghiệp vụ theo D06, cùng D20.

## D26 · Trang tiếp theo của đơn nghỉ và tăng ca · 14/12/2026

- Bối cảnh — UI-023, M07. Hai màn hình quản trị hiển thị tổng số nhưng chỉ đọc
  100 đơn đầu. Các bản ghi trùng thời điểm tạo và tên nhân viên chưa có thứ tự
  duy nhất.
- Quyết định — Tái sử dụng điều khiển phân trang chấm công D22 qua HrPagination.
  Dùng page, pageSize và total hiện có. Đặt số trang cuối query key để giữ đúng
  vị trí bộ lọc phòng của D23. Đổi bộ lọc hoặc gửi tìm kiếm quay về trang 1. Cho
  quay lại nếu danh sách thu hẹp làm trang hiện tại hết dữ liệu. Trong truy vấn
  quản trị, dùng ID tăng dần sau hai tiêu chí sắp xếp hiện hữu.
- Phương án khác — Tải toàn bộ khi mở trang hoặc giữ giới hạn hiển thị 100 đơn.
- Lý do — Chỉ đọc trang được yêu cầu, giữ tiêu điểm và tránh thứ tự mơ hồ tại
  ranh giới trang.
- Hệ quả — Phân trang theo offset vẫn có thể dịch dòng nếu có thao tác thêm hoặc
  xóa đồng thời. Nếu cần hoàn tác, khôi phục ba màn hình và hai mệnh đề sắp xếp
  cùng component phân trang trước thay đổi. Không có migration.
- Trạng thái — Triển khai local theo [E10](evidence/phase-04.md). Chưa nghiệm
  thu toàn bộ UI-023.
- Phê duyệt — D04 và D22, không thay đổi quyền, luồng duyệt, hợp đồng API hay
  định hướng thiết kế. D05, D06 và cổng phát hành còn hiệu lực.

## D27 · Đối chiếu manifest và lockfile · 14/12/2026

- Bối cảnh — SEC-006. Workspace frontend có next và eslint-config-next 16.4.3.
  Lockfile và môi trường build D26 dùng 16.4.5.
- Quyết định — Thêm ba ca vào test:root để đối chiếu khai báo trực tiếp với
  lockfile npm tại root, frontend và contracts. Với pin số đủ ba phần, kiểm tra
  cả phiên bản phân giải. Dùng bản build cô lập để xác minh trình duyệt và ghi
  riêng phiên bản cục bộ.
- Phương án khác — Cài lại node_modules trực tiếp trên workspace. Có thể làm
  gián đoạn tiến trình phát triển và mất trạng thái cũ.
- Lý do — Phát hiện thay đổi khai báo thiếu lockfile mà không cần truy cập
  registry.
- Hệ quả — Không bắt được cài đặt cũ chỉ từ test manifest. Phải đối chiếu môi
  trường và artifact riêng. Kiểm tra dải phiên bản và phụ thuộc gián tiếp vẫn
  dựa vào npm ci và kiểm tra bản phát hành. Có thể hoàn tác nhóm test riêng.
- Trạng thái — Kiểm tra cục bộ theo [E10](evidence/phase-04.md), chưa xác nhận
  artifact.
- Phê duyệt — Không thay gói, workflow phát hành, dịch vụ hoặc hạ tầng. Không
  cấp phép release.

## D28 · Đối chiếu phiên bản cài đặt trước khi đo · 14/12/2026

- Bối cảnh — D27 cho thấy kiểm thử manifest đạt dù bản cài cục bộ đã cũ.
- Quyết định — Thêm `npm run check:installed` từ gốc repo cho môi trường phát
  triển đã cài cả ba dự án, gồm devDependencies. So phiên bản trực tiếp tại từng
  thư mục với lockfile, kể cả gói khai báo theo dải.
- Phương án khác — Bắt buộc cài đủ ba dự án khi chạy test root. Cách này làm mất
  khả năng chạy riêng từng nhóm CI.
- Lý do — Cần tái hiện sai lệch trước khi dùng kết quả đo mà không sửa môi
  trường đang chạy.
- Hệ quả — Lệnh độc lập trả mã lỗi khi thiếu hoặc lệch gói. Dùng cùng test
  manifest D27. Không xác minh nội dung gói, phụ thuộc gián tiếp hay ảnh triển
  khai. Có thể gỡ script, lệnh npm và test đi kèm riêng.
- Trạng thái — Đã kiểm tra cục bộ theo [E10](evidence/phase-04.md).
- Phê duyệt — Trong phạm vi công cụ kiểm thử. Không thay đổi CI, thiết kế hoặc
  quyền phát hành.

## D29 · Xác minh mở phòng từ thông báo · 14/12/2026

- Bối cảnh — D18 đã kiểm URL trực tiếp. UI-008 còn cần kiểm thao tác chọn thông
  báo.
- Quyết định — Kiểm hai liên kết nội bộ bằng danh sách thông báo giả đã đọc. Giữ
  phản hồi kiểm quyền của phòng đầu cho tới khi quan sát trạng thái chờ rồi trả
  kết quả. Quay lại danh sách trước khi thử phòng bị giới hạn.
- Phương án khác — Chỉ mở URL bằng page.goto. Cách này bỏ qua bước dựng liên kết
  và lịch sử điều hướng.
- Lý do — Kiểm đồng thời hiển thị, truy vấn lịch sử và dữ liệu còn sót giữa hai
  phòng mà không gửi tin hay ghi nhận đã đọc.
- Hệ quả — Chỉ kiểm phía trình duyệt. Chưa thể suy ra backend phát thông báo
  chat hoặc quyền thật đã được xác minh. Hoàn tác bằng cách gỡ riêng ca
  Playwright mới.
- Trạng thái — Đạt cục bộ theo [E10](evidence/phase-04.md). UI-008 vẫn REVIEW.
- Phê duyệt — Chỉ bổ sung kiểm thử. Giữ D04, D05 và D06. Không tự duyệt nghiệm
  thu hoặc release.

## D30 · Giới hạn của liên kết phòng trong thông báo · 14/12/2026

- Bối cảnh — D29 giả lập actionPath có query ở phía client. GET và PATCH thông
  báo đều áp dụng redact_notification_data, loại đường dẫn chứa dấu hỏi. Chưa
  thấy nguồn nào trong backend hiện tại phát liên kết tới từng phòng.
- Quyết định — Phân biệt ca giả lập liên kết trực tiếp với hành vi khi API đã
  lọc đường dẫn. Giữ nguyên quy tắc lọc và quyền phòng.
- Phương án khác — Nếu sản phẩm cần mở phòng cụ thể, đề xuất đánh giá riêng
  nguồn phát và mã phòng theo danh sách cho phép. Không nới bộ lọc chung. Vẫn
  phải kiểm quyền trước khi tải tin.
- Lý do — D29 không chứng minh đường dẫn tồn tại từ nguồn phát tới người nhận.
  Mở rộng dữ liệu thông báo có thể ảnh hưởng các kênh dùng chung.
- Hệ quả — Thông báo thiếu đích chỉ đánh dấu đã đọc. Chưa nghiệm thu việc mở
  phòng từ thông báo thật. Có thể hoàn tác riêng các ca kiểm thử bổ sung.
- Trạng thái — Đã xác minh giới hạn cục bộ theo [E10](evidence/phase-04.md).
  Phương án mở rộng chưa duyệt.
- Phê duyệt — Cần chủ sản phẩm xác nhận nhu cầu trước khi đề xuất thay đổi hợp
  đồng. D04, D05 và D06 giữ nguyên.

## D31 · Tạm dừng tự lưu khi mất kết quả tạo nháp · 14/12/2026

- Bối cảnh — D17 đã xử lý mất phản hồi đăng khi có ID. Khi tạo nháp lần đầu, sửa
  nội dung làm đổi khóa tự lưu. Chrome ghi nhận POST thứ hai dù chưa bấm lưu
  lại.
- Quyết định — Dùng chung bước tạo nháp cho lưu tay và tự lưu. Khi lỗi mạng,
  timeout 408 hoặc 5xx khiến trạng thái tạo không rõ, tạm dừng tự lưu và thông
  báo trong vùng trạng thái hiện có. Tiếp tục giữ nội dung trong bộ nhớ. Sau khi
  lưu tay thành công và nhận ID, tự lưu dùng PATCH. Lỗi 422 cho phép sửa và tự
  lưu lại.
- Phương án khác — Tìm nháp gần nhất theo tiêu đề có thể ghi đè nhầm. Một khóa
  chống trùng do máy chủ hỗ trợ cần đánh giá hợp đồng riêng.
- Lý do — Tránh yêu cầu POST tự động khi chưa xác định được bản ghi gốc. Vẫn cho
  người dùng chủ động lưu và đăng.
- Hệ quả — Nếu yêu cầu trước đã thành công, việc chủ động tạo lại vẫn có thể
  sinh nháp trùng. Không đóng trang khi chưa lưu, nên kiểm tra Bài viết của tôi
  ở tab khác. Hoàn tác riêng phần D31 trong community-post-editor và hai test
  liên quan, giữ D17.
- Trạng thái — Áp dụng cục bộ theo [E10](evidence/phase-04.md). UI-006 chờ
  nghiệm thu.
- Phê duyệt — Trong phạm vi khôi phục phiên soạn D17. Không đổi thiết kế nền
  tảng, hợp đồng API, quyền hoặc chính sách đăng. D05 và D06 còn hiệu lực.

## D32 · Lưu ngoại tuyến khi còn bộ hẹn giờ và gửi cùng ID · 14/12/2026

- Bối cảnh — Khi người dùng bấm lưu ngoại tuyến, thao tác kết thúc đồng bộ. Bộ
  hẹn giờ đã lên lịch trước đó vẫn có thể chạy khi mạng trở lại, gửi nội dung
  vừa thất bại và khóa nút thử lại trong khi cảnh báo cũ còn hiện.
- Quyết định — Kiểm tra lại nội dung đã thử ngay khi bộ hẹn giờ chạy. Bỏ qua
  đúng lần lưu đã được xử lý. Giữ thao tác thử lại thủ công, quy tắc D31 và đối
  soát D17 khi tab khác đăng cùng ID.
- Phương án khác — Tắt tự lưu cho cả phiên hoặc tự động gửi lại khi nối mạng.
  Cách đầu ảnh hưởng phần sửa mới, cách sau tạo thêm yêu cầu ngoài ý định người
  dùng.
- Lý do — Kiểm tra lúc lên lịch chưa bao phủ thao tác thủ công xảy ra trong
  1.200 ms tiếp theo.
- Hệ quả — Không thêm lưu trữ, khóa liên tab hay lượt gọi API. Không bảo đảm
  chống trùng giữa các ID khác nhau. Hoàn tác bằng cách gỡ điều kiện bổ sung
  trong callback và ca kiểm thử tương ứng, giữ D31.
- Trạng thái — Kiểm tra cục bộ theo [E10](evidence/phase-04.md). Chưa xác nhận
  hai giao dịch PostgreSQL đồng thời.
- Phê duyệt — Thuộc UI-006, giữ D04, D05 và D06. Không thay đổi hợp đồng, phân
  quyền hoặc hành vi đăng trên server.

## D33 · Phiên soạn và bản standalone chạy ngoài repo · 14/12/2026

- Bối cảnh — D32 chạy next start. Thư mục node_modules của lab32 là junction
  tuyệt đối tới môi trường build. Chưa kiểm phản hồi tạo nháp muộn qua trình
  duyệt sau khi đổi tài khoản.
- Quyết định — Dùng bản sao vật lý của phụ thuộc đã có, build lại và ghép
  public, .next/standalone và .next/static theo frontend/Dockerfile. Chạy
  server.js từ thư mục tạm ngoài repo. Giữ ca đổi người dùng trong
  community-post-editor.spec.ts.
- Phương án khác — Chạy trong thư mục build có thể dùng nhầm module từ thư mục
  cha. Dùng cài đặt sạch ngoại tuyến chưa khả thi vì npm thiếu cache React.
- Lý do — Tách lỗi đóng gói khỏi hành vi của editor, kiểm tra nội dung gửi sau
  khi đổi tài khoản và khả năng tải tài nguyên độc lập.
- Hệ quả — Kết quả chỉ áp dụng cho mẫu Windows. Chưa xác nhận môi trường Alpine,
  phiên đăng nhập thật hay tính toàn vẹn của ảnh CI. Có thể gỡ riêng ca
  Playwright mới.
- Trạng thái — Đạt kiểm thử cục bộ theo [E10](evidence/phase-04.md). UI-006 và
  UI-008 giữ REVIEW, SEC-006 giữ IN_PROGRESS.
- Phê duyệt — Chỉ kiểm thử. D04, D05, D06 và cổng release giữ nguyên.

## D34 · Hai giao dịch đăng cùng bản nháp · 14/12/2026

- Bối cảnh — D32 kiểm phản hồi hai tab bằng fixture và thử lại tuần tự trên
  SQLite. Chưa có bằng chứng về tranh chấp khóa hàng.
- Quyết định — Thêm kiểm thử cho CommunityService.submit trong job migration
  dùng PostgreSQL 17.6 đã có của Delivery. Dùng schema ngẫu nhiên riêng với
  metadata ORM, tạo một bản nháp và giữ khóa hàng tới khi cả hai kết nối gửi bài
  cùng bị chặn. Sau nhả khóa phải có một lần đăng, một xung đột, một nhật ký và
  một sự kiện đăng.
- Phương án khác — Chỉ khởi động hai tác vụ cùng lúc có thể chạy tuần tự và bỏ
  sót lỗi. SQLite không mô phỏng được khóa hàng PostgreSQL.
- Lý do — Kiểm tra có tranh chấp thật và không phụ thuộc thứ tự tab thắng. Tách
  lỗi truyền tải ở trình duyệt khỏi kết quả giao dịch.
- Hệ quả — Ca PostgreSQL cục bộ bỏ qua nếu thiếu COMMUNITY_TEST_DATABASE_URL.
  Job CI truyền URL bắt buộc từ dịch vụ thử nghiệm nội bộ, lỗi sẽ làm job thất
  bại. Không tự kích hoạt workflow. Có thể gỡ bước CI và tệp kiểm thử cùng nhau.
  Không có migration mới hoặc thay đổi cấu hình triển khai.
- Trạng thái — Đã kiểm tra cục bộ một phần theo [E10](evidence/phase-04.md).
  Chưa có kết quả chạy PostgreSQL.
- Phê duyệt — Chỉ kiểm thử trong phạm vi UI-006. D04, D05, D06 và cổng phát hành
  giữ nguyên.

## D35 · Phân biệt lưu bản nháp và đăng bài · 14/12/2026

- Bối cảnh — Sau khi lưu tay, editor vẫn hiển thị xác nhận lưu khi người dùng đã
  viết thêm. Khi tự lưu thành công sau lỗi lưu, cảnh báo cũ vẫn còn.
- Quyết định — Chỉ hiện thông báo xác nhận khi dữ liệu khớp bản đã lưu. Khi tự
  lưu thành công, xóa thông báo cũ và lỗi của bước lưu. Giữ lỗi đăng và kiểm tra
  trạng thái riêng.
- Phương án khác — Xóa tất cả lỗi khi người dùng nhập tiếp hoặc khi tự lưu thành
  công. Cách này có thể làm mất thông tin về yêu cầu đăng bị từ chối.
- Lý do — Người viết cần biết nội dung nào đã lưu và có còn phải sửa lỗi đăng
  hay không.
- Hệ quả — Dùng lại vùng status và alert. Không thay bộ hẹn giờ, số lần gửi, lưu
  trữ, API hay quyền. Có thể hoàn tác riêng thay đổi D35 trong editor, Vitest và
  Playwright.
- Trạng thái — Đã kiểm tra cục bộ theo [E10](evidence/phase-04.md), chưa nghiệm
  thu UI-006.
- Phê duyệt — Trong phạm vi D17 và D04. Giữ D05, D06 và cổng phát hành.

## D36 · Tìm bản nháp khi mất phản hồi tạo mới · 14/12/2026

- Bối cảnh — D31 đề nghị kiểm tra bản nháp trước khi lưu lại. Rời trang soạn có
  thể mất phần chưa lưu.
- Quyết định — Khi chưa nhận được ID sau lỗi tạo nháp chưa rõ kết quả, mở liên
  kết /community/mine?status=DRAFT trong tab mới. Tắt tải trước, không gửi nội
  dung qua URL hoặc ghi thêm vào bộ nhớ trình duyệt. Tác giả chọn bài cần kiểm
  tra qua danh sách hiện có.
- Phương án khác — Đoán ID qua tiêu đề hoặc thời gian có thể cập nhật nhầm bài.
  Khóa chống trùng phía máy chủ cần đánh giá hợp đồng riêng.
- Lý do — Giữ nguyên nội dung và trạng thái tạm dừng tự lưu ở tab gốc. Dùng
  luồng kiểm quyền và sửa bài sẵn có.
- Hệ quả — Không tự hợp nhất hai phiên bản. Nếu chưa thấy nháp trong danh sách,
  chưa thể kết luận máy chủ không nhận yêu cầu. Gửi lại thủ công vẫn có thể tạo
  trùng. Hoàn tác liên kết và hai thay đổi kiểm thử riêng, giữ D31.
- Trạng thái — Kiểm tra cục bộ theo [E10](evidence/phase-04.md). Chưa nghiệm thu
  UI-006.
- Phê duyệt — Trong phạm vi UI-006, giữ D04, D05 và D06. Không đổi API, phân
  quyền hoặc thiết kế nền tảng.

## D37 · Cô lập trạng thái soạn tin theo tài khoản · 14/12/2026

- Bối cảnh — Lịch sử và quyền phòng có khóa truy vấn theo tài khoản. Bản nháp,
  lần gửi lỗi và trạng thái sửa tin lại sống trong cùng component khi tài khoản
  thay đổi. Chrome và Vitest đều tái hiện nội dung cũ trong ô nhập của tài khoản
  sau.
- Quyết định — Dùng ID do useAuthUser cung cấp làm key cho ChatSession. Tạo lại
  trạng thái cục bộ khi đổi ID hoặc chuyển sang khách. Giữ trạng thái khi cùng
  ID làm mới và giữ cơ chế lưu bản nháp từng phòng trong phiên.
- Phương án khác — Xóa từng trường bằng effect sau khi đổi tài khoản. Có thể bỏ
  sót trạng thái gửi hoặc hiển thị nội dung cũ trong lần render đầu.
- Lý do — Cô lập cả thao tác đang chờ và mã thử lại tại cùng ranh giới với dữ
  liệu phòng.
- Hệ quả — Nháp chưa gửi không khôi phục sau đăng xuất. Không hủy yêu cầu máy
  chủ đã nhận. Giữ khóa truy vấn, cách kiểm quyền, URL, API và bộ nhớ đệm hiện
  có. Nếu cần hoàn tác, thay bằng biện pháp cô lập tương đương và chạy lại các
  ca D37 trước khi phát hành.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md), chưa nghiệm thu
  UI-008.
- Phê duyệt — Thuộc phạm vi trạng thái giao diện. Không đổi hành vi xác thực,
  phân quyền hoặc hướng thiết kế. D04, D05, D06 còn hiệu lực.

## D38 · Thử lại tin nhắn theo phòng · 14/12/2026

- Bối cảnh — Đổi phòng làm mất nút thử lại dù vẫn còn nháp. Sửa nội dung trong
  phòng lại giữ cảnh báo của tin cũ.
- Quyết định — Ghi nhớ lần gửi lỗi gần nhất của từng phòng trong bộ nhớ của
  phiên chat D37. Chỉ hiện lỗi và dùng lại mã yêu cầu khi văn bản sau trim trùng
  với lần đó.
- Phương án khác — Chỉ dựa vào trạng thái lỗi chung của mutation như trước.
- Lý do — Cảnh báo và mã gửi phải cùng trỏ tới một tin dù người dùng đã chuyển
  phòng.
- Hệ quả — Gửi thành công xóa lỗi riêng của phòng. Nội dung khác dùng mã mới.
  Không tự gửi lại hoặc lưu qua tải lại trang.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md), UI-008 giữ
  REVIEW.
- Phê duyệt — Trong phạm vi D04. Giữ D05 và D06, không đổi API hay phân quyền.

## D39 · Giữ vị trí đọc khi hiện phản hồi trong chat · 14/12/2026

- Bối cảnh — Phản hồi sao chép làm vùng tin nhắn ngắn đi 24 px trong khi khung
  ngoài giữ nguyên.
- Quyết định — Tính lại vị trí cuộn trong useLayoutEffect hiện có khi trạng thái
  sao chép hoặc cảnh báo gửi lại thay đổi. Giữ điều kiện atLatest hiện hành.
- Phương án khác — Cuộn xuống cuối mỗi khi xuất hiện phản hồi hoặc thêm
  ResizeObserver riêng cho danh sách.
- Lý do — Tránh kéo người đang đọc tin cũ xuống cuối và tận dụng xử lý cuộn sẵn
  có.
- Hệ quả — Không đổi kích thước khung, cách gửi hay API. Có thể hoàn tác riêng
  hai phụ thuộc mới của effect.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md). UI-008 còn
  REVIEW.
- Phê duyệt — Theo D04, giữ nguyên D05 và D06.

## D40 · Đồng bộ khóa chỉnh sửa khi lưu và đăng bài · 14/12/2026

- Bối cảnh — Khi đang tạo nháp để đăng, ô nội dung đã khóa nhưng thanh Markdown
  vẫn cho sửa văn bản sau thời điểm chụp dữ liệu gửi.
- Quyết định — Dùng lại điều kiện khóa ô nhập cho các nút định dạng. Hoàn tác và
  làm lại còn phụ thuộc vị trí trong lịch sử chỉnh sửa.
- Phương án khác — Khóa cả biểu mẫu trong mọi lần tự lưu hoặc chỉ chặn thao tác
  bên trong hàm xử lý.
- Lý do — Người dùng cần biết nút nào còn khả dụng và tiếp tục gõ được khi tự
  lưu.
- Hệ quả — Giữ nguyên xem trước, luồng đăng, phân quyền và API. Có thể hoàn tác
  riêng thay đổi thuộc tính disabled và biến editorLocked.
- Trạng thái — Đã kiểm tại local theo [E10](evidence/phase-04.md). UI-006 còn
  REVIEW.
- Phê duyệt — Trong phạm vi D04, giữ nguyên D05 và D06.

## D41 · Enter ở tiêu đề sau khi mất phản hồi tạo nháp · 14/12/2026

- Bối cảnh — D31 dừng tự lưu và D36 cho phép tra cứu nháp. Tuy nhiên, Enter
  trong ô tiêu đề vẫn kích hoạt gửi biểu mẫu và tạo thêm một POST khi chưa có
  ID.
- Quyết định — Khi chưa xác nhận được lần tạo, ngăn Enter ở tiêu đề gửi ngầm
  biểu mẫu. Bỏ qua sự kiện đang tổ hợp ký tự. Giữ thao tác chủ động qua các nút
  lưu và đăng.
- Phương án khác — Khóa luôn thao tác thử lại có thể khiến người viết không lưu
  được phần mới. So khớp tiêu đề không phân biệt được hai nháp có chủ đích.
- Lý do — Thử với dịch vụ thật trên SQLite cho thấy hai yêu cầu tạo giống nhau
  có thể sinh hai bản ghi. Phím Enter khi sửa tiêu đề chưa thể hiện ý định tạo
  lại.
- Hệ quả — Thử lại thủ công vẫn có thể trùng. Có thể hoàn tác riêng xử lý phím ở
  ô tiêu đề. Giữ nguyên D31 và D36.
- Trạng thái — Xác minh cục bộ phần giao diện theo [E10](evidence/phase-04.md).
  UI-006 còn REVIEW.
- Phê duyệt — Giữ D04, D05 và D06. Đề xuất chưa duyệt cho phía máy chủ là dùng
  mã yêu cầu riêng theo tác giả và lần tạo, trả lại ID cũ khi cùng nội dung, báo
  xung đột khi cùng mã nhưng khác nội dung. Cần thiết kế riêng cho lưu trữ, thời
  hạn và giao dịch đồng thời trước khi sửa API hoặc migration.

## D42 · Tiêu điểm sau lỗi lưu thủ công · 14/12/2026

- Bối cảnh — Khi người viết lưu ngoại tuyến từ cuối biểu mẫu, Chrome báo tỷ lệ
  hiển thị cảnh báo bằng 0 trên mobile. Kiểm tra phần tử có trên trang chưa phát
  hiện điều này.
- Quyết định — Đặt tiêu điểm vào thông báo lỗi sau thao tác thủ công. Khi chưa
  biết bài đã đăng hay chưa, ưu tiên nút kiểm tra trạng thái như trước. Phân
  biệt từng lần lưu lỗi kể cả khi thông báo giống nhau. Tắt cuộn mượt của trang
  khi có trường tiêu đề bài cộng đồng để thao tác trước không kéo thông báo ra
  khỏi màn hình.
- Phương án khác — Lặp cảnh báo ở hai vị trí có thể khiến trình đọc màn hình
  thông báo hai lần. Chỉ cuộn trang sẽ để tiêu điểm ở cuối biểu mẫu.
- Lý do — Người viết cần đọc được lỗi và tiếp tục bằng Tab. Lỗi tự lưu nền không
  được ngắt lúc đang nhập.
- Hệ quả — Cảnh báo nhận tiêu điểm bằng mã, không thêm điểm dừng vào thứ tự Tab.
  Không đổi dữ liệu hoặc quy trình lưu. Có thể hoàn tác riêng phần quản lý tiêu
  điểm và trạng thái lỗi lưu trong trình soạn cùng quy tắc
  html:has(#community-post-title) trong navigation.css.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md). UI-006 và
  MOB-001 còn REVIEW.
- Phê duyệt — Trong phạm vi D04. Giữ nguyên D05, D06 và đề xuất chưa duyệt D41.

## D43 · Bàn phím khi sửa tin nhắn · 14/12/2026

- Bối cảnh — Sau khi mở sửa bằng Enter, menu đóng nhưng con trỏ chưa vào vùng
  sửa. Tin cuối có thể dài hơn khi hiện biểu mẫu.
- Quyết định — Đặt tiêu điểm lúc mở sửa. Cuộn danh sách tới cuối khi đang theo
  dõi tin mới nhất và sửa đúng tin đó. Khi đóng, đối chiếu mã tin và trả tiêu
  điểm về menu nếu người dùng chưa chuyển sang trường khác.
- Phương án khác — Cuộn xuống và đặt tiêu điểm lại sau mọi phản hồi sẽ gián đoạn
  người đang nhập tin mới hoặc xem lịch sử.
- Lý do — Giữ thao tác bàn phím liên tục cả khi mạng chậm.
- Hệ quả — Không đổi quyền sửa, API hoặc bố cục. Có thể hoàn tác riêng xử lý
  tiêu điểm trong CommunityChat.
- Trạng thái — Kiểm tra cục bộ theo [E10](evidence/phase-04.md). UI-008 còn
  REVIEW.
- Phê duyệt — Trong phạm vi D04. Giữ D05, D06 và giới hạn nguồn thông báo D30.

## D44 · Thử lại sau lỗi sửa tin nhắn · 14/12/2026

- Bối cảnh — Khi mất kết nối trong lúc lưu, phần cuối cảnh báo nằm ngoài vùng
  cuộn và người dùng bàn phím mất điểm thao tác.
- Quyết định — Khi lỗi thuộc đúng tin đang sửa và tiêu điểm vẫn ở biểu mẫu hoặc
  đã rơi về body, đặt lại tiêu điểm vào nút Lưu sửa. Cuộn vừa đủ để đọc cảnh
  báo.
- Phương án khác — Luôn đưa tiêu điểm về vùng sửa có thể làm gián đoạn nháp khác
  khi phản hồi đến muộn. Tự gửi lại có thể lặp thao tác chưa rõ kết quả.
- Lý do — Người viết chủ động thử lại bằng Enter và giữ nội dung chưa lưu.
- Hệ quả — Không đổi API hoặc quyền sửa. Hoàn tác riêng hiệu ứng và hai tham
  chiếu DOM cho lỗi sửa.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md). UI-008 giữ
  REVIEW.
- Phê duyệt — Theo D04, giữ nguyên D05 và D06.

## D45 · Cảnh báo khi gỡ tin nhắn thất bại · 14/12/2026

- Bối cảnh — Trạng thái lỗi dùng chung của thao tác gỡ khiến mỗi tin trong lịch
  sử đều hiện cùng một cảnh báo, làm thay đổi chiều cao danh sách và lặp thông
  báo trợ năng.
- Quyết định — Chỉ hiện cảnh báo khi ID tin trùng với ID của yêu cầu lỗi. Nếu
  tiêu điểm đã rơi về body hoặc còn trên menu của tin, đặt lại vào menu và cuộn
  vừa đủ để đọc cảnh báo.
- Phương án khác — Báo lỗi chung ở cuối phòng sẽ làm mất liên hệ với tin cần thử
  lại.
- Lý do — Người dùng có thể thử lại bằng bàn phím hoặc tiếp tục soạn tin khác mà
  không bị chuyển tiêu điểm.
- Hệ quả — Không tự gửi lại hay thay đổi quyền gỡ. Hoàn tác riêng điều kiện hiển
  thị và xử lý tiêu điểm của cảnh báo gỡ trong CommunityChat.
- Trạng thái — Kiểm tra cục bộ theo [E10](evidence/phase-04.md). UI-008 còn
  REVIEW.
- Phê duyệt — Theo D04, giữ nguyên D05, D06 và giới hạn D30.

## D46 · Thử lại khi tải tin cũ · 14/12/2026

- Bối cảnh — Trạng thái lỗi khi lấy trang tin trước làm cả danh sách biến mất.
  Người dùng gặp hai nút tải có mục đích khác nhau.
- Quyết định — Khi tải thêm gặp TypeError từ fetch hoặc HTTP 408, 429, 5xx, giữ
  phần lịch sử đã có và đổi nhãn nút hiện tại thành Thử tải lại tin cũ. Dùng
  aria-disabled và chặn thao tác trong khi đang tải để giữ tiêu điểm bàn phím.
- Phương án khác — Tải lại toàn bộ cuộc trò chuyện có thể làm mất vị trí đọc và
  không thử lại đúng trang.
- Lý do — Tách lỗi lấy trang cũ khỏi lỗi tải ban đầu và lỗi từ chối truy cập.
- Hệ quả — Tiếp tục dùng con trỏ phân trang của truy vấn hiện có. Không thay đổi
  quyền hay tự động gửi lại yêu cầu. Hoàn tác riêng điều kiện lỗi và nút tải
  trong CommunityChat.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md), UI-008 còn
  REVIEW.
- Phê duyệt — Theo D04 và D06. Giữ nguyên D05 và giới hạn D30.

## D47 · Vị trí đọc khi tải lịch sử chậm · 15/12/2026

- Bối cảnh — Khi tải tin cũ, người đọc có thể cuộn tiếp trước khi máy chủ trả
  kết quả. Cách đo theo mép vùng nhìn thấy khiến trang nhảy ngược về vị trí lúc
  bấm tải.
- Quyết định — Đo vị trí tin đầu so với đầu nội dung danh sách trước và sau khi
  chèn tin cũ. Cộng phần chênh lệch vào vị trí cuộn hiện tại.
- Phương án khác — Khóa cuộn trong lúc chờ sẽ cản việc đọc những tin đã tải.
  Theo dõi từng lần cuộn làm tăng số lần đo bố cục.
- Lý do — Cần tách chiều cao nội dung được chèn khỏi chuyển động do người đọc
  chủ động thực hiện.
- Hệ quả — Giữ nguyên cách tải tin, quyền phòng và giao diện. Có thể hoàn tác
  riêng hàm messageOffset và hai nơi gọi trong CommunityChat.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md). UI-008 còn
  REVIEW.
- Phê duyệt — Trong phạm vi D04. Giữ nguyên D05, D06 và giới hạn D30.

## D48 · Tiêu điểm khi tải hết lịch sử · 15/12/2026

- Bối cảnh — Sau khi thử lại bằng Enter và nhận trang cuối, nút tải tin cũ bị gỡ
  khỏi DOM. Tiêu điểm rơi về body.
- Quyết định — Khi React gỡ nút, chỉ chuyển tiêu điểm về vùng tin nhắn nếu nút
  đó còn giữ tiêu điểm. Dùng preventScroll để giữ vị trí đọc D47 và tabIndex âm
  để tránh thêm điểm dừng Tab.
- Phương án khác — Luôn đặt tiêu điểm vào tin đầu tiên khi dữ liệu về có thể làm
  dịch chuyển màn hình và ngắt nháp đang nhập.
- Lý do — Người dùng bàn phím có thể tiếp tục đọc và thao tác trong phòng. Người
  đã chuyển sang ô soạn tiếp tục nhập bình thường.
- Hệ quả — Không đổi truy vấn, quyền hoặc thứ tự tin. Hoàn tác riêng tham chiếu
  nút và thuộc tính vùng tin nhắn trong CommunityChat.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md), UI-008 giữ
  REVIEW.
- Phê duyệt — Theo D04, giữ D05, D06 và giới hạn D30.

## D49 · Lưu nháp khi nhập tiếng Việt · 15/12/2026

- Bối cảnh — Khi người viết ngừng gõ để chọn chữ lâu hơn 1,2 giây, hệ thống lưu
  cả phần chữ đang ghép rồi ghi thêm lần nữa khi xác nhận.
- Quyết định — Theo dõi compositionstart và compositionend ở tiêu đề và nội
  dung. Tạm ngừng hẹn giờ tự lưu và chặn gửi biểu mẫu trong lúc tổ hợp ký tự.
  Khi kết thúc hoặc rời trường, xét lại điều kiện lưu hiện có.
- Phương án khác — Tăng thời gian chờ vẫn có thể ghi chữ chưa hoàn tất và làm
  chậm cả người dùng đang nhập bình thường.
- Lý do — Chỉ lưu nội dung đã nhập xong, giữ thời gian tự lưu hiện tại và thao
  tác xác nhận chữ bằng Enter.
- Hệ quả — Không hủy yêu cầu đã gửi trước khi bắt đầu ghép chữ. Hoàn tác riêng
  trạng thái bộ gõ, các sự kiện và điều kiện lưu trong CommunityPostEditor.
- Trạng thái — Kiểm tra cục bộ theo [E10](evidence/phase-04.md). UI-006 giữ
  REVIEW.
- Phê duyệt — Theo D04 và D06. Không thay đổi API, schema hay áp dụng đề xuất
  chống trùng D41.

## D50 · Enter khi chọn tác phẩm liên quan · 15/12/2026

- Bối cảnh — Trong trang soạn bài, ô tìm tác phẩm chặn cả Enter xác nhận chữ của
  bộ gõ.
- Quyết định — Chỉ xử lý Enter tìm kiếm khi sự kiện bàn phím không ở trạng thái
  isComposing.
- Phương án khác — Tự tìm lúc kết thúc ghép chữ sẽ tạo truy vấn khi người viết
  chưa nhập xong từ khóa.
- Lý do — Dùng cùng điều kiện với ô tiêu đề, giữ Enter tìm kiếm sau khi xác
  nhận.
- Hệ quả — Giữ nguyên nút tìm, ngưỡng hai ký tự và cách lưu nháp. Hoàn tác bằng
  cách bỏ điều kiện isComposing trong ô tìm.
- Trạng thái — Đã kiểm tra cục bộ theo [E10](evidence/phase-04.md). UI-006 giữ
  REVIEW.
- Phê duyệt — Trong phạm vi D04. Không thay đổi thiết kế, nghiệp vụ hoặc API.
  D05 và D06 vẫn áp dụng.

## D51 · Tiêu điểm khi gửi tin nhắn bằng bàn phím · 15/12/2026

- Bối cảnh — Chrome bỏ tiêu điểm khi nút gửi bị vô hiệu hóa trong lúc chờ. Sau
  lỗi mạng người dùng phải tìm lại nút thử lại.
- Quyết định — Ghi nhận thao tác kích hoạt nút không qua con trỏ (click có
  detail bằng 0). Khi yêu cầu kết thúc, chỉ phục hồi nếu tiêu điểm đang ở nút
  hoặc document.body. Đưa về nút thử lại khi lỗi, ô nhập khi thành công.
- Phương án khác — Luôn đặt tiêu điểm vào trình soạn sau phản hồi sẽ làm gián
  đoạn người đang đọc lịch sử và có thể mở bàn phím ảo sau thao tác chạm.
- Lý do — Cho phép thử lại bằng Enter mà vẫn tôn trọng thay đổi tiêu điểm khi
  chờ.
- Hệ quả — Giữ cơ chế khóa gửi và mã yêu cầu hiện tại. Hoàn tác riêng các ref,
  sự kiện click và hiệu ứng tiêu điểm trong CommunityChat.
- Trạng thái — Đã kiểm tra cục bộ theo [E10](evidence/phase-04.md). UI-008 giữ
  REVIEW.
- Phê duyệt — Trong phạm vi D04, giữ nguyên phân quyền, API và thiết kế. D05,
  D06 và D30 không đổi.

## D52 · Tiêu điểm sau khi gỡ tin nhắn · 15/12/2026

- Bối cảnh — Khi gỡ lại bằng Enter thành công, menu của tin đó biến mất. Chrome
  để tiêu điểm trên phần thân trang.
- Quyết định — Với click có detail bằng 0, chuyển tiêu điểm về nút mở menu khi
  đóng danh sách thao tác. Chỉ chuyển sang vùng lịch sử sau khi gỡ thành công
  nếu nút đó vẫn giữ tiêu điểm.
- Phương án khác — Luôn chuyển sang lịch sử khi nhận phản hồi sẽ ngắt người đang
  soạn tin mới.
- Lý do — Giữ người dùng bàn phím trong vùng hội thoại và tránh tự cuộn khi đổi
  tiêu điểm.
- Hệ quả — Giữ nguyên quyền gỡ, xử lý lỗi, số yêu cầu và cập nhật bộ nhớ đệm. Có
  thể hoàn tác bằng cách thay hàm xử lý click bằng lời gọi remove.mutate ban
  đầu.
- Trạng thái — Đã kiểm tra cục bộ theo [E10](evidence/phase-04.md). UI-008 giữ
  REVIEW.
- Phê duyệt — Theo D04. Không thay đổi thiết kế nền tảng hoặc nghiệp vụ. D05,
  D06 và D30 giữ nguyên.

## D53 · Phản hồi sao chép tin nhắn · 15/12/2026

- Bối cảnh — Lỗi sao chép đến muộn có thể xuất hiện ở phòng khác hoặc ghi đè
  thông báo thành công mới hơn. Nút sao chép bị ẩn khi menu đóng khiến người
  dùng bàn phím mất tiêu điểm.
- Quyết định — Tăng số thứ tự khi sao chép hoặc chuyển phòng, xóa thông báo cũ
  và chỉ hiển thị kết quả khớp số hiện tại. Dùng chung cách trả tiêu điểm về nút
  mở menu của D52 khi kích hoạt bằng bàn phím.
- Phương án khác — Chỉ đối chiếu tên phòng không xử lý được hai lần sao chép
  trong cùng phòng hoặc khi quay lại phòng cũ.
- Lý do — Phản hồi phải thuộc thao tác mới nhất và không ngắt người đang viết
  tin.
- Hệ quả — Chỉ kiểm soát thông báo, không hủy thao tác ghi clipboard đã gửi cho
  trình duyệt. Hoàn tác riêng hàm sao chép và bộ đếm, giữ hành vi gỡ tin D52.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md). UI-008 giữ
  REVIEW.
- Phê duyệt — Theo D04, không đổi thiết kế nền tảng, phân quyền hoặc API. D05,
  D06 và D30 giữ nguyên.

## D54 · Vùng an toàn khi xoay ngang phòng chat · 15/12/2026

- Bối cảnh — Trên khung chat toàn màn hình, phần khuyết hai cạnh có thể che nút
  quay lại và nút gửi. Quy tắc chừa mép trên trước đây chỉ áp dụng đến 767 px.
- Quyết định — Dùng safe-area-inset-left và safe-area-inset-right trên khung
  chat cố định đang mở. Tiêu đề lấy giá trị lớn hơn giữa 8 px và vùng tránh phía
  trên. Giữ cách tính mép dưới ở thanh soạn.
- Phương án khác — Thêm khoảng tránh riêng vào từng nút sẽ bỏ sót tin nhắn, biểu
  mẫu sửa và phản hồi.
- Lý do — Dùng chung vùng nội dung an toàn, tính mỗi cạnh một lần theo hướng dẫn
  mobile D04.
- Hệ quả — Chiều rộng khả dụng giảm theo phần khuyết. Khi inset bằng 0, khoảng
  cách cũ được giữ nguyên. Hoàn tác riêng phần đệm thêm ở khung và tiêu đề trong
  community-chat.css.
- Trạng thái — Xác minh mô phỏng theo [E10](evidence/phase-04.md). UI-008 và
  MOB-001 giữ REVIEW.
- Phê duyệt — Trong phạm vi D04, không thay đổi ngôn ngữ thiết kế hoặc nghiệp
  vụ. D05, D06 và D30 giữ nguyên.

## D55 · Giữ vị trí đọc khi vùng an toàn thay đổi · 15/12/2026

- Bối cảnh — Thay đổi đệm dưới thanh nhập làm danh sách ngắn đi trong khi khung
  ngoài vẫn cao 260 px. Bộ theo dõi khung ngoài không nhận được thay đổi này.
- Quyết định — Gắn ResizeObserver vào danh sách khi mở hội thoại toàn màn hình
  trên màn hình nhỏ. Chỉ cuộn theo tin cuối khi đang ở cuối theo ngưỡng hiện
  hành. Ngắt theo dõi khi tháo danh sách hoặc chuyển chế độ.
- Phương án khác — Chỉ nghe sự kiện resize của visualViewport sẽ bỏ sót thay đổi
  vùng an toàn khi kích thước viewport giữ nguyên.
- Lý do — Danh sách là phần trực tiếp thay đổi chiều cao. Dùng một bộ theo dõi
  và giữ nguyên cơ chế cập nhật vị trí khung chat.
- Hệ quả — Không thay đổi ngưỡng xác định người đọc đang ở cuối, truy vấn hoặc
  CSS D54. Hoàn tác bằng cách gắn lại ref cũ cho danh sách và chuyển
  ResizeObserver về khung ngoài.
- Trạng thái — Xác minh mô phỏng theo [E10](evidence/phase-04.md). UI-008 và
  MOB-001 giữ REVIEW.
- Phê duyệt — Theo D04, giữ thiết kế và nghiệp vụ. D05, D06 và D30 không đổi.

## D56 · Lịch sử hoàn tác khi nhập tiếng Việt · 15/12/2026

- Bối cảnh — D49 tạm dừng tự lưu khi bộ gõ đang hoạt động. Tuy nhiên, lịch sử
  của thanh công cụ vẫn chứa chữ chưa ghép xong. Sau khi xác nhận, Hoàn tác có
  thể đưa chữ dở vào lần tự lưu kế tiếp.
- Quyết định — Trong lúc ghép chữ chỉ cập nhật nội dung hiển thị. Khi kết thúc
  hoặc rời ô nội dung, ghi giá trị cuối vào lịch sử nếu khác mục hiện tại. Khi
  hủy và trở về giá trị cũ, giữ các mục làm lại.
- Phương án khác — Chỉ tăng thời gian chờ tự lưu không ngăn được thao tác hoàn
  tác khôi phục chữ dở.
- Lý do — Một lần xác nhận chữ tương ứng một lần sửa trong lịch sử của trình
  soạn.
- Hệ quả — Giữ giới hạn 100 mục, thời gian tự lưu, phím tắt gốc của trình duyệt
  và API. Hoàn tác thay đổi bằng cách khôi phục cách ghi lịch sử và sự kiện nhập
  trước D56 trong CommunityPostEditor.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md). UI-006 giữ
  REVIEW.
- Phê duyệt — Theo D04 và D06. Không thay đổi thiết kế, quyền đăng bài hay áp
  dụng đề xuất D41.

## D57 · Tiêu điểm sau khi kiểm tra trạng thái đăng bài · 15/12/2026

- Bối cảnh — Sau khi mất phản hồi đăng bài, nếu máy chủ trả về DRAFT hoặc
  REJECTED, nút kiểm tra biến mất và tiêu điểm có thể rơi về thân trang.
- Quyết định — Chuyển tiêu điểm tới thông báo bài chưa đăng một lần khi mở lại
  biểu mẫu nếu tiêu điểm ở document.body. Dùng tabIndex âm để không thêm điểm
  dừng Tab khi lưu thông thường.
- Phương án khác — Chuyển thẳng tới nút đăng lại sẽ bỏ qua thông báo kết quả và
  các trường cần xem lại.
- Lý do — Tab từ thông báo đi tới Chuyên mục. Nếu người dùng đã chuyển tới liên
  kết khác trong lúc chờ, phản hồi không lấy lại tiêu điểm.
- Hệ quả — Không thay đổi điều kiện đăng lại, trạng thái bài hay API. Có thể
  hoàn tác riêng hai ref, nhánh xử lý tiêu điểm và tabIndex ở
  CommunityPostEditor.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md). UI-006 giữ
  REVIEW.
- Phê duyệt — Theo D04 và D06. D41 chưa được áp dụng.

## D58 · Thử đọc lại bài viết khi mất kết nối · 15/12/2026

- Bối cảnh — Khi mở bản nháp bị ngắt kết nối, thông báo cũ gợi ý sai rằng bài đã
  bị xóa hoặc không thuộc người dùng. Không có thao tác thử đọc lại tại chỗ.
- Quyết định — Cho phép thử lại truy vấn bài của chính người dùng khi chưa nhận
  phản hồi xác định, gặp 408 hoặc lỗi máy chủ. Giữ khóa truy vấn theo bài và tài
  khoản. Không mở biểu mẫu trống trong khi đang nạp bản nháp. Nếu tiêu điểm rơi
  về thân trang, sau lần thử lại chuyển tới Chuyên mục khi mở được biểu mẫu hoặc
  nút thử lại khi vẫn lỗi tạm thời.
- Phương án khác — Tải lại cả trang làm mất trạng thái cục bộ. Tự thử nhiều lần
  làm tăng số yêu cầu khi mạng yếu.
- Lý do — Người dùng chủ động thử lại đúng truy vấn đọc. Lỗi 403 và 404 vẫn giữ
  thông báo giới hạn truy cập và liên kết về danh sách.
- Hệ quả — Dùng lại refetch của React Query, không tự tạo hay gửi bài. Hoàn tác
  phần nút, trạng thái tải và tiêu điểm trong CommunityPostEditor. Giữ nguyên
  điều kiện xác định phản hồi tạo nháp chưa rõ.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md). UI-006 giữ
  REVIEW.
- Phê duyệt — Theo D04 và D06. Không thay đổi API, quyền truy cập hoặc áp dụng
  đề xuất D41.

## D59 · Tải lại danh sách chuyên mục trong trình soạn · 15/12/2026

- Bối cảnh — Khi làm mới chuyên mục gặp lỗi, hướng dẫn tải lại cả trang có thể
  khiến người dùng mất nội dung chưa lưu. Lỗi ở lần đọc đầu còn chặn mở bản nháp
  dù đã tải bài thành công.
- Quyết định — Dùng refetch cho riêng truy vấn chuyên mục khi lỗi tạm thời. Giữ
  biểu mẫu nếu còn danh sách trong bộ nhớ. Khi tiêu điểm rơi về thân trang,
  chuyển tới nút thử lại còn lại hoặc ô Chuyên mục sau khi cả hai truy vấn kết
  thúc.
- Phương án khác — Tải lại trang hoặc cả hai truy vấn sẽ đọc lại bài ngay cả khi
  dữ liệu bài đã sẵn sàng.
- Lý do — Giữ nội dung trong phiên và cho phép tiếp tục bằng bàn phím.
- Hệ quả — Không thay đổi chính sách tự thử lại, thời gian lưu bộ nhớ đệm hay
  quyền truy cập. Hoàn tác bằng cách gỡ nút tải lại chuyên mục và trở về xử lý
  tiêu điểm D58.
- Trạng thái — Kiểm tra cục bộ theo [E10](evidence/phase-04.md). UI-006 giữ
  REVIEW.
- Phê duyệt — Theo D04 và D06. Không thay đổi API hoặc áp dụng đề xuất D41.

## D60 · Kết quả tìm tác phẩm khi đổi từ khóa · 15/12/2026

- Bối cảnh — Khi đổi từ khóa, trình soạn vẫn cho chọn tác phẩm từ kết quả trước
  đó. Lỗi và nút thử lại cũng có thể trỏ tới từ khóa đã xóa.
- Quyết định — Khi nội dung sau khi bỏ khoảng trắng hai đầu khác từ khóa đã tìm,
  đặt lại từ khóa truy vấn. Giữ nguyên tác phẩm đã liên kết và thao tác tìm chủ
  động qua nút hoặc Enter.
- Phương án khác — Tìm theo từng phím làm tăng số yêu cầu và có thể gửi phần chữ
  đang ghép. Xóa cả liên kết sẽ thay đổi nội dung bài ngoài ý muốn.
- Lý do — Tránh chọn nhầm tác phẩm mà vẫn bảo toàn lựa chọn trong bản nháp.
- Hệ quả — Phản hồi cũ có thể hoàn thành trong bộ nhớ đệm nhưng không hiện dưới
  từ khóa khác. Hoàn tác bằng cách bỏ điều kiện đặt lại truy vấn trong onChange
  của ô tìm.
- Trạng thái — Xác minh cục bộ theo [E10](evidence/phase-04.md). UI-006 giữ
  REVIEW.
- Phê duyệt — Trong phạm vi D04. Không đổi API, quyền hoặc nghiệp vụ đăng bài.
  D05, D06 và D41 giữ nguyên.

## D61 · Đối chiếu gói standalone với lockfile frontend · 15/12/2026

- Bối cảnh — D28 đo gói trực tiếp tại workspace. D33 kiểm bản đóng gói một lần
  trong lab. Hai môi trường có thể dùng các phiên bản khác nhau.
- Quyết định — Thêm chế độ --standalone vào lệnh D28. Đọc metadata tại gốc từng
  gói thực có trong node_modules của bản Next.js, kể cả gói có scope và phụ
  thuộc lồng nhau. Đối chiếu tên và phiên bản theo đúng đường dẫn trong
  frontend/package-lock.json.
- Phương án khác — Dùng kết quả từ workspace sẽ bỏ qua sai lệch trong gói giao.
  Yêu cầu mọi devDependency trong bản chạy sẽ báo sai vì Next chỉ đóng gói một
  phần phụ thuộc.
- Lý do — Có thể lặp kiểm tra ngoại tuyến mà không thực thi mã trong gói.
- Hệ quả — Chế độ mới báo lỗi nếu thiếu Next, gói lạ, metadata thiếu hoặc sai,
  tên hoặc phiên bản lệch. Giữ lệnh mặc định và hai sai lệch local D28. Không áp
  dụng kết quả mẫu cho CI. Có thể gỡ chế độ và test riêng.
- Trạng thái — Đã kiểm tra trong lab Windows theo [E10](evidence/phase-04.md).
  SEC-006 giữ IN_PROGRESS.
- Phê duyệt — Chỉ bổ sung kiểm tra cục bộ. Không thay workflow CI, cấu hình hoặc
  cổng phát hành.

## D62 · Phân biệt kết quả kiểm tra mẫu giả Gitleaks · 15/12/2026

- Bối cảnh — Gitleaks 8.30.1 trả mã 1 khi thiếu cấu hình. Script cũ chấp nhận mã
  này như bằng chứng phát hiện mẫu giả.
- Quyết định — Chỉ cấp mã 42 cho phát hiện trong thư mục mẫu. Từ chối mọi mã
  khác tại bước này. Giữ nguyên hai bước quét lịch sử và bản chụp.
- Phương án khác — Phân tích thông báo lỗi trên stderr hoặc giữ mã mặc định.
- Lý do — Mã riêng phân biệt lỗi cấu hình và phát hiện mà không cần ghi nội dung
  phát hiện ra nhật ký.
- Hệ quả — Kiểm thử với binary cục bộ xác minh thêm ID quy tắc và che dữ liệu.
  CI tiếp tục dùng image đã pin. Có thể hoàn tác riêng thay đổi script và test.
- Trạng thái — Đã kiểm tra cục bộ [E10](evidence/phase-04.md). Chưa xác minh
  container ứng viên.
- Phê duyệt — Không đổi quy tắc quét, nghiệp vụ hoặc quyền phát hành. D05 còn
  hiệu lực.

## D63 · Đối chiếu khai báo npm trước khi dùng kết quả kiểm phiên bản · 15/12/2026

- Bối cảnh — Lock cũ và gói đã cài có thể khớp nhau sau khi thay đổi
  package.json. Cả hai chế độ từng trả 0 trong trường hợp này.
- Quyết định — So sánh hai chiều theo từng nhóm khai báo trong manifest và mục
  gốc của lock. Chế độ standalone chỉ dùng cặp tệp nguồn frontend.
- Phương án khác — Chỉ dựa vào npm ci hoặc so phiên bản đã cài với lock.
- Lý do — Phát hiện thay đổi ngay trong lab ngoại tuyến, kể cả khi chuyển nhóm.
- Hệ quả — Hai chuỗi tương đương về semver nhưng viết khác vẫn báo lệch. Xem mã
  thoát cùng số gói khớp. Không in chuỗi khai báo có thể chứa URL riêng.
- Trạng thái — Đã xác minh local theo [E10](evidence/phase-04.md). SEC-006 giữ
  IN_PROGRESS.
- Phê duyệt — Chỉ thay công cụ kiểm tra và test. Không sửa dependency, CI hoặc
  quyền phát hành.

## D64 · Kiểm tên gói trong bản cài sạch · 15/12/2026

- Bối cảnh — Kiểm tra trực tiếp chấp nhận gói khác tên nếu phiên bản trùng. D63
  còn hai sai lệch trên máy phát triển.
- Quyết định — So tên và phiên bản với lock, dùng tên đích khi gói có bí danh.
  Cài trong thư mục tạm riêng, tắt lifecycle script.
- Phương án khác — Cài lại ngay trên workspace hoặc chỉ kiểm phiên bản.
- Lý do — Tái hiện độc lập và tránh thay node_modules của người dùng.
- Hệ quả — Từ chối metadata sai tên. Không kết luận về nội dung gói hay khả năng
  chạy lifecycle script từ phép kiểm này.
- Trạng thái — Đã xác minh local [E10](evidence/phase-04.md), SEC-006 còn mở.
- Phê duyệt — Giữ nguyên pin, workflow, cấu hình và quyền phát hành.

## D65 · Kiểm tra wheel backend trước khi cài · 15/12/2026

- Bối cảnh — D28 chỉ kiểm môi trường test. Docker vẫn thiếu Linux Engine.
- Quyết định — Dùng builder đã ghim trong môi trường riêng. Đọc wheel bằng thư
  viện chuẩn, so metadata, tệp với checkout và SHA-256 trong RECORD.
- Phương án khác — Chỉ đối chiếu venv hoặc chờ image ứng viên.
- Lý do — Kiểm được mã đóng gói và các mục loại trừ mà không import ứng dụng.
- Hệ quả — Kết quả phụ thuộc nội dung checkout, kể cả tệp chưa commit. Cần đánh
  giá lại nếu đổi builder hoặc định dạng metadata. Giữ nguyên hai script QA đang
  được đóng gói, chưa thay đổi phạm vi phát hành.
- Trạng thái — Kiểm chứng local [E10](evidence/phase-04.md), SEC-006 còn mở.
- Phê duyệt — Không thay CI, runtime, Dockerfile hay cổng duyệt release.

## D66 · Giữ hai lệnh QA trong checkout · 15/12/2026

- Bối cảnh — D65 phát hiện hai script QA trong wheel. Delivery xuất API từ
  backend trong checkout. README và handoff chạy smoke phiên từ cùng vị trí với
  Firebase Emulator. Không tìm thấy lời gọi từ ứng dụng đã cài trong repo.
- Quyết định — Thêm đúng hai đường dẫn vào danh sách loại trừ wheel của
  Hatchling. Kiểm thử độc lập với cấu hình để phát hiện tái đóng gói.
- Phương án khác — Giữ cả hai trong wheel hoặc loại cả thư mục scripts.
- Lý do — Hai công cụ chỉ phục vụ kiểm thử từ nguồn. Các lệnh vận hành khác cần
  tiếp tục có mặt trong gói.
- Hệ quả — Môi trường chỉ có wheel không còn gọi được hai lệnh QA này. Có thể
  khôi phục bằng cách gỡ hai mục loại trừ và điều chỉnh test tương ứng.
- Trạng thái — Đã kiểm chứng cục bộ [E10](evidence/phase-04.md), chưa xác minh
  CI.
- Phê duyệt — Giữ nguyên hành vi phiên, phân quyền, Dockerfile, workflow và cổng
  phát hành. Không cấp quyền triển khai.

## D67 · Xử lý cảnh báo websockets.legacy · 15/12/2026

- Bối cảnh — Pytest trên wheel D66 cảnh báo khi Web3 7.16.0 nạp
  web3.providers.legacy_websocket. Websockets 15.0.1 thỏa yêu cầu hiện tại của
  Web3 và uvicorn[standard].
- Quyết định — Giữ pin và cảnh báo. Kiểm thêm ràng buộc bắc cầu theo từng gói
  cha và extra trong môi trường kiểm thử. Đánh giá lại import khi có đề xuất
  nâng Web3, trước khi đổi phiên bản dùng cho blockchain.
- Phương án khác — Ẩn cảnh báo hoặc đổi phiên bản ngay.
- Lý do — Cảnh báo về API cũ vẫn cần theo dõi. Chưa phát hiện xung đột phiên bản
  trong venv. Thay pin cần kiểm hồi quy riêng.
- Hệ quả — Cảnh báo còn xuất hiện. Không kết luận về bản Linux hoặc an toàn của
  thư viện từ kiểm tra metadata.
- Trạng thái — Đã phân loại tại máy [E10](evidence/phase-04.md), SEC-006 mở.
- Phê duyệt — Chưa đổi dependency, hành vi ứng dụng, CI hoặc quyền phát hành.

## D68 · Liên kết báo cáo quét với image · 15/12/2026

- Bối cảnh — Delivery quét theo tag trước push. Chưa lưu báo cáo JSON và
  manifest đối ứng để kiểm digest FE và BE sau đó.
- Quyết định — Kiểm riêng hash của manifest gốc và ImageID của cấu hình. Ghi rõ
  báo cáo chỉ khớp cấu hình hay có tham chiếu digest. Từ chối RepoDigests không
  rỗng nhưng không chứa tham chiếu mong đợi.
- Phương án khác — Dựa vào tag hoặc so trực tiếp ImageID với digest manifest.
- Lý do — Tag có thể thay đổi. Hai digest mô tả hai đối tượng khác nhau.
- Hệ quả — Báo cáo trước push có thể chỉ khớp cấu hình. Cần kiểm riêng nguồn gốc
  CI và bằng chứng quét đúng digest trước phát hành.
- Trạng thái — Đã kiểm bằng dữ liệu giả [E10](evidence/phase-04.md). Chưa xác
  minh image thật. SEC-006 giữ IN_PROGRESS.
- Phê duyệt — Công cụ cục bộ. Giữ nguyên workflow, quyền truy cập và NO-GO.

## D69 · Ghi nhận ID image trước và sau push · 15/12/2026

- Bối cảnh — D68 thiếu liên kết giữa lần quét theo tag và digest sau push.
- Quyết định — Cho JSON Trivy đi qua stdin, chỉ giữ tag và ID cấu hình tạm. Ở
  nhánh push hiện có, đối chiếu ID và lấy đúng một RepoDigest cùng repo. Chỉ tải
  hai bản tóm tắt đã lọc, lưu 30 ngày.
- Phương án khác — Tải báo cáo thô hoặc chỉ dùng tên tag.
- Lý do — Hạn chế lộ thông tin cấu hình và phát hiện nhầm image.
- Hệ quả — Báo cáo thiếu nhóm quét hoặc sai định dạng làm job images lỗi. Đối
  chiếu sau push hoặc upload thất bại có thể chặn staging sau khi image đã lên
  registry. Không tự rollback. Kết quả config-only chưa chứng minh đã quét trực
  tiếp digest hoặc xử lý mọi cảnh báo.
- Trạng thái — Đã kiểm cục bộ bằng fixture [E10](evidence/phase-04.md). Chưa
  kiểm workflow thực. Giữ SEC-006 mở.
- Phê duyệt — Không đổi trigger, quyền, điều kiện push hoặc job triển khai.
  Không kích hoạt CI, push hoặc cấp phép release.

## D70 · Tách phạm vi quét bí mật và lỗ hổng · 15/12/2026

- Bối cảnh —
  [Bộ lọc Trivy 0.68.2](https://github.com/aquasecurity/trivy/blob/v0.68.2/pkg/result/filter.go)
  áp dụng severity cả cho secret. D69 có thể bỏ sót phát hiện dưới HIGH.
- Quyết định — Dùng cùng image Docker local cho hai lượt riêng. Lượt secret giữ
  mọi mức độ, bỏ stdout và chặn khi mã thoát khác 0. Lượt vuln giữ HIGH,CRITICAL
  và bằng chứng nhận dạng D69.
- Phương án khác — Quét chung và tự tính lại mã lỗi cho từng loại bằng Node.
- Lý do — Giữ cơ chế chặn của Trivy và không đưa nội dung bí mật vào artifact.
- Hệ quả — Mỗi image thêm một lần gọi Docker. Chưa đo chi phí CI. Khi phát hiện
  secret cần điều tra trong môi trường được phép, không in giá trị.
- Trạng thái — Đã kiểm bằng fixture [E10](evidence/phase-04.md). Còn chờ CI.
- Phê duyệt — Không đổi quyền, trigger hay job deploy. Không cấp phép release.

## D71 · Xác minh tranh chấp gửi bài trên PostgreSQL · 16/12/2026

- Bối cảnh — D34 thất bại trước khi kiểm khóa. Schema tạm không thấy citext từ
  migration 0002. Sau khi sửa, PostgreSQL báo trùng tên chỉ mục post_user do hai
  ràng buộc duy nhất của community_likes và community_bookmarks.
- Quyết định — Cho fixture tìm kiểu trong public, dùng schema_translate_map để
  định danh bảng ORM trong schema riêng. Trên DB trống tạo citext trong schema
  tạm. Đặt tên hai ràng buộc ORM theo đúng migration 0102 đã có.
- Phương án khác — Đổi tên riêng trong fixture hoặc chỉ kiểm SQLite. Cả hai cách
  đều bỏ sót chênh lệch metadata ORM trên PostgreSQL.
- Lý do — Giữ nguyên các cột và tính duy nhất, kiểm tranh chấp bằng hai kết nối
  thật mà không dùng bảng dữ liệu công khai.
- Hệ quả — Không thay migration hay DDL của DB đang vận hành. Wheel D66 là mốc
  lịch sử, dùng hash D71 cho lần build mới. Kết quả chỉ áp dụng khi đã có ID
  nháp. Yêu cầu tạo lại sau mất phản hồi vẫn thuộc D41.
- Trạng thái — D34 đã xác minh local [E10](evidence/phase-04.md). UI-006 còn
  REVIEW, chưa xác minh job Linux.
- Phê duyệt — Không sửa API, logic đăng, phân quyền, cấu hình production. D05,
  D06, D41 và cổng phát hành giữ nguyên.

## D72 · Làm mới lớp Alpine trong Delivery và kiểm thử local · 16/12/2026

- Bối cảnh — BuildKit lấy lại lớp apk upgrade từ cache. Trivy báo 29 HIGH ở
  backend dù Dockerfile đã có lệnh nâng cấp. Docker Desktop Linux đã chạy.
- Quyết định — Dùng --no-cache-filter runtime với backend và runner với
  frontend. Giữ cache builder, ngưỡng kích thước, pin và hai lượt quét D70. Dùng
  Nginx local cho /api và dữ liệu giả để đo D13 qua hai đường truy cập.
- Phương án khác — Xóa cache toàn bộ tốn công biên dịch lại FFmpeg. Chỉ thêm
  --pull vẫn có thể tái sử dụng lớp cũ trên digest đã pin.
- Lý do — Làm mới đúng hai stage chạy apk upgrade. Không bỏ qua cảnh báo.
- Hệ quả — Tăng thời gian build và phụ thuộc kho Alpine lúc build. Docker 29 và
  Trivy qua Docker cùng trả ID index trong lab. Khi đọc tar, Trivy trả digest
  cấu hình khác ID index. Không dùng hai giá trị thay nhau để ký duyệt.
- Trạng thái — Đã kiểm local [E10](evidence/phase-04.md), SEC-006 IN_PROGRESS,
  SEC-005 REVIEW. Chờ CI của ứng viên và reviewer.
- Phê duyệt — Không sửa cấu hình production, chính sách HTML, quyền hoặc hợp
  đồng. Giữ D05, D06 và cổng phát hành.

## D73 · Một vùng nội dung chính trong PublicShell · 16/12/2026

- Bối cảnh — Chrome và hai test mới xác nhận main lồng trên /install và trang
  không tìm thấy đề cử. Liên kết bỏ qua điều hướng đã trỏ tới main-content.
- Quyết định — Giữ main của PublicShell. Hai trang con dùng div cho khung trình
  bày. Chuyển cả hai selector chuyển động của trang cài đặt sang lớp nội dung.
- Phương án khác — Cho từng trang tự tạo main sẽ phải thay đổi hợp đồng layout
  và đích điều hướng dùng chung.
- Lý do — Một landmark chính, giữ phân cấp tiêu đề và liên kết tra cứu bằng.
- Hệ quả — Kiểm lại chuyển động thường, chế độ giảm chuyển động, vị trí CTA và
  image frontend sau build. Không đổi token hoặc hướng thiết kế D04.
- Trạng thái — Đã xác minh local [E10](evidence/phase-04.md), MOB-001 REVIEW.
- Phê duyệt — Trong phạm vi khả năng tiếp cận của thiết kế đã duyệt. Giữ D05,
  D06 và điều kiện nghiệm thu, phát hành.

## D74 · Áp dụng phần đầu trang chủ D04 trên route thật · 16/12/2026

- Bối cảnh — Bản dựng D73 hiển thị giao diện cũ tại /, mẫu D04 chỉ có trong
  development. DS-003 đạt. SEC-002 chưa đủ điều kiện nghiệm thu.
- Quyết định — Tách phần đầu trang thành HomeDiscovery. Dùng Newsreader, màu
  theo theme, một form GET /works và ba ảnh của D04 theo tỷ lệ cột 1:2:1. Liên
  kết mở tìm kiếm theo chủ đề. Giữ các nút theo phiên, điều hướng chung, câu
  giới thiệu, văn bản thành lập và mục đề cử công khai tải khi cuộn.
- Phương án khác — Chép nguyên pilot sẽ đưa dữ liệu minh họa vào ứng dụng. Đẩy
  truy vấn đề cử lên đầu trang sẽ đổi thời điểm tải và phạm vi cache khi chưa
  kiểm xong SEC-002.
- Lý do — Triển khai bố cục đã duyệt ngay trên /, giữ nguyên dữ liệu và quyền.
  Ảnh minh họa không đại diện cho quyết định công bố hay bằng xác lập.
- Hệ quả — Dòng tiêu đề ghi Chủ đề nổi bật. Tìm kiếm có thể trả danh sách rỗng.
  Times New Roman chỉ là font dự phòng của tên trang khi Newsreader chưa tải,
  tránh xuống dòng trên điện thoại. Không đổi token hoặc font chung.
- Trạng thái — Đã kiểm bản local [E10](evidence/phase-04.md). UI-001 vẫn
  BLOCKED, SEC-006 IN_PROGRESS. Chưa thay header, footer chung hoặc /works.
- Phê duyệt — D04 giữ nguyên. Đây là quyết định tích hợp kỹ thuật, chưa có duyệt
  nghiệm thu hoặc release. D05 và D06 còn hiệu lực.

## D75 · Biểu trưng trên trang công khai · 16/12/2026

- Bối cảnh — Người dùng yêu cầu bỏ logo góc trên và sửa logo bị cắt dưới phần
  chủ đề. Ở 390 px, ảnh 64×64 nằm trong khung bo tròn 64×80.
- Quyết định — Chỉ hiện chữ vàng và giữ liên kết trang chủ trên header
  PublicShell. Khung logo giới thiệu dùng tỷ lệ vuông theo bề rộng.
- Phương án khác — Ẩn ảnh bằng CSS vẫn tải ảnh thừa. Sửa tệp logo sẽ ảnh hưởng
  các vùng khác và không sửa được tỉ lệ khung.
- Lý do — Loại bỏ hình tròn lặp lại và giữ nguyên tài sản nhận diện D04.
- Hệ quả — Header các trang dùng chung PublicShell thay đổi. Chân trang, đăng
  nhập và không gian tài khoản giữ biến thể cũ.
- Trạng thái — Đã kiểm local [E10](evidence/phase-04.md).
- Phê duyệt — Theo yêu cầu trực tiếp về hai vị trí. Không thay cổng release.

## D76 · Vị trí biểu trưng giới thiệu · 16/12/2026

- Bối cảnh — Sau D75, người dùng yêu cầu đưa logo phía dưới vào giữa.
- Quyết định — Căn giữa theo chiều ngang, đặt logo trên tiêu đề ở mọi cỡ.
- Phương án khác — Chỉ căn giữa trên mobile sẽ giữ vị trí lệch trái ở desktop.
- Lý do — Dùng cùng bố cục dọc cho khối giới thiệu, giữ tỷ lệ vuông D75.
- Hệ quả — Không đổi nội dung, liên kết, header hay chân trang.
- Trạng thái — Đã kiểm local [E10](evidence/phase-04.md).
- Phê duyệt — Yêu cầu trực tiếp về vị trí logo. Chưa duyệt release.

## D77 · Khôi phục vị trí trong Thư viện đề cử · 16/12/2026

- Bối cảnh — M02 UI-002 cần trở về đúng tác phẩm ngay cả khi cùng một đề cử có
  mặt trong cả mục nổi bật lẫn danh sách.
- Quyết định — URL tiếp tục quyết định từ khóa, bộ lọc, thứ tự và trang. Lưu
  đường dẫn công khai, loại thẻ và vị trí dọc tại mục lịch sử đang mở. Khi quay
  lại, đọc một lần và chỉ đặt focus nếu còn thẻ khớp trong thư viện.
- Phương án khác — Chỉ dựa vào vị trí cuộn của trình duyệt hoặc lưu danh sách
  vào bộ nhớ lâu dài.
- Lý do — Vị trí cuộn không phân biệt hai thẻ cùng tác phẩm. Không cần thêm bản
  sao dữ liệu hay thay đổi chính sách cache.
- Hệ quả — Không lưu nội dung tác phẩm vào lịch sử. Không suy ra khả năng thu
  hồi từ kiểm thử Back. Giữ nguyên nguồn do quản trị chọn, API và quyền.
- Trạng thái — Đã kiểm tra cục bộ [E10](evidence/phase-04.md).
- Phê duyệt — Áp dụng D04 trong phạm vi UI-002. Không mở D05, D06 hay release.

## D78 · Cập nhật thư viện trước khi khôi phục thẻ · 16/12/2026

- Bối cảnh — Ở D77, khi trở về từ chi tiết trong thời gian dữ liệu còn mới,
  trình duyệt không hỏi lại danh sách. Thẻ đã biến mất vẫn có thể nhận focus.
- Quyết định — Dùng dấu vị trí D77 để yêu cầu lại danh sách khi gắn thư viện,
  kèm mục nổi bật nếu đang hiển thị. Chờ dữ liệu trước khi chọn thẻ. Nếu thẻ
  không còn, chuyển focus đến tiêu đề kết quả. Trang ngoài phạm vi giữ bộ lọc
  khi về trang đầu. Không dùng lại ảnh bìa cũ trong lúc kiểm tra.
- Phương án khác — Chỉ dựa vào TTL hoặc tải lại toàn bộ trang.
- Lý do — URL và vị trí đọc vẫn hữu ích dù danh sách thay đổi. Chỉ yêu cầu lại
  các phần công khai liên quan. Lượt mở với dữ liệu SSR còn mới giữ nguyên.
- Hệ quả — Có thêm độ trễ khi Back. Không thay đổi quyền, API, TTL, cache nguồn,
  quy tắc chọn nổi bật hay D04. Máy chủ vẫn có thể trả dữ liệu chưa cập nhật.
- Trạng thái — Đã kiểm chứng local một phần [E10](evidence/phase-04.md).
- Phê duyệt — Giữ các cổng SEC-002, D05, D06 và release.

## D79 · Điều hướng lặp và khôi phục tài liệu trong thư viện · 16/12/2026

- Bối cảnh — D78 xóa dấu thẻ sau Back đầu tiên. Khi Forward rồi Back lần nữa,
  thư viện có thể bỏ qua bước hỏi lại danh sách. Một nhánh xử lý khi mất thẻ còn
  chạy nhầm lúc người xem bấm vào ô tìm kiếm.
- Quyết định — Điều chỉnh phần đọc một lần của D77. Giữ dấu thẻ trong mục lịch
  sử gốc khi thẻ còn tồn tại. Chỉ chuyển focus đến tiêu đề nếu không tìm thấy
  thẻ khi khôi phục. Bỏ qua thao tác không mở thẻ. Khi trình duyệt tải lại tài
  liệu qua lịch sử, kiểm lại danh sách và giữ lần render đầu khớp HTML máy chủ.
  Nếu trình duyệt lưu trang vào BFCache, ẩn kết quả trước khi đóng băng và kiểm
  lại các danh sách đang dùng lúc khôi phục.
- Phương án khác — Chỉ xử lý lúc React gắn component hoặc tải lại toàn bộ trang
  cho mọi lần điều hướng.
- Lý do — Trang được giữ trong bộ nhớ có thể tiếp tục hoạt động mà không gắn lại
  component. Kiểm đúng luồng giúp giữ nguyên tìm kiếm và phân trang.
- Hệ quả — Thêm lượt đọc cho Back tiếp theo và khôi phục tài liệu. Dữ liệu trong
  HTML ban đầu vẫn phụ thuộc nguồn SSR. Không đổi TTL, API, grant, service
  worker, chỉ thị cache hay ngôn ngữ thiết kế.
- Trạng thái — Đã kiểm local, BFCache thật chưa xác minh
  [E10](evidence/phase-04.md).
- Phê duyệt — Giữ D04, D05, D06 và cổng phát hành. Không xác nhận SEC-002.

## D80 · Hủy lượt tải thư viện và bỏ gợi ý đã hết hiệu lực · 16/12/2026

- Bối cảnh — Khi rời danh sách rồi quay lại nhanh, lượt tải cũ có thể vẫn đang
  chạy. Gợi ý trước đó có thể ghi đè kết quả hoặc được chọn bằng Enter khi người
  xem đã đổi từ khóa.
- Quyết định — Dùng tín hiệu hủy của TanStack Query cho danh sách và phần nổi
  bật, ngừng theo dõi phần nổi bật khi bị ẩn. Kiểm tra tín hiệu sau một
  microtask trước khi gửi để bỏ lượt đã hủy ngay khi gắn component. Giữ hạn GET
  10 giây và lỗi 408. Xóa lựa chọn ngay khi sửa từ khóa, bỏ phản hồi đã hủy và
  chờ kết thúc thao tác ghép dấu trước khi tìm gợi ý.
- Phương án khác — Chỉ dựa vào khóa bộ lọc hoặc luôn tải lại trang.
- Lý do — Cùng một URL có thể được mở lại trước khi phản hồi đầu tiên tới. Việc
  hủy phải bao gồm cả trường hợp React Strict Mode đăng ký lại ngay lập tức.
- Hệ quả — Trình duyệt thiếu AbortSignal.any vẫn dùng hạn GET và bỏ kết quả
  không còn được theo dõi, nhưng yêu cầu đã gửi có thể chạy tiếp. Không đổi API
  máy chủ, quyền, TTL, nguồn nội dung hoặc D04.
- Trạng thái — Đã kiểm cục bộ [E10](evidence/phase-04.md). UI-002 còn phụ thuộc
  SEC-002.
- Phê duyệt — Giữ D05, D06 và cổng phát hành. Chưa duyệt triển khai hoặc nghiệm
  thu.

## D81 · Khôi phục vị trí sau khi thử tải lại thư viện · 16/12/2026

- Bối cảnh — D80 không hiện thẻ cũ khi Back lỗi nhưng xử lý như khi tác phẩm đã
  biến mất. Mốc đọc bị xóa và người dùng bàn phím mất vị trí khi thử lại.
- Quyết định — Khi Back không tải được danh sách, giữ mốc lịch sử và đưa focus
  đến Thử lại. Trong khi kiểm tra, hiện trạng thái tải và ẩn thẻ cũ. Khi có kết
  quả, tìm lại đúng đường dẫn và kiểu thẻ, chuyển đến tiêu đề kết quả nếu không
  còn thẻ. Tôn trọng focus người xem đã chuyển trong thư viện. Dùng màu chữ
  chính và phụ của theme cho thông báo.
- Phương án khác — Xóa mốc ngay khi gặp lỗi hoặc hiển thị lại dữ liệu cũ trong
  lúc chờ.
- Lý do — Lỗi tạm thời không xác nhận trạng thái của tác phẩm. Chữ đỏ nhạt trên
  nền sáng cũng không đủ tương phản.
- Hệ quả — Giữ URL, bộ lọc, số lần tự thử lại của ứng dụng và hợp đồng API.
  Không thêm lưu trữ, không đổi nguồn SSR hay phân quyền. Phạm vi là danh sách,
  chưa giải quyết lỗi tải riêng mục nổi bật.
- Trạng thái — Đã kiểm local [E10](evidence/phase-04.md), UI-002 còn phụ thuộc
  SEC-002.
- Phê duyệt — Áp dụng D04, giữ D05, D06 và cổng release. Không phê duyệt mới.

## D82 · Tải lại riêng phần tác phẩm nổi bật · 16/12/2026

- Bối cảnh — Khi phần nổi bật gặp lỗi, D81 có thể xóa mốc đọc của thẻ nổi bật dù
  lưới vẫn chứa cùng tác phẩm. Khi dựng trang, một lỗi mạng hoặc JSON cũng làm
  mất phần dữ liệu còn lại.
- Quyết định — Xử lý lỗi riêng từng phản hồi máy chủ, giữ hai lượt đọc song
  song. Trên trình duyệt, dùng lại thông báo lỗi D81 với nút Thử lại phần nổi
  bật. Khi quay lại, chỉ dùng kết quả từ đúng khu vực để khôi phục thẻ. Thử lại
  khu vực khác không xóa mốc đọc cũ.
- Phương án khác — Tải lại cả hai danh sách hoặc chuyển sang thẻ cùng URL trong
  lưới.
- Lý do — Tác phẩm có thể xuất hiện ở nhiều vị trí. Lỗi tải không chứng minh tác
  phẩm đã bị gỡ. Tải lại lưới sẽ thêm yêu cầu và làm gián đoạn phần đã đọc được.
- Hệ quả — Giữ nguồn do quản trị chọn, giới hạn ba tác phẩm, TTL 30 và 60 giây,
  bộ lọc và URL. Không suy ra dữ liệu đã được thu hồi tại nguồn từ trạng thái
  giao diện.
- Trạng thái — Kiểm cục bộ [E10](evidence/phase-04.md). UI-002 vẫn chờ SEC-002.
- Phê duyệt — Theo D04 và D77–D81. Giữ D05, D06 và cổng phát hành.

## D83 · Tuổi dữ liệu ban đầu và bộ lọc trước hydration · 16/12/2026

- Bối cảnh — Khi các tệp ứng dụng tải chậm, TanStack Query bắt đầu lại thời hạn
  dữ liệu từ lúc React tiếp quản. Biểu mẫu lọc cũng có thể gửi rỗng danh mục và
  thẻ trước khi nhận các lựa chọn.
- Quyết định — Ghi thời điểm bắt đầu đọc trên máy chủ trong dữ liệu nội bộ của
  trang. Dùng initialDataUpdatedAt cho hai truy vấn, giữ thời hạn 30 giây cho
  nổi bật và 60 giây cho danh sách. Kiểm lại khi đồng hồ máy chủ nằm trong tương
  lai so với máy khách. Nếu danh sách lựa chọn chưa có giá trị đang lọc, giữ giá
  trị từ URL trong một lựa chọn ẩn, không đưa nó vào danh sách chọn mới.
- Phương án khác — Đọc lại cả hai truy vấn ở mọi lượt mở, hoặc coi HTML luôn mới
  khi React tiếp quản.
- Lý do — Không cần gọi trùng khi trang tải nhanh. Hai phần có thể hết hạn riêng
  trong khi chờ. Người xem có thể gửi bộ lọc ngay khi HTML được hiển thị.
- Hệ quả — Thời điểm đọc trang không xác định tuổi dữ liệu trong cache Next hoặc
  Redis. Đồng hồ lệch có thể phát sinh yêu cầu đọc thêm. Không sửa quyền, nguồn,
  TTL, API máy chủ hay cơ chế streaming dùng chung. Chưa hỗ trợ đầy đủ khi tắt
  hẳn JavaScript.
- Trạng thái — Đã kiểm cục bộ [E10](evidence/phase-04.md). Chưa dùng kết quả này
  để xác nhận SEC-002.
- Phê duyệt — Giữ D04, D05, D06 và cổng phát hành. Thay chính sách cache nguồn
  cần đánh giá riêng.

## D84 · Bộ lọc thư viện khi dữ liệu đến muộn hoặc đổi bố cục · 16/12/2026

- Bối cảnh — React tạo lại ô chọn khi số lựa chọn thay đổi. Giá trị đã xóa tự
  xuất hiện lại và người dùng mất focus. Khi bảng lọc đang mở, CSS ẩn bảng ở mốc
  lg nhưng trang vẫn bị khóa cuộn.
- Quyết định — Giữ nguyên ô chọn, dùng slug làm khóa để thay nhãn tạm bằng nhãn
  thật. Dùng URL của thư viện làm khóa biểu mẫu ở cả hai bố cục. Khi chuyển sang
  thanh lọc desktop, đóng bảng mobile như khi hủy, khôi phục cuộn và đưa focus
  đến Danh mục.
- Phương án khác — Lưu tất cả giá trị vào state React hoặc tự áp dụng bộ lọc khi
  đổi chiều màn hình.
- Lý do — Giữ được thao tác trên HTML trước khi React tiếp quản. Người xem quyết
  định khi nào áp dụng thay đổi.
- Hệ quả — Thay đổi chưa áp dụng trong bảng mobile bị hủy khi bảng đóng. Không
  ghi URL khi đổi bố cục. Giữ giao diện D04, API, quyền và thời hạn cache hiện
  hành.
- Trạng thái — Kiểm chứng cục bộ [E10](evidence/phase-04.md). UI-002 vẫn chờ
  SEC-002.
- Phê duyệt — Trong phạm vi UI-002. Giữ D05, D06 và cổng phát hành. Không có phê
  duyệt mới.

## D85 · Đóng bảng lọc khi chuyển lịch sử thư viện · 16/12/2026

- Bối cảnh — Back và Forward giữa hai URL /works có thể dùng lại cùng component.
  Biểu mẫu đổi theo URL nhưng bảng lọc cũ vẫn che kết quả, giữ khóa cuộn và làm
  mất focus.
- Quyết định — Gắn trạng thái mở với bộ tham số thư viện. Khi tham số đổi, hủy
  bản nháp chưa áp dụng và đóng bảng. Nếu nút cũ đã rời DOM và focus về body,
  trả focus cho nút Bộ lọc mới mà không cuộn. Ưu tiên khôi phục thẻ tác phẩm đã
  lưu.
- Phương án khác — Thêm mục lịch sử cho mỗi lần mở bảng hoặc chặn sự kiện Back.
- Lý do — Giữ lịch sử trình duyệt và URL hiện có, không can thiệp điều hướng
  Next. Khi chỉ tải thêm nhãn danh mục, tham số không đổi nên vẫn giữ bản nháp
  theo D84.
- Hệ quả — Quay lại URL trước không tự mở lại bảng. Muốn giữ thay đổi cần áp
  dụng trước khi rời trang.
- Trạng thái — Đã kiểm cục bộ [E10](evidence/phase-04.md). Chưa nghiệm thu
  UI-002.
- Phê duyệt — Giữ D04, D05, D06 và cổng phát hành. Không đổi nghiệp vụ, quyền
  hay TTL.

## D86 · Kiểm tra lại tác phẩm trước khi hiển thị thư viện · 16/12/2026

- Bối cảnh — SEC-002, [E10](evidence/phase-04.md). Trên image D85, sau khi API
  giả loại tác phẩm, HTML mới và Back vẫn hiển thị nội dung đó. Đây là thử
  nghiệm cục bộ, chưa xác nhận ảnh hưởng trên dữ liệu thực.
- Đề xuất — Trong /works, dùng no-store khi Next đọc danh sách và phần nổi bật.
  Khi quay lại bộ lọc đã mở, kiểm tra lại hai phần áp dụng trước khi hiện thẻ.
  Giữ trạng thái chờ, lỗi và thử lại riêng, không dùng bản cũ khi mất mạng. Giữ
  nguyên API, kiểm tra quyền, Redis, cấu hình triển khai và D04.
- Phương án khác — Giảm TTL vẫn có khoảng dữ liệu cũ. Xóa cache theo sự kiện cần
  thiết kế riêng để đồng bộ nhiều tầng và xử lý sự kiện đến chậm.
- Lý do — Truy vấn lại nguồn có kiểm tra trạng thái xuất bản trước khi tạo HTML.
  Khi chuyển lịch sử trong ứng dụng, HTML mới có thể không được yêu cầu.
- Hệ quả — Tăng số lượt đọc API. Đo số yêu cầu, p95, chi phí truy vấn và LCP
  trên cùng dữ liệu, kiểm không đọc trùng khi khởi tạo. Đối chiếu ca còn công
  khai, ẩn, chuyển riêng tư, phản hồi muộn và lỗi. Nếu không đạt, giữ chặn phát
  hành và tách thay đổi để hoàn tác local.
- Trạng thái — APPROVED tại local ngày 17/12/2026. Xem D91.
- Phê duyệt — Người dùng duyệt sửa và thử D86 tại local. D05, D06 và duyệt phát
  hành vẫn tách riêng.

## D87 · Điều hướng khi tăng cỡ chữ và xoay ngang · 16/12/2026

- Bối cảnh — Ở 320 px và cỡ chữ 200%, chân trang rộng tới 416 px, menu bị cắt và
  thanh dưới cao hơn phần chừa sẵn. Khi xoay ngang, vùng khuyết có thể che nút
  menu. Header cao 121 px che liên kết đang nhận Tab ở 667 × 375.
- Quyết định — Giữ nhãn và thứ tự điều hướng D04. Dùng chiều cao thực của thanh
  dưới gồm cả vùng an toàn để tính khoảng cuộn. Cho phép các cột menu và liên
  kết chân trang xuống dòng. Giới hạn kích thước biểu trưng và biểu tượng khi
  chữ lớn, chừa chỗ cho vùng khuyết hai bên và header.
- Phương án khác — Đặt một chiều cao cố định lớn cho mọi màn hình hoặc thu nhỏ
  chữ. Cách đầu lãng phí chỗ khi ít dòng, cách sau làm mất tác dụng của tùy chọn
  chữ lớn.
- Lý do — Số dòng thay đổi theo độ rộng, vai trò và cỡ chữ. ResizeObserver đo cả
  viền và padding để không cộng vùng an toàn hai lần.
- Hệ quả — Trước lần đo đầu dùng CSS dự phòng. Khi đổi bố cục hoặc rời trang,
  trả giá trị CSS gốc khi thanh biến mất.
- Trạng thái — Kiểm cục bộ [E10](evidence/phase-04.md), MOB-001 còn REVIEW.
- Phê duyệt — Trong phạm vi M08 theo D04. Không thay đổi định hướng thiết kế,
  đường dẫn, quyền hay cache. D86 vẫn chờ duyệt. Giữ D05, D06 và cổng phát hành.

## D88 · Vị trí đọc khi đổi cỡ chữ và xoay màn hình chat · 16/12/2026

- Bối cảnh — Sự kiện cuộn do ứng dụng đưa danh sách xuống cuối có thể tới sau
  khi chữ đã xuống dòng lại. Khoảng cách đo khi đó khiến chat hiểu nhầm người
  dùng đã cuộn lên. Bàn phím và cỡ chữ 200% còn làm vùng đọc hẹp đi.
- Quyết định — Ghi nhận vị trí thực sau khi tự cuộn và bỏ qua sự kiện trùng vị
  trí khi đang ở cuối. Theo dõi kích thước danh sách xuyên suốt hai bố cục chat
  chuyên biệt. Dựa vào chiều cao khung chat để giảm khoảng đệm và ẩn biểu tượng
  trang trí ở khung thấp, giữ tiêu đề phòng, điều kiện hạng và cỡ chữ. Dành
  khoảng cuộn cho viền focus.
- Phương án khác — Luôn cuộn xuống cuối khi đổi kích thước sẽ kéo người đang đọc
  lịch sử ra khỏi tin đang xem. Chỉ dựa vào chiều cao màn hình có thể bỏ sót bàn
  phím ảo.
- Lý do — Vị trí cuộn giúp phân biệt thao tác của người đọc với sự kiện tự căn
  cuối đến trễ. Khung chat đã phản ánh visualViewport.
- Hệ quả — Duy trì một ResizeObserver khi danh sách hiện diện ở trang chat
  riêng, ngắt khi tháo. Khi ở lịch sử giữ độ lệch cuộn, không cam kết cùng một
  dòng chữ sau khi nội dung xuống dòng lại.
- Trạng thái — Kiểm cục bộ [E10](evidence/phase-04.md). UI-008 còn REVIEW.
- Phê duyệt — Trong phạm vi D04. Giữ D05, D06, D30 và cổng phát hành. D86 vẫn
  chờ phê duyệt.

## D89 · Webhook thu phí hồ sơ đến đồng thời · 17/12/2026

- Bối cảnh — [SEC-003](TASKS.md), [E10](evidence/phase-04.md). Hai tiến trình có
  thể cùng không tìm thấy sự kiện trước khi khóa đơn. Sau khi có khóa, tiến
  trình thứ hai tiếp tục thêm cùng mã sự kiện và gặp lỗi duy nhất ở PostgreSQL.
  Nhánh nạp ví kiểm tra trùng sau khi khóa và đã qua ca thử.
- Quyết định — Chuyển lần đọc mã sự kiện sang sau khi khóa đơn, kể cả khi tìm
  qua mã dự phòng. Chỉ xác nhận trùng cho đúng đơn và dữ liệu hợp lệ. Không tạo
  thêm sự kiện, đổi trạng thái, gửi thông báo hoặc xếp hàng cấp bằng lần hai.
  Giữ kiểm tra chữ ký, số tiền, tiền tệ và quyền. Tách trường hợp xung đột với
  đơn khác. Giữ nguyên schema, sổ cái và API.
- Phương án khác — Chỉ chờ bên gửi thử lại sẽ để lần xử lý đồng thời bị lỗi. Bỏ
  qua mọi lỗi trùng khóa có thể che vi phạm toàn vẹn khác.
- Lý do — Khóa đơn đã tuần tự hóa hai giao dịch nhưng lần đọc trước khóa có thể
  cũ.
- Hệ quả — Callback lặp cũng phải đợi khóa đơn. Phát lại trên API giả lập vẫn có
  hai truy vấn SQL, p95 tăng 0,385 ms trong lần đo local. Cần đối chiếu staging.
  Nếu hồi quy, dừng phát hành, hoàn tác riêng thay đổi service, giữ ca kiểm và
  đối soát. Không đảo giao dịch.
- Trạng thái — APPROVED cho sửa và kiểm thử tại local. SEC-003 ở REVIEW, M13
  NO-GO.
- Phê duyệt — Ngày 17/12/2026 người dùng duyệt D89 theo D06, giới hạn kiểm tra
  mã sự kiện sau khóa cho cùng đơn. Không cấp phép deploy. D05 và D86 vẫn chờ
  duyệt, D04 giữ nguyên.

## D90 · Kiểm webhook trên bảng do migration tạo · 17/12/2026

- Bối cảnh — Schema ORM ở D89 không có vai trò được Alembic tạo sẵn. Chạy trực
  tiếp trên bảng đã migration phát sinh trùng uq_roles_code trong bước tạo dữ
  liệu thử.
- Quyết định — Dùng lại vai trò có sẵn trong fixture. Engine truyền vào nhận
  schema đã chuẩn bị. Chỉ tạo bảng ở bước khởi tạo SQLite hoặc schema PostgreSQL
  thử.
- Phương án khác — Xóa dữ liệu seed hoặc luôn dùng bảng ORM sẽ bỏ sót chênh lệch
  giữa hai môi trường.
- Lý do — Kiểm cả mô hình trống và trạng thái sau migration.
- Hệ quả — Ca đơn dự phòng trong schema ORM cũng có sẵn vai trò để kiểm hồi quy.
  Không đổi quyền hoặc mã thanh toán.
- Trạng thái — Kiểm cục bộ [E10](evidence/phase-04.md). SEC-003 còn REVIEW.
- Phê duyệt — D89 cho phép kiểm local. D05, D06 và M13 vẫn áp dụng.

## D91 · Thư viện kiểm tra lại trạng thái công khai · 17/12/2026

- Bối cảnh — D86 tái hiện thẻ đã ẩn trong HTML và khi trở về bộ lọc cũ.
- Quyết định — Dùng no-store cho danh sách và mục nổi bật khi tạo HTML và khi
  trình duyệt kiểm tra lại. Đánh dấu truy vấn ngừng sử dụng là cũ sau khi rời
  trang. Ẩn từng phần đang đọc, gặp lỗi hoặc mất mạng.
- Phương án khác — Đọc lại ngay mỗi lần gắn component gây yêu cầu trùng lúc khởi
  tạo. TTL ngắn vẫn cho phép hiển thị thẻ cũ.
- Lý do — Giữ dữ liệu HTML mới ở lần đầu, buộc kiểm tra khi quay về dù URL không
  có dấu vết mở chi tiết.
- Hệ quả — Tăng lượt đọc khi tạo HTML và khi quay lại. Cần so p95 API và số truy
  vấn SQL trên cùng dữ liệu. Không đổi API, quyền, Redis hay thiết kế.
- Trạng thái — Đã kiểm cục bộ theo [E10](evidence/phase-04.md). SEC-002 BLOCKED.
- Phê duyệt — Người dùng duyệt D86 tại local ngày 17/12/2026. Giữ D05, D06 và
  M13 NO-GO.

## D92 · Giữ cảnh báo gửi tin trong vùng đọc · 17/12/2026

- Bối cảnh — UI-008, Chrome ở 320 px với cỡ chữ 200% cắt dòng cuối khi gửi thất
  bại. Phần đệm an toàn nằm giữa ô soạn và thông báo.
- Quyết định — Khi có lỗi gửi trong phòng chat trên điện thoại, dành mép dưới
  cho cảnh báo. Cho cuộn thông báo dài, giữ tối thiểu một dòng tin trong danh
  sách và xếp tên phòng cùng thông tin hạng trên một hàng nếu đủ chỗ. Rút gọn
  câu báo lỗi kết nối, giữ bản nháp và nút Thử gửi lại.
- Phương án khác — Thu nhỏ chữ làm mất tác dụng của thiết lập trợ năng. Cắt dòng
  sẽ làm mất nội dung lỗi do API trả về.
- Lý do — Tránh che thao tác khi bàn phím và vùng khuyết cùng chiếm chỗ.
- Hệ quả — Vùng đọc lịch sử thu hẹp khi có lỗi. Ở 320 px và chữ 200%, ô nhập vẫn
  hẹp. Thử bàn phím và đọc thông báo dài trên máy thật.
- Trạng thái — Kiểm tại local, UI-008 REVIEW. [E10](evidence/phase-04.md).
- Phê duyệt — Điều chỉnh bố cục trong D04. Không đổi quyền, cách gửi, mã chống
  trùng hoặc quy trình thông báo. Giữ D05, D06, D30 và M13 NO-GO.

## D93 · Thu hồi trong khi API ghi cache · 17/12/2026

- Bối cảnh — C1, SEC-002. Khi lệnh ghi Redis bị giữ sau khi đọc SQL, phiên khác
  có thể commit HIDDEN hoặc PRIVATE trước khi API trả danh sách và mục nổi bật.
  D91 chỉ kiểm lại ở lần đọc mới. [E10](evidence/phase-04.md).
- Quyết định — Dùng lại phép kiểm công khai theo nhóm ID sau khi chờ ghi cache.
  Nếu có thẻ không còn hợp lệ, đọc lại trực tiếp từ DB, giữ bộ lọc, tổng và giới
  hạn. Không lặp ghi hoặc tự gọi lại không giới hạn.
- Phương án khác — Giảm TTL hoặc chỉ tăng generation không thu hồi phản hồi đã
  tạo. Khóa hàng qua I/O Redis có thể làm chậm việc ẩn tác phẩm.
- Lý do — Thu hẹp khoảng chờ sau khi kiểm quyền mà không đổi quy tắc hiện tại.
- Hệ quả — Tăng tối đa một truy vấn kiểm tra theo nhóm khi ghi kết quả có thẻ.
  Có thêm lượt đọc khi thay đổi trạng thái. Không thể thu hồi byte đã gửi.
- Trạng thái — APPROVED tại local, đã kiểm hai API. SEC-002 vẫn BLOCKED.
- Phê duyệt — Người dùng duyệt D93 ngày 17/12/2026 cho danh sách và mục nổi bật
  tại local. Không đổi quy tắc quyền, hợp đồng API hay cấu hình Redis. D05, D06
  và M13 NO-GO vẫn áp dụng.

## D94 · Đối chiếu bản cài và hai image sau D91–D93 · 17/12/2026

- Bối cảnh — Máy phát triển còn hai gói Next.js lệch phiên bản, image D88b có
  trước thay đổi thư viện và chat. DB Trivy có sẵn đã quá mốc cập nhật.
- Quyết định — Kiểm bản sao sạch theo D64 và dựng lại image frontend và backend
  theo D72. Tải riêng DB công khai, quét ngoại tuyến, đối chiếu đúng config
  Linux amd64 qua index và manifest của image đã dựng.
- Phương án khác — Cài đè tại workspace ảnh hưởng môi trường đang dùng. Báo cáo
  cũ không kiểm được thay đổi mới.
- Lý do — Tách kết quả bản sạch, bản phát triển và bản phát hành.
- Hệ quả — Có đối chứng cục bộ cho D93. Kết quả cục bộ chưa xác nhận trạng thái
  CI, SHA production hay kết quả ngoài phạm vi quét.
- Trạng thái — SEC-006 IN_PROGRESS. [E10](evidence/phase-04.md).
- Phê duyệt — Kiểm thử local theo D64, D70, D72. Chưa cho phép push, truy cập
  staging hoặc phát hành. D05, D06 và M13 giữ nguyên.

## D95 · Thu hồi trên chi tiết tác phẩm và thẻ liên quan · 17/12/2026

- Bối cảnh — SEC-002, C1. Trạng thái của tác phẩm có thể đổi sau khi phân giải
  đường dẫn. Phiên bản tác phẩm chính không phản ánh thay đổi trên thẻ liên
  quan. Trước sửa, 15/24 tình huống có phản hồi đầu sai trong lab.
- Quyết định — Đọc trực tiếp trạng thái xuất bản và hiển thị theo nhóm ID sau
  thao tác cache cuối. Chỉ nhận bản cache khớp ID đã phân giải. Trả 404 cho tác
  phẩm không còn truy cập công khai hoặc theo link. Giữ chuyển hướng hợp lệ, áp
  dụng noindex cho UNLISTED. Chỉ giữ thẻ liên quan còn công khai và đủ điều kiện
  hiển thị. Không cập nhật ngược cache trong bước này.
- Phương án khác — Chờ TTL vẫn có khoảng dữ liệu cũ. Đọc riêng từng thẻ làm tăng
  số truy vấn theo số thẻ. Giữ khóa qua Redis kéo dài giao dịch.
- Lý do — Kiểm lại các ID trong cùng câu lệnh, tránh dùng đối tượng ORM tải từ
  trước lúc chờ Redis. Tách quyền xem theo link khỏi quyền liệt kê.
- Hệ quả — Thêm một lệnh SQL mỗi phản hồi có chi tiết. Không thu hồi được nội
  dung đã gửi trước khi trạng thái đổi. Không thay quy tắc quyền hay Redis.
- Trạng thái — APPROVED tại local. [E10](evidence/phase-04.md). SEC-002 vẫn
  BLOCKED, M13 NO-GO.
- Phê duyệt — Người dùng duyệt sửa và thử D95 tại local ngày 17/12/2026. D05,
  D06 và cổng phát hành còn hiệu lực.

## D96 · Xác minh lại backend sau D95 · 17/12/2026

- Bối cảnh — Image D94 có trước khi sửa chi tiết.
- Quyết định — Kiểm lại wheel, build image backend từ bản sao sạch và đối chiếu
  nội dung trước khi quét ngoại tuyến.
- Phương án khác — Dùng lại digest cũ sẽ bỏ qua D95.
- Lý do — Gắn kết quả kiểm thử với đúng mã đã đóng gói.
- Hệ quả — Cần kiểm lại sau thay đổi tiếp theo và trên CI theo D72.
- Trạng thái — Đạt tại local, SEC-006 IN_PROGRESS. [E10](evidence/phase-04.md).
- Phê duyệt — Trong phạm vi kiểm thử local. Chưa duyệt push, staging hay
  release.

## D97 · Kiểm tra lại kết quả tìm kiếm sau cache · 17/12/2026

- Bối cảnh — C1, SEC-002. Khi bộ nhớ đệm cập nhật chậm, 9/9 ca ban đầu còn tác
  phẩm đã ẩn, riêng tư hoặc không niêm yết. D95 chỉ xử lý API chi tiết.
- Quyết định — Kiểm theo nhóm ID và slug bằng truy vấn mới sau khi đợi cache và
  ghi nhận sự kiện. Nếu trang tìm kiếm có mục mất quyền hiển thị, truy vấn lại
  với bộ lọc, thứ tự, cursor và kích thước trang gốc. Với gợi ý, giữ đúng loại,
  nhãn và slug còn hợp lệ, kể cả điều kiện của thẻ và danh mục. Với mục liên
  quan, kiểm đồng thời nguồn và thẻ. Trả danh sách trống nếu nguồn không còn
  công khai.
- Phương án khác — Rút ngắn TTL vẫn có khoảng trả dữ liệu cũ. Lọc bớt kết quả
  tìm kiếm có thể làm sai phân trang. Kiểm từng mục làm số truy vấn tăng theo số
  thẻ.
- Lý do — Áp dụng lại điều kiện hiện hữu trên dữ liệu hiện tại trước khi trả
  phản hồi, giảm phụ thuộc vào thời điểm xóa cache.
- Hệ quả — Thêm một truy vấn khi có kết quả và bật cache. Trang tìm kiếm sai cần
  đọc lại. Số kết quả và thời gian trong sự kiện tìm kiếm phản ánh thời điểm
  trước lần kiểm cuối. Chưa bảo đảm thu hồi nội dung đã gửi hoặc thay đổi sau
  lần đọc cuối. Không đổi quyền, schema, API hay cấu hình Redis.
- Trạng thái — APPROVED tại local. [E10](evidence/phase-04.md). SEC-002 còn
  BLOCKED.
- Phê duyệt — Người dùng duyệt sửa và kiểm thử D97 tại local ngày 17/12/2026.
  D05, D06 và M13 giữ nguyên.

## D98 · Thu hồi khi đang chia sẻ tác phẩm · 17/12/2026

- Bối cảnh — Khi trạng thái đổi lúc phát token hoặc chờ ghi nhận lượt quét, QR
  và chuyển hướng còn hợp lệ ở lượt đầu. Ảnh chia sẻ vẫn có thể trả nội dung cũ
  khi mất quyền trong lúc tải bìa.
- Quyết định — Kiểm lại token gắn đúng tác phẩm công khai sau cấp mã và sau giao
  dịch ghi lượt quét. Trước khi gửi ảnh, đọc mới chi tiết ngoài cache React.
  Kiểm ID, trạng thái hiển thị và quan hệ ảnh đang dùng. Ảnh dự phòng dùng nội
  dung mới. Nếu kiểm tra không đạt, trả 404 và no-store.
- Phương án khác — Dựa vào lượt đọc đầu bỏ sót thay đổi trong lúc chờ. Giữ giao
  dịch DB qua toàn bộ quá trình tải ảnh làm tăng thời gian giữ kết nối.
- Lý do — Giữ nguyên kiểm tra quyền, URL, bộ đếm và thiết kế. Không tự động
  chuyển sang ảnh chứa tiêu đề cũ khi mất bìa do thu hồi.
- Hệ quả — Thêm một truy vấn liên kết với QR và tối đa một lượt đọc chi tiết cho
  ảnh chia sẻ. Lượt quét đã ghi có thể tồn tại dù lần kiểm cuối từ chối. Không
  thu hồi bản đã tải về. Không đổi quyền mở UNLISTED bằng liên kết trực tiếp.
- Trạng thái — APPROVED local. [E10](evidence/phase-04.md). SEC-002 BLOCKED.
- Phê duyệt — Người dùng duyệt D98 tại local ngày 17/12/2026. D05, D06 và M13
  giữ nguyên.

## D99 · Phân phối media khi quyền thay đổi · 17/12/2026

- Bối cảnh — Tại local, thay đổi trạng thái trong khi đọc tệp có thể khiến phản
  hồi đầu vẫn trả ảnh. Một số nhánh poster cho phép trình duyệt lưu 300 giây.
- Quyết định — Dùng chung bước kiểm tra trước khi truy cập nguồn và sau khi
  chuẩn bị phản hồi. Lượt sau đọc mới quan hệ, tệp và ngữ cảnh xuất bản, kiểm
  lại nguồn và quyền hiện có. So sánh ID, SHA-256, MIME và trạng thái mã hóa với
  bản đầu. Dùng private, no-store cho poster lưu sẵn và chuyển hướng poster.
- Phương án khác — Chỉ đổi header không giải quyết yêu cầu đang chờ. Giữ khóa DB
  qua đọc tệp và xử lý video làm tăng thời gian giữ khóa.
- Lý do — Không để bản ORM đã đọc trước khi chờ quyết định quyền trả dữ liệu.
  Duy trì kiểm tra quản trị, quyền mở bằng liên kết, Range, URL và nhà cung cấp.
- Hệ quả — Tốn thêm lần đọc DB và có thể tải lại poster. Không vô hiệu hóa được
  bản đã nhận, URL ký đã phát hoặc thay đổi sau lần đọc cuối.
- Trạng thái — APPROVED tại local. [E10](evidence/phase-04.md). SEC-002 còn
  BLOCKED.
- Phê duyệt — Người dùng duyệt D99 tại local ngày 17/12/2026. Chưa cho phép
  staging, push hay deploy.

## D100 · Đối chiếu bản đóng gói sau D99 · 17/12/2026

- Bối cảnh — D98 đổi cả hai ứng dụng, D99 đổi backend.
- Quyết định — Dựng lại từ bản sao kiểm hash, đối chiếu digest và quét Trivy
  ngoại tuyến.
- Phương án khác — Dùng lại D94/D97 bỏ sót thay đổi chia sẻ và media.
- Lý do — Kiểm đúng mã có trong image.
- Hệ quả — Kết quả chỉ áp dụng cho bản local trước sửa xác minh.
- Trạng thái — SEC-006 IN_PROGRESS. [E10](evidence/phase-04.md).
- Phê duyệt — Trong phạm vi local. Chưa có lệnh push, staging hoặc phát hành.

## D101 · Xác minh khi trạng thái bằng vừa thay đổi · 17/12/2026

- Bối cảnh — Token, số bằng và mã giao dịch đều có thể báo VALID ở lượt đầu khi
  trạng thái chuyển sang thu hồi lúc chờ đọc cache, gateway hoặc ghi cache.
- Quyết định — Đọc lại bằng đúng khóa đã chuẩn hóa sau bước chờ cuối và làm mới
  đối tượng ORM. Chỉ dùng proof khi cùng bằng, phiên bản, hồ sơ và phiên bản
  proof. Tính trạng thái, tính toàn vẹn và thông tin công khai từ lần đọc mới
  trước khi ghi audit một lần.
- Phương án khác — Đọc lại từ cache proof không phản ánh thu hồi local. Khóa
  hàng qua cuộc gọi mạng làm tăng thời gian chờ.
- Lý do — Không áp proof cũ cho bản thay thế. Nếu không còn tìm được đúng phiên
  bản, trả NOT_FOUND cho lượt đó. Giữ nguyên xác minh bằng đã cấp khi chỉ ẩn tác
  phẩm trong thư viện.
- Hệ quả — Thêm một lượt tra cứu DB khi ban đầu tìm thấy bằng. Token cũ có thể
  cần hai truy vấn mỗi lượt. Không thực hiện lại RPC. Thay đổi sau lần đọc cuối
  vẫn cần tra cứu mới.
- Trạng thái — APPROVED local. [E10](evidence/phase-04.md). SEC-002 BLOCKED.
- Phê duyệt — Người dùng duyệt D101 tại local. Không thay quyền, quy tắc proof,
  smart contract hoặc API. D05, D06 và M13 giữ nguyên.

## D102 · Kiểm tra lại bằng khi quay lại trang xác minh · 17/12/2026

- Bối cảnh — Chrome vẫn hiển thị bằng có hiệu lực khi mất mạng và khi mô phỏng
  khôi phục trang đã lưu dù bằng vừa bị thu hồi.
- Quyết định — Ẩn kết quả và lịch sử khi ngoại tuyến, khuất tab hoặc trước lúc
  trình duyệt lưu trang vào BFCache. Khi trang hoạt động trở lại và có mạng,
  dùng khóa truy vấn mới cho cả hai, giữ trạng thái chờ và lỗi hiện có.
- Phương án khác — Chỉ tải lại khi kết nối lại vẫn cho phép thấy kết quả cũ khi
  mất mạng hoặc trong lúc chờ phản hồi.
- Lý do — Phản hồi của phiên trước có thể đến sau khi người dùng trở lại trang.
- Hệ quả — Có thể tăng lượt gọi API. Chỉ điều chỉnh hai truy vấn của màn hình
  xác minh, giữ nguyên giao diện đã duyệt, quyền và cấu hình cache chung.
- Trạng thái — APPROVED tại local. [E10](evidence/phase-04.md) ghi riêng phạm vi
  mô phỏng và kiểm tra thực tế.
- Phê duyệt — Người dùng duyệt D102 sửa và kiểm thử local. D05, D06 và cổng phát
  hành M13 giữ nguyên.

## D103 · Tách kiểm thử Back, BFCache và chuyển tab · 17/12/2026

- Bối cảnh — Back với no-store trên Chrome có thể tải lại tài liệu. Playwright
  mặc định tắt BFCache và mô phỏng tiêu điểm.
- Quyết định — Kiểm Back với header gốc. Trong ca BFCache riêng, chỉ thay
  Cache-Control của HTML giả tại trình kiểm thử, yêu cầu pageshow do Chrome phát
  với persisted=true và kiểm DOM ngay trong sự kiện. Đối chiếu chuyển tab bằng
  phiên Chrome tạm không giả lập tiêu điểm.
- Phương án khác — Chỉ phát sự kiện giả không chứng minh trình duyệt đã lưu hoặc
  khôi phục tài liệu.
- Lý do — Tránh tính nhầm tải lại trang là khôi phục và tránh bỏ sót lỗi khi
  trang vẫn gắn trong tab.
- Hệ quả — Ca BFCache chạy với máy chủ standalone local. Không thay cấu hình
  cache ứng dụng hay API. Không suy rộng số liệu ra thiết bị thật.
- Trạng thái — Đã kiểm tại local theo [E10](evidence/phase-04.md).
- Phê duyệt — Kiểm thử trong D86, D102. Không mở rộng D05, D06 hoặc quyền phát
  hành.

## D104 · Thư viện khi quay lại tab đang mở · 17/12/2026

- Bối cảnh — [E10](evidence/phase-04.md) ghi nhận khi quay lại tab trong thời
  gian dữ liệu còn được coi là mới, /works không đọc lại danh sách và mục nổi
  bật. D86 đã xử lý Back. Tab ẩn vẫn giữ nguyên cây giao diện.
- Quyết định — Che kết quả khi ẩn tab hoặc mất mạng. Khi tab hiển thị và có
  mạng, kiểm tra lại danh sách và mục nổi bật hiện áp dụng. Giữ bộ lọc, thứ tự,
  tiêu điểm, trạng thái lỗi riêng và không nhận phản hồi cũ.
- Phương án khác — Chỉ giảm thời hạn cache vẫn có khoảng hiển thị dữ liệu cũ.
  Tải lại toàn trang mất trạng thái thao tác.
- Lý do — C1 yêu cầu kiểm cả tab quay lại sau khi thu hồi.
- Hệ quả — Có thể tăng một hoặc hai lượt đọc khi trở lại. Cần kiểm chồng sự
  kiện, offline, lỗi, phản hồi muộn và bộ lọc ẩn mục nổi bật. Không thay API,
  quyền, thiết kế hay cấu hình triển khai.
- Trạng thái — APPROVED tại local. Hai truy vấn đang hiển thị hủy lượt cũ, đánh
  dấu dữ liệu hết hạn và tạm dừng khi trang ẩn hoặc mất mạng. Khi đủ cả hai điều
  kiện, TanStack Query tự đọc lại. Không thay chính sách chung.
  [E10](evidence/phase-04.md).
- Phê duyệt — Người dùng duyệt D104 sửa và kiểm thử local ngày 17/12/2026. D05,
  D06 và M13 giữ nguyên.

## D105 · Kiểm thử đồng thời trên PostgreSQL tạm · 17/12/2026

- Bối cảnh — Sáu ca PostgreSQL bị bỏ qua trong lượt pytest thông thường. Fixture
  quảng cáo lỗi khi tạo bảng và gói do không thấy citext, khóa ngoại thiếu và mã
  vị trí chưa được sinh. Fixture cũng truyền bộ tạo phiên vào nơi cần một phiên
  SQLAlchemy.
- Quyết định — Đăng ký các model như bài kiểm gửi bài, tạo bảng trong schema thử
  riêng, cho phép phân giải kiểu dùng chung và khởi tạo citext nếu cần. Ghi các
  bản ghi cha trước khi tạo quan hệ và dùng phiên mở có quản lý vòng đời. Giữ
  nguyên hai giao dịch tranh chỗ và điều kiện chỉ một giao dịch thành công.
- Phương án khác — Dùng lại các bảng public có thể che lỗi phụ thuộc giữa bài
  kiểm thử. Chỉ dùng SQLite không kiểm được khóa hàng PostgreSQL.
- Lý do — Bài kiểm phải chạy riêng được trên cơ sở dữ liệu trống và cùng nhóm
  trên DB đã migration.
- Hệ quả — PostgreSQL tạm cần hỗ trợ citext. Chỉ thay fixture kiểm thử. Không
  thay dịch vụ, nghiệp vụ, phân quyền, migration hoặc schema triển khai.
- Trạng thái — Đã kiểm tại local theo [E10](evidence/phase-04.md). Chưa có phê
  duyệt phát hành.
- Phê duyệt — Trong phạm vi hồi quy local. Không mở rộng D06, không tự duyệt
  SEC-003 hay M13.

## D106 · Kiểm thử gateway trên Anvil tạm · 17/12/2026

- Bối cảnh — Ca tích hợp gateway là ca duy nhất còn thiếu sau khi tách sáu ca
  PostgreSQL ở D105.
- Quyết định — Đối chiếu mã nguồn, ABI, manifest local và bytecode của artifact
  sẵn có. Khởi tạo registry thử trên Anvil trống chỉ nghe qua loopback máy chủ.
  Dùng tài khoản mở khóa của nút thử, dừng và xóa container sau lượt chạy.
- Phương án khác — Tái sử dụng nút đang chạy có thể gặp mã bằng đã được ghi hoặc
  ảnh hưởng trạng thái của phiên khác.
- Lý do — Ca thử dùng mã bằng cố định. Mỗi lượt cần trạng thái độc lập.
- Hệ quả — Chỉ chứng minh luồng gateway dùng CertificateRegistry ở local. Không
  suy ra registry hoạt động trên hệ thống thật.
- Trạng thái — Đã kiểm tại local theo [E10](evidence/phase-04.md).
- Phê duyệt — Kiểm thử cô lập theo D105. Không thay hợp đồng, địa chỉ, manifest
  hoặc phê duyệt D06 và M13.

## D107 · Cập nhật service worker và tải ngoại tuyến · 17/12/2026

- Bối cảnh — Hai tab nhận worker mới. Một lượt Chrome mobile nhận HTML đúng ở
  lần tải lại ngoại tuyến rồi gặp ChunkLoadError của /offline. Chưa xác định tần
  suất. [E10](evidence/phase-04.md).
- Đề xuất — Giữ nội dung, nhận diện và hành động thử kết nối, làm cho tài liệu
  ngoại tuyến dùng được độc lập với JavaScript. Chỉ lưu /offline, không lưu API
  hay dữ liệu người dùng.
- Phương án khác — Lưu thêm các chunk theo phiên bản cần chính sách dọn dẹp khi
  đổi build và tăng dung lượng.
- Lý do — Người dùng cần đọc được thông báo và thử lại ngay cả khi chưa tải tài
  nguyên của ứng dụng.
- Hệ quả — Cần đối chiếu giao diện, điều hướng khi kết nối lại và nâng cấp thật.
  Ngày 17/12 mới kiểm vòng đời worker trên cùng build. Ngày 18/12 đã kiểm nâng
  D104 sang D108 bằng Chrome local, còn PWA cài thật.
- Trạng thái ngày 18/12/2026 — Người dùng duyệt D107 và D108 để sửa và kiểm thử
  tại local. MOB-002 còn chờ MOB-001. Không duyệt rollout.
- Quyết định — Giữ URL /offline, trả HTML độc lập bằng
  [GET](../../frontend/src/app/offline/route.ts). Worker v3 chỉ lấy tài liệu dự
  phòng từ cache cùng phiên bản. Nội dung, màu, biểu tượng và liên kết về trang
  chủ được giữ, dùng font hệ thống khi ngoại tuyến. Cần kiểm lại cả tài liệu này
  nếu thay đổi giao diện sau D04. [E10](evidence/phase-04.md).

## D108 · Thu hồi khi quay lại chi tiết tác phẩm · 17/12/2026

- Bối cảnh — D95 xử lý API và D104 xử lý thư viện. Trên trang chi tiết, khi quay
  lại tab, React Query vẫn trả dữ liệu cũ trong lúc chờ 404. Mất mạng vẫn thấy
  tiêu đề cũ. [E10](evidence/phase-04.md).
- Đề xuất — Ẩn tác phẩm và nội dung phụ thuộc lúc tab ẩn, ngoại tuyến hoặc chờ
  kiểm tra lại. Không hiển thị phản hồi đến muộn. Giữ URL, quyền, preview quản
  trị, bộ đếm lượt xem và D04.
- Phương án khác — Chỉ tải lại khi focus vẫn để lộ dữ liệu đã thu hồi trong thời
  gian chờ.
- Lý do — C1 áp dụng cả phiên cũ khi người đọc trở về trang vẫn mở.
- Hệ quả — Có thể tăng lượt đọc API. Cần kiểm phản hồi chậm, 404, lỗi rồi thử
  lại, BFCache, offline và số lần ghi lượt xem.
- Trạng thái ngày 18/12/2026 — Người dùng duyệt D108 để sửa và kiểm thử tại
  local. SEC-002 vẫn BLOCKED. Giữ D05, D06 và M13.
- Quyết định — Dùng chung vòng đời trang với D102. Khi trở lại, đọc chi tiết
  bằng no-store và tách khóa truy vấn theo lần kiểm tra, kể cả tra cứu bằng.
  Không dùng dữ liệu SSR để lấp thời gian chờ ở lần kiểm tra sau. Ghi lượt xem
  theo lần mở tác phẩm, giữ báo cáo đang nhập trong bộ nhớ khi tạm ẩn và chỉ
  hiện lại nếu cùng ID vẫn hợp lệ. Không lưu nháp xuống thiết bị.
  [E10](evidence/phase-04.md).

## D109 · SEC-006 · Phân loại cảnh báo trong standalone · 18/12/2026

- Bối cảnh — Gitleaks 8.30.1 báo 5 vị trí generic-api-key trong bản dựng D108.
- Quyết định kỹ thuật local — Giữ bản dựng và báo cáo trong lab riêng. Xử lý như
  khóa máy chủ của từng bản dựng, không đưa giá trị hay manifest vào Git. Không
  thay quy tắc scanner.
- Phương án khác — Loại trừ cả manifest có thể che cảnh báo khác.
- Lý do — Ba giá trị khác nhau giữa hai bản dựng. Hai khóa preview lặp trong hai
  manifest. Kiểm trực tiếp theo [E10](evidence/phase-04.md).
- Hệ quả — Không coi kết quả quét là sạch, không suy rộng lên image hoặc CI.
- Trạng thái — Đã phân loại local. SEC-006 IN_PROGRESS.
- Phê duyệt — Không cấp ngoại lệ release. Vẫn cần kiểm độc lập đúng SHA và
  digest.

## D110 · Kiểm chứng image sau D107–108 · 18/12/2026

- Bối cảnh — D104 chưa chứa sửa lỗi ngoại tuyến và trang chi tiết. DB Trivy D94
  đã qua thời điểm cập nhật. D109 kiểm riêng bản standalone.
- Quyết định kỹ thuật — Dựng frontend Linux từ nguồn local đã lọc, làm mới lớp
  Alpine theo D72. So ID cấu hình với báo cáo quét và kiểm Chrome trên image.
- Phương án khác — Dùng lại kết quả D104 sẽ bỏ qua thay đổi worker và route.
- Lý do — Đặt trước một cache có cùng URL cho phép phát hiện worker chọn nhầm
  tài liệu khi mất mạng.
- Hệ quả — Dùng D110 cho bằng chứng image frontend local. Không gộp kết quả
  Gitleaks D109 với Trivy. [E10](evidence/phase-04.md).
- Trạng thái — Đã kiểm local. SEC-006 còn IN_PROGRESS.
- Phê duyệt — Không thay D04, D05, D06. Chưa có lệnh push, staging hay release.

## D111 · Làm mới bản dựng backend theo D72 · 18/12/2026

- Bối cảnh — DB Trivy ngày 18/12 báo ba gói D101 cùng CVE-2026-124747.
- Quyết định — Ngừng dùng D101 làm bằng chứng image an toàn. Chạy lại bước apk
  upgrade hiện có trên lớp runtime với cùng nguồn và quét lại D111.
- Phương án khác — Giữ lớp cũ sẽ giữ cả ba phát hiện HIGH. Không bỏ lọc cảnh
  báo.
- Lý do — Alpine có bản sửa trong cùng nhánh, không cần đổi Dockerfile hay
  nghiệp vụ.
- Hệ quả — D111 thay D101 trong lab cho image backend. Bằng chứng wheel D101 vẫn
  riêng biệt. Không cấp ngoại lệ cho D109. [E10](evidence/phase-04.md).
- Trạng thái — Xác minh local, SEC-006 còn IN_PROGRESS.
- Phê duyệt — Giữ D05, D06 và M13. Không push hay triển khai.

## D112 · M08 · Xác minh phiên và bản nháp qua cập nhật worker · 21/12/2026

- Bối cảnh — D110 đã thử cache trùng URL, còn thiếu đăng xuất và nháp đã lưu.
- Quyết định kỹ thuật — Dùng hai tab trong cùng phiên giả. Kiểm cả hai tab giữ
  tài liệu khi worker kích hoạt, đăng xuất qua UI và đọc lại nháp từ API giả.
- Phương án khác — Chỉ kiểm nút đăng nhập hoặc nội dung đang nhập không xác nhận
  được trạng thái sau khi tải lại.
- Lý do — Tách nội dung đã lưu trên máy chủ khỏi dữ liệu được phép dùng offline.
- Hệ quả — Thay URL script trên cùng build chỉ kiểm vòng đời worker. Không dùng
  kết quả này để ký nâng cấp trên thiết bị thật.
- Trạng thái — Kiểm thử local [E10](evidence/phase-04.md), MOB-002 còn BLOCKED.
- Phê duyệt — Không thay đổi auth, quyền hay thiết kế. Giữ D05, D06 và M13.

## D113 · M03 · Vùng nhập khi gửi lại · 21/12/2026

- Bối cảnh — Khi phóng chữ 200% ở 320 px, tin nhắn chỉ còn 36 px để hiển thị sau
  lỗi gửi.
- Quyết định — Ở khung chat hẹp có cảnh báo gửi, ẩn biểu tượng phụ của nút và
  giảm đệm ngang ô nhập. Giữ chữ “Thử gửi lại”.
- Phương án khác — Thu nhỏ chữ hoặc thêm một hàng. Cả hai đều gây khó đọc khi
  bàn phím mở.
- Hệ quả — Kiểm chiều rộng nhập tối thiểu 3 em trong tình huống này. Còn cần IME
  và thiết bị thật.
- Trạng thái và phê duyệt — REVIEW tại local theo D04. Không thay định hướng.
  [E10](evidence/phase-04.md).

## D114 · M04 · Trả về đích sau xác minh và lưu hồ sơ · 21/12/2026

- Bối cảnh — D19 mất đích. Khi tải hồ sơ phía client, cập nhật cache và hàm lưu
  cùng yêu cầu chuyển trang.
- Quyết định — Chỉ nhận một next nội bộ qua safeLocalDestination. Tạo lại liên
  kết đăng nhập từ đích đó. Sau khi lưu thành công, thay form bằng trạng thái
  chờ, để hàm lưu điều hướng một lần.
- Phương án khác — Chỉ dựa vào hiệu ứng theo dõi tài khoản. Dữ liệu ban đầu từ
  server có thể vẫn yêu cầu hoàn thiện hồ sơ.
- Hệ quả — Giữ bộ lọc và phân trang khi có đích, bỏ tham số ngoài next ở cấp xác
  minh. Không thay API, cookie, quyền hay quy tắc chọn đích.
- Trạng thái và phê duyệt — Người dùng duyệt D19 tại local theo D06. Chờ nghiệm
  thu UI-009, chưa duyệt D05 hay phát hành. [E10](evidence/phase-04.md).

## D115 · M04 · Đích trong thư xác minh Firebase · 21/12/2026

- Bối cảnh — D114 kiểm /verify-email. RegisterForm và LoginForm gửi lại qua
  deliverVerificationEmail, API chỉ nhận idToken và gateway tạo /auth/action.
  Luồng này chưa chuyển đích qua thư.
- Quyết định — Thêm next tùy chọn khi gửi thư THV, lọc đường dẫn nội bộ ở cả hai
  phía và mã hóa đúng một lần. Chỉ sử dụng với verifyEmail. Bỏ đích không hợp
  lệ, không mang mã xác minh sang login. Kiểm link cũ và đường dự phòng Firebase
  riêng.
- Phương án khác — Lưu đích trong tab. Không dùng được khi mở email trên thiết
  bị khác và có thể lẫn phiên.
- Hệ quả — Cần kiểm tương thích API khi nâng cấp, tránh đưa tham số nhạy cảm vào
  thư. Giữ nguyên quyền, cookie và xác minh danh tính.
- Trạng thái — APPROVED tại local theo D06 ngày 21/12/2026. Đã triển khai và
  kiểm bằng fixture. API cũ từ chối trường mới nên cần nâng backend trước
  frontend khi được phép phát hành. Thư dự phòng do Firebase gửi vẫn theo hành
  vi cũ. [E10](evidence/phase-04.md).

## D116–117 · SEC-006 · Image sau thay đổi đăng nhập · 21/12/2026

- Bối cảnh — D110 và D111 thiếu thay đổi mới. D116 dựng frontend trước khi triển
  khai D115 và tải DB Trivy mới.
- Quyết định — Dùng D117 dựng lại cả hai image sau D115, kiểm digest và quét
  archive ngoại tuyến. Loại D116 khỏi kết luận sau sửa.
- Phương án khác — Giữ kết quả cũ, không phản ánh đủ thay đổi ứng dụng và DB.
- Hệ quả — Chỉ chứng minh hai bản dựng local. CI cần quét lại theo SHA ứng viên
  và đối chiếu digest.
- Trạng thái — Đã kiểm local theo D72. Chưa duyệt push, staging hoặc release.
  [E10](evidence/phase-04.md).

## D118–119 · M04 và M12 · Kiểm thử liên dịch vụ với Firebase giả lập · 21/12/2026

- Bối cảnh — D117 mới thử riêng từng container. D115 cần kiểm thư, API, Nginx và
  giao diện cùng nhau.
- Quyết định — Dùng DB tạm, Firebase Emulator, Mailpit và Chrome trên loopback.
  Đối chiếu mã dùng một lần trong mạng nội bộ. Kiểm liên kết bằng cả bản đóng
  gói và Next dev theo phạm vi hỗ trợ.
- Phương án khác — Chỉ dùng mock SDK không kiểm được thư do backend tạo. Dùng
  dịch vụ thật cần D05.
- Hệ quả — Không đo thời gian gửi thư bên ngoài. Không bật emulator trong bản
  production. Tách bằng chứng trên hai loại build.
- Trạng thái — Kiểm thử local theo D115. Không thay cấu hình triển khai.
  [E10](evidence/phase-04.md).

## D120 · M04 UI-009 và M12 SEC-006 · Giới hạn đích xác minh · 21/12/2026

- Bối cảnh — D115 cho phép 2.048 ký tự nhưng FirebaseExchangeRequest và
  validate_oauth_next chỉ cho 512. Ký tự tiếng Việt có thể vượt giới hạn sau mã
  hóa URL.
- Quyết định — Bỏ đích vượt 512 khi dựng thư và khi nhận link trong giao diện,
  kể cả sau mã hóa. Giữ gửi thư và đăng nhập mặc định. Dựng và kiểm lại hai
  image.
- Phương án khác — Cắt chuỗi làm hỏng bộ lọc hoặc mã phần trăm. Tăng giới hạn
  đăng nhập cần đổi hợp đồng ngoài D115.
- Hệ quả — Đích quá dài không được khôi phục từ thư. Backend cần triển khai
  trước frontend khi được phép.
- Trạng thái — Trong phạm vi lọc đích local đã duyệt D115, không có phê duyệt
  staging hoặc release. [E10](evidence/phase-04.md).

## D121 · M12 SEC-006 · Phiên bản bằng và phạm vi bằng chứng Anvil · 21/12/2026

- Bối cảnh — Sau D120 còn một ca opt-in. Cùng địa chỉ local nhưng ABI trong
  releases/local và ABI dùng bởi gateway khác nhau.
- Quyết định — Kiểm tra chain, loại nút, mã hợp đồng và tài khoản trước giao
  dịch thử. Bổ sung đọc phiên bản trước và sau thu hồi trên Anvil trống theo
  D106. Giữ nguyên manifest lịch sử.
- Phương án khác — Dùng địa chỉ để kết luận cùng phiên bản hoặc ghi đè hồ sơ cũ
  sẽ làm mất khả năng truy nguyên.
- Hệ quả — Trước khi ký phát hành phải đối chiếu đúng mạng, địa chỉ, ABI, digest
  bytecode đang chạy và manifest ứng viên. Nếu khác, dừng và xin duyệt phương án
  riêng theo D06.
- Trạng thái — Đã kiểm thử local. Không đổi hợp đồng, cấu hình, địa chỉ hay
  quyền. Không có phê duyệt truy cập môi trường thật.
  [E10](evidence/phase-04.md).

## D122 · Đo giao diện theo từng bản dựng · 21/12/2026

- Bối cảnh — Cùng mã nguồn và API giả nhưng số tài nguyên ban đầu khác nhau giữa
  Webpack tối ưu và image Turbopack D120.
- Quyết định — Ghi riêng từng vai trò, loại build và ngưỡng 32 hiện hành. Dùng
  image D120 để đối chiếu gói chạy local, giữ số liệu Webpack khi chẩn đoán. Đối
  chiếu lại theo cấu hình CI mặc định.
- Phương án khác — Tăng ngưỡng theo bản chậm hơn sẽ che khuất kết quả. Gộp ba
  lượt không phân biệt được thay đổi cách chia tệp với thay đổi ứng dụng.
- Hệ quả — Không cấp ngoại lệ cho bốn ca vượt ngân sách. Cần kiểm lại cùng
  digest và profile được duyệt trước khi kết luận về hiệu năng phát hành.
- Trạng thái — Bằng chứng QA local, chưa mở M13 hoặc D05. Không thay ngưỡng hay
  thiết kế. [E10](evidence/phase-04.md).

## D123 · M13 QA-001 · Chi phí JavaScript theo vai trò · 21/12/2026

- Bối cảnh — Bốn ca D122 vượt 32 tài nguyên trên bản Webpack tối ưu.
- Quyết định — Giữ ngưỡng và cấu hình gốc. Ghi số tệp JS, byte truyền và byte
  giải nén tại cùng mốc trong navigation-timing.
- Phương án khác — Thử maxInitialRequests 6 và 3 trong bản sao. Cả hai vẫn có
  lượt vượt 32 ở quản lý dữ liệu, mức 3 làm tăng JS trang chủ và quản lý dữ
  liệu.
- Hệ quả — Ưu tiên loại mã không dùng theo route. Chỉ ghi tổng, không lưu URL
  tài nguyên.
- Trạng thái — Kiểm thử local. Không áp dụng thử nghiệm cấu hình, không thay đổi
  D05 hoặc D06. [E10](evidence/phase-04.md).

## D124 · M07 UI-022 và M13 QA-001 · Tách mã theo trang · 21/12/2026

- Bối cảnh — /data-manager tải cả bộ biên tập và công cụ bằng dù chỉ hiển thị hồ
  sơ lịch sử.
- Quyết định — Trang hồ sơ dùng trực tiếp HistoricalDataManagerWorkspace.
  DataManagerContentWorkspace chỉ phục vụ /data-manager/content. Giữ redirect
  area=public-content, RoleGate và mọi thao tác nghiệp vụ.
- Phương án khác — Giữ nhánh initialTab trong Client Component vẫn kéo hai nhóm
  phụ thuộc. Gom tệp toàn cục có tác động ngoài phạm vi theo D123.
- Lý do và hệ quả — Giảm 100 KiB JS truyền trung vị trên Webpack ở trang danh
  sách. Hai trang phải kiểm riêng khi thay đổi.
- Trạng thái — Áp dụng local trong phạm vi D04, chưa nghiệm thu publish hoặc mở
  D05. [E10](evidence/phase-04.md).

## D125 · QA-001 · Tải trước trên trang chủ · 21/12/2026

- Bối cảnh — D124 có 34 tài nguyên cho khách trên Turbopack. Số đo dao động khi
  các lượt tải RSC hoàn thành gần mốc tiêu đề hiện ra.
- Quyết định — Giữ tải trước thư viện ở trang chủ. Tắt tải trước các liên kết
  phụ trên thanh điều hướng máy tính và điện thoại, truy cập tài khoản, cài ứng
  dụng, quy trình và nút gửi hồ sơ của khách. Không thay href, quyền, thiết kế
  hay cấu hình build.
- Phương án khác — Tắt toàn bộ sẽ bỏ lợi ích cho nút khám phá. Tăng ngưỡng sẽ
  che chi phí tải nền.
- Lý do và hệ quả — Tiết kiệm khoảng 89% byte RSC đo được trước tương tác trên
  máy tính. Các trang phụ có thể cần thêm lượt đọc lúc nhấp. Giữ cơ chế mặc định
  của thanh điều hướng ngoài trang chủ.
- Trạng thái — Áp dụng và kiểm local. Giữ D05 chờ duyệt và D06.
  [E10](evidence/phase-04.md).

## D126 · QA-001 · Trạng thái tải hồ sơ lịch sử · 21/12/2026

- Bối cảnh — Axe báo aria-prohibited-attr trên div có tên nhưng thiếu vai trò
  khi danh sách chờ phản hồi. Ca giữ API giả lập tái hiện độc lập với lỗi cấu
  hình lab.
- Quyết định — Gắn role=status cho vùng đang tải, giữ nguyên tên tiếng Việt,
  aria-busy, bố cục và khi nào hiển thị.
- Phương án khác — Xóa nhãn sẽ mất mô tả cho công nghệ hỗ trợ.
- Hệ quả — Có thể tìm trạng thái theo vai trò và tên. Chưa xác minh bằng trình
  đọc màn hình thật.
- Trạng thái — Đã kiểm local, không đổi D04, D05 hoặc quyền truy cập.
  [E10](evidence/phase-04.md).

## D127 · QA-001 · Tách mã khung trang · 21/12/2026

- Bối cảnh — Ba nhóm trang cùng nhập một Client Component chứa cả thanh quản
  trị, tìm kiếm công khai và đăng nhập.
- Quyết định — Giữ PublicShell ở shells.tsx, tách AuthShell và DashboardShell
  sang các tệp riêng, dùng chung SiteMobileNavigation. Giữ CSS, thứ tự render,
  trạng thái, link và quyền hiện có.
- Phương án khác — Gom chunk toàn cục theo D123 có thể tăng mã không cần thiết.
  Nạp động cả khung sẽ làm trễ điều hướng.
- Hệ quả — Giảm byte JS trên sáu trang đo Webpack. Cần kiểm riêng các điểm nhập
  và chức năng chung sau mỗi thay đổi.
- Trạng thái — Refactor local theo D04. Không đổi cấu hình sản xuất hay duyệt
  M13. [E10](evidence/phase-04.md).

## D128 · UI-024 và QA-001 · Tải trước theo thao tác · 21/12/2026

- Bối cảnh — Thanh bên và các thẻ tổng quan cùng tải trước nhiều trang chưa
  chọn. Chỉ sửa thanh bên vẫn còn ba đích nhân sự trong kiểm thử quản trị.
- Quyết định — IntentLink bật lại cơ chế tải trước mặc định Next khi nhận focus
  hoặc mouseenter. Áp dụng cho thanh bên, lối tắt tổng quan, hàng hồ sơ và thẻ
  nhân sự. Link cài ứng dụng của dashboard không tải trước. Chờ hiệu ứng mở ngăn
  kết thúc trước khi đo giới hạn vùng an toàn.
- Phương án khác — Tắt mọi tải trước bỏ lợi ích khi người dùng chọn bằng bàn
  phím. Nâng ngưỡng tài nguyên không giảm chi phí.
- Hệ quả — Giảm tải nền. Mở nhanh bằng chạm có thể cần tải khi nhấp. Không lưu
  dữ liệu, không đổi URL hay lọc quyền.
- Trạng thái — Kiểm local. Không thay thế D05, kiểm quyền thật hoặc duyệt
  release. [E10](evidence/phase-04.md).

## D129 · QA-001 · Kiểm lại giới hạn Webpack sau khi tách khung · 21/12/2026

- Bối cảnh — Webpack sau D128 còn hai vai trò vượt ngưỡng. Thử lại mức 6 của
  D123 trên bản sao sau khi thay đổi đồ thị module.
- Quyết định — Giữ cấu hình gốc. Không chuyển thử nghiệm vào next.config.ts của
  dự án.
- Phương án khác — Giảm số chunk tối đa khi khởi tạo Webpack client. Cấu hình
  này đạt 5/6 nhưng khách vẫn 33, JS giải nén tăng 12–13 KiB ở một số trang.
- Hệ quả — Trace ghi 0 byte truyền ở lượt ảnh thứ hai. Cần kiểm thứ tự hoàn tất
  yêu cầu trước khi đề xuất thay đổi tiếp.
- Trạng thái — Kết thúc thử nghiệm local. Không có ngoại lệ ngân sách hoặc duyệt
  D06. [E10](evidence/phase-04.md).

## D130 · QA-001 và UI-024 · Đích tải trước và thời điểm phản hồi · 21/12/2026

- Bối cảnh — D128 ghi nhận hai lượt RSC cho /account hoặc /admin khi chưa thao
  tác. Trạng thái boolean của IntentLink còn bật khi href đổi trên cùng thành
  phần. Báo cáo chưa đếm số phản hồi API đã hoàn tất tại mốc đo.
- Quyết định — Gắn trạng thái chọn với href, dùng IntentLink cho nhắc cập nhật
  tên và đường dẫn về trang cha. Tắt tải trước liên kết /account ở thanh dưới để
  tránh yêu cầu trùng đích. Đo số phản hồi API cùng origin, mốc kết thúc gần
  nhất, số RSC và thời điểm chụp cùng mẫu tài nguyên. Không ghi URL tài nguyên.
- Phương án khác — Tắt toàn bộ tải trước làm mất lợi ích khi người dùng đã chọn.
  Dịch mốc h1 không giảm chi phí thật.
- Hệ quả — Chạm nhanh có thể phải đợi tải. Chỉ đo request đã kết thúc khi kiểm
  h1, không đại diện toàn bộ phiên.
- Trạng thái — Áp dụng local, giữ quyền, đường dẫn và mốc 32.
  [E10](evidence/phase-04.md).

## D131 · QA-001 · Gom TanStack Query riêng cho Webpack · 21/12/2026

- Bối cảnh — Webpack tách mã Query thành nhiều tệp trên hầu hết màn hình có dữ
  liệu. D129 hạ giới hạn toàn cục còn vượt ngân sách.
- Đề xuất — Trong Webpack trình duyệt tối ưu, tạo một nhóm cache cho query-core
  và react-query trong các chunk khởi tạo. Giữ nguyên máy chủ, dev và Turbopack.
- Phương án khác — Giữ mặc định, tiếp tục đo dao động và không cấp ngoại lệ.
  Hoàn nguyên bằng cách bỏ riêng nhóm này.
- Lý do và hệ quả — Bản thử đạt 6/6, giảm bốn tệp JS ở quản trị và thẩm định.
  Trang đăng nhập truyền thêm 4 KiB và giải nén thêm 16 KiB. Cần kiểm lại khi
  nâng Next.
- Trạng thái ban đầu — Thử trên bản sao rồi khôi phục mặc định.
- 23/12/2026 — Người dùng duyệt D131 tại local theo D06. Áp dụng giới hạn trong
  Webpack client tối ưu. Không duyệt phát hành hoặc thay đổi D05. Xem D143 và
  [E10](evidence/phase-04.md).

## D132 · MEDIA-002 và QA-001 · Ảnh thư viện trang chủ · 21/12/2026

- Bối cảnh — Ảnh đầu thư viện nằm dưới màn hình nhưng Chrome tải sớm 294.782
  byte ở cả ba chiều rộng.
- Quyết định — Dùng loading lazy cho mọi ảnh trong khung thư viện. Giữ ảnh trong
  HTML, giữ nguyên ảnh chính ưu tiên cao, kích thước, URL, nội dung thay thế và
  cơ chế thử lại.
- Phương án khác — Chỉ tạo ảnh khi IntersectionObserver báo gần khung nhìn. Cách
  này phụ thuộc JavaScript và thay đổi HTML ban đầu.
- Hệ quả — Trình duyệt quyết định khoảng tải đón đầu. Khi cuộn nhanh có thể thấy
  trạng thái chờ. Hoàn tác bằng cách phục hồi eager cho ảnh số 01.
- Trạng thái — Áp dụng local theo hướng dẫn media hiện hành. Không thay thiết kế
  D04 hay cấu hình D131. D05 và cổng phát hành giữ nguyên.
  [E10](evidence/phase-04.md).

## D133 · MEDIA-002 và QA-001 · Chọn ảnh theo khung thực tế · 21/12/2026

- Bối cảnh — D132 phát hiện w=1920. Next hiện không có mức 1280. Ảnh dệt nguồn
  1024 px cho cùng nội dung ở w=1080, 1200 và 1920 khi Sharp hoạt động. Hai ảnh
  phụ có thể chọn mức nhỏ hơn mà vẫn đủ mật độ.
- Quyết định — Từ trên 900 đến 1660 px trừ khoảng đệm ngoài 3,2% mỗi bên rồi
  phân cột 1/4, 1/2, 1/4 và trừ đệm trong cùng đường viền. Trên 1660 dùng trần
  735/369 px. Giữ quy tắc cũ cho màn hình nhỏ, thứ tự ưu tiên, URL nguồn và CSS.
- Phương án khác — Không thêm mức 1280 toàn cục vì không tăng độ nét ảnh nguồn
  và sẽ đổi cấu hình ngoài phạm vi. Giữ khai báo cũ khiến Chrome tải quá nhu cầu
  ở 1440.
- Hệ quả — Nếu đổi grid cần kiểm lại sizes. Hoàn tác bằng cách khôi phục thuộc
  tính cũ. Trước khi so byte trên Windows phải xác nhận Sharp nạp được và kiểm
  loại ảnh đầu ra.
- Trạng thái — Áp dụng local theo D04. Chưa duyệt D05, D131 hay release.
  [E10](evidence/phase-04.md).

## D134 · SEC-006 · Kiểm tệp Sharp của gói standalone · 22/12/2026

- Bối cảnh — D133 phát hiện Windows thiếu DLL dù D61 khớp 27/27 tên và phiên
  bản.
- Quyết định — Thêm tùy chọn --sharp-target vào lệnh D61. So tệp nhị phân trực
  tiếp với bộ cài sạch cùng nền tảng và phiên bản, giữ nguyên chế độ cũ.
- Phương án khác — Nạp Sharp trực tiếp từ gói có thể thực thi mã ứng viên và vô
  tình dùng thư viện máy chủ.
- Hệ quả — Cần bộ cài đối chứng tin cậy đúng đích. Chỉ đối chiếu tệp có trong bộ
  chuẩn, chưa chứng minh khả năng chạy hoặc tính toàn vẹn toàn bộ gói.
- Trạng thái — Áp dụng local cho kiểm thử. Không thay workflow, cấu hình
  production hay quyền phát hành. Thay đổi triển khai vẫn cần D06.
  [E10](evidence/phase-04.md).

## D135 · SEC-006 · Bộ nạp Sharp và kiểm chứng Alpine · 22/12/2026

- Bối cảnh — D134 so nhị phân nhưng hai fixture vẫn được chấp nhận khi thay nội
  dung index.cjs. Sharp 0.35.5 dùng tệp này để nạp addon.
- Quyết định — Trong chế độ --sharp-target kiểm export ./sharp.node của bộ cài
  và bản giao, so từng byte index.cjs tại đường dẫn cố định. Không thực thi bộ
  nạp trong bước đối chiếu.
- Phương án khác — Chỉ dựa vào chạy thử có thể bỏ sót chênh lệch nội dung. Tách
  kiểm tệp với kiểm trình duyệt để biết lỗi ở bước nào.
- Hệ quả — Khi nâng Sharp phải kiểm lại hợp đồng nạp. Không xác nhận mọi tệp
  trong image.
- Trạng thái — Đã áp dụng cho công cụ local. D06 vẫn áp dụng cho cấu hình
  production. Chưa có phê duyệt phát hành. [E10](evidence/phase-04.md).

## D136 · SEC-006 · Bản vá semver của frontend · 22/12/2026

- Bối cảnh — Trivy DB ngày 22/12 báo CVE-2026-137201 mức MEDIUM ở hai bản semver
  trong image D135.
- Quyết định — Dùng npm update semver ở bản sao, chỉ nhận thay đổi version,
  resolved và integrity tại 8 mục semver trong frontend/package-lock.json. Nhánh
  6.3.1 lên 6.3.2 và 7.8.5 lên 7.8.6. Không thêm gói, đổi manifest hay cấu hình
  triển khai.
- Phương án khác — Ép một phiên bản chung có thể vi phạm dải phiên bản của bên
  gọi. Giữ hai nhánh tương thích và xác minh bằng npm ci.
- Hệ quả — Cần cài từ lock mới khi tạo ứng viên. Kết quả D135 vẫn thuộc bản cũ.
  Không dùng kết quả máy phát triển thay cho image CI.
- Trạng thái — Đã kiểm tại local. Không cấp quyền phát hành. D05, D06, D131 giữ
  nguyên. [E10](evidence/phase-04.md).

## D137 · SEC-006 · PyJWT 2.15.0 · 22/12/2026

- Bối cảnh — Image backend D120 có hai cảnh báo MEDIUM trên PyJWT 2.14.0. Mã xác
  thực và Firebase nhập trực tiếp thư viện.
- Quyết định — Người dùng duyệt D137 tại local theo D06 trong phiên này. Đổi duy
  nhất pin PyJWT lên 2.15.0 trong phạm vi sửa backend, giữ nguyên chính sách
  token và quyền.
- Phương án khác — Giữ bản hiện tại sẽ giữ cả hai cảnh báo. Không cần viết lại
  xử lý xác thực.
- Hệ quả — Build lại backend và kiểm token, Firebase, quyền, phụ thuộc và image.
  Khi có hồi quy cách ly bản mới và đánh giá lại, không phát hành bản cũ theo
  mặc định.
- Trạng thái — Đã kiểm local. Không duyệt deploy, không thay D05 hay D131.
  [E10](evidence/phase-04.md).

## D138 · SEC-006 và UI-009 · Kiểm hai báo cáo phát hành · 22/12/2026

- Bối cảnh — D136 và D137 là hai build local. D69 tạo báo cáo riêng từng image
  nên cần phát hiện trường hợp ghép nhầm lần chạy.
- Quyết định — Bổ sung --pair ngoại tuyến vào công cụ hiện tại. Kiểm SHA, hai
  repository cùng namespace, digest manifest, config riêng từng thành phần và
  các trường cho phép. Giữ config-only.
- Phương án khác — So bằng tay từng tệp dễ bỏ sót khi ghép. Không thay quy trình
  xuất bản CI hay tự tạo bằng chứng cho ứng viên.
- Hệ quả — Cần nguồn đối chiếu độc lập và hai manifest đơn. Công cụ không chứng
  minh nguồn gốc, số lần chạy hoặc độ phủ scanner.
- Trạng thái — Áp dụng local. Không cấp quyền push, deploy hoặc thay đổi xác
  thực. [E10](evidence/phase-04.md).

## D139 · UI-009 · Đăng xuất ở tab khác · 22/12/2026

- Bối cảnh — D138 kiểm sau khi tải lại và so với phiên khách. Còn khoảng chờ xác
  thực ở tab đang mở hồ sơ.
- Quyết định — Thêm kiểm thử Playwright giữ phản hồi auth/me sau thao tác đăng
  xuất thật trên tab thứ hai trong môi trường giả lập. Kiểm tra cả phản hồi bình
  thường và lỗi 503.
- Phương án khác — Chỉ kiểm URL cuối có thể bỏ qua thông tin cũ trong lúc chờ.
  Đồng bộ bằng sự kiện và phản hồi thay vì chờ một khoảng cố định.
- Hệ quả — Kiểm được trạng thái DOM lúc chờ và sau khi tải lại. Không suy rộng
  sang mọi khung hình hay thiết bị thật.
- Trạng thái — Áp dụng local cho kiểm thử. Không đổi xác thực hoặc điều hướng
  thực tế, D06 còn hiệu lực. [E10](evidence/phase-04.md).

## D140 · UI-009 · Kiểm thử lưu hồ sơ và Google · 23/12/2026

- Bối cảnh — D139 phải tải trước các trang thủ công. Bản standalone thiếu alias
  firebase/auth của Webpack dev. Ca 409 yêu cầu đổi username, chưa kiểm được khả
  năng thử lại nguyên dữ liệu khi dịch vụ gián đoạn.
- Quyết định — Gắn nhãn @firebase-shim cho ca Google, chuẩn bị ba route trong
  beforeAll của nhóm đó. Thêm phản hồi 503 một lần cho POST lưu hồ sơ.
- Phương án khác — Bỏ ca Google trên mọi môi trường sẽ mất kiểm tra chuyển trang
  sau đăng nhập. Tăng thời hạn toàn bộ suite sẽ làm chậm phát hiện lỗi.
- PWA — Quan sát lời gọi register gốc bằng dấu thời gian trong tab kiểm thử. Chờ
  cả hai đăng ký và kiểm HTTP khi tải lại. Controller chung không cho biết từng
  tab đã đăng ký xong. Không đổi worker của sản phẩm.
- Hệ quả — Mặc định vẫn chạy đủ. Khi dùng standalone phải báo cáo thêm nhóm dev
  riêng theo [kế hoạch kiểm thử](quality/TEST_PLAN.md).
- Trạng thái — Áp dụng cho kiểm thử local. D06 vẫn hiệu lực, không sửa hành vi
  xác thực, không duyệt release. [E10](evidence/phase-04.md).

## D141 · M04 UI-009 · Đếm lượt vào trang đích · 23/12/2026

- Bối cảnh — Kiểm URL sau reload và số POST trong D140 chưa xác nhận có bao
  nhiêu lần trình duyệt vào workspace hay trạng thái nút lúc chờ lưu.
- Quyết định — Giữ yêu cầu lưu cuối bằng Playwright đến khi kiểm xong trạng thái
  chờ, giải phóng trong finally. Đếm điều hướng khung chính vào workspace trước
  reload và so khớp hai tham số đích.
- Phương án khác — Đếm lời gọi router trong mock không xác nhận được kết quả
  điều hướng trên trình duyệt. Chờ cố định phụ thuộc tốc độ máy.
- Hệ quả — Kiểm sự kiện quan sát được, không suy ra số lời gọi router nội bộ
  hoặc thời gian đáp ứng thực tế.
- Trạng thái — Áp dụng cho kiểm thử local, giữ D06. Không thay đổi xác thực hoặc
  thiết kế và không phê duyệt release. [E10](evidence/phase-04.md).

## D142 · M12 SEC-006 · Kiểm descriptor của manifest · 23/12/2026

- Bối cảnh — Fixture không có kích thước config vẫn được chấp nhận khi digest
  khớp. Hàm dùng chung cho kiểm đơn và --pair chỉ kiểm digest của layer.
- Quyết định — Yêu cầu kích thước nguyên dương an toàn và kiểm loại layer tar
  OCI hoặc Docker. Giữ nguyên --summary, --published và workflow.
- Phương án khác — Chỉ so digest không phát hiện manifest thiếu trường. Tải blob
  từ registry vượt phạm vi kiểm ngoại tuyến.
- Hệ quả — Từ chối loại chưa hỗ trợ. Cần đối chiếu byte riêng nếu có archive.
- Trạng thái — Áp dụng cho công cụ local. Không cấp phép phát hành.
  [E10](evidence/phase-04.md).

## D143 · QA-001 · Áp dụng D131 tại local · 23/12/2026

- Bối cảnh — Kết quả D131 trước đây dựa trên D128, trước các sửa đổi tải trước
  và ảnh. Cần đối chiếu lại trên cùng source.
- Quyết định — Giữ nguyên ngưỡng 32. Tạo nhóm tanstack-query theo D131 cho chunk
  khởi tạo khi có cacheGroups. Giữ các nhóm khác, alias Firebase dev và xử lý
  storage React Native hiện tại.
- Phương án khác — Tăng ngưỡng không giảm số tệp. Gom toàn bộ thư viện có thể
  đưa mã của trang khác vào lần tải đầu.
- Hệ quả — Có thể tăng JS ở login. Kiểm lại mỗi khi nâng Next vì API Webpack tùy
  chỉnh không được bảo đảm tương thích. Hoàn nguyên bằng cách bỏ nhóm này.
- Phê duyệt — Người dùng duyệt áp dụng và đo local. Không thay cấu hình VPS hay
  triển khai production. [E10](evidence/phase-04.md).

## D144 · QA-001 · Phân loại tài nguyên ở h1 · 23/12/2026

- Bối cảnh — D143 có một lượt 35 tài nguyên khi vào workspace. Chỉ biết tổng nên
  chưa thể xác định nhóm phát sinh.
- Quyết định — Trong cùng snapshot sau load và h1, đếm lần lượt API cùng origin,
  RSC cùng origin, JS, CSS, font, ảnh và phần còn lại. Kiểm tổng các nhóm bằng
  tổng tài nguyên. Ghi số lượng khi vượt và trong navigation-timing.
- Phương án khác — Lưu toàn bộ URL có thể lộ định danh. Dời mốc đo hoặc tăng
  ngưỡng làm mất khả năng so sánh với D143.
- Hệ quả — Giữ ngưỡng 32 và các trường cũ. Phản hồi API được ưu tiên khi phân
  nhóm. Mốc muộn chỉ hỗ trợ chẩn đoán, không thay kiểm tra ở h1.
- Trạng thái — Áp dụng local cho kiểm thử. Không đổi hành vi tải hoặc nghiệp vụ,
  không phê duyệt staging hay release. [E10](evidence/phase-04.md).

## D145 · UI-006 · Chống tạo trùng nháp · 23/12/2026

- Bối cảnh — D41 chỉ ngăn gửi ngầm. Khi mất phản hồi, người viết có thể bấm lưu
  lại và tạo bản thứ hai. Người dùng duyệt D145 tại local theo D06.
- Quyết định — POST nhận Idempotency-Key UUID tùy chọn. Mỗi lần soạn giữ một
  khóa trong bộ nhớ, không lưu nội dung vào thiết bị. Lưu khóa và SHA-256 của
  payload đã chuẩn hóa trong community_posts, chỉ mục duy nhất theo tác giả và
  khóa, cùng vòng đời bản ghi. Không ghi nội dung vào log.
- Giao dịch — Tuần tự hóa thao tác tạo có khóa theo tác giả trên PostgreSQL. Chỉ
  trả lại nháp cùng payload còn nguyên. Sau chỉnh sửa hoặc đổi trạng thái không
  dùng lại lần tạo để xác nhận lưu. Trả 409 khi xung đột, giữ nội dung tại trình
  soạn và đường dẫn xem nháp. Thiếu khóa giữ hành vi cũ.
- Phương án khác — So tiêu đề có thể gộp nhầm bài. Cache hết hạn có thể mất dấu
  giao dịch. Không dùng cache cho bảo đảm này.
- Hệ quả — Thêm khóa hàng và chỉ mục. Áp migration trước API, nâng giao diện sau
  API. Khi hoàn tác, lùi giao diện và API trước, giữ cột để giữ liên kết giữa
  các lần thử. Downgrade làm mất khóa. Không bảo đảm qua tải lại trang.
- Phê duyệt — Chỉ local. Chưa duyệt chạy migration ngoài lab hoặc release.
- Trạng thái — Đã triển khai và kiểm thử local. Thay thế phần đề xuất máy chủ
  chưa duyệt của D41. Khi PATCH thành công, xóa fingerprint nhưng giữ khóa. Thử
  lại không ghi đè. Kiểm PWA qua hai tab cùng build, không tự tải lại tài liệu
  đang soạn. [E10](evidence/phase-04.md).

## D146 · M03 UI-006 · Mất phản hồi sau commit · 23/12/2026

- Bối cảnh — D145 kiểm độc lập trình duyệt với mock và giao dịch với DB. Chưa
  đối chiếu nội dung do trình duyệt gửi với bản ghi sau khi thử lại.
- Quyết định — Trong lab, chuyển các yêu cầu ghi nháp của Chrome qua FastAPI
  TestClient. Cắt phản hồi đầu sau khi API trả 201. Kiểm lại dữ liệu ở phiên DB
  riêng. Lưu thêm ca Playwright thử lại nguyên nội dung.
- Phương án khác — Chặn trước khi ghi chỉ kiểm được mất kết nối phía client.
  Dùng PostgreSQL tạm tránh ảnh hưởng dữ liệu đang có.
- Hệ quả — Xác nhận giới hạn trong một lần soạn. Không chứng minh đường truyền
  qua gateway, CSRF, hạn mức, đăng nhập hay thiết bị thật.
- Trạng thái — Kiểm thử local theo D145. Giữ nguyên D04, D05, D06 và cổng
  release. [E10](evidence/phase-04.md).

## D147 · 23/12/2026 · Phạm vi ủy quyền kiểm thử

- Bối cảnh — Người dùng yêu cầu làm theo đợt và cho phép tự duyệt để hoàn thiện
  sản phẩm.
- Quyết định — Agent nhận trách nhiệm review và nghiệm thu task theo tiêu chí
  gốc trên lab cô lập, dữ liệu giả. D05 áp dụng phương pháp đo local, ghi rõ sai
  khác với staging. D06 giữ nguyên ngoài phạm vi đã cho phép.
- Phương án khác — Chờ xác nhận từng ca thử sẽ trì hoãn các luồng độc lập.
- Hệ quả — Phân biệt kết quả chức năng trong lab với kiểm chứng hạ tầng thật.
  Cần ghi cả lần lỗi, số mẫu, giới hạn và người review. Không ký thay reviewer
  độc lập, QA hoặc Ops.
- Trạng thái — Được ủy quyền cho công việc và kiểm thử local. D05 staging,
  telemetry, D04 thay đổi nền tảng và quyết định phát hành vẫn riêng.

## D148 · 23/12/2026 · Đối soát và chính sách nội dung

- Bối cảnh — SEC-003 còn review sau D89. SEC-005 có hai ca liên kết sai cấu trúc
  host làm trình phân tích dừng xử lý toàn bài.
- Quyết định — Giữ kiểm tra sau khóa của D89. Khi urlparse từ chối host, bỏ đích
  liên kết và giữ chữ, định dạng cùng nội dung xung quanh. Giữ nguyên tập thẻ,
  scheme và enum sort. Đã kiểm đường tạo, cập nhật, xem trước và đọc bài.
- Phương án khác — Từ chối toàn bài gây mất công biên tập. Bỏ kiểm tra đích làm
  thay đổi chính sách.
- Hệ quả — Không sửa dữ liệu đã lưu. Chấp nhận chênh lệch lab ghi tại
  [E10](evidence/phase-04.md) cho phạm vi chức năng, cần đo lại trên staging
  đúng digest trước release.
- Trạng thái — Agent duyệt local theo D147. Chỉ áp dụng cho S3 và đối soát
  callback S5, không mở rộng sang payout hay nhà cung cấp thật.

## D149 · 23/12/2026 · Tiêu đề nội dung và trạng thái thanh toán

- Bối cảnh — Chrome desktop đọc đồng thời hai h1 trên bài hướng dẫn tài khoản.
  Trang sự kiện cũng tự khai báo h1. Redirect thanh toán có thể đi trước
  callback.
- Quyết định — Dùng nhãn đoạn văn cho ngữ cảnh /help, /help/[slug] và /events.
  Giữ h1 cho nội dung trang. Giữ PaymentReturnWorkspace lấy kết quả từ API, thêm
  kiểm thử cả hai đường về.
- Phương án khác — Hạ cấp tiêu đề bài sẽ khiến trình đọc màn hình ưu tiên nhãn
  chung. Suy diễn trạng thái từ URL không đủ bằng chứng thanh toán.
- Hệ quả — Không đổi kiểu chữ, định tuyến, quyền, API hay cơ chế settlement. Các
  trang dashboard khác giữ hành vi cũ.
- Trạng thái — Agent duyệt kiểm thử local theo D147, giữ D04. Xem
  [E10](evidence/phase-04.md).

## D150 · 23/12/2026 · Header khi tăng chữ

- Bối cảnh — Sau khi sửa h1, Chrome desktop 1280 px vẫn tràn tới 1765 px trên
  bài /help khi chữ 200%. Thanh bên chiếm chỗ nên chiều rộng viewport không phản
  ánh khoảng trống cho các nút.
- Quyết định — Cho nhóm thao tác xuống dòng. Khi không gian header hẹp trên
  desktop dùng container query để thu gọn nhãn, giữ tên truy cập và các nút 48
  px. Giữ hành vi drawer mobile.
- Phương án khác — Cắt overflow sẽ che thao tác. Chỉ thu nhỏ chữ trái mục đích
  zoom.
- Hệ quả — Tác động header dùng chung dashboard. Kiểm lại thông báo, cài đặt và
  đổi giao diện trong hồi quy các vai trò.
- Trạng thái — Agent duyệt sửa local theo D147. Giữ D04 và cổng phát hành.
  [E10](evidence/phase-04.md).

## D151 · 23/12/2026 · M06 UI-016 và UI-017

- Bối cảnh — UI-016 đã kiểm chuyển trạng thái D149 và đo đọc đơn trước/sau
  callback trên PostgreSQL. UI-017 tái hiện mất mã sau timeout khi nhập lại cùng
  số tiền.
- Kế hoạch theo D06 — Giữ thông tin lần gửi lỗi trong mutation hiện tại. So
  người dùng, mã tài khoản và số tiền ở bước xác nhận. Cùng nội dung dùng lại
  mã. Đổi yêu cầu hoặc đã thành công dùng mã mới. Kiểm bấm lặp, đổi ngân hàng và
  số tiền. Không đổi API, ledger, phí, ràng buộc máy chủ hay quyền.
- Phương án khác — Ghi vào localStorage có thể giữ thông tin tài chính qua
  phiên. Không lưu xuống đĩa.
- Hệ quả — Chỉ bảo vệ lần thử lại ngay trong cùng màn hình. Đổi trang, tải lại
  hoặc nhiều thiết bị cần đối chiếu lịch sử riêng.
- Trạng thái — Agent duyệt thay đổi UI và kiểm thử fixture tại local theo D147,
  không duyệt payout hoặc phát hành.

## D152 · 23/12/2026 · Lịch sử ví và báo giá hội viên

- Bối cảnh — UI-018 thiếu mã và phân trang. UI-019 tái hiện hai ca giá cũ còn
  bật xác nhận sau lỗi khi chọn lại voucher.
- Phương án — Dùng ID của dòng đã ghi sổ từ WalletSummary, chia 10 dòng trên tối
  đa 50 giao dịch API hiện trả, giữ khoản chờ ở danh sách nạp. Theo D06, khóa
  xác nhận khi báo giá đang cập nhật, tạm dừng hoặc lỗi, cho thử lại. Chỉ gửi số
  tiền báo giá hợp lệ. Không thay quy tắc giá, thanh toán hay API.
- Thay thế — Không tự tính lại số dư hay giảm giá phía trình duyệt. Không đổi
  contract để lấy lịch sử xa hơn.
- Hệ quả — Chưa có tra cứu ngoài 50 dòng. Lỗi mạng cần đọc lại giá, đến khi máy
  chủ xác nhận vẫn không kết luận đã mua thẻ.
- Trạng thái — Agent duyệt local theo D147, chỉ kiểm dữ liệu giả. Không cho phép
  giao dịch thật.

## D153 · 23/12/2026 · Review UI-004 và UI-016

- Bối cảnh — D150 còn thiếu kiểm header theo vai trò, đo các trang nội dung và
  hai GET đơn thanh toán.
- Quyết định — Nghiệm thu chức năng local theo D147 với
  [số liệu E10](evidence/phase-04.md). UI-004 dùng breadcrumb ở bài có nội dung,
  link về cùng scope khi thiếu bài, giữ tiêu đề riêng cho từng trang. UI-016 chờ
  trạng thái từ server.
- Phương án khác — Dùng URL xác nhận thanh toán hoặc tính mock là staging đều
  không đủ cơ sở.
- Hệ quả — Chấp nhận độ dao động nhỏ của median và p95 ở lab cho phạm vi task.
  Không thêm request đọc ở hai GET, đường đọc không đổi giữa các bản service,
  cùng truy vấn và fixture. Chưa kết luận hiệu năng tải thật. Theo dõi max
  /events, đo lại staging cùng digest và kiểm điện thoại thật ở MOB-001/M13.
- Trạng thái — Agent review theo ủy quyền local, không thay QA, kiểm thiết bị
  hay quyết định release.

## D154 · 27/12/2026 · Nghiệm thu local UI-017, UI-018 và UI-019

- Bối cảnh — D151–152 thiếu đối chiếu DB, thời gian API và phản hồi bị mất sau
  ghi.
- Quyết định — Agent review theo D147, nghiệm thu chức năng local trên
  [E10](evidence/phase-04.md). Sửa tên loại bút toán trong fixture theo ràng
  buộc PostgreSQL. Giữ nguyên mã tài chính.
- Phương án khác — Chỉ mô phỏng lỗi phía trình duyệt sẽ bỏ sót việc giữ tiền lặp
  ở máy chủ.
- Hệ quả — Mở UI-020. Đo lần hai chậm hơn ở cả ba API dù mã dịch vụ không đổi.
  Kiểm lại trên staging cùng bản build và gateway trước phát hành.
- Trạng thái — Duyệt local theo D147. D06 và phê duyệt phát hành vẫn áp dụng.

## D155 · 27/12/2026 · Kỳ ghi nhận hoa hồng

- Bối cảnh — UI-020 cần kiểm theo kỳ. API trả tối đa 50 khoản theo yêu cầu hiện
  tại của giao diện.
- Quyết định — Dùng tháng của ngày ghi nhận hiển thị theo giờ thiết bị. Kết hợp
  với trạng thái server trên danh sách đã tải, giữ nguyên các số tổng của tài
  khoản.
- Phương án khác — Báo cáo toàn bộ lịch sử theo kỳ cần truy vấn khác và quyết
  định riêng về hợp đồng API.
- Hệ quả — Nêu rõ phạm vi 50 khoản trên màn hình. Tháng có thể thiếu giao dịch
  cũ hơn. Chọn tháng không gọi lại API, không tính lại số dư.
- Trạng thái — Agent review local theo D147, giữ D04, D06 và M13.
  [E10](evidence/phase-04.md).

## D156 · 27/12/2026 · Đọc lại trạng thái media trước khi trả tệp

- Bối cảnh — Sáu ca cô lập cho thấy ORM giữ bản ACTIVE sau khi phiên khác đã đổi
  trạng thái lúc tải tệp.
- Kế hoạch và quyết định — Agent duyệt local theo D147. Yêu cầu ORM làm mới đối
  tượng từ SELECT có sẵn trên đường đọc nội dung. Bổ sung kiểm tra cuối cho ảnh
  bìa cộng đồng, dùng lại điều kiện hiện hành. Xác minh qua hai phiên DB, kiểm
  soát số truy vấn và kiểm URL cũ.
- Lựa chọn khác — Giữ khóa khi chờ kho tệp có thể làm chậm thu hồi. Làm mới mọi
  đối tượng sẽ ảnh hưởng các đường ghi.
- Tác động — Thêm một SELECT cho ảnh bìa cộng đồng. Không thay điều kiện phân
  quyền, API, cấu hình nhà cung cấp hoặc TTL.
- Trạng thái — Chỉ áp dụng local. Giữ D06 và chặn phát hành đến khi kiểm chứng
  trên hạ tầng đích.

## D157 · 27/12/2026 · Tính nhất quán của manifest

- Bối cảnh — CLI chấp nhận hai mô tả cùng digest nhưng khác số byte.
- Quyết định — Kiểm kích thước nhất quán giữa config và các layer khi đọc
  manifest, bao gồm chế độ kiểm cặp. Cho phép dùng lại layer hợp lệ.
- Phương án khác — Cấm trùng digest sẽ loại cả trường hợp tái sử dụng hợp lệ.
  Đọc lại blob cần archive tương ứng.
- Hệ quả — Dừng khi có mâu thuẫn và chỉ in mã lỗi. Không xác nhận được byte thực
  nếu thiếu archive.
- Trạng thái — Agent review local theo D147, giữ nguyên workflow và cổng CI.
  [E10](evidence/phase-04.md).

## D158 · 27/12/2026 · Liên kết quản trị

- Bối cảnh — D20 và D25. Sáu quyền riêng lẻ dẫn vào trang từ chối tài khoản.
  Menu phụ còn liên kết tới ba trang dành cho SUPER_ADMIN.
- Quyết định — Người dùng duyệt hai phạm vi điều hướng local. Bỏ qua đích không
  dùng được và tìm đích hợp lệ kế tiếp. Giữ mã trong bảng để không phân loại
  nhầm nhân viên thành khách. Chỉ hiện Quản lý bằng và Ghi nhận hồ sơ cho
  SUPER_ADMIN, đưa vai trò khác tới /help. Agent chọn /workspace thay cho liên
  kết cha /admin trong đường dẫn của nhân viên theo D147.
- Phương án khác — Mở quyền trang đích hoặc sửa dịch vụ sẽ vượt phạm vi đã
  duyệt.
- Tác động — Không có đích hợp lệ thì ẩn liên kết vào quản trị. Giữ kiểm tra máy
  chủ, URL trực tiếp, quy trình ký, giới hạn HR và ưu tiên DATA_MANAGER. Có thể
  hoàn tác riêng các thay đổi điều hướng.
- Trạng thái — APPROVED tại local cho phần liên kết. Không duyệt thay đổi quyền
  hoặc phát hành. [E10](evidence/phase-04.md).

## D159 · 27/12/2026 · Đồng bộ sáu trang quản trị nhân sự

- Bối cảnh — D25 và D158. Dịch vụ HR từ chối USER và MODERATOR dù có grant đơn.
  PayrollService.list_periods cũng yêu cầu SUPER_ADMIN. Trước sửa, sáu trang mở
  và phát yêu cầu bị máy chủ từ chối.
- Quyết định — Người dùng duyệt local cho chấm công nhóm, tăng ca, nghỉ phép,
  nhân sự, phòng ban và bảng lương sau khi xác nhận cùng giới hạn. Chỉ
  SUPER_ADMIN được chọn các đích này và mở trang. Quyền HR vẫn dùng để nhận biết
  nhân viên. Đường dẫn cha từ trang địa điểm trở về không gian cá nhân nếu không
  phải SUPER_ADMIN.
- Phương án khác — Chỉ ẩn menu vẫn để URL trực tiếp khởi tạo truy vấn. Cấp quyền
  ở máy chủ nằm ngoài phạm vi.
- Hệ quả — Không sửa dịch vụ HR, dữ liệu lương, trang tự phục vụ hoặc URL. Nếu
  cần hoàn tác, khôi phục riêng cổng trang và điều hướng tương ứng. Theo dõi
  quyền đích trong QA.
- Trạng thái — APPROVED tại local theo D06. D25 được giải quyết trong phạm vi
  giao diện. [E10](evidence/phase-04.md). Không duyệt phát hành.

## D160 · 27/12/2026 · Kiểm tra bản nháp khi hủy ghép chữ

- Bối cảnh — D145–147. Sau mất phản hồi, một lần nhập tạm rồi hủy có thể khiến
  trình soạn thảo hiểu nhầm nội dung đã đổi.
- Quyết định — Đối chiếu nội dung và mã chống trùng ở cả hai lần gửi bằng
  fixture, kiểm không ghi tự động khi đang ghép chữ hoặc chờ người dùng thử lại.
- Phương án khác — Chỉ điền chuỗi hoàn chỉnh sẽ không đi qua sự kiện hủy ghép
  chữ.
- Hệ quả — Không đổi API hoặc mã xử lý bản nháp. Chrome mô phỏng chưa thay thế
  bộ gõ điện thoại thật.
- Trạng thái — Agent review theo D147. [E10](evidence/phase-04.md).

## D161 · 27/12/2026 · SEC-006

- Hai manifest hợp lệ riêng lẻ có thể khai khác kích thước cho một digest chung.
  Đối chiếu trong cả cặp thay vì từng image riêng. Vẫn cho dùng chung layer cùng
  kích thước.
- Agent review local theo D147. Giữ nguyên workflow, quyền và yêu cầu CI. Không
  xác nhận byte thực khi thiếu archive. [E10](evidence/phase-04.md).

## D162 · 27/12/2026 · UI-009

- Khi chờ lưu hồ sơ, kiểm Enter lặp lại bên cạnh trạng thái nút khóa để phát
  hiện gửi hai lần. Chỉ quan sát nút không chứng minh được số lần gửi.
- Agent nghiệm thu chức năng local theo D147 trên cơ sở D114–120, D138–141, D147
  và kiểm lại D162. Không đổi auth, session hay D06. Kiểm staging, thiết bị thật
  và email thật vẫn thuộc QA trước phát hành. [E10](evidence/phase-04.md).

## D163 · 27/12/2026 · UI-011

- Mock mặc định trả hồ sơ ban đầu sau reload. Để kiểm UI theo D147, lưu phản hồi
  PATCH thành công trong fixture từng ca, đổi người bằng cookie thử nghiệm và
  đối chiếu hai ID khác nhau. Không đổi mock dùng chung hoặc server.
- Cách chỉ kiểm thông báo lưu không phát hiện lệch giữa hồ sơ và header. Phân
  biệt ảnh với khung hội viên qua đường dẫn, kiểm cả hủy và lỗi tệp.
- Trạng thái — Codex nghiệm thu UI local. Không xác thực lưu DB hoặc nhà cung
  cấp media thật. D05 và D06 giữ nguyên. [E10](evidence/phase-04.md).

## D164 · 27/12/2026 · UI-012 và UI-015

- Bối cảnh — Máy chủ xác định phiên ban đầu của /workspace. Giả lập riêng
  auth/me trong trình duyệt vẫn trả dashboard người nộp.
- Quyết định — Persona USER cùng MODERATOR trong mock dùng chung phía máy chủ.
  Kiểm thứ tự hạn trên trang phân công sau CTA vì danh sách hồ sơ cá nhân không
  cung cấp dueAt. Với bằng, kiểm đường dẫn từng revision từ dữ liệu do API trả,
  kể cả khi một phiên bản chưa có PDF.
- Phương án khác — Suy ra hạn từ updatedAt hoặc dùng QR hiện tại cho mọi
  revision đều làm sai ý nghĩa. Không đổi quyền hay nghiệp vụ.
- Hệ quả và trạng thái — Agent review local theo D147. Mẫu phản hồi không thay
  thế kiểm hợp đồng thực và QA staging. [E10](evidence/phase-04.md).

## D165 · 27/12/2026 · UI-010

- Bối cảnh — Form hiển thị nguyên văn lỗi từ API. Liên kết đặt lại hỏng không có
  lối xin lại. Màu cố định làm mất tương phản.
- Quyết định — Dùng hướng dẫn theo loại lời mời và liên kết nội bộ
  /forgot-password không mang mã cũ. Lỗi dịch vụ không khẳng định mã hết hạn.
  Dùng token màu D04. Không đổi đăng nhập, chuyển hướng sau thành công, điều
  kiện kích hoạt hoặc nhà cung cấp.
- Phương án khác — Gửi lại tự động cần đổi nghiệp vụ và có thể phát thư ngoài ý
  muốn.
- Hệ quả và trạng thái — Agent review local D147. Hoàn tác riêng hai form nếu
  cần. D06 vẫn áp dụng cho thay đổi xác thực. [E10](evidence/phase-04.md).

## D166 · 27/12/2026 · UI-013

- Bối cảnh — Biểu mẫu báo đã lưu nhưng bỏ qua updatedAt của bản trên tài khoản.
- Quyết định — Chỉ hiện thời gian máy chủ đã xác nhận cho đúng người, ẩn khi
  đang ghi, có xung đột hoặc còn thay đổi. Giữ bước hiện có theo aria-current và
  dữ liệu đã lưu.
- Phương án khác — Giờ trên thiết bị lúc nhập không chứng minh máy chủ đã nhận.
- Hệ quả và trạng thái — Agent review local D147. Không ghi thêm dữ liệu vào
  storage, không thay hợp đồng hoặc thao tác tạo. Có thể hoàn tác phần hiển thị
  với hook tương ứng. [E10](evidence/phase-04.md).

## D167 · 27/12/2026 · UI-021

- Bối cảnh — Phân công có thể kết thúc sau khi mở form. Kiểm tải lại sau
  CANCELLED, CONFLICTED và HTTP 403 thay vì chỉ kiểm người dùng từ đầu đã thiếu
  quyền.
- Hệ quả — Xác nhận đóng form sau tải lại, không suy ra kết quả khi đang gửi.
  Giữ D06, không sửa quyết định hay quyền. Agent review một phần theo D147.
  [E10](evidence/phase-04.md).

## D168 · 27/12/2026 · UI-021

- Bối cảnh — D167 chưa bao phủ mất quyền giữa lúc soạn và gửi.
- Quyết định — Codex nghiệm thu local theo D147 dựa trên kiểm tra dịch vụ qua
  các phiên DB và kiểm tra giao diện khi phản hồi đến chậm, thay vì chỉ tải lại
  biểu mẫu.
- Hệ quả — DONE trong phạm vi UI-021. Không thay đổi quyền hay quy tắc quyết
  định theo D06. Không suy rộng thành kiểm thử đồng thời PostgreSQL hoặc duyệt
  phát hành. [E10](evidence/phase-04.md).

## D169 · 27/12/2026 · SEC-002

- Bối cảnh — Bản standalone thử nghiệm thiếu tài nguyên ở đúng đường dẫn.
- Quyết định — Sửa bản sao local rồi kiểm tra lại các luồng quay lại trang, giữ
  nguyên kiểm tra console và cấu hình sản phẩm.
- Hệ quả — Chấp nhận bằng chứng local, giữ BLOCKED đến khi kiểm C1 trên staging
  theo D05. Không duyệt release. [E10](evidence/phase-04.md).

## D170 · 27/12/2026 · SEC-006

- Bối cảnh — D161 chỉ kiểm kích thước khai báo. Hai tệp cùng độ dài vẫn có thể
  khác nội dung.
- Quyết định — Bổ sung --pair-blobs tùy chọn cho bản xuất local. Đọc tuần tự
  theo digest duy nhất để giới hạn bộ nhớ thay vì nạp cả image. Giữ --pair cho
  trường hợp chỉ có manifest.
- Hệ quả — Codex review local theo D147. Chưa có image ứng viên, không nâng
  config-only thành bằng chứng quét theo digest. Không thay workflow.
  [E10](evidence/phase-04.md).

## D171 · 27/12/2026 · SEC-006

- Bối cảnh — Ca kiểm ngoại lệ picomatch dựa vào đồng hồ thật, gây lỗi sau ngày
  18/12.
- Quyết định — Kiểm cùng chuỗi phụ thuộc tại mili giây cuối của hạn UTC và ngay
  sau đó. Không gia hạn ngoại lệ.
- Hệ quả — Codex review local theo D147. CLI vẫn dùng thời gian thực và vẫn chặn
  ngoại lệ hết hạn. Kết quả fixture không thay thế npm audit.
  [E10](evidence/phase-04.md).

## D172 · 27/12/2026 · SEC-006 · Phụ thuộc frontend

- Bối cảnh — npm audit báo Vite Critical, parse5 và chuỗi es-toolkit High. Chỉ
  sửa ca kiểm ngoại lệ D171 không làm sạch lockfile.
- Phương án thử — Trong bản sao nâng Vite 8.4.6, parse5 8.1.1, protobufjs 7.6.6,
  es-toolkit 1.53.1. Tránh hạ wagmi xuống 2.14.13 hoặc áp dụng npm audit fix
  --force. Giữ minimatch 10.2.6 đến khi kiểm được ảnh hưởng đổi major trên
  ESLint.
- Hệ quả — D147 cho thử trên lab. D06 áp dụng trước khi đổi pin của
  WalletConnect trên nhánh chính. Chưa thay đổi frontend của workspace, không
  gia hạn ngoại lệ hay duyệt phát hành. [E10](evidence/phase-04.md).

## D173 · 27/12/2026 · SEC-006 · Công cụ frontend

- Bối cảnh — Ngoài Vite và parse5, pin minimatch chung buộc cả các plugin ESLint
  dùng khác major yêu cầu.
- Quyết định — D147, Codex kiểm và áp dụng local Vite 8.4.6, parse5 8.1.1, chỉ
  override minimatch@^10 lên 11.0.28 và bỏ ép chung brace-expansion. Giữ
  minimatch 3.1.5 cho các gói cần nhánh 3. Không chạy audit fix --force.
- Hệ quả — Cần kiểm lại override khi nâng typescript-estree. Không thay runtime
  trong bước này. [E10](evidence/phase-04.md).

## D174 · 27/12/2026 · SEC-006 · Duyệt phạm vi D172 theo D06

- Bối cảnh — Sau D173 còn chuỗi WalletConnect và protobufjs. Người dùng duyệt
  riêng hai gói chạy thật ở local sau kiểm thử.
- Quyết định — Áp dụng es-toolkit 1.53.1, protobufjs 7.6.6 sau thử nghiệm. Giữ
  nguyên wagmi và quy tắc ví. Không hạ phiên bản wagmi theo đề xuất tự động.
- Hệ quả — Đã áp dụng local. Khi cập nhật WalletConnect, kiểm lại tương thích và
  nhu cầu giữ override. Chưa có bằng chứng CI theo digest, không phê duyệt phát
  hành. [E10](evidence/phase-04.md).

## D175 · 27/12/2026 · SEC-006 · Ngữ cảnh build frontend

- Bối cảnh — BuildKit chuyển 961,55 MB trong lượt đầu. Thư mục .next.stale-e2e
  có 5.012 tệp, 781.970.142 byte, lọt qua quy tắc .next-\*.
- Quyết định — Loại thư mục scratch .tmp, .codex-runtime và các bản .next.\_ hay
  .next\_\_ ngay từ frontend/.dockerignore. Không xóa dữ liệu trên máy.
- Hệ quả — Test cấu trúc bắt thiếu quy tắc. Số byte truyền sau đó là số tăng
  thêm khi đã có cache. Không dùng làm tổng dung lượng hay ước lượng tốc độ.
  Codex kiểm local theo D147, không đổi cấu hình chạy VPS.
  [E10](evidence/phase-04.md).

## D176 · 27/12/2026 · SEC-006 · Kết quả quét image local

- Bối cảnh — Trivy có hai dòng MEDIUM cùng mã CVE-2026-137940 cho Pillow 13.0.0
  trong backend. [Thông báo](https://github.com/advisories/GHSA-rr9w-vmjp-9cg9)
  chưa liệt kê phiên bản vá.
- Quyết định — Theo dõi trong SEC-006, không bỏ qua cảnh báo hoặc tự hạ pin.
  Kiểm lại phiên bản, phạm vi sử dụng và quét lại cả hai image ở CI. Khi có bản
  vá, kiểm lại xử lý ảnh trước khi cập nhật.
- Hệ quả — Không thấy ứng dụng gọi trực tiếp ImageMath trong backend/app. Chưa
  kết luận về phụ thuộc gián tiếp. Cần reviewer đánh giá rủi ro còn lại trước
  release. Không thay thế chứng cứ CI bằng digest local.
  [E10](evidence/phase-04.md).

## D177 · 27/12/2026 · QA-001 · Dữ liệu workspace trong bài kiểm tra đăng nhập

- Bối cảnh — Hai GET thật của giao diện sau đăng nhập rơi vào 401 mặc định của
  mock và gây refresh phiên.
- Quyết định — Mô phỏng danh sách ưu đãi rỗng và thống kê hồ sơ theo trạng thái
  của fixture, chỉ trong nhánh GET đã xác thực. Kiểm riêng khách và tài khoản
  giả. Không sửa quyền, cookie hoặc API sản phẩm.
- Hệ quả — Đã kiểm mock theo D147. Không coi kết quả của mock là bằng chứng vượt
  cổng D05 hoặc QA độc lập. [E10](evidence/phase-04.md).

## D178 · 27/12/2026 · QA-001 · Voucher sau đăng nhập

- Bối cảnh — Firebase giả chỉ dùng trong dev. Ca email trên bản standalone dừng
  trước khi có phiên. Dữ liệu ưu đãi cũ còn gắn ngày hết hạn 28/12/2026.
- Quyết định — Giữ đường email và thêm tên người dùng cho tài khoản cá nhân giả,
  dùng chung kiểm tra CSRF, focus, nhận ưu đãi và tải lại ở cả hai theme. Tính
  hạn từ ngày nhận fixture và validityDays.
- Hệ quả — Codex kiểm local theo D147. Tách kết quả đăng nhập tên người dùng
  khỏi Firebase. Không thay quy tắc giá, phiên hoặc thời hạn thật.
  [E10](evidence/phase-04.md).

## D179 · 27/12/2026 · QA-001 · Đăng xuất và phiên sau điều hướng

- Bối cảnh — Dev đôi khi chưa chuyển URL dù mock trả 204 cho đăng xuất. Chỉ nhìn
  URL không cho biết trạng thái phiên.
- Quyết định — Dùng cùng kiểm tra trang chủ, cookie và GET /api/v1/auth/me trả
  401 sau đăng xuất từ hai đường đăng nhập. Giữ kiểm tra token và thời hạn điều
  hướng. Không sửa auth runtime hay chính sách cookie.
- Hệ quả — Codex kiểm local theo D147. Kết quả tải trước không thay nghiệm thu
  cold và không thay cổng D05. [E10](evidence/phase-04.md).

## D180 · 28/12/2026 · QA-001 · Phân biệt phản hồi đăng nhập và chuyển trang

- Bối cảnh — D179 ghi nhận lỗi chờ URL dù mock đã trả lời. Chỉ tăng thời hạn sẽ
  làm mất dấu bước chậm.
- Quyết định — Theo dõi đúng POST cùng origin từ trước cú nhấp, kiểm 200 khi
  đăng nhập hoặc 204 khi đăng xuất song song với URL. Đếm yêu cầu nhận voucher
  đến sau reload. Giữ thời hạn, trace mặc định và kiểm cookie.
- Hệ quả — Báo cáo hiển thị hai bước có thời gian chồng nhau. Tắt trace chỉ là
  đối chứng local. Không dùng kết quả đó để xác nhận cấu hình CI. Đã áp dụng
  trong test theo D147, không sửa runtime. [E10](evidence/phase-04.md).

## D181 · 28/12/2026 · UI-006, UI-008 và QA-001 · Cập nhật PWA khi lưu

- Bối cảnh — Tab thư viện chưa có controller khi mở trong lúc cài worker đầu
  tiên. Ca kiểm cập nhật bị dừng trước khi thay worker.
- Quyết định — Chờ worker gốc kiểm soát tab soạn bài trước khi mở thư viện. Giữ
  kiểm tra hai tab, chuyển worker khi đang lưu và kiểm tra không reload. Không
  tăng timeout hoặc chủ động reload để lấy quyền điều khiển.
- Hệ quả — Tách kiểm cập nhật trên phiên đã cài khỏi trường hợp mở đồng thời lúc
  cài lần đầu. Không thay service worker runtime. D147 chỉ áp dụng cho lab. Chat
  và soạn bài vẫn cần bộ gõ điện thoại thật. [E10](evidence/phase-04.md).

## D182 · 28/12/2026 · MOB-002, UI-006 và QA-001 · Cài PWA và đổi chủ nháp

- Bối cảnh — D181 còn thiếu trường hợp điều hướng bắt đầu trước khi worker kiểm
  soát trang. Chrome mobile cũng gặp lại lỗi chuẩn bị ca nâng cấp ở trang xác
  minh.
- Quyết định — Giữ phản hồi thư viện đến sau kích hoạt trong ca cài lần đầu.
  Trong ca cập nhật, đợi tab gốc có controller trước khi điều hướng tab xác
  minh. Kiểm thêm đổi tài khoản giả sau cập nhật khi đang lưu.
- Hệ quả — Hai trường hợp được kiểm riêng, không ép reload để lấy controller.
  D147 áp dụng cho lab. Còn MOB-001, hai build thực và phiên trên thiết bị.
  [E10](evidence/phase-04.md).

## D183 · 28/12/2026 · QA-001 · Đề xuất điều hướng đăng xuất

- Bối cảnh — Trong tab bấm đăng xuất, DashboardAuthGuard nhận sự kiện đổi phiên
  trước khi LogoutButton hoàn tất Firebase. Guard chuyển đến login, sau đó nút
  chuyển về trang chủ. Hai lệnh có thể cạnh tranh. Lỗi JSON ở dev cần điều tra
  riêng.
- Đề xuất — Phân biệt đăng xuất chủ động tại tab hiện tại với thay đổi từ tab
  khác. Tab hiện tại vẫn ẩn dữ liệu ngay và xóa cache, để nút đăng xuất quyết
  định đích sau khi xử lý Firebase. Các tab khác vẫn kiểm lại phiên. Không tăng
  timeout, không trì hoãn thông báo cho tab khác.
- Tác động và kiểm lại — Xác nhận chỉ một đích, session hết hạn, trường hợp lỗi
  Firebase, đăng xuất thất bại và tab khác. Giữ nguyên API, cookie và quyền. Chờ
  duyệt riêng D06 trước thay đổi runtime. [E10](evidence/phase-04.md).

## D184 · 28/12/2026 · MOB-002 và QA-001 · Hồ sơ ngoại tuyến sau đăng xuất

- Bối cảnh — D182 kiểm đổi danh tính khi soạn bài. Tab công khai còn thiếu điều
  hướng trực tiếp đến hồ sơ sau khi đăng xuất và mất mạng.
- Quyết định — Dùng hai tab sau cập nhật worker. Giữ kiểm tra khách, thử mở hồ
  sơ offline, kết nối lại ngay trên URL đó và kiểm trạng thái phiên.
- Hệ quả — Bổ sung kiểm cache và điều hướng, không đổi cách xác thực. Kiểm local
  theo D147. Không thay hai build và thiết bị thật. [E10](evidence/phase-04.md).

## D185 · 28/12/2026 · QA-001 · Tách tệp Playwright khỏi thư mục Next

- Bối cảnh — Trace Next dev Webpack ghi nhận thay đổi trong test-results kích
  hoạt biên dịch lại khi chuyển trang. Tăng thời gian giữ trang trong bộ nhớ vẫn
  gặp manifest rỗng.
- Quyết định — Chuyển outputDir mặc định sang tests/test-results/frontend theo
  chế độ và project. Cập nhật hai bước thu artifact QA và Delivery. Giữ đường
  dẫn báo cáo HTML, JSON, JUnit. Giữ Webpack, thời hạn, trace và số lần retry.
- Hệ quả — Tệp cũ không tự chuyển. Công cụ đọc trực tiếp ảnh hoặc trace cần dùng
  đường dẫn mới. Không thay build hay phát hành. D147 áp dụng local. D183 vẫn
  riêng vì đã tái hiện trên standalone. [E10](evidence/phase-04.md).

## D186 · 28/12/2026 · SEC-007 · Đối chiếu lỗi API với log

- Bối cảnh — Trong fixture local, log khi trả 429 và 503 thiếu mã HTTP. Lỗi 500
  không qua bước gắn header của middleware, nên chỉ có mã yêu cầu trong JSON.
- Quyết định — Bổ sung status_code trong log hoàn tất và log lỗi bất ngờ. Trả
  X-Request-ID trong lỗi 500 bằng chính mã yêu cầu đã dùng trong JSON. Giữ định
  dạng phản hồi, thời gian chờ từ nghiệp vụ, quyền, cấu hình proxy và giới hạn
  truy cập. Không ghi đường dẫn thực hoặc chi tiết lỗi để đối chiếu.
- Phương án khác — Chỉ đọc thời điểm và tên route không phân biệt được phản hồi
  cùng đường dẫn. Không ghi nguyên request.
- Hệ quả — Áp dụng trong backend local theo D147. Chưa kiểm lớp host, log của
  máy chủ ASGI hoặc container thực. Cần build và quét lại image ứng viên sau
  thay đổi. [E10](evidence/phase-04.md).

## D187 · 28/12/2026 · QA-001 · Webpack chưa tải trước

- Bối cảnh — D185 đạt khi đã tải trước sáu route. Cần kiểm máy chủ mới cho mỗi
  profile.
- Quyết định — Giữ thời hạn và ghi riêng lỗi điều hướng dù POST và GET đều thành
  công. Không tăng timeout hoặc tải trước để chuyển kết quả thành đạt.
- Hệ quả — Đã kiểm local theo D147. Cần đối chứng máy CI mới và kiểm riêng cách
  dừng máy chủ trên Windows. Không suy ra độ trễ production từ dev.
  [E10](evidence/phase-04.md).

## D188 · 28/12/2026 · UI-005 và UI-007 · Vị trí đọc và theo dõi

- Back cần giữ đúng mục đang đọc. Kiểm cả URL và nút tác giả trong vùng nhìn
  thay vì chỉ kiểm số trang. Đối chiếu số người theo dõi sau lỗi, thử lại và
  reload để phát hiện thay đổi đếm sai. Kiểm thử local D147, chưa thay thế
  SEC-002. [E10](evidence/phase-04.md).

## D189 · 28/12/2026 · UI-022 và UI-014 · Bảo toàn bản gốc

- Kiểm lại hàng dữ liệu sau xuất bản và đình chỉ thay vì suy từ trạng thái giao
  diện. So các trường nghiệp vụ nguồn lịch sử, loại trừ metadata xuất bản được
  phép thay đổi. Kiểm riêng lịch sử bổ sung. Chỉ bổ sung kiểm thử D147, chưa
  đóng kiểm tra lưu trữ và quyền trên staging. [E10](evidence/phase-04.md).

## D190 · 28/12/2026 · QA-002 · Khôi phục local

- Docker không sẵn sàng. Dùng PostgreSQL tạm trên loopback và bản sao khi đã
  dừng sạch thay vì bỏ qua diễn tập. Kiểm tính nhất quán dữ liệu tổng hợp. D147
  chỉ áp dụng local, không thay thế PITR và xác minh độc lập.
  [E10](evidence/phase-04.md).

## D191 · 28/12/2026 · QA-001 · Thời gian mở workspace

- Trace cho thấy POST thành công sớm, tải trang đầu mất gần hết ngân sách. Giữ
  giới hạn 15 giây và ghi riêng lần chạy lạnh thay vì tăng timeout. D147 chỉ đo
  tại local, D183 chưa áp dụng. [E10](evidence/phase-04.md).

## D192 · 28/12/2026 · UI-014 · Tệp bị từ chối

- Trước đây, tệp REJECTED có thể hiện hướng dẫn thử lại như lỗi mạng. Dùng lỗi
  riêng cho kết quả từ chối khi xác nhận, kiểm tra định kỳ hoặc khôi phục phiên.
  Cho xóa để chọn lại, giữ thử lại khi gián đoạn. Tránh suy trạng thái từ chuỗi
  thông báo. Theo D147 tại local, giữ nguyên API, chính sách quét, quyền và
  thiết kế. Chưa xác minh nhà cung cấp. [E10](evidence/phase-04.md).

## D193 · 28/12/2026 · UI-007 · Đồng bộ tương tác

- Sau lưu thành công từ thẻ hoặc chi tiết, đánh dấu các trang Đã lưu của người
  xem cần đọc lại. Trước đây chỉ bỏ lưu mới làm mới, nên Back có thể hiện danh
  sách cũ trong 30 giây. Giữ thời hạn cache và không làm mới tài khoản khác.
- Phản hồi đến muộn từng xóa nội dung đang viết tiếp. Chỉ xóa bình luận nếu nội
  dung vẫn khớp, giữ câu trả lời khi đã sửa hoặc đổi đích. Cho gõ tiếp thay vì
  khóa ô nhập. Giữ mã lần gửi khi thử lại nguyên nội dung.
- Áp dụng local theo D147. Không thay đổi API, quyền hay thiết kế. Chờ UI-005 và
  SEC-002. [E10](evidence/phase-04.md).

## D194 · 28/12/2026 · PERF-002 · Tải trước theo tương tác

- Bảng tin khách tự tải trước liên kết của các thẻ khi cuộn. Dùng IntentLink
  hiện có cho tiêu đề, xem thêm, bình luận và đăng nhập trên thẻ. Giữ href, điều
  hướng bàn phím, URL và bộ lọc. So với tắt toàn bộ, cách này vẫn cho Next tải
  trước khi có focus hoặc rê chuột.
- Local theo D147. Sau cuộn giảm khoảng 61 kB RSC, đổi lại một số lần chuyển URL
  chậm hơn, tối đa 85 ms trong mẫu. Chưa xác nhận SLA, cần AUD-003 và D05. Có
  thể trả về Link trên thẻ độc lập với D193. [E10](evidence/phase-04.md).

## D195 · 28/12/2026 · MEDIA-003 · Hủy tải bằng khi rời trình xem

- Bối cảnh — Đóng trình xem khi đang tải, chuyển đổi byte hoặc mở tài liệu có
  thể để lượt tải tiếp tục, tạo worker hoặc yêu cầu thêm trang PDF sau khi đóng.
- Quyết định — Dùng một AbortController cho mỗi lần mở hoặc tải lại. Chuyển
  signal tùy chọn qua downloadPdf và requestBlob, kể cả lần thử lại hiện có. Hủy
  khi đổi bằng hoặc rời trang và kiểm trạng thái trước mỗi bước xử lý tiếp theo.
  Giữ hủy tác vụ PDF và canvas.
- Phương án khác — Chỉ bỏ qua kết quả khi cập nhật React vẫn để công việc nền
  chạy. Chưa cần đổi cơ chế tải động vì danh sách không tải các gói trong mẫu.
- Hệ quả — Áp dụng local D147. Không đổi xác thực, đường dẫn, quyền, chính sách
  cache hay thao tác tải xuống chủ động. Tín hiệu hủy phía trình duyệt không bảo
  đảm máy chủ ngừng xử lý. [E10](evidence/phase-04.md).

## D196 · 28/12/2026 · QA-001 · Media theo nhu cầu

- Bối cảnh — Chrome local có thể chọn HLS gốc nên một lượt phát không kiểm được
  nhánh tải thư viện.
- Quyết định — Đo riêng nhánh gốc và trường hợp mô phỏng không hỗ trợ HLS gốc.
  Dùng clip WebM tự tạo không tiếng và WAV im lặng trong lab thay vì gọi nhà
  cung cấp. Giữ nguyên trình phát sản phẩm.
- Hệ quả — Có bằng chứng chuyển nguồn khi manifest lỗi và đổi nội dung. Chưa xác
  nhận luồng HLS thành công hoặc thiết bị thật. Kiểm thử local D147, giữ D05 và
  cổng phát hành. [E10](evidence/phase-04.md).

## D197 · 28/12/2026 · MEDIA-003 · Cho phép nguồn MediaSource của HLS.js

- Bối cảnh — D196 kiểm video dự phòng. Khi có manifest hợp lệ, HLS.js tạo URL
  blob cho MediaSource. Cả hai Chrome chặn nguồn này theo media-src và không
  phát được nếu tắt dự phòng. Thử cô lập bổ sung blob: cho đúng chỉ thị đã phát
  2/2.
- Quyết định — Người dùng duyệt D197 tại local theo D06. Thêm blob: vào
  media-src của Next.js, Nginx container và mẫu Nginx host. Kiểm danh sách nguồn
  chính xác, không thêm host, không thay script, worker, connect hay quyền đọc
  API.
- Phương án khác — Chỉ phát video dự phòng làm mất streaming thích ứng ở trình
  duyệt dùng HLS.js. Chỉ sửa Next không giải quyết được chính sách thứ hai ở
  proxy.
- Hệ quả — Chính sách cho phép URL blob đối với media trên các trang áp dụng,
  không giới hạn riêng cho HLS.js. Hoàn tác đồng bộ ba chỉ thị nếu có hồi quy.
  Đã kiểm bằng build và container local. Chưa áp dụng trên VPS, không phải phê
  duyệt release. [E10](evidence/phase-04.md).

## D198 · 28/12/2026 · SEC-006 · Image sau D186 và D197

- D176 không còn đại diện cho mã hiện tại. Dựng lại từ workspace và kiểm
  manifest, config, layer, phiên bản đóng gói và smoke trên cùng hai image. Giữ
  riêng digest manifest do Docker Desktop trả và digest config do Trivy trả.
- Không tái sử dụng kết quả quét cũ làm bằng chứng ứng viên. Tiếp tục D176 cho
  Pillow vì DB Trivy local chưa có bản sửa trong kết quả. D147 chỉ áp dụng
  local. Chưa có CI trên SHA sạch, không phát hành. [E10](evidence/phase-04.md).

## D199 · 28/12/2026 · SEC-007 · Giới hạn tại proxy và log

- Cả hai mẫu local trả 503 khi bị Nginx giới hạn, thiếu hướng dẫn thử lại, log
  ghi cả đường dẫn, truy vấn và referrer. Người dùng duyệt D199 tại local theo
  D06.
- Đặt 429 tại proxy. Dùng trạng thái REJECTED của limit_req để chỉ thêm
  Retry-After 1 giây và X-Request-ID cho lượt bị chặn. Không chuyển đổi mọi 503
  vì lỗi dịch vụ phải giữ nguyên. Không đổi zone, burst, phân quyền hoặc chế độ
  chuyển tiếp.
- Access log JSON chỉ giữ thời điểm, mã đối chiếu, trạng thái, thời lượng và
  trạng thái giới hạn. Đưa thông báo giới hạn thông thường xuống info. Error log
  ở info/debug hoặc lỗi khác vẫn có thể ghi dữ liệu yêu cầu. Cần Ops kiểm mức
  log, đường dẫn, quyền, rotation và parser trước khi áp dụng. Dùng lại đồng bộ
  mẫu trước nếu rollback và đánh giá lại nguy cơ ghi dữ liệu. Chưa thay đổi VPS.
  [E10](evidence/phase-04.md).

## D200 · 28/12/2026 · QA-002 · Kiểm tương thích khi quay về image cũ

- D190 đã kiểm bản sao vật lý. Dùng thêm pg_dump/pg_restore, đọc lại dữ liệu mẫu
  bằng image mới, image D176 và image mới. Đối chiếu model thật thay vì chỉ kiểm
  liveness.
- Frontend D176 trả 200 nhưng không có media-src blob: theo D197. Không xem HTTP
  200 là bằng chứng HLS còn hoạt động khi quay về bản cũ. Cần kiểm lại phát
  video và chọn image phục hồi tương thích trước quyết định rollout.
- D147 chỉ cho lab tổng hợp. Chưa diễn tập trên staging, chưa xác nhận RPO/RTO,
  proof hoặc phê duyệt rollback thực. [E10](evidence/phase-04.md).

## D201 · 29/12/2026 · QA-002 · Xác minh sau phục hồi

- D200 mới đối chiếu ví. Bổ sung hồ sơ, phiên bản bằng và giao dịch tổng hợp để
  kiểm cả liên kết và kết quả tra cứu qua hai image thay vì chỉ đếm hàng. Làm
  sai metadata ở DB thứ ba để kiểm khả năng phát hiện sai lệch.
- Đã thử local theo D147. RPC và ghi audit mô phỏng. Còn INFRA-002 và diễn tập
  staging được duyệt, chưa xác nhận RPO/RTO.

## D202 · 29/12/2026 · QA-001 · Kết quả mô phỏng gián đoạn

- Pytest có thể thoát 0 khi bỏ qua ca. Yêu cầu cả mã thoát 0 và dòng PASSED đúng
  đường dẫn và tên ca, chuẩn hóa dấu phân cách Windows. Không đưa stdout vào
  bằng chứng. Khi thiếu xác nhận, ghi mã kết quả kịch bản 1 và chặn PASS.
- Đã áp dụng local theo D147. Giữ schema và phân loại simulation_only. Nếu định
  dạng pytest thay đổi phải kiểm lại bộ đọc. Không sửa workflow hay duyệt phát
  hành.

## D203 · 29/12/2026 · SEC-006 · Phạm vi ImageMath

- Tiếp tục D176, giữ pin Pillow 13.0.0. PyPI trả cùng phiên bản. Tham chiếu
  trong qrcode chỉ là bình luận. Không hạ pin hay miễn cảnh báo dựa trên hai mẫu
  QR. Reviewer và CI đúng SHA vẫn cần thiết. [E10](evidence/phase-04.md).

## D204 · 29/12/2026 · SEC-007 · Kiểm log D199

- Thay vì coi mọi 429 là giới hạn Nginx, phân loại theo trường limit. Bộ kiểm
  local chỉ đọc stdin theo mẫu thv_edge và xuất tổng hợp. Từ chối trường thừa,
  lặp, dòng sai, log rỗng hoặc REJECTED khác 429. Không thay bộ đọc VPS.
  [E10](evidence/phase-04.md).

## D205 · 29/12/2026 · SEC-007 · Error log khi mất upstream

- Người dùng duyệt D205 tại local theo D06. Trước sửa, hai mẫu đều ghi đường
  dẫn, truy vấn, referrer khi lỗi kết nối 502. Đã giới hạn error log mức crit
  tại server và theo dõi 5xx qua access log D199. Mất chi tiết chẩn đoán mức
  error. Phương án khác là Ops thiết kế luồng lọc trước lưu. Chưa thay VPS.
- Giữ access log D199 tại các location đã bật. Mức crit không bảo đảm lọc nội
  dung sự cố nghiêm trọng. Ops cần kiểm đích log, quyền và cảnh báo 5xx trước áp
  dụng. Không đổi header phản hồi. [E10](evidence/phase-04.md).

## D206 · 29/12/2026 · SEC-007 · Tỷ lệ 5xx tại Nginx

- D205 giảm chi tiết lỗi. Thêm tùy chọn đọc lại năm phút log local theo mốc UTC,
  giữ chế độ đếm cũ. So với ngưỡng trên 2% của api_error_rate để tham khảo.
  Không khôi phục URL để phân loại API vì D199. Mẫu gồm cả frontend, cần kiểm độ
  phủ và chỉ số API độc lập. Không thay chính sách hoặc gửi cảnh báo.
  [E10](evidence/phase-04.md).

## D207 · 29/12/2026 · INFRA-002 và QA-001 · Thử lại cấp bằng

- D147 cho phép thử riêng broker và dịch vụ trong lab. Đo Celery thật với bước
  xử lý giả, kiểm nghiệp vụ riêng qua SQLite để tránh gọi dịch vụ ngoài. Cùng
  task ID vẫn có thể chạy hai lần. Kiểm số bằng, phiên bản và audit sau lỗi PDF
  rồi phát lại. Giữ chính sách retry và concurrency, chưa đủ dữ liệu staging để
  điều chỉnh. [E10](evidence/phase-04.md).

## D208 · 29/12/2026 · INFRA-003 · Mô phỏng cảnh báo hàng đợi

- Giữ ngưỡng trong alert-policies.yaml. Thử giả định vi phạm liên tục, không báo
  lặp khi đang mở và không đóng do thiếu mẫu. Chỉ áp dụng trong mô hình local
  D147. Cần Ops xác nhận hành vi thực và đối chiếu SLO trước khi thay đổi cấu
  hình. [E10](evidence/phase-04.md).

## D209 · 29/12/2026 · MEDIA-001 và SEC-002 · Chuyển hướng media

- Người dùng duyệt sửa và thử tại local. Kiểm lại ID nguồn, loại tài nguyên, cấu
  hình video hoặc poster trên lượt đọc cuối của D99 trước khi trả 307. Giữ bản
  chụp giá trị vì ORM làm mới tại chỗ. Khi khác, dùng lỗi không tìm thấy hiện
  có. Không khóa khi chờ, không thêm SQL hoặc ký lại trong cùng lượt.
- Phương án giảm TTL không sửa phản hồi đang xử lý. Giữ quyền, nhà cung cấp, URL
  và TTL. D209 không chặn liên kết đã rời ứng dụng trước khi gỡ. Còn thử tại kho
  staging được duyệt. [E10](evidence/phase-04.md).

## D210 · 29/12/2026 · SEC-006 · Image sau D209

- Không dùng kết quả D198 làm bằng chứng cho backend vừa đổi. Dựng lại
  Dockerfile từ đầu vào backend local cần thiết và so mã media_delivery.py trong
  image với workspace. Đối chiếu riêng digest index, manifest linux/amd64 và
  config thay vì coi chúng là một.
- Giữ cảnh báo Pillow theo D176, chưa miễn trừ. D147 chỉ cho kiểm lab. Chưa có
  CI trên SHA sạch, phê duyệt phát hành hoặc push. [E10](evidence/phase-04.md).

## D211 · 29/12/2026 · UI-014, QA-001 · Khôi phục tệp bổ sung

- Tách lỗi mất kết nối trước khi chuyển xong khỏi lỗi mất phản hồi xác nhận. Mô
  phỏng thứ nhất đóng socket tại máy chủ nhận dữ liệu trên loopback, thứ hai
  ngắt phản hồi sau khi mock đã xử lý. Đếm số lần gửi, gắn và nộp lại để phát
  hiện trùng. Chỉ sửa bộ thử, không đổi ứng dụng hoặc chính sách scan.
- D147 local. Kết quả không xác nhận mạng thiết bị hoặc kho nhà cung cấp. Còn
  MEDIA-001. [E10](evidence/phase-04.md).

## D212 · 29/12/2026 · PERF-003 · Tách thử CSS khu vực tài khoản

- Thử trên CSS đã biên dịch trong lab. Giữ dashboard-skeleton vì trang chủ có
  dùng. Không loại bỏ CSS chỉ dựa trên một lượt coverage. Chưa chuyển nhóm
  selector sang layout riêng trong mã sản phẩm vì còn AUD-003, thứ tự cascade,
  điều hướng, preview và các trạng thái tương tác. Giữ D04.
  [E10](evidence/phase-04.md).

## D213 · 29/12/2026 · PERF-001 · Giữ thời điểm đăng ký service worker

- Thử cách ly D147, trì hoãn register 1,2 giây trên trang chủ không giảm trung
  vị phần long task vượt 50 ms. Ba trace cho thấy Layout chiếm phần lớn tác vụ
  dài nhất. Không đưa thay đổi vào PWA. Tiếp theo xác định phần tử và nguyên
  nhân tính lại layout, kiểm cùng mẫu với thời gian quan sát đủ dài. Chờ
  AUD-003. [E10](evidence/phase-04.md).

## D214 · 29/12/2026 · PERF-003 · Kiểm thứ tự CSS và tải trước

- D147 local. Tách selector theo từng nhánh trong quy tắc dùng chung để giữ thứ
  tự cho nút menu. Giữ kiểm thử so kích thước menu với chuông khi mở workspace.
  Loại bản tách theo cả quy tắc vì đổi kích thước nút.
- Chưa chuyển CSS sản phẩm. Bản sửa khớp ảnh nhưng tăng 610 byte trên dashboard
  và một số trang mobile do tải trước. Chờ AUD-003 và kiểm preview, vai trò,
  điều hướng, cold/warm trước khi đề nghị áp dụng. [E10](evidence/phase-04.md).

## D215 · 29/12/2026 · PERF-001 · Đo Layout khi thay màn hình tải

- D147 local. Giữ font, SVG, cách ngắt dòng và D04. Các thử nghiệm loại trừ đơn
  lẻ chưa chỉ ra một nguyên nhân duy nhất. Đo cả tác vụ trước khi bộ quan sát JS
  hoạt động và sau khi font sẵn sàng, kiểm lại CTA khi có AUD-003.
  [E10](evidence/phase-04.md).

## D216 · 29/12/2026 · SEC-006 · Kiểm thêm bốn luồng ảnh

- D147 local. Chặn import ImageMath trong tiến trình kiểm thử riêng của image
  D210. Giữ nguyên pin và cảnh báo D176 vì 12 mẫu đạt chỉ chứng minh hành vi của
  những nhánh đã chạy. Không miễn trừ, còn CI trên SHA và digest ứng viên.
  [E10](evidence/phase-04.md).

## D217 · 29/12/2026 · MOB-001 · Nạp trang gửi hồ sơ khi người dùng chọn

- RSC của /dossiers/new tham chiếu gói CSS trong D214. Giữ CSS hiện tại và đặt
  prefetch=false riêng cho liên kết gửi hồ sơ ở thanh mobile như liên kết tài
  khoản. Giữ đường dẫn, vai trò, kiểm tra phiên, thiết kế và các liên kết khác.
- D147 áp dụng local. Giảm JS trước thao tác, có thể phải đợi thêm khi mở trên
  mạng chậm. Nếu hồi quy, bỏ riêng điều kiện /dossiers/new. Chưa phê duyệt
  staging hoặc release. [E10](evidence/phase-04.md).

## D218 · 31/12/2026 · MOB-001 · Giới hạn D217 ở khách

- Khi giới hạn mạng lúc bấm, D217 làm chậm mở form thành viên. Từ chối tắt
  prefetch đồng loạt. PublicShell truyền trạng thái khách hiện có cho thanh
  mobile, giữ tải theo yêu cầu khi khách chọn gửi hồ sơ. Thành viên đã có liên
  kết được dùng lại cơ chế Next mặc định ngoài trang chủ. Trang chủ vẫn chỉ ưu
  tiên thư viện, tài khoản vẫn tải khi chọn.
- D147 local. Đổi lại thành viên tải thêm JS trước khi chọn. Không thay quyền,
  đích đăng nhập, token, dữ liệu hay giao diện. Đo lại mạng thật và PWA trước
  nghiệm thu. [E10](evidence/phase-04.md).

## D219 · 31/12/2026 · SEC-006 · Image frontend sau D218

- D147 local. Cập nhật bằng chứng frontend sau D217–218 bằng image mới, không
  dùng lại kết quả D198 cho mã mới. Bản dựng từ workspace còn thay đổi, DB quét
  ngày 29/12. Giữ yêu cầu quét CI đúng SHA, digest và DB cập nhật. Chưa duyệt
  phát hành. [E10](evidence/phase-04.md).

## D220 · 31/12/2026 · DB-001 · Giữ phân trang hiện tại

- PostgreSQL local cho thấy OFFSET cuối danh sách làm bước join trả 10000 hàng
  để lấy 20. Ba cách sắp xếp cần giữ khóa phụ ID khi dữ liệu trùng. Bổ sung kiểm
  thử qua trang đầy, lẻ và rỗng.
- D147 cho thử cách ly. Chưa thêm index hoặc chuyển sang con trỏ vì cần so nhiều
  bộ lọc và phân bố thật, giữ khả năng nhảy trang và hợp đồng API. AUD-003 còn
  mở, D06 áp dụng nếu sửa schema. [E10](evidence/phase-04.md).

## D221 · 31/12/2026 · API-001 · Kiểm chi phí nạp thẻ bài viết

- Với bài có 10 thẻ và không có ảnh, số câu SQL không tăng theo số bài. Giữ cách
  nạp quan hệ hiện tại. Thêm kiểm thử để phát hiện truy vấn phát sinh theo từng
  bài khi trả JSON.
- Giữ giới hạn API 50 bài, mẫu 100 chỉ áp dụng cho service. Chưa thay pool,
  cache hay truy vấn. Chờ AUD-003, so tiếp bài có ảnh và tải đồng thời.
  [E10](evidence/phase-04.md).

## D222 · 31/12/2026 · QA-001 · Tách nhóm kiểm thử backend

- Khi chọn một phần bộ kiểm thử, SQLAlchemy có thể nạp bảng bình chọn nhưng
  thiếu đích khóa ngoại ranking_snapshots. Đã tái hiện trước sửa. Sau
  collection, kiểm tra metadata và nạp nửa còn thiếu của quan hệ hai chiều nếu
  cần. Cách này giữ cả hai nhóm test chạy độc lập, không sửa schema và không bỏ
  kiểm tra khóa ngoại.
- D147 local. Giữ yêu cầu CI đúng SHA và review độc lập.
  [E10](evidence/phase-04.md).

## D223 · 31/12/2026 · QA-001 · Kiểm tra ảnh và bản sắp commit

- Chrome mobile có hai phản hồi 200 cùng nội dung WebP nhưng decode báo lỗi
  trong lúc dựng thẻ. Chưa khẳng định nguyên nhân thay DOM. Cho phép tìm lại ảnh
  hiện hành tối đa 5 giây, vẫn yêu cầu giải mã, còn gắn DOM, kích thước dương và
  đủ độ phân giải. Không thử lại toàn bài. Không đổi giao diện.
- D147 local. Dùng index Git tạm để kiểm cả file mới và xóa, giữ nguyên staging
  thật cho người dùng. Kết quả local không thay D05, D06, quyết định M13 hoặc
  chữ ký QA và Ops. [E10](evidence/phase-04.md).

## D224 · 31/12/2026 · SEC-006 · Vá dependency frontend

- Delivery trên d0e8b493c001e4b74c0cdeea8644279bf5f98b2a dừng ở bước audit
  của quality. Người dùng duyệt theo D06 việc vá, kiểm thử và push main.
- Giữ hai dòng ws 7 và 8 cho các thư viện ví, cập nhật bản vá và js-yaml
  trong overrides và lockfile. Không hạ ngưỡng audit hay đổi luồng ký.
- APPROVED cho phạm vi trên. Cần CI trên SHA mới. Không duyệt triển khai
  production. [E10](evidence/phase-04.md).
