# E10 · Phase 04 · 13/12/2026

## THV2-AUD-001 · DONE

Người dùng xác nhận [D03](../DECISIONS.md) cho nhánh modernization/thv-2.0, HEAD
dba9011ae2c26cb147f25e7df9208209336b85b8 và working tree có sẵn. Origin
phuongdao03/TMI_blockchain_project. SHA production UNKNOWN. Kiểm tra git status
--porcelain=v1 -uall, diff --stat, diff --check, diff --cached, branch
--show-current, remote get-url origin, rev-parse HEAD, log -3. Có 35 tệp tracked
sửa trước phiên và 40 tệp chưa track, index trống. E09 khớp 31/31 SHA-256. Không
thay đổi remote, ref, index hoặc production. Không có thay đổi runtime trong
task đối chiếu nguồn.

## Lab và nguồn · THV2-AUD-002

Cùng SHA và thay đổi chưa commit ở trên. Node 24.18.0, npm 11.16.0. Dùng thư mục
local .tmp/thv04, gọi tắt là LAB. Sao chép frontend vào LAB/lab với source,
public, manifest, lock và cấu hình build, bỏ .env. Chạy
`npm.cmd --prefix .tmp/thv04/lab ci --prefer-offline --ignore-scripts --no-audit --no-fund --fetch-retries=1`.
Next và eslint-config-next 16.4.5. Dùng uv python install 3.12.13 --no-bin, uv
venv và uv pip install --only-binary :all: -r backend/pyproject.toml --extra dev
với Python riêng LAB/venv. Không sửa phiên bản mặc định Next 16.4.3 và Python
3.12.8.

## M01 · THV2-QA-004 và THV2-DS-001 đến 003

- Thêm frontend/playwright.heritage.config.ts và
  frontend/e2e/heritage.matrix.ts. Chạy trong frontend với
  E2E_EXTERNAL_SERVERS=1, E2E_APPLICATION_PORT=3276, E2E_MOCK_PORT=4273 trên
  pilot local. Lần đầu thêm --update-snapshots=missing trong thư mục trống từ
  mẫu D04 đã đối chiếu. Chạy lại
  `npx playwright test -c playwright.heritage.config.ts` không cập nhật ảnh. Đạt
  20/20 sau chỉnh cấu hình reducedMotion. Chỉ so độ ổn định của mẫu.
- 60 ảnh LAB/visual/2.0.0 theo tên màn hình, chiều rộng và theme. Chrome vi-VN
  DPR 1, 390×844, 768×1024, 1440×960, sáng và tối, ngưỡng 0,1%, không tràn
  ngang. Home, works, detail, profile, community, saved, workspace, form,
  review, wallet lần lượt đại diện cho /, /works, /works/[slug],
  /community/members/[username], /community, /community/saved, /workspace,
  /dossiers/new, /reviews và /wallet. Dữ liệu minh họa, gồm trạng thái lưu
  trống, hồ sơ người nộp, danh sách người duyệt và phí. Không suy ra quyền thật
  từ pilot.
- `node .tmp/thv04/zoom-check.cjs` kiểm 20 tổ hợp Chrome zoom 200% (704 CSS px,
  DPR 2). Không tràn, cắt chữ hoặc lỗi Axe trong nhóm tương phản, tên nút, nhãn,
  liên kết và ảnh sau khi theme ổn định. Đã kiểm Tab trong forced colors ở 10
  màn hình. Lần đầu đo giữa chuyển theme có cảnh báo tương phản, đã chờ theme ổn
  định và giới hạn selector thông báo trong main. Chưa kết luận lúc chuyển.
- `node .tmp/thv04/keys.cjs` kiểm tablet hai theme, tìm gốm, xem bằng và Escape
  trả focus, hồ sơ chữ dài, lỗi đính kèm, lưu nháp và đọc phí bằng bàn phím.

## M12 và media · kiểm tra local

Trong backend dùng LAB/venv/Scripts/python.exe -m pytest -q --disable-warnings
--tb=short với từng nhóm app/tests/test_NAME.py. Tên sau đây thay cho NAME.

- 121 đạt, 2 cảnh báo trong backend.log gồm auth_session_api, auth_sessions,
  effective_permissions, authorization_matrix, public_verification,
  blockchain_pipeline, blockchain_production_config, payment_service,
  payment_api, payment_gateway, cms_guide_articles, cms_guide_api,
  public_catalog_security_gate và public_catalog_cache. SEC-001 kiểm phạm vi
  A/B, CSRF, refresh, logout và hết hạn.
- SEC-004 bổ sung backend/app/tests/test_thv_proof_registry_runtime.py, ca
  test_proof_lookup_rejects_wrong_chain_before_contract_read. Provider giả chỉ
  nhận eth_chainId trước lỗi. Cùng public_verification có 10 đạt, 1 cảnh báo
  (proof.log, trùng 9 ca nhóm trên). Ruff check và format đạt. Không gửi giao
  dịch.
- 55 đạt, 1 cảnh báo trong media.log gồm media_service, media_api,
  public_media_delivery, public_media_service, review_media_access,
  public_work_listing, public_work_detail, public_catalog. Có kiểm owner và
  range. MEDIA-001 thiếu chứng cứ URL dẫn xuất cũ bị từ chối sau ẩn hoặc scan.
- SEC-002 còn thiếu kiểm tra thu hồi xuyên cache sau commit, request đang chạy,
  lỗi dịch vụ, Back và offline. Xem public-catalog-server.ts và
  public-library.tsx với cửa sổ 30/60 giây. SEC-003 có fixture sai tiền, chữ ký
  và duplicate tuần tự. Chưa có PostgreSQL cô lập chạy hai worker. SEC-005 đã
  đối chiếu cms/sanitizer.py, guide-article-workspace.tsx hiển thị text,
  GuideArticleReader dựa vào HTML đã lọc, public.py dùng PublicWorkSort. Còn ca
  sort sai và review policy. INFRA-001 thiếu telemetry VPS 24 giờ đã lọc.

## M02 · THV2-UI-003 · [D12](../DECISIONS.md)

- Trong frontend/src/components/public sửa verification-panel.tsx, thêm
  verification-panel.module.css. Chuyển style riêng khỏi
  frontend/src/app/globals.css. Giữ theme đỏ vàng, nhãn trường luôn hiện, hướng
  dẫn tìm mã, vùng thông báo kết quả và thử lại. Tách lỗi lịch sử khỏi kết quả
  xác minh. Đổi loại không gửi mã cũ. Giữ liên kết bằng theo tác phẩm và điều
  kiện công bố.
- Sửa verification-panel.test.tsx, public-work-detail.test.tsx và
  frontend/e2e/public-verification.spec.ts. Hai ca đổi loại và lỗi lịch sử thất
  bại trước sửa, đạt sau sửa. Trong frontend chạy npx vitest run với sáu file
  verification-panel, public-work-detail, digital-certificate,
  guide-article-reader, guide-content và ui-preview/page (.test.ts hoặc
  .test.tsx). Đạt 56/56.
- npx playwright test e2e/public-verification.spec.ts với dev lab 3281 và
  mock 4273. Lần đầu timeout khi biên dịch desktop. Sau biên dịch đạt 10/10
  không tăng timeout (ui003-warm.log). ESLint các tệp TS/TSX liên quan và npx
  tsc --noEmit đạt sau chỉnh cấu hình Playwright.
- Trong LAB/lab chạy npm.cmd run build -- --webpack trước và sau khi đồng bộ
  thay đổi UI-003, API_BASE_URL trỏ loopback 4273,
  NEXT_PUBLIC_RELEASE_MODE=full, .next và .next-after tách biệt. Cả hai build
  đạt, 99 trang tĩnh mỗi bản. `node .tmp/thv04/verify-axe.cjs 3282` đạt 20/20
  trên build mới, 320, 390, 768, 844×390 và 1440 px, hai theme, trạng thái đầu
  và kết quả. Không tràn ngang, không lỗi console hay vi phạm Axe WCAG 2.0/2.1 A
  và AA trong .verification-panel sau khi chờ hydration. Lần chụp sớm đã làm đổi
  caret trước hydration. Ảnh local LAB/before-verify-390.png và
  LAB/verify-390-light-initial.png.
- Hoàn tác riêng phần panel và nhóm CSS xác minh theo bản trước, giữ nguyên
  những thay đổi khác trong working tree. Không có migration hay thay đổi API.

## THV2-AUD-003 · số liệu local

Chrome headless vi-VN, DPR 1, giảm chuyển động. Mobile touch 390×844 sáng và
768×844 tối, desktop 1440×900 sáng. Mỗi dòng 5 lượt, mỗi cặp dùng context mới
rồi điều hướng lại cùng URL. HTTP 200, không tràn hoặc lỗi ghi nhận.
LAB/measure.cjs ghi before.jsonl và bản tương ứng after.jsonl sau
DOMContentLoaded 2 giây. slow-verify đợi 5,5 giây, trễ 140 ms, xuống 1,6 Mbps,
lên 75 kB/s. Dòng / gọi // theo script, chưa xác nhận URL cuối nên loại khỏi kết
luận. P01 khác bản và điều kiện mạng, chưa thể so ngang.

Đợt hai dùng LAB/paired.cjs xen kẽ thứ tự cổng 3280 (cũ) và 3282 (mới) theo từng
cặp, đợi 1,1 giây. Chỉ đối chiếu trong cùng đợt. Trace cặp đầu ở LAB theo mẫu
paired3282-verify-390.zip. Các tệp thô chỉ lưu local.

LCP, TTFB và phần thời gian vượt 50 ms của long task ghi trung vị/tối đa theo
ms. Tổng byte truyền và byte JS ghi trung vị. Shift là tổng dịch chuyển không do
input lớn nhất trong 5 lượt. Hai chỉ số sau về dịch chuyển và tác vụ dài chỉ
dùng chẩn đoán, chưa phải CLS hay TBT chuẩn. API là trung vị ms của resource
/api/ trên mock. Dấu gạch ngang biểu thị không có mẫu.

| Đợt        | Route             | px   | Cache | LCP           | TTFB        | Byte    | JS     | Dài         | Shift   | API  |
| ---------- | ----------------- | ---- | ----- | ------------- | ----------- | ------- | ------ | ----------- | ------- | ---- |
| before     | verify            | 390  | cold  | 156.0/532.0   | 12.5/20.6   | 636043  | 289761 | 13.0/34.0   | 0       | —    |
| before     | verify            | 390  | warm  | 68.0/88.0     | 12.4/16.1   | 61941   | 0      | 0.0/0.0     | 0       | —    |
| before     | verify            | 768  | cold  | 152.0/240.0   | 10.8/12.8   | 637047  | 289761 | 15.0/28.0   | 0       | —    |
| before     | verify            | 768  | warm  | 72.0/92.0     | 10.0/15.5   | 61939   | 0      | 0.0/0.0     | 0       | —    |
| before     | verify            | 1440 | cold  | 140.0/336.0   | 8.7/14.4    | 584549  | 234231 | 10.0/24.0   | 0.00018 | —    |
| before     | verify            | 1440 | warm  | 80.0/208.0    | 11.8/16.8   | 64974   | 0      | 0.0/0.0     | 0.00018 | —    |
| before     | verify/demo-token | 390  | cold  | 288.0/536.0   | 9.8/20.6    | 1155687 | 289761 | 1.0/2.0     | 0       | 3    |
| before     | verify/demo-token | 390  | warm  | 112.0/120.0   | 10.5/11.5   | 62358   | 0      | 0.0/0.0     | 0       | 2    |
| before     | verify/demo-token | 768  | cold  | 336.0/384.0   | 8.9/15.8    | 1156689 | 289761 | 11.0/22.0   | 0       | 3    |
| before     | verify/demo-token | 768  | warm  | 120.0/124.0   | 10.3/11.7   | 62859   | 0      | 0.0/0.0     | 0       | 4    |
| before     | verify/demo-token | 1440 | cold  | 300.0/344.0   | 7.8/9.0     | 1106085 | 234231 | 4.0/6.0     | 0.00028 | 3    |
| before     | verify/demo-token | 1440 | warm  | 120.0/172.0   | 9.9/10.7    | 67785   | 0      | 0.0/0.0     | 0.00028 | 3    |
| before     | /                 | 390  | cold  | 272.0/344.0   | 13.6/32.7   | 830981  | 293729 | 64.0/86.0   | 0       | —    |
| before     | /                 | 390  | warm  | 100.0/240.0   | 15.9/18.0   | 132949  | 0      | 0.0/0.0     | 0       | —    |
| before     | /                 | 768  | cold  | 204.0/272.0   | 13.1/14.1   | 886929  | 293729 | 69.0/91.0   | 0       | —    |
| before     | /                 | 768  | warm  | 100.0/192.0   | 17.1/40.1   | 132951  | 0      | 0.0/0.0     | 0       | —    |
| before     | /                 | 1440 | cold  | 220.0/232.0   | 13.3/14.5   | 985492  | 293729 | 74.0/101.0  | 0.03413 | —    |
| before     | /                 | 1440 | warm  | 124.0/176.0   | 18.1/22.4   | 138935  | 0      | 0.0/0.0     | 0.03413 | —    |
| before     | works             | 390  | cold  | 288.0/596.0   | 20.4/31.0   | 846707  | 289862 | 126.0/260.0 | 0       | 6.5  |
| before     | works             | 390  | warm  | 156.0/172.0   | 29.9/31.4   | 77033   | 0      | 0.0/0.0     | 0       | 13.0 |
| before     | works             | 768  | cold  | 308.0/360.0   | 17.8/42.9   | 849983  | 289862 | 194.0/204.0 | 0       | 5.0  |
| before     | works             | 768  | warm  | 136.0/148.0   | 21.9/30.9   | 77033   | 0      | 0.0/0.0     | 0       | 10.0 |
| before     | works             | 1440 | cold  | 272.0/332.0   | 17.2/20.0   | 799330  | 234332 | 131.0/211.0 | 0.00026 | 5.0  |
| before     | works             | 1440 | warm  | 136.0/148.0   | 21.4/23.4   | 81906   | 0      | 0.0/0.0     | 0.00026 | 8.0  |
| before     | slow-verify       | 390  | cold  | 1076.0/1208.0 | 142.4/145.4 | 636044  | 289761 | 154.0/387.0 | 0       | —    |
| before     | slow-verify       | 390  | warm  | 140.0/236.0   | 24.1/41.0   | 61941   | 0      | 0.0/0.0     | 0       | —    |
| before     | slow-verify       | 768  | cold  | 1312.0/1368.0 | 143.7/145.4 | 637045  | 289761 | 335.0/465.0 | 0       | —    |
| before     | slow-verify       | 768  | warm  | 156.0/224.0   | 25.2/33.4   | 61942   | 0      | 0.0/0.0     | 0       | —    |
| before     | slow-verify       | 1440 | cold  | 1184.0/1252.0 | 143.4/145.7 | 584548  | 234231 | 272.0/334.0 | 0.00018 | —    |
| before     | slow-verify       | 1440 | warm  | 220.0/260.0   | 30.7/48.2   | 64976   | 0      | 0.0/0.0     | 0.00018 | —    |
| after      | verify            | 390  | cold  | 256.0/448.0   | 16.3/23.6   | 637440  | 289922 | 110.0/134.0 | 0       | —    |
| after      | verify            | 390  | warm  | 108.0/120.0   | 24.7/34.9   | 62198   | 0      | 0.0/0.0     | 0       | —    |
| after      | verify            | 768  | cold  | 228.0/280.0   | 13.8/16.2   | 638439  | 289922 | 85.0/141.0  | 0       | —    |
| after      | verify            | 768  | warm  | 88.0/132.0    | 18.5/24.4   | 62200   | 0      | 0.0/0.0     | 0       | —    |
| after      | verify            | 1440 | cold  | 204.0/364.0   | 10.7/14.6   | 585939  | 234392 | 66.0/87.0   | 0.00199 | —    |
| after      | verify            | 1440 | warm  | 88.0/208.0    | 15.3/21.1   | 65229   | 0      | 0.0/0.0     | 0.00199 | —    |
| after      | verify/demo-token | 390  | cold  | 396.0/552.0   | 10.5/25.2   | 1157045 | 289922 | 42.0/75.0   | 0       | 3    |
| after      | verify/demo-token | 390  | warm  | 152.0/160.0   | 14.6/25.1   | 63119   | 0      | 0.0/0.0     | 0       | 3    |
| after      | verify/demo-token | 768  | cold  | 420.0/420.0   | 8.8/10.3    | 1158050 | 289922 | 37.0/62.0   | 0       | 4    |
| after      | verify/demo-token | 768  | warm  | 140.0/148.0   | 11.6/13.3   | 62617   | 0      | 0.0/0.0     | 0       | 2    |
| after      | verify/demo-token | 1440 | cold  | 416.0/428.0   | 9.2/11.7    | 1106953 | 234392 | 58.0/70.0   | 0.00152 | 3    |
| after      | verify/demo-token | 1440 | warm  | 144.0/184.0   | 14.4/22.4   | 68042   | 0      | 0.0/0.0     | 0.00152 | 3    |
| paired3280 | verify            | 390  | cold  | 196.0/260.0   | 13.8/14.5   | 636046  | 289761 | 42.0/53.0   | 0       | —    |
| paired3280 | verify            | 390  | warm  | 88.0/92.0     | 14.4/16.6   | 61941   | 0      | 0.0/0.0     | 0       | —    |
| paired3280 | verify            | 768  | cold  | 160.0/168.0   | 9.2/15.7    | 637046  | 289761 | 17.0/23.0   | 0       | —    |
| paired3280 | verify            | 768  | warm  | 84.0/104.0    | 13.7/15.2   | 61940   | 0      | 0.0/0.0     | 0       | —    |
| paired3280 | verify            | 1440 | cold  | 152.0/320.0   | 11.7/12.9   | 584551  | 234231 | 18.0/42.0   | 0.00018 | —    |
| paired3280 | verify            | 1440 | warm  | 84.0/84.0     | 17.1/22.5   | 64974   | 0      | 0.0/0.0     | 0.00018 | —    |
| paired3280 | verify/demo-token | 390  | cold  | 376.0/416.0   | 11.5/14.9   | 1155685 | 289761 | 12.0/39.0   | 0       | 4    |
| paired3280 | verify/demo-token | 390  | warm  | 176.0/192.0   | 14.4/16.4   | 62859   | 0      | 0.0/0.0     | 0       | 4    |
| paired3280 | verify/demo-token | 768  | cold  | 476.0/512.0   | 17.2/21.3   | 1156688 | 289761 | 52.0/79.0   | 0       | 5    |
| paired3280 | verify/demo-token | 768  | warm  | 204.0/216.0   | 14.1/16.1   | 62356   | 0      | 0.0/0.0     | 0       | 4    |
| paired3280 | verify/demo-token | 1440 | cold  | 568.0/668.0   | 16.5/22.2   | 1105589 | 234231 | 85.0/132.0  | 0.00028 | 6    |
| paired3280 | verify/demo-token | 1440 | warm  | 196.0/296.0   | 18.5/24.6   | 67289   | 0      | 0.0/0.0     | 0.00028 | 3    |
| paired3282 | verify            | 390  | cold  | 184.0/256.0   | 9.6/14.7    | 637438  | 289922 | 58.0/126.0  | 0       | —    |
| paired3282 | verify            | 390  | warm  | 92.0/176.0    | 11.8/13.8   | 62200   | 0      | 0.0/0.0     | 0       | —    |
| paired3282 | verify            | 768  | cold  | 188.0/244.0   | 9.5/11.4    | 638443  | 289922 | 53.0/104.0  | 0       | —    |
| paired3282 | verify            | 768  | warm  | 72.0/80.0     | 10.6/12.2   | 62200   | 0      | 0.0/0.0     | 0       | —    |
| paired3282 | verify            | 1440 | cold  | 188.0/208.0   | 7.9/9.0     | 585939  | 234392 | 50.0/82.0   | 0.00191 | —    |
| paired3282 | verify            | 1440 | warm  | 84.0/92.0     | 14.9/23.5   | 65232   | 0      | 0.0/0.0     | 0.00191 | —    |
| paired3282 | verify/demo-token | 390  | cold  | 444.0/500.0   | 12.8/17.5   | 1157046 | 289922 | 46.0/78.0   | 0       | 5    |
| paired3282 | verify/demo-token | 390  | warm  | 152.0/260.0   | 16.5/22.7   | 63117   | 0      | 0.0/0.0     | 0       | 3    |
| paired3282 | verify/demo-token | 768  | cold  | 500.0/532.0   | 13.3/19.6   | 1158048 | 289922 | 62.0/86.0   | 0       | 5    |
| paired3282 | verify/demo-token | 768  | warm  | 176.0/196.0   | 14.9/17.3   | 62617   | 0      | 0.0/0.0     | 0       | 3    |
| paired3282 | verify/demo-token | 1440 | cold  | 672.0/940.0   | 18.7/27.8   | 1107445 | 234392 | 148.0/281.0 | 0.00152 | 6    |
| paired3282 | verify/demo-token | 1440 | warm  | 168.0/244.0   | 13.8/20.8   | 67543   | 0      | 0.0/0.0     | 0.00152 | 3    |

### Kết luận và bàn giao

Lần đầu LCP cold trung vị tăng ở cả sáu ô. Khi xen kẽ, /verify 390 px giảm 196
xuống 184 ms, nhưng 768 và 1440 tăng 28 và 36 ms. Với bằng mẫu, 390, 768 và 1440
tăng lần lượt 68, 24 và 104 ms. JS cold tăng 161 byte, long task tăng ở cả sáu
ô. Có biến động tải máy giữa hai đợt. Chưa đủ bằng chứng quy nguyên nhân cho số
byte thêm. UI-003 còn IN_PROGRESS. Bước kế tiếp là thu CPU profile trên máy yên
tải, đối chiếu chi phí khởi tạo JS, tải CSS, font và layout desktop, sửa theo
trace rồi đo lại cả mạng chậm. D05 chưa chốt.

NOT_TESTED trong đợt này gồm field p75, INP, Lighthouse, p95 API thật, DB, thiết
bị thật, PWA offline, toàn bộ suite root, lint toàn repo và staging. Thiếu
telemetry, môi trường tích hợp và thiết bị. Suite chỉ chạy theo phạm vi. Cảnh
báo pytest chưa được phân loại. Chưa đủ điều kiện phát hành.

Ngoài các đường dẫn code đã liệt kê, cập nhật MASTER_PLAN, TASKS, PROGRESS,
DECISIONS, evidence/README và evidence/phase-04 trong docs/modernization. Git
cuối nhóm có 41 file tracked thay đổi và 44 untracked bao gồm phần có sẵn, index
trống. Không commit, push, merge hay deploy. Manifest E09 giữ nguyên. 30/31 hash
vẫn khớp, chỉ globals.css khác do chuyển CSS tra cứu sang module. Khi tiếp tục
dùng trạng thái local này cùng SHA nền, đối chiếu diff trước sửa.

## Kiểm tra bổ sung ngày 13/12 · THV2-SEC-005

Cùng HEAD và lab E10. Thêm test trong
backend/app/tests/test_public_work_listing.py và test_cms_guide_articles.py.
Không sửa runtime. Lần đầu nhận 503 trước khi kiểm tra được sort. Sau khi cô lập
phụ thuộc giới hạn tần suất theo D13, sort ngoài enum trả 422 và không gọi danh
mục. Cả newest, featured và popular được truyền vào service dưới dạng
PublicWorkSort. Fixture rich text giữ nhãn của liên kết có scheme không hỗ trợ,
bỏ href, giữ liên kết nội bộ và HTTPS, lọc lần hai không đổi. Preview admin hiển
thị text, reader phụ thuộc nội dung đã lọc ở backend. Chưa nghiệm thu policy hay
đo p95 trên staging.

- Trong backend chạy python -m pytest -q --disable-warnings --tb=short với
  app/tests/test_public_work_listing.py, test_cms_guide_articles.py và
  test_cms_guide_api.py cùng thư mục. 9 đạt, 2 cảnh báo (LAB/sort2.log). Ca
  test_guide_links_keep_labels_and_only_supported_destinations chạy thêm sau đó
  đạt 1/1 (LAB/guide-link.log). Ruff check và format --check đạt.
- Rollback chỉ cần gỡ các ca mới và import tương ứng. Không thay đổi cấu hình
  hoặc quy tắc lọc. SEC-005 giữ REVIEW, UI-004 vẫn chờ.

## M02 · THV2-UI-003 · tiếp tục trên cùng SHA · D14

- Trước sửa, chạy node .tmp/thv04/profile.cjs 3280 3282 trên Chrome desktop. Hai
  profile CPU trong LAB, phần tử LCP đều là ảnh trống đồng. Kết quả này chỉ xác
  định phần tử, không chứng minh JS gây chậm.
- frontend/src/components/public/digital-certificate.tsx và test cùng tên kiểm
  tra đúng một ảnh, alt trống, sizes 320/512 và eager. Ca cũ thiếu sizes, bản
  thử eager cả hồ sơ lịch sử cũng bị test bắt. Đã giữ lazy và srcset như cũ với
  historicalFacts.
- verification-panel.tsx và test cùng thư mục. Ba ca PENDING, EXPIRED, MISMATCH
  khi không nhận số bằng đều báo chờ dù không gọi lịch sử (certhistoryred.log).
  Dùng chính certificateNumber để quyết định render. Các nhãn và live region vẫn
  có mặt.
- Vitest trong frontend với digital-certificate, verification-panel,
  public-work-detail và historical-certificate-presentation đạt 32/32
  (historygreen.log). ESLint bốn tệp TSX thuộc hai cặp chỉnh sửa và tsc --noEmit
  đạt sau khi sửa lỗi TS2532 trong test bằng NodeList.item.
- LAB/clean sao chép mã frontend, public và cấu hình cần thiết, không .env. npm
  ci --prefer-offline --ignore-scripts --no-audit --no-fund --fetch-retries=1
  theo lock do cache offline thiếu React. Bỏ build thử đầu trước chỉnh lịch sử.
  Bản D14 dùng npm run build -- --webpack, Next 16.4.5, mock 4273, cổng 3283
  (final-build.log). Bản E10 trước D14 chạy cổng 3282. Không triển khai.
  Playwright test e2e/public-verification.spec.ts đạt 10/10 (drum-e2e.log).
- node .tmp/thv04/slots.cjs, Chrome 390, 768, 1440 px, DPR 1 và 2, chiều cao 900
  px. LAB/slots.json theo thứ tự viewport rồi DPR, trường width ghi kích thước
  ảnh hiển thị. Cả 12 lượt một request, decode thành công, không lỗi console hay
  tràn, 6/6 cặp cùng khung bằng. 390 px chọn 640 → 384 và 1080 → 640. 768/1440
  giữ 640 và 1080 theo DPR. Ảnh local slot-3282-390.png và slot-3283-390.png,
  tương tự tablet và desktop. Đo tại D14 trước CSS D15. Hoàn tác hai thay đổi
  độc lập theo diff D14.

### Đo D14

Chạy node .tmp/thv04/drum.cjs run verify/demo-token slow-verify/demo-token. Mỗi
dòng 5 lượt. Cặp cold/warm trong một context mới, xen kẽ thứ tự cổng theo lần
đo. Chỉ so ngang hai cổng trong bảng này. Chrome, DPR 1, viewport và theme như
trước. Đợi sau DOMContentLoaded 1,8 giây với local, 9 giây ở 390 px với slow
(CPU 4×, RTT 150 ms, xuống 1,6 Mbps, lên 750 Kbps). Dữ liệu LAB/drum3282.jsonl
và drum3283.jsonl, trace cặp đầu theo tên drum3283-verify-demo-token-390.zip.
Byte, JS, ảnh, phần long task vượt 50 ms, TTFB và API mock ghi trung vị. Shift
ghi tổng lớn nhất. Thời gian tính bằng ms.

| Cổng | Mạng  | px   | Cache | LCP từng lượt                | Median | Max  | TTFB  | Byte    | JS     | Ảnh    | Dài | Shift   | API |
| ---- | ----- | ---- | ----- | ---------------------------- | ------ | ---- | ----- | ------- | ------ | ------ | --- | ------- | --- |
| 3282 | local | 390  | cold  | 656, 752, 392, 404, 552      | 552    | 752  | 11.3  | 1157053 | 289922 | 209330 | 57  | 0       | 5   |
| 3282 | local | 390  | warm  | 160, 196, 128, 152, 152      | 152    | 196  | 18.1  | 62619   | 0      | 0      | 0   | 0       | 2   |
| 3282 | local | 768  | cold  | 1108, 472, 424, 384, 380     | 424    | 1108 | 10.8  | 1158048 | 289922 | 209330 | 51  | 0       | 4   |
| 3282 | local | 768  | warm  | 176, 120, 168, 132, 288      | 168    | 288  | 16.5  | 63115   | 0      | 0      | 0   | 0       | 3   |
| 3282 | local | 1440 | cold  | 756, 440, 432, 412, 476      | 440    | 756  | 10.9  | 1107442 | 234392 | 209330 | 46  | 0.00152 | 5   |
| 3282 | local | 1440 | warm  | 136, 220, 140, 132, 224      | 140    | 224  | 20.4  | 67543   | 0      | 0      | 0   | 0.00152 | 3   |
| 3282 | slow  | 390  | cold  | 6880, 6904, 6568, 6644, 6660 | 6660   | 6904 | 151.8 | 1157047 | 289922 | 209330 | 588 | 0.01634 | 175 |
| 3282 | slow  | 390  | warm  | 1076, 1928, 1184, 1216, 1284 | 1216   | 1928 | 15.2  | 63116   | 0      | 0      | 29  | 0.01582 | 166 |
| 3283 | local | 390  | cold  | 1180, 544, 616, 408, 360     | 544    | 1180 | 15.7  | 1037856 | 289958 | 90176  | 86  | 0.0146  | 7   |
| 3283 | local | 390  | warm  | 128, 132, 128, 144, 176      | 132    | 176  | 13.7  | 62602   | 0      | 0      | 0   | 0       | 3   |
| 3283 | local | 768  | cold  | 412, 568, 400, 356, 400      | 400    | 568  | 10.6  | 1158006 | 289958 | 209330 | 55  | 0       | 5   |
| 3283 | local | 768  | warm  | 180, 136, 120, 148, 144      | 144    | 180  | 17.5  | 63097   | 0      | 0      | 0   | 0       | 3   |
| 3283 | local | 1440 | cold  | 456, 576, 372, 520, 524      | 520    | 576  | 10.2  | 1106896 | 234439 | 209330 | 57  | 0.00152 | 6   |
| 3283 | local | 1440 | warm  | 148, 152, 140, 284, 152      | 152    | 284  | 13.9  | 68004   | 0      | 0      | 0   | 0.00152 | 3   |
| 3283 | slow  | 390  | cold  | 5040, 5112, 4828, 5052, 4820 | 5040   | 5112 | 152.1 | 1037852 | 289958 | 90176  | 619 | 0.01634 | 180 |
| 3283 | slow  | 390  | warm  | 1248, 1124, 924, 1172, 1240  | 1172   | 1248 | 17.4  | 63100   | 0      | 0      | 21  | 0.01582 | 162 |

Cả 80 lượt HTTP 200, một request ảnh, không tràn hoặc lỗi ghi nhận. 390 px cold
giảm 119.154 byte ảnh (56,9%). LCP cold trung vị khi giới hạn mạng và CPU giảm
1.620 ms (24,3%). Local giảm 8 ms ở 390 px và 24 ms ở 768 px, nhưng tăng 80 ms ở
1440 px. Trên desktop warm tăng 12 ms. Không bỏ lượt đầu 390 px có LCP 1.180 ms.
Phần long task trung vị tăng ở cả bốn nhóm cold. JS cold tăng 36–47 byte. Chưa
tách được biến động tải máy và khởi tạo ảnh khỏi chi phí JS. Không suy rộng tới
production hay xác nhận D05.

## M08 · THV2-MOB-001 · D15

- Kiểm tra đường dẫn /verify/demo-token trên Chrome mock. Trong bản 3282, Tab
  duyệt 21 điểm focus ở mỗi cỡ. Tâm mục tiêu bị che 0, 2, 2, 4, 4 lần trên
  320×640, 390×844, 768×1024, 844×390 và cửa sổ 1440 zoom 200% cho 704×428 CSS
  px DPR 2. Phép đo đầu không giả lập inset. Test mới trong
  frontend/e2e/navigation-redesign.spec.ts thất bại trên bản cũ tại 390 px
  (nav-red.log). Kiểm tra toàn khung link so với vị trí thanh cố định.
- frontend/src/components/layout/navigation.css thêm scroll-padding-bottom trên
  html có thanh trong public-shell ở breakpoint sẵn có. Không cộng thêm inset
  vào chiều cao của thanh. Gỡ quy tắc này để rollback.
- Bản thử trong Chrome bằng CSS tạm và Emulation.setSafeAreaInsetsOverride với
  bottom 34 px cho bốn cỡ đầu. Thanh cao 102–103 px, padding dưới 39,6 px, không
  còn tâm mục tiêu bị che. Lượt zoom dùng inset mặc định.
- Bản tích hợp D15 build xwLnQM-vTIZe2DMCD2gui chạy ở 3283 sau khi dừng D14
  yvqwplr1PwnyQAt-850_z. LAB/clean, npm run build -- --webpack, 99 trang tĩnh,
  nav-build.log. Dùng next start cho lab, có cảnh báo output standalone. Chưa
  kiểm quy trình khởi chạy standalone khi phát hành.
- Trong frontend đặt E2E_EXTERNAL_SERVERS=1, E2E_APPLICATION_PORT=3283,
  E2E_MOCK_PORT=4273. Chạy Playwright test e2e/navigation-redesign.spec.ts
  e2e/public-verification.spec.ts --grep-invert "workspaces preserve". 17 đạt, 3
  bỏ qua do chỉ chạy desktop (nav-final.log), gồm footer, anchor, Back/Forward,
  drawer, tìm kiếm và xác minh. Loại nhóm workspace yêu cầu phiên riêng, chưa
  xác minh vai trò ở lần này.
- Chạy node .tmp/thv04/mobile.cjs 3283 inset và node .tmp/thv04/mob.cjs 3283.
  Tệp mob-inset-3283.json và mob-3283.json. Hai vòng qua 5 cỡ, 21 điểm mỗi lượt.
  Không tràn ngang, không che tâm mục tiêu trong 210 lần Tab. Vùng chạm nhỏ nhất
  trên thanh 60×57 px ở 320. Đối chiếu ảnh local mob-inset-3283-390.png. Không
  lưu ảnh chân trang hay dữ liệu liên hệ vào Git. NOT_TESTED về notch thật, bàn
  phím ảo, IME, PWA và chat.

### Tổng kiểm tra và bàn giao

- Lệnh gốc npm run lint (bao gồm format:check:root), npm run
  format:check:backend và npm run typecheck với Python LAB/venv trên PATH đều
  đạt. Ruff format kiểm 1.105 file, mypy 531 file. Chưa chạy toàn bộ npm test
  hay toàn bộ E2E.
- Git modernization/thv-2.0 tại dba9011a. Khi tiếp tục có 42 file tracked sửa
  (gồm test ảnh đang đỏ) và 44 untracked. Sau phiên 47 và 44, index trống.
  next-env.d.ts đã thay đổi từ trước và là tệp Next tạo khi typegen. Vẫn giữ E09
  lịch sử, 29/31 hash khớp. globals.css thay đổi từ E10 trước,
  digital-certificate.tsx thay đổi hai thuộc tính tải ảnh tại D14.
- Cập nhật TASKS, PROGRESS, DECISIONS và bằng chứng E10 này. Không commit, push,
  merge, truy cập production hay đổi hợp đồng. D03, D04 giữ nguyên. Không ký
  duyệt D05, D07 hoặc release thay chủ dự án.

### Đối chiếu lại sau D15

Chạy node .tmp/thv04/nav-measure.cjs run verify/demo-token trên Chrome. Giữ cấu
hình local D14 cho 390 và 1440 px. Mỗi dòng 5 lượt, cùng cách ghép cold/warm.
LAB/recheck3282.jsonl và recheck3283.jsonl. Dùng số đo cổng 3282 cùng đợt làm
đối chứng. Các cột TTFB, byte và phần long task ghi trung vị.

| Cổng | px   | Cache | LCP từng lượt                | Median | Max  | TTFB | Byte    | Dài |
| ---- | ---- | ----- | ---------------------------- | ------ | ---- | ---- | ------- | --- |
| 3282 | 390  | cold  | 888, 720, 576, 816, 748      | 748    | 888  | 17   | 1157048 | 171 |
| 3282 | 390  | warm  | 204, 172, 224, 212, 228      | 212    | 228  | 18.1 | 63114   | 0   |
| 3282 | 1440 | cold  | 2096, 1584, 1464, 1248, 1088 | 1464   | 2096 | 32.6 | 1107445 | 382 |
| 3282 | 1440 | warm  | 572, 560, 388, 308, 260      | 388    | 572  | 35.2 | 67544   | 0   |
| 3283 | 390  | cold  | 1316, 416, 796, 772, 720     | 772    | 1316 | 15.1 | 1037404 | 191 |
| 3283 | 390  | warm  | 220, 240, 208, 208, 236      | 220    | 240  | 18   | 63125   | 0   |
| 3283 | 1440 | cold  | 1024, 1276, 1428, 1152, 1064 | 1152   | 1428 | 30.4 | 1107468 | 349 |
| 3283 | 1440 | warm  | 480, 312, 352, 328, 304      | 328    | 480  | 25.8 | 67555   | 0   |

40/40 lượt HTTP 200, tải đúng một ảnh, không lỗi hoặc tràn ngang. Desktop cold
giảm 312 ms, warm giảm 60 ms trong lần này. 390 px cold tăng 24 ms, warm tăng 8
ms. TTFB và LCP của chính bản đối chứng dao động mạnh giữa hai đợt. Không thể
quy kết chênh lệch cho CSS hoặc coi desktop đã hết hồi quy. Chưa đo lại mạng
chậm trên D15. Giữ UI-003 mở, cần trace CPU và kết quả staging sau D05. Không
gộp dữ liệu hai đợt.

## UI-003 · CPU desktop bổ sung · 13/12/2026

Cùng dba9011a và hai build 3282/3283 đã ghi ở D15. Chạy node
.tmp/thv04/timing.cjs và python -X utf8 .tmp/thv04/report-cpu.py. Chrome
1440×900, DPR 1, vi-VN, giảm chuyển động, mock local, 5 lần cold mỗi bản theo
thứ tự xen kẽ. CDP Profiler và Performance bật tới 2 giây sau DOMContentLoaded.
Dữ liệu local timing.out và cpu-{port}-{0..4}.cpuprofile. Chỉ đối chiếu trong
đợt này.

| Trung vị ms | LCP | Bắt đầu ảnh | Hết tải ảnh | Hết tải Noto | LCP trừ hết ảnh | Layout | Style | Script | Task |
| ----------- | --- | ----------- | ----------- | ------------ | --------------- | ------ | ----- | ------ | ---- |
| 3282        | 776 | 710         | 720         | 627          | 54              | 330    | 26    | 207    | 756  |
| 3283        | 768 | 569         | 583         | 624          | 184             | 327    | 25    | 224    | 756  |

10/10 LCP là ảnh trống đồng. Ảnh về sớm hơn 137 ms nhưng khoảng từ nhận ảnh tới
vẽ tăng 130 ms. Tính trung vị từng đại lượng trên mẫu gốc. Thời gian task tương
đương và layout vẫn cao. Chưa xác định nguyên nhân độ trễ vẽ. Giữ BLOCKED cho
kết luận trên staging theo D05.

## M03 · THV2-UI-006 · 13/12/2026

Nhánh modernization/thv-2.0 tại dba9011a, tiếp tục từ 47 file tracked đã sửa và
44 untracked. DS-003, SEC-001 đã đạt. D04 giữ nguyên. Không đổi API, lưu trữ lâu
dài, quyền hay hạ tầng.

- frontend/src/components/community/community-post-editor.tsx và
  community-post-editor.test.tsx. Tái hiện đổi người vẫn còn tiêu đề, lưu muộn
  tiếp tục đăng sau khi đổi người, thiếu đối soát sau khi mất phản hồi. Cô lập
  lại mock giữa các ca. Kiểm tra thêm PENDING, retry bản sửa và focus. Xem
  unit6-red.log, edits-red.log và unit6-final.log trong LAB.
- Kiểm tra mã cho thấy query mine của danh sách đã có user ID. Editor nay tách
  theo user ID và post ID. Khóa đồng bộ ngăn gửi chồng khi đang lưu, không ghi
  đè thứ tự ảnh mới khi phản hồi tự lưu cũ về muộn. Tắt tự lưu khi chờ đối soát,
  không tự đăng lại. Kiểm tra qua API chủ bài khi người dùng yêu cầu. Đổi tài
  khoản hủy chuỗi thao tác phía giao diện, không thể thu hồi yêu cầu đã tới
  server.
- Trong frontend chạy Vitest run community-post-editor.test.tsx,
  community-mine-posts.test.tsx và src/app/community-mine-page.test.tsx. 21/21
  đạt. ESLint trên editor, test và e2e/community-post-editor.spec.ts, tsc
  --noEmit đạt. Gỡ diff ba tệp này để rollback. Không cần migration.

### UI-006 · benchmark

LAB/editor.cjs chạy Chrome local tại /community/new với tài khoản giả.

Mỗi dòng 5 cặp context mới và tải lại, lần lượt 3283 trước và 3284 sau, mock
4273 và cùng fixture categories trong fetch, vi-VN, giảm chuyển động, 390×844
mobile và 1440×900 desktop. Ghi sau khi select xuất hiện 1,5 giây. Các giá trị
trung vị theo ms trừ byte, LCP có từng lượt và max. Cột focus đo từ focus ô tiêu
đề tới khung hình thứ hai, không phải INP. Hai đợt không xen kẽ, không dùng để
duyệt D05. LAB/editor-{port}.jsonl.

| Cổng | px   | Cache | LCP                        | Median | Max  | TTFB | Byte   | Focus |
| ---- | ---- | ----- | -------------------------- | ------ | ---- | ---- | ------ | ----- |
| 3283 | 390  | cold  | 1240, 656, 800, 1300, 1136 | 1136   | 1300 | 22   | 648239 | 15    |
| 3283 | 390  | warm  | 312, 196, 560, 384, 324    | 324    | 560  | 20   | 62357  | 18    |
| 3283 | 1440 | cold  | 1880, 372, 204, 176, 208   | 208    | 1880 | 14   | 627198 | 17    |
| 3283 | 1440 | warm  | 240, 108, 96, 80, 192      | 108    | 240  | 17   | 65206  | 12    |
| 3284 | 390  | cold  | 1196, 716, 992, 784, 716   | 784    | 1196 | 24   | 650889 | 30    |
| 3284 | 390  | warm  | 228, 724, 228, 304, 228    | 228    | 724  | 17   | 61695  | 11    |
| 3284 | 1440 | cold  | 460, 244, 256, 292, 296    | 292    | 460  | 17   | 629839 | 27    |
| 3284 | 1440 | warm  | 112, 124, 144, 96, 96      | 112    | 144  | 20   | 65189  | 4     |

40 lượt HTTP 200, không lỗi console hay tràn ngang. Cold 390 px giảm 352 ms
nhưng 1440 px tăng 84 ms. Byte cold tăng 2.650 và 2.641 tương ứng. Focus cold
tăng 15 và 10 ms. Chi phí và tải máy cần được đối chiếu thêm trên staging trước
nghiệm thu.

- Build LAB/clean với NEXT_DIST_DIR=.next-6, npm run build -- --webpack, 99
  trang tĩnh (build6.log), build EgjoqftgaTOTOa_2dPQ1o. Mock API 4273. Bổ sung
  test 422 và gửi form hai lần sau đó, tổng 23/23, ESLint và tsc --noEmit đạt
  (unit6-extra.log, lint6-extra.log, ts6-extra.log).
- Playwright test e2e/community-post-editor.spec.ts trong frontend với
  E2E_EXTERNAL_SERVERS=1, E2E_APPLICATION_PORT=3284, E2E_MOCK_PORT=4273. 4/4
  desktop và mobile Chrome (e2e6.log). Offline qua context.setOffline khi sửa,
  giữ nội dung và đúng một PATCH sau khi có mạng. Giả lập mất phản hồi đăng,
  Enter ở nút kiểm tra, một create, một submit, một GET chủ bài và chuyển tới
  đúng URL. Không kiểm nội dung trang đích.
- LAB/logout6.cjs trên 390 sáng và 1440 tối. Đổi ID bằng fixture auth/me rồi xóa
  cookie trong context riêng, làm mới phiên. Không còn tiêu đề cũ, form biến mất
  khi logout, không pageerror, không tràn, focus hiện. Không có vi phạm Axe WCAG
  2 A/AA và 2.1 AA trong cảnh báo. Ảnh editor-check-390.png và
  editor-check-1440.png local, logout6.log.
- NOT_TESTED gồm staging, nhiều tab cùng gửi, request được xử lý sau GET, mất
  phản hồi tạo nháp chưa nhận ID, khôi phục sau reload và PWA thật. Không khẳng
  định chống trùng ở mức server. Không thay API hay phát hành.

## M03 · THV2-UI-008 · 13/12/2026

- Cùng nguồn và môi trường UI-006. Đã đọc layout, CSS, query room và cách theo
  dõi atLatest. Hai phụ thuộc DS-003 và SEC-001 đã có bằng chứng.
- frontend/e2e/community-chat-v2.spec.ts tái sử dụng fixture sẵn có cho URL
  /community/chat?room=COMPANION. CDP Input.imeSetComposition và insertText nhập
  tiếng Việt, giả lập chiều cao visualViewport khi xoay ngang rồi xoay lại. Kiểm
  tra giá trị bản nháp, vị trí và hit test nút gửi cùng tin cuối. Trước sửa test
  thất bại ở điều kiện nút gửi (red8.log).
- frontend/src/components/membership/community-chat.tsx và community-chat.css
  theo D18. Ngắt ResizeObserver và listener khi rời màn hình. Không đổi
  membership workspace hay đường dẫn. Rollback cặp CSS và TSX đồng thời.
- Vitest run src/components/membership/community-chat.test.tsx đạt 3/3. ESLint
  cho TSX, spec và tsc --noEmit đạt (unit8.log, lint8.log, ts8.log). Bộ kiểm tra
  gốc npm run lint, format:check:backend, typecheck đạt sau UI-006 trước khi
  hoàn tất UI-008 (lint-repo6, format-repo6, type-repo6).

### UI-008 · kiểm tra phòng dài

Lab Chrome với 24 tin fixture trong fetch, vi-VN, touch, DPR 1, giảm chuyển
động. Mỗi bản 5 context, mỗi context tải cold và warm. LCP ở 390×844 sau khi
hiện tin cuối 1,3 giây. Xoay sang 844×390 rồi mô phỏng visualViewport cao 260
px. Cột resize là ms tới frame thứ hai, không đo INP. TTFB, byte và resize ghi
trung vị. Các đợt chạy nối tiếp trên cùng cổng 3284, tải máy khác nhau.
LAB/chat-{đợt}.jsonl và chat-{đợt}-cold.png. Không có dữ liệu người dùng.

| Đợt    | Cache | LCP từng lượt             | Median | Max  | TTFB | Byte   | Resize |
| ------ | ----- | ------------------------- | ------ | ---- | ---- | ------ | ------ |
| before | cold  | 1100, 644, 1008, 600, 604 | 644    | 1100 | 25   | 588726 | 7      |
| before | warm  | 440, 524, 276, 276, 296   | 296    | 524  | 16   | 65275  | 8      |
| after  | cold  | 1788, 728, 752, 384, 624  | 728    | 1788 | 21   | 588823 | 21     |
| after  | warm  | 288, 396, 252, 176, 272   | 272    | 396  | 21   | 65288  | 20     |
| settle | cold  | 928, 604, 344, 508, 744   | 604    | 928  | 25   | 588826 | 19     |
| settle | warm  | 360, 184, 168, 380, 424   | 360    | 424  | 19   | 65289  | 21     |
| final  | cold  | 984, 880, 1056, 648, 352  | 880    | 1056 | 20   | 588833 | 22     |
| final  | warm  | 344, 216, 428, 268, 140   | 268    | 428  | 17   | 65286  | 21     |

- before (EgjoqftgaTOTOa_2dPQ1o) với chat8.cjs, cạnh dưới nút 594 px, không thể
  chạm trong 10/10 lượt. Tin cuối cách đáy 484 px.
- after (ygr5pVCHYhjt8OwbGyJSs) kiểm tra sau hai frame, 7/10 nút vẫn ở 382 px,
  3/10 nút ở 252 px nhưng tin cuối lệch 130 px. 6 E2E fixture ngắn đạt chưa đủ.
  Đợt settle trên cùng build dùng settle8.cjs, đo thêm sau 800 ms.
  LAB/event8.cjs xác nhận scroll xảy ra khi khung còn 390 px, sau đó khung xuống
  260 px. Không loại lượt lỗi khỏi bằng chứng.
- final dùng settle8.cjs trên bản ResizeObserver. Đo sau 800 ms rồi đặt
  scrollTop 150 khi đang đọc lịch sử và thay đổi chiều cao lên 290 px.

Kết quả cuối trên ONToDnuqemgwhF5TgoeN- đạt 10/10 lượt. Cạnh dưới nút ở 252/260
px, chạm được, cách đáy danh sách 0 px, giữ scrollTop 150 khi đọc tin cũ, không
tràn hoặc pageerror. Xem chat-final-cold.png. Cold LCP trung vị tăng 236 ms,
warm giảm 28 ms, cold thêm 107 byte. Hai frame sau resize tăng từ 7 lên 22 ms
khi cold. Các đợt không xen kẽ, chưa kết luận nguyên nhân, cần đối chiếu lại
trước nghiệm thu.

### Bàn giao M03

- LAB/clean, Next 16.4.5, npm run build -- --webpack đạt 99 trang tĩnh,
  NEXT_DIST_DIR=.next-6, mock 4273, cổng 3284 thay bản UI-006. Next start có
  cảnh báo standalone như D14. Xem build8b.log. Chạy Playwright test
  e2e/community-chat-v2.spec.ts với cùng biến E2E của UI-006. Chrome desktop và
  mobile đạt 6/6 gồm cả guest, room giới hạn, draft và đổi chiều (green8b.log).
  Test cuối dùng lịch sử 24 tin, tách bước xoay và mở bàn phím. Vitest 3/3, npm
  run lint và npm run typecheck đạt trên bản cuối (unit8b.log, lint-repo8.log,
  type-repo8.log). Không cộng các lần chạy lặp.
- NOT_TESTED về bàn phím hệ điều hành, mở từ thông báo thật, PWA, staging, full
  npm test và toàn bộ suite E2E. Deep link mô phỏng chỉ kiểm đường đích. UI-006
  và UI-008 giữ REVIEW. Tiếp theo UI-009 theo phạm vi D06.
- File thay đổi phiên này gồm hai component, CSS chat, test editor và hai spec
  E2E nêu trên cùng TASKS, PROGRESS, DECISIONS và evidence/phase-04. Git tại
  dba9011a, 52 tracked đã sửa và 45 untracked kể cả phần có sẵn, index trống.
  Giữ nguyên D03, D04, E09. Không commit, push, merge hay deploy.

## M04 · THV2-UI-009 · 13/12/2026

HEAD dba9011a cùng thay đổi local. Chỉ sửa test. Chrome local trên Next build
cổng 3284, không dùng tài khoản thật.

- Vitest 39/39 trong dashboard-auth-guard, complete-profile-form, login-form,
  register-form, firebase-email-action và safe-destination. Sau sự kiện đổi
  phiên, giữ phản hồi currentUser ở trạng thái chờ, kiểm tra vùng riêng đã ẩn,
  rồi trả null. Chỉ một lần chuyển về login. Login và lưu hồ sơ với dữ liệu ban
  đầu từ server cũng chỉ gọi replace một lần. Chưa tái hiện chuyển lặp.
- Playwright account-setup.spec.ts lọc “return destination|verification token”
  đạt 4/4 trên Chrome desktop và Pixel 7 mô phỏng. Đăng nhập → đăng ký → đăng
  nhập giữ query hai tham số. Xác minh giả lập khi thiếu next dẫn về /login và
  không mang token. Không chạy luồng Google thật.
- Kiểm tra riêng trường hợp có next. Mỗi kích thước dùng 5 context mới, mỗi
  context tải lạnh rồi ấm với vi-VN, giảm chuyển động. Mở /verify-email với
  token giả và next mã hóa từ /community/mine?status=DRAFT&page=2. Đo sau
  DOMContentLoaded + 1.100 ms rồi nhấn xác minh, giả lập fetch thành công. 20/20
  HTTP 200, không tràn ngang hoặc lỗi trang. **0/20 giữ đích**. Trang chỉ đọc
  token và VerifyEmailForm ghi cố định /login. Không suy diễn email gửi thực tế
  có mang next.

| Khung      | Cache | TTFB ms | LCP ms | Byte truyền | Nhấn đến thông báo ms |
| ---------- | ----- | ------: | -----: | ----------: | --------------------: |
| 390 × 844  | Lạnh  |       8 |    116 |      594748 |                    76 |
| 390 × 844  | Ấm    |      10 |     60 |       32150 |                    88 |
| 1440 × 900 | Lạnh  |      13 |    168 |      595750 |                    86 |
| 1440 × 900 | Ấm    |      12 |     64 |       32151 |                    83 |

Trung vị mỗi nhóm. Không có request API qua mạng do fixture. Chưa có p95 API,
đối chứng sau sửa, refresh toàn luồng và PWA thật. Chờ [D19](../DECISIONS.md)
theo D06.

## M07 · THV2-UI-024 · 13/12/2026

HEAD dba9011a cùng workspace local. Đọc 21 dòng ADMIN_ENTRY_POINTS trong
role-workspaces.ts và các page.tsx tương ứng, gồm route tùy chọn của promotions.
Tất cả có file đích. Đối chiếu tĩnh theo tài khoản USER một quyền.

| Số mã | Kết quả                                                                              | Mã quyền                                                                                                                                             |
| ----: | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
|     8 | RoleGate khai báo quyền tương ứng                                                    | hr.overtime.read, hr.leave.read, hr.attendance.read, hr.payroll.read, hr.employees.read, hr.departments.manage, community.moderate, community.manage |
|     5 | Hàm trả link nhưng RoleGate chỉ cho SUPER_ADMIN                                      | hr.attendance.worksites.manage, dashboard.read, audit.read, reports.read, public_content.manage                                                      |
|     1 | /admin/staff chuyển tiếp tới /admin/employees cần hr.employees.read hoặc SUPER_ADMIN | staff.read                                                                                                                                           |
|     2 | Hàm giới hạn theo SUPER_ADMIN                                                        | review.assign, work.allocations.manage                                                                                                               |
|     5 | Không có RoleGate ngay tại page, cần kiểm chứng trong module và API                  | promotions.manage, promotions.read, payments.read, memberships.manage, users.read                                                                    |

20/21 chuỗi có trong lịch sử migration, chưa thấy work.allocations.manage dạng
literal. StaffAccountService tra bảng Permission khi cấp quyền. Chưa có snapshot
catalog đã lọc, chưa kết luận mã nào đang cấp thực tế. Không thay quyền hoặc dữ
liệu.

Vitest 43/43 trong admin-route-access, admin-user-workspace, role-workspaces và
dashboard-navigation. Render trang audit, worksites, community với RoleGate thực
và phần nội dung giả lập cho SUPER_ADMIN, USER có một quyền và USER không quyền.
Người chỉ có users.read mở chi tiết không thấy đình chỉ, mời TEST hay miễn phí,
không gọi audit hoặc kho hồ sơ. Chạy chung UI-009 đạt 82/82 trên 10 file.
Typecheck gốc và ESLint sáu file test đạt. Chrome admin-users.spec.ts đạt 2/2
với SUPER_ADMIN giả lập. Chưa xác minh toàn bộ ma trận quyền đơn lẻ trên trình
duyệt, p95 API hoặc số đo sau sửa. Xem [D20](../DECISIONS.md).

## M07 · THV2-UI-023 · 13/12/2026

HEAD dba9011a cùng workspace local. D21 giữ nguyên tài khoản, thay mảng quyền
trong AuthUserProvider từ quyền đọc bảng lương và chấm công sang chỉ đọc chấm
công. Menu bỏ liên kết bảng lương, vẫn có chấm công, không mở tổng quan HR.
Trang lương thật với nội dung giả lập chuyển sang từ chối truy cập và không giữ
nội dung cũ. Điểm vào quản trị chuyển về /admin/attendance.

- Vitest 37/37 trên admin-route-access và dashboard-navigation gồm 35 ca trùng
  lượt UI-024 và hai ca mới. Tám ca bổ sung đạt trên sáu workspace HR gồm
  people, payroll, nghỉ phép và tăng ca của quản trị và nhân viên. Hợp nhất
  UI-009/024/023 có 92 ca riêng biệt. Typecheck gốc đạt.
- Chưa có fixture đổi phòng ban với đồng bộ quyền từ server, bảng dài, số đo API
  hoặc PWA thật. Không đổi mã chạy ứng dụng. Sử dụng bản build local hiện có để
  kiểm tra browser.
- Chrome attendance-role-preview.spec.ts lọc “HR overview|moderator dashboard”
  đạt 4/4. Kiểm tra tổng quan và liên kết danh bạ của SUPER_ADMIN, tóm tắt cá
  nhân và liên kết tự phục vụ của moderator. Cùng admin-users và account-setup
  có 10/10 ca Playwright trên desktop và Pixel 7 mô phỏng, cổng 3284 và API giả
  lập 4273. Phép đo mất next 20/20 ở UI-009 là kiểm tra riêng.
- Kiểm tra cuối phiên đạt lint toàn repo, định dạng root và backend, git diff
  --check, 225 liên kết tương đối và đồ thị 55 task. Hai khác biệt E09 có từ
  trước tại globals.css và digital-certificate.tsx. Phiên này chỉ thay bảy file
  test và bốn tài liệu, không build lại, không chạy toàn bộ npm test hoặc
  deploy.

## M07 · THV2-UI-023 · Phân trang và đồng bộ phiên · D22 · 13/12/2026

Nguồn local modernization/thv-2.0 tại dba9011a và các thay đổi chưa commit. Kiểm
tra 534 file ngoài test trong frontend/src trùng bản sao chạy build sau khi
chuẩn hóa xuống dòng. Chỉ thay hành vi giao diện ở
admin-attendance-workspace.tsx.

- Trước sửa, Playwright attendance-role-preview.spec.ts lọc “attendance
  pagination” thất bại trên Chrome desktop và Pixel 7 mô phỏng. Nhấn Enter từ
  Trang sau, vùng bảng không nhận tiêu điểm và tỷ lệ dòng 101 trong viewport
  bằng 0 trên cả hai.
- Dữ liệu tổng hợp gồm 120 dòng chia 100 và 20. Khi đổi bộ lọc phòng ban ở trang
  2, giữ phản hồi ở trạng thái chờ để kiểm tra xóa dòng cũ, rồi trả một dòng
  thuộc phòng ban mới ở trang 1. Không gửi yêu cầu điều chỉnh chấm công.
- Vitest đạt 100/100 trong 19 file gồm HR, admin-route-access và
  dashboard-navigation. Có kiểm tra chiều ngược, đặt lại cuộn ngang, tìm kiếm
  sau phân trang. DashboardAuthGuard đạt thêm 6/6. Khi có sự kiện đổi phiên,
  trang lương ẩn ngay khi chờ currentUser. Cùng tài khoản chỉ còn quyền chấm
  công nhận thông báo từ chối, không hiện lại dữ liệu lương hoặc chuyển sang
  đăng nhập. Mô phỏng nội dung bảng lương và dữ liệu phiên, dùng RoleGate thật.
- Lint gốc, format root và backend, typecheck gốc đạt. Sau bổ sung test phiên,
  chạy thêm ESLint file đó và typecheck frontend. Không chạy toàn bộ npm test.
- Đổi bộ lọc không mô phỏng nghiệp vụ điều chuyển nhân viên. Còn kiểm tra đồng
  bộ thực tế khi đổi phòng ban, p95 API, PWA và thiết bị thật. UI-023 vẫn
  IN_PROGRESS. D05, D06 và phê duyệt release giữ nguyên.

### Đối chứng Chrome cho D22

Next 16.4.5 Webpack build cô lập thành công, 99/99 trang tĩnh. Cổng 3284 trước
và 3285 sau, mock API 4273. Mỗi kích thước có bốn cặp phiên Chrome mới, đảo thứ
tự hai bản theo lượt, vi-VN, giảm chuyển động. Cùng fixture của
attendance-role-preview.spec.ts. Đo từ keydown Enter đến khi Playwright tìm thấy
dòng 101 và đọc vị trí DOM. Kiểm tra dòng đầu nằm trọn trong khung nhìn và vùng
lịch sử có tiêu điểm.

| Khung      | Đạt trước | Đạt sau | Trung vị trước (ms) | Trung vị sau (ms) |
| ---------- | --------- | ------- | ------------------: | ----------------: |
| 390 × 844  | 0/4       | 4/4     |                 129 |             122,5 |
| 1024 × 900 | 0/4       | 4/4     |               128,5 |               114 |
| 1440 × 900 | 0/4       | 4/4     |                 148 |             161,5 |

24 lượt không tràn ngang, không lỗi trang hoặc console, đúng hai lần đọc danh
sách chấm công từ mở trang đến trang 2. Ở 1440 px trung vị tăng 13,5 ms. Mẫu
nhỏ, phép đo gồm chi phí Playwright, chưa xác định nguyên nhân hoặc kết luận
tăng tốc. Cần so lại trên thiết bị thật.

Lượt thăm dò trước đó có hai phản hồi 401 mỗi phiên tại /api/v1/users/me do mock
chỉ hỗ trợ hồ sơ tài khoản thông thường. Loại loạt đó khỏi bảng và cấp hồ sơ
quản trị giả lập trong test cho cả hai bản. Test chủ động focus ô phòng ban
trước khi selectOption vì chọn giá trị lập trình không tự đặt tiêu điểm.

Playwright bản sửa đạt 2/2 desktop và Pixel 7 mô phỏng, gồm đổi bộ lọc và xác
nhận ba truy vấn danh sách theo thứ tự trang 1, trang 2 và trang 1 phòng ban
mới. Prettier, ESLint file E2E và typecheck frontend đạt sau khi bổ sung hồ sơ
mẫu.

## M07 · THV2-UI-023 · Điều chuyển nhân viên · D23 · 13/12/2026

Nhánh modernization/thv-2.0, dba9011a cùng thay đổi local. Chỉ sửa runtime tại
employee-workspace.tsx. Không sửa dịch vụ, API, dữ liệu thật hay phân quyền.

- Pytest đạt 38/38 trên test_hr_service, test_hr_dashboard_summary và
  test_hr_dashboard_api. Một cảnh báo websockets.legacy. Ca mới dùng HrService
  và SQLite trong bộ nhớ. Tạo hai phòng và một trưởng phòng, điều chuyển rồi đọc
  lại ở session khác. Danh sách phòng cũ trống, phòng mới có đúng một người, cả
  hai không có trưởng phòng, có hai sự kiện kiểm toán gỡ quản lý và cập nhật
  nhân viên.
- Vitest 101/101 trên 19 file HR, admin-route-access và dashboard-navigation.
  Trước sửa test employee-workspace nhận lại dữ liệu cache cũ. Sau sửa, lưu lỗi
  giữ cache, thử lại thành công loại dữ liệu của hai phòng và các danh sách liên
  quan. Tổng quan phòng thứ ba còn nguyên.
- Chrome trước sửa trên bản 3285, Playwright attendance-role-preview.spec.ts lọc
  “employee transfer”. Desktop và mobile đều thấy một dòng sai thay vì danh sách
  trống trong lúc chờ phản hồi phòng cũ. Fixture chặn toàn bộ PATCH điều chuyển
  tại trình duyệt. SQLite và Chrome là hai phép thử riêng.
- Build Next.js 16.4.5 Webpack cô lập đạt 99/99 trang tĩnh. 534 file nguồn ngoài
  test khớp workspace sau chuẩn hóa xuống dòng. Playwright 4/4 Chrome desktop và
  Pixel 7 mô phỏng trên bản sửa 3286, gồm điều chuyển và phân trang chấm công
  dùng chung hồ sơ giả. Lint repo, format root và backend, typecheck gốc,
  typecheck frontend sau sửa test và git diff --check đạt. Chưa chạy toàn bộ npm
  test.

### Đối chứng D23

Mỗi khung dùng hai cặp context Chrome mới, đảo thứ tự bản 3285 và 3286, vi-VN và
giảm chuyển động. Cùng fixture Playwright, chọn phòng cũ, quay về tất cả, lưu
chuyển phòng, mở lại phòng cũ trong khi giữ phản hồi, sau đó mở phòng mới. Đo từ
lúc phát PATCH giả đến khi Playwright xác nhận tên phòng mới trong hàng. Đếm
hàng cũ trong thời gian chờ.

| Khung      | Lượt hiện sai trước | Sau | Trung vị trước (ms) | Sau (ms) |
| ---------- | ------------------- | --- | ------------------: | -------: |
| 390 × 844  | 2/2                 | 0/2 |                  52 |     42,5 |
| 1024 × 900 | 2/2                 | 0/2 |                40,5 |       47 |
| 1440 × 900 | 2/2                 | 0/2 |                46,5 |     47,5 |

Không có lỗi trang, console hoặc tràn ngang trong 12 lượt. Số lần đọc danh sách
nhân viên giữ ở 6 mỗi lượt. Số lần đọc danh sách phòng tăng từ 1 lên 2 vì bộ
chọn đang mở dùng dữ liệu có liên kết quản lý cần cập nhật. Tablet tăng 6,5 ms
và desktop tăng 1 ms, mẫu nhỏ có chi phí Playwright. Không kết luận tăng tốc hay
dùng số này làm p95 API.

Chrome 390 và 1440 trên cả hai bản, mỗi tổ hợp một context mới với mock
API 4273. Mở /admin/employees?view=employees, chờ service worker kiểm soát, kiểm
tra Cache Storage chỉ có /offline. Ngắt mạng và tải lại nhận trang ngoại tuyến
từ service worker, không thấy nhân viên mẫu, nối mạng và tải lại thấy nhân viên.
Còn PWA cài đặt thực, kiểm tra quyền trên phiên độc lập của người được chuyển và
p95 môi trường được duyệt. Chưa có quyền truy cập staging theo D05.

## M07 · THV2-UI-023 và UI-024 · Hai phiên độc lập · 13/12/2026

Nguồn modernization/thv-2.0 tại dba9011a cùng thay đổi local. D24 chỉ sửa tùy
chọn đọc hồ sơ trong AccountSettings. D25 ghi nhận sai khác về quyền, giữ nguyên
hành vi quản trị và máy chủ.

- Playwright attendance-role-preview.spec.ts, Chrome desktop và mobile mô phỏng.
  Tách context quản trị và nhân viên có cookie riêng. Hai phía dùng chung
  fixture dữ liệu phòng ban trong test. Thay đổi phòng từ phía quản trị, mô
  phỏng sự kiện visibilitychange khi trở lại hồ sơ nhân viên. Bản 3286 thất bại
  2/2 vì chưa thấy phòng mới. Bản 3287 đạt 4/4 gồm hai ca vừa nêu và hai ca hồi
  quy D23. Hồ sơ đọc thêm đúng một lần, tên phòng đổi, bản nháp còn nguyên,
  không có liên kết bảng lương và không tràn ngang. Đây là mô phỏng chuyển tab
  trên Chrome, chưa thử thiết bị thật.
- Vitest 65/65 trên 9 file gồm account, dashboard-auth-guard,
  admin-route-access, dashboard-navigation và employee-workspace. Đọc thất bại
  rồi phục hồi giữ nguyên bản nháp. Không đọc thêm khi đang xem tổ chức hoặc
  không có thông tin việc làm.
- Pytest 39/39 trên test_hr_service, test_user_profiles, test_hr_dashboard_api
  và thêm 2/2 ca grant chấm công sau đó. Một cảnh báo websockets.legacy. Kiểm
  tra cùng tài khoản qua UserProfileService trong các session SQLite riêng trước
  và sau HrService.update_employee. Mã nhân viên giữ nguyên và phòng ban thay
  đổi. API danh sách chấm công quản trị từ chối USER và MODERATOR chỉ có
  hr.attendance.read ở tầng dịch vụ.
- Đo riêng GET /api/v1/users/me qua FastAPI và HTTPX ASGITransport trong tiến
  trình, SQLite bộ nhớ, principal giả lập, session mới mỗi lần, không qua mạng.
  Mỗi phía bỏ 5 lượt làm nóng, lấy 100 lần tuần tự, p95 là giá trị thứ 95 sau
  sắp xếp. Cả 200 phản hồi đúng phòng, 3 câu SQL/lần. Trước điều chuyển trung vị
  8,77 ms, p95 11,32 ms. Sau điều chuyển 10,14 ms và 13,68 ms. Cùng mã backend,
  lúc build local đang chạy. Chênh lệch này chưa đủ kết luận hồi quy. Không dùng
  cho nghiệm thu hiệu năng staging theo D05.
- Build Next.js Webpack cô lập 99/99 trang tĩnh, lint, định dạng, typecheck gốc
  đạt. Chưa chạy toàn bộ npm test, chưa đo phiên đăng nhập thật trên staging,
  PWA cài trên thiết bị hoặc đồng bộ quyền thực tế.
- Kiểm tra riêng đường dẫn trực tiếp với persona attendance-only trong
  mock-auth-server.mjs. Dùng Next dev local 3289 và mock 4275 để cùng đọc
  fixture mới. Test xác nhận tài khoản có duy nhất hr.attendance.read. Mở
  /admin/payroll thấy thông báo từ chối, không có link lương, không gọi API
  lương, quay về /workspace được. Mobile đạt. Desktop lần đầu hết hạn 150 giây
  trong lúc Next biên dịch trước khi kiểm tra quyền, chạy lại riêng sau khi biên
  dịch đạt trong 3,2 giây. Prettier, ESLint và typecheck frontend đã kiểm tra
  sau bổ sung fixture. Không thay quyền runtime.

## M07 · THV2-UI-023 · Phân trang đơn nghỉ và tăng ca · 14/12/2026

Nhánh modernization/thv-2.0 tại dba9011a và thay đổi local.
[D26](../DECISIONS.md). So bản D24 cổng 3295 với bản mới 3296 bằng cùng fixture.
API giả lập cục bộ, không ghi dữ liệu nghiệp vụ.

- Hai test Vitest ban đầu không tìm thấy Trang 1 / 2. Sau sửa đạt 104/104 trên
  20 file HR, admin-route-access và dashboard-navigation. Kiểm tra chuyển trang,
  giới hạn, đổi bộ lọc, trang trống sau khi tổng giảm và không gọi quyết định.
- Hai test SQLite ban đầu không đạt thứ tự ID khi 101 đơn có cùng thời điểm và
  tên được chèn theo ID giảm dần. Không ghi nhận mất dữ liệu trong phép thử này.
  Sau bổ sung ID làm tiêu chí cuối, đọc được mỗi ID đúng một lần qua hai trang.
  44/44 pytest đạt trên test_hr_service, test_hr_dashboard_api,
  test_hr_request_notifications. Có cảnh báo websockets.legacy.
- Playwright attendance-role-preview.spec.ts lọc “request pagination|attendance
  pagination” đạt 6/6 desktop và mobile. Chỉ có ba GET danh sách trong mỗi luồng
  đơn gồm trang 1, trang 2 và trang 1 phòng mới, pageSize 100. Không gửi thao
  tác duyệt hoặc từ chối.
- Chrome vi-VN giảm chuyển động, mỗi ô một context mới. Cùng 101 đơn mẫu mỗi
  loại. Bản cũ 0/8 có nút Trang sau, bản mới 8/8 mở được dòng 101 và giữ tiêu
  điểm. Cả hai chỉ đọc một trang danh sách lúc mở. Đo từ trước khi Playwright
  nhấn Enter đến khi dòng 101 vào khung nhìn. Bản cũ không có thao tác tương
  ứng.

| Khung      | Đơn nghỉ (ms) | Tăng ca (ms) |
| ---------- | ------------: | -----------: |
| 320 × 740  |            56 |           88 |
| 768 × 900  |            56 |           63 |
| 1024 × 900 |            96 |           61 |
| 1440 × 900 |            87 |           72 |

Không tràn ngang hoặc lỗi console trong lượt đối chứng sau khi bật đủ hai mock
server. Lượt thăm dò bản cũ khi thiếu mock cổng 4273 có lỗi console và bị loại.
Các thời gian có chi phí Playwright, không đại diện p95 API.

- Service worker Chrome 390 và 1440, ngắt mạng sau khi ổn định, bấm Trang sau,
  xác nhận vùng bận và không còn dòng cũ, nối lại sau 500 ms. Cả 4/4 ca hiện
  dòng 101, Cache Storage chỉ có /offline. Nếu ngắt sớm, Chrome desktop báo
  ERR_INTERNET_DISCONNECTED ở các trang quản trị tải trước, cả hai bảng vẫn phục
  hồi. Chưa thử PWA cài trên thiết bị thật.
- Next.js 16.4.5 Webpack build cô lập đạt 99/99 trang tĩnh. Lint, định dạng root
  và backend, typecheck, git diff --check đạt. Đã kiểm lại lint, định dạng và
  mypy backend sau sửa SQL. Không chạy toàn bộ npm test. Chờ D05 để đo staging,
  D25 để chốt phạm vi HR và kiểm tra trên thiết bị thật.

## M12 · THV2-SEC-006 · Manifest và lockfile · 14/12/2026

HEAD dba9011a và thay đổi local. D27. Phạm vi đối chiếu tĩnh và kiểm tra cài đặt
trên máy.

- Node 24.18.0, npm 11.16.0 và Python 3.12.13 trong venv thử nghiệm khớp pin
  tương ứng. Delivery khai báo Node 24.18.0 và Python 3.12.13.
- Test root 13/13 đạt. Đã so dependencies và devDependencies với packages[""]
  trong từng lock v3. Có bản phân giải cho 3 khai báo root, 37 frontend và 1
  contracts. 34 pin số ba phần khớp phiên bản phân giải. Thử âm tính trên bản
  sao tạm với phiên bản next giả 0.0.0 đã làm đúng một ca thất bại. Không sửa
  lockfile trong repo.
- So node_modules với lock. Root 3/3 và contracts 1/1 khớp. Frontend 35/37 khớp,
  next và eslint-config-next đều là 16.4.3 thay vì 16.4.5. Không dùng môi trường
  này làm bằng chứng cho artifact. Build D26 trong lab riêng khớp 37/37, Next
  16.4.5. Không suy luận lỗ hổng từ độ lệch.
- Venv thử nghiệm khớp 21/21 pin project và 8/8 dev trong
  backend/pyproject.toml. Không thấy hatchling 1.27.0 trong venv chạy test. Đây
  là yêu cầu build, cần đối chiếu trong môi trường đóng gói. Chưa xác nhận phụ
  thuộc bắc cầu, Foundry hoặc solc thực tế của bản phát hành.
- Chưa có digest ứng viên hay báo cáo CI tương ứng. Chưa kiểm scanner với bí mật
  giả, chưa quét artifact. Skill security-auditing không có trong các thư mục
  skill đã kiểm tra. Không ghi kết luận an toàn hoặc phê duyệt phát hành.

## M12 · THV2-SEC-006 · Phiên bản đã cài · 14/12/2026

D28 · HEAD dba9011a cùng thay đổi local trên modernization/thv-2.0. Windows,
Node 24.18.0, npm 11.16.0. Chỉ kiểm metadata cục bộ.

- SEC006-01 — Test mới thất bại trước khi có script. Sau triển khai,
  `npm run test:root` đạt 14/14, gồm fixture gói có scope, dải phiên bản, bản
  cài lệch, thiếu gói con dù gốc có gói đó và thiếu lockfile.
  `npm run format:check:root` đạt.
- SEC006-02 — `npm run check:installed` trả 1 đúng với workspace. Gốc 3/3,
  contracts 1/1, frontend 35/37. next và eslint-config-next cùng 16.4.3 thay vì
  16.4.5. Giữ nguyên bản cài, loại môi trường này khỏi bằng chứng đo bản 16.4.5.
- SEC006-03 — Chạy cùng script trên bản sao tạm của lockfile và package.json
  từng gói trực tiếp, dùng frontend từ lab26 và hai dự án còn lại từ workspace.
  Ba lockfile trùng từng byte với repo, 41/41 phiên bản khớp, mã 0. Đây chỉ là
  kiểm thử metadata.
- Review — Lệnh npm khai báo một lần, không chạy mã của gói cần kiểm tra, không
  truy cập registry. Không thay runtime hoặc giao diện nên không chạy lại
  browser, build hay toàn bộ npm test. Chưa có skill security-auditing, digest
  và báo cáo CI ứng viên. Chưa kiểm scanner hoặc artifact, chưa nghiệm thu
  SEC-006.

## M03 · THV2-UI-008 · Từ thông báo tới phòng chat · 14/12/2026

D29 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Chrome desktop và
Pixel 7 mô phỏng. Lab26 Next 16.4.5 cổng 3296, mock 4286. Đã so hash nguồn lab
với workspace cho page chat, TSX và CSS chat, notification-center và
notification-presentation, cả năm khớp.

- UI008-NT1 — Chọn liên kết COMPANION từ /notifications. Khi giữ phản hồi
  access, trạng thái chờ hiện, chưa có ô nhập hoặc yêu cầu lịch sử. Sau khi cho
  phép, ô nhập nằm trong viewport và hiện tin giả.
- UI008-NT2 — Dùng Back rồi chọn PRESTIGE. Hiện thông báo giới hạn hạng, không
  có ô nhập hoặc tin cũ. Danh sách phòng được truy vấn lịch sử chỉ gồm
  COMPANION.
- Chạy Playwright trong frontend với E2E_EXTERNAL_SERVERS=1,
  E2E_APPLICATION_PORT=3296, E2E_MOCK_PORT=4286 và spec
  e2e/community-chat-v2.spec.ts. 8/8 đạt trong 14,5 giây gồm cả khách, bản nháp,
  xoay màn hình và IME mô phỏng. ESLint và Prettier cho spec, tsc --noEmit
  --incremental false đạt.
- Review — Tháo chặn phản hồi trong finally, không dùng thời gian chờ cố định.
  Chỉ thêm test. Không build lại, không chạy toàn bộ npm test. Chưa đo lại LCP
  cold cùng digest, thử IME và PWA thật hoặc xác nhận nguồn phát thông báo.
  Không mở staging hay production.

## M03 · THV2-UI-008 · Kiểm tra dữ liệu thông báo qua API · 14/12/2026

D30 · modernization/thv-2.0, dba9011a cùng thay đổi local. Chỉ sửa test và tài
liệu.

- UI008-NT3 — Dùng CommunityTestApp với SQLite tạm, danh tính giả và bản ghi tự
  tạo chứa /community/chat?room=COMPANION. GET /api/v1/notifications và PATCH
  đánh dấu đã đọc trả đúng ID, readAt chuyển từ null sang có giá trị. Cả hai trả
  data rỗng cho bản ghi này. Test kiểm qua FastAPI, không kiểm xác thực thật.
- UI008-NT4 — Chrome desktop và Pixel 7 mô phỏng trên lab26, Next 16.4.5, cổng
  3296 và mock 4286 như D29. Fixture mô phỏng data rỗng. Nhấn nút gửi đúng một
  PATCH với read=true, sau tải lại danh sách không còn trạng thái chưa đọc. URL
  vẫn /notifications, không tải lịch sử chat. Ca D29 được đổi tên để phân biệt
  dữ liệu giả có query. Hai bộ kiểm thử chạy riêng, chưa nối trình duyệt vào API
  thật.
- Review — backend/app/api/v1/notifications.py dùng cùng bộ lọc ở list và
  mark_read. Trong backend/app/modules, thông báo mua thẻ trỏ /membership, thông
  báo quản trị trỏ /notifications. Chưa tìm thấy nguồn phát đường dẫn vào phòng
  chat. Không suy ra phiên bản production.
- Kết quả — 57/57 pytest cho test_community_api, test_notification_delivery,
  test_admin_announcements và test_membership_chat_api. Hai cảnh báo deprecation
  liên quan Starlette TestClient/httpx và websockets.legacy. Playwright
  community-chat-v2.spec.ts 10/10 trong 19,4 giây. ESLint, Prettier trên spec,
  tsc frontend, Ruff trên test Python và mypy app (531 tệp) đạt. Chưa chạy toàn
  bộ npm test hoặc build lại. Còn IME, PWA thật và đo lại LCP cold theo D05.

## M03 · THV2-UI-006 · Mất kết quả tạo bản nháp · 14/12/2026

D31 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Lab26 và lab31
dùng Next 16.4.5, mock 4286. Chỉ dùng dữ liệu giả.

- UI006-CR1 — /community/new, nhập đủ các trường rồi cho tự lưu. Giả lập
  connectionreset ở POST đầu, sửa nội dung, tiến đồng hồ Playwright qua ngưỡng
  1.200 ms. Trước sửa trên desktop, trace có hai yêu cầu tới
  /api/v1/community/posts, giao diện báo đã tự lưu. Không kết luận có hai bản
  ghi thật.
- UI006-CR2 — 6/6 Playwright trên Chrome desktop và mobile mô phỏng. Sau sửa,
  chỉ một POST trước khi bấm lưu lại, giữ nội dung và có cảnh báo. Lưu tay nhận
  ID, lần sửa sau gửi PATCH đúng ID. Ca đăng mất phản hồi và sửa offline tiếp
  tục được kiểm tra.
- UI006-CR3 — 21/21 Vitest community-post-editor.test.tsx gồm 408, 503 và 422
  khi lưu tay. Hai trường hợp đầu không tự gửi thêm sau khi gõ, 422 cho tạo lại
  sau chỉnh sửa. Không gọi submit trong cả ba.
- Build cô lập từ frontend (không sao chép .env) với npm run build -- --webpack
  đạt 99/99 trang tĩnh. Playwright e2e/community-post-editor.spec.ts trên lab31
  cổng 3297 đạt trong 13 giây. Next start cảnh báo với output standalone, chỉ
  dùng lab, chưa xác minh gói standalone. npm run lint gồm format:check:root,
  format:check:backend và typecheck đều đạt. Chưa chạy toàn bộ npm test. Không
  đo lại LCP trên staging. Còn rủi ro khi chủ động gửi lại, mở nhiều tab hoặc
  rời trang trước khi lưu. Chưa kiểm PWA thật.

## M03 · THV2-UI-006 · Lưu ngoại tuyến và hai tab · 14/12/2026

D32 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Lab31 cổng 3297 và
lab32 cổng 3298, Next 16.4.5, mock 4286, dữ liệu giả.

- UI006-OF2 — Trước sửa, Chrome desktop khóa nút Lưu thay đổi sau khi nối mạng.
  Đồng thời hiện thông báo ngoại tuyến và đã tự lưu. Kiểm lại bằng đồng hồ
  Playwright tiến 3 giây. Vitest tái hiện với bài mới, một create ngoài dự kiến.
  Sau sửa, trước khi bấm thử lại không có yêu cầu ghi, sau đó đúng một PATCH cho
  bài đã có ID hoặc một create trong Vitest cho bài mới.
- UI006-TAB1 — Hai tab chung context mở cùng bản nháp chưa sửa. Hoãn phản hồi
  submit đầu, cho tab sau nhận 409 COMMUNITY_STATE_CONFLICT. Tab sau giữ nội
  dung, nhấn Enter kiểm tra trạng thái, đọc lại bản chủ bài và tới cùng URL với
  tab đầu. Hai POST submit, không gửi lần ba. Fixture tách POST lượt xem, trả
  204 theo community_engagement.py. Đây là mô phỏng thứ tự phản hồi.
- UI006-TAB2 — FastAPI TestClient và SQLite tạm. Hai POST submit tuần tự cùng ID
  trả 200 rồi 409, GET chủ bài trả cùng ID, slug và PUBLISHED. Chỉ có một bản
  ghi PUBLISHED trong nhật ký kiểm duyệt. Review service.submit dùng
  for_update=True và repository.get_post gọi with_for_update. SQLite không chứng
  minh khóa hàng PostgreSQL. Docker cục bộ không có pipe docker_engine, không
  tìm thấy PostgreSQL thử nghiệm.
- 3/3 pytest chọn theo repeated_submit, owner_draft_submit và
  chat_notification_query, 37 bỏ qua theo bộ lọc. Hai cảnh báo deprecation
  Starlette TestClient/httpx và websockets.legacy. 22/22 Vitest
  community-post-editor.test.tsx. 8/8 Playwright Chrome desktop và mobile mô
  phỏng. npm run lint (bao gồm format:check:root), format:check:backend và
  typecheck đạt. Build cô lập Webpack 99/99 trang tĩnh. Next start cảnh báo với
  output standalone, chưa xác minh gói standalone. Chưa chạy toàn bộ npm test,
  chưa đo staging hoặc PWA thật.

## M03 và M12 · THV2-UI-006, THV2-UI-008, THV2-SEC-006 · Standalone · 14/12/2026

D33 · modernization/thv-2.0 tại dba9011a với thay đổi local. Windows, Next
16.4.5, API giả cổng 4286.

- PKG33 — npm ci --offline báo ENOTCACHED với React. Dùng bản sao vật lý
  node_modules của lab clean có lockfile trùng từng byte với frontend. 37/37
  phiên bản trực tiếp khớp. Lab33 không chép .env. npm run build -- --webpack
  đạt 99/99 trang tĩnh. Hai tệp runtime editor và chat trùng nguồn workspace.
- Ghép gói theo D33, không có junction, symlink hoặc node_modules ở thư mục cha.
  Dấu vân tay trước khi chạy trên 3.013 tệp là
  `9a64f281d6a95add9414367eef058d0d4db5e49b5502c664508f0286b31ffc45`. SHA-256
  của chuỗi ghép đường dẫn tương đối POSIX UTF-8, byte NUL và digest SHA-256 nhị
  phân của từng tệp theo thứ tự sorted(Path) trên Windows. Đây không phải digest
  ảnh phát hành.
- SEC006-PKG — 41/41 package.json ở gốc gói trong node_modules của mẫu khớp
  đường dẫn và phiên bản trong frontend/package-lock.json. Không bao phủ mã đóng
  gói không kèm manifest, nội dung phụ thuộc, scanner hoặc CI. Sai lệch
  workspace D28 còn nguyên.
- Chạy node --no-global-search-paths server.js tại 127.0.0.1 cổng 3299. /sw.js
  và một tệp CSS trả 200 và khớp byte. E2E_EXTERNAL_SERVERS=1,
  E2E_APPLICATION_PORT=3299, E2E_MOCK_PORT=4286. Playwright
  community-post-editor.spec.ts và community-chat-v2.spec.ts đạt 10/10 mỗi spec
  trên Chrome desktop và Pixel 7 mô phỏng, tổng 20/20 trong 29,1 giây.
- UI006-SESSION — Giữ phản hồi tạo nháp khi bấm đăng. Đổi ID qua fixture auth/me
  và sự kiện focus. Tiêu đề, nội dung về rỗng. Nhập tiêu đề mới rồi trả phản hồi
  cũ. Ca đầu trên lab32 gặp tự lưu trước khi bấm lưu tay, nên chuyển sang kiểm
  chính luồng tự lưu bằng đồng hồ Playwright. Đạt 2/2 trên lab32 và trong bộ
  standalone. Hai POST tạo nháp, không submit hay điều hướng muộn, payload thứ
  hai đúng nội dung mới. Xóa cookie thử và giả lập hết phiên khiến hai trường
  biến mất.
- Review — Chỉ thêm test, không đổi mã chạy. ESLint và Prettier cho spec, tsc
  frontend đạt. Không chạy toàn bộ npm test. Chưa có PostgreSQL thử nghiệm cô
  lập cho D32, thiết bị thật, staging, digest CI hay scanner.

## M03 · THV2-UI-006 · Tranh chấp khóa và thử lại đối soát · 14/12/2026

D34 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Chỉ sửa kiểm thử,
bước xác minh CI và hồ sơ.

- UI006-TAB3 — Trên gói D33 tại 3299 với mock 4286, Playwright
  community-post-editor.spec.ts đạt 10/10 trong 17,4 giây trên Chrome desktop và
  Pixel 7 mô phỏng. Sau 409 ở tab thứ hai, ngắt đúng một lần GET chủ bài. Nội
  dung và focus nút kiểm tra còn nguyên. Enter lần nữa nhận 200, hai tab tới
  cùng URL, chỉ có hai POST submit. Không xác nhận khóa DB bằng phép thử này.
- UI006-DB1 — Chạy pytest trên
  backend/app/tests/test_community_submit_concurrency.py và
  test_community_api.py với bộ lọc submit_concurrency or repeated_submit or
  owner_draft_submit. 3 đạt, 1 bỏ qua, 38 ngoài bộ lọc. Hai cảnh báo Starlette
  TestClient/httpx và websockets.legacy. Điều khiển tuần tự trên SQLite đạt. Khi
  biên dịch các câu lệnh truy vấn đó bằng dialect PostgreSQL, ghi nhận hai
  SELECT FOR UPDATE. Biên dịch thử 433 lệnh DDL metadata, không thực thi chúng
  trên PostgreSQL.
- UI006-DB2 — NOT_TESTED. Không có PostgreSQL cục bộ, pipe Docker hoặc biến thử
  nghiệm riêng. Chạy tệp concurrency với COMMUNITY_TEST_DATABASE_URL trỏ
  PostgreSQL dùng một lần qua asyncpg trên loopback. Mỗi lần tạo schema riêng,
  dùng hai PID khác nhau, kiểm pg_blocking_pids, hạn 20 giây cho pha tranh chấp
  và dọn schema trong finally. Không thao tác bảng nghiệp vụ đã migration. Chưa
  xác nhận đồng thời hoặc phục hồi nháp mất ID.
- CI — Đã phân tích YAML, kiểm URL dịch vụ thử nghiệm khớp DB job migration,
  chạy bash -n và giả lập lệnh Python để xác nhận thiếu biến thì dừng, có biến
  thì truyền đúng. node --test tests/repository-structure.test.mjs
  tests/deployment-config.test.mjs đạt 32/32. Ruff, mypy riêng tệp mới và mypy
  app, Prettier, ESLint spec, tsc frontend đạt. Không chạy GitHub Actions, toàn
  bộ npm test, build mới hoặc staging.

## M03 · THV2-UI-006 · Trạng thái lưu sau khi nối mạng · 14/12/2026

D35 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Next 16.4.5,
mock 4286. Không dùng dữ liệu thật.

- UI006-SAVE1 — Trước sửa, Vitest còn thấy lỗi lưu 422 sau khi bản sửa mới đã tự
  lưu. Chrome desktop trên gói D33 vẫn báo đã lưu sau khi nội dung đổi. Hai lỗi
  tái hiện riêng.
- UI006-SAVE2 — Sau sửa, 23/23 Vitest community-post-editor.test.tsx. Lỗi lưu
  còn hiện trong lúc chỉnh sửa rồi biến mất sau tự lưu thành công. Với lỗi 422
  từ bước đăng, tự lưu thành công vẫn giữ cảnh báo và không gửi thêm yêu cầu
  đăng.
- UI006-SAVE3 — 10/10 Playwright Chrome desktop và mobile mô phỏng. Playwright
  community-post-editor.spec.ts kiểm hai lần ngoại tuyến liên tiếp trên cùng bản
  nháp. Lần đầu giữ nguyên nội dung và thử lại thủ công. Lần sau đổi nội dung
  khi có mạng và tiến đồng hồ qua ngưỡng tự lưu. Xác nhận cũ biến mất khi nội
  dung thay đổi, cảnh báo ngoại tuyến không còn sau khi tự lưu. Tổng hai PATCH
  cùng ID.
- Gói D35 chạy server.js ở cổng 3305, build Cr1uwG_SYALBxFAb6aQbn. Dấu vân tay
  trước khi chạy theo cách tính D33 là
  `4c90c9dfcc27ee590a847147d09aa1ae6920328160e54666388002dc9a21828d`. Đã so src
  lab và workspace. Webpack đạt 99/99 trang tĩnh. npm run lint (gồm
  format:check:root), format:check:backend và typecheck đạt. Không chạy toàn bộ
  npm test, PostgreSQL D34, staging hoặc PWA thiết bị thật. Không suy rộng kết
  quả sang bản phát hành.

## M03 · THV2-UI-006 · Xem bản nháp ở tab mới · 14/12/2026

D36 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Next
16.4.5, standalone 3306, mock 4286.

- UI006-LOOKUP1 — Trước sửa, hai ca 408 và 503 không tìm thấy liên kết. Sau sửa,
  25/25 Vitest cho community-post-editor và community-mine-posts. Kiểm đích lọc
  nháp, tab mới, noopener và không mở luồng này với lỗi dữ liệu 422.
- UI006-LOOKUP2 — 12/12 Playwright trên Chrome desktop và mobile mô phỏng.
  Playwright community-post-editor.spec.ts với fixture mất phản hồi tạo nháp.
  Không đọc danh sách trước khi mở. Enter trên desktop và chạm trên mobile mở
  danh sách DRAFT, không có window.opener. Chọn tiếp tục sửa đi đúng ID với nội
  dung đã lưu giả lập. Khi đóng tab mới, tab gốc vẫn giữ nội dung mới hơn. Chỉ
  một POST tạo, không PATCH hoặc submit. Liên kết cao tối thiểu 44 px, không
  tràn ngang.
- npm run lint gồm format:check:root, format:check:backend và typecheck đạt.
  Build Webpack đạt 99/99 trang tĩnh, build ID n38sv0eqxV4HcgFdruEnP. Dấu vân
  tay gói trước khi chạy server.js theo cách tính D33 là
  `b6b4e311df815aa9989147a319f06b24f6561962d9f00a4212d062d44cd81755`. Không chạy
  toàn bộ npm test, PostgreSQL D34, staging hoặc PWA thật. Không xác minh giao
  dịch ghi thật hay khả năng chống trùng trên máy chủ.

## M03 · THV2-UI-008 · Đổi tài khoản khi soạn tin · 14/12/2026

D37 · modernization/thv-2.0 tại dba9011a và thay đổi local. Windows, Next
16.4.5, mock 4286, chỉ dùng người dùng và nội dung giả.

- UI008-SESSION1 — Trước sửa, Vitest thấy bản nháp đầu sau đổi ID. Trên gói D36
  cổng 3306, Chrome desktop vẫn thấy nội dung gửi lỗi khi đổi tài khoản qua
  fixture auth/me và sự kiện focus sau khi đã yêu cầu lại quyền COMPANION.
- UI008-SESSION2 — 31/31 Vitest trong 8 tệp membership. Làm mới cùng ID giữ
  nháp. Đổi ID, đăng xuất rồi trở lại cùng ID không mang lại nháp cũ. Khi từ
  chối promise gửi của tài khoản trước sau khi người mới đã gõ, không hiện nút
  thử lại và không xóa bản nháp mới. Ca thử lại cùng tài khoản vẫn dùng đúng mã
  yêu cầu.
- UI008-SESSION3 — 12/12 Playwright Chrome desktop và mobile mô phỏng.
  Playwright community-chat-v2.spec.ts trên gói D37 cổng 3307. Mô phỏng mất phản
  hồi POST, chờ nút thử lại, đổi ID. Tài khoản mới có ô nhập trống, không có nút
  thử lại, nút gửi bị vô hiệu khi chưa nhập. Đúng một POST trong ca này.
- npm run lint gồm format:check:root, format:check:backend và typecheck đạt.
  Webpack 99/99 trang tĩnh. Gói chạy server.js độc lập, build
  GsGGv09bJLt8UvSgEx5B8, dấu vân tay theo D33 là
  `53da69b5575fd6ae4c318cf9db7f2a3510bfb4fefdc9b67d32aa34c26051363d`. Nguồn lab
  và workspace chỉ khác test Vitest bổ sung sau khi khởi động build. Không chạy
  toàn bộ npm test, thiết bị thật hoặc staging. Không suy rộng sang phiên đăng
  nhập thật hoặc việc hủy tác vụ ở backend.

## M03 · THV2-UI-008 · Thử lại khi chuyển phòng · 14/12/2026

D38 · modernization/thv-2.0 tại dba9011a và thay đổi local. Windows, Next
16.4.5, API giả cổng 4286, dữ liệu tổng hợp.

- UI008-RETRY1 — Trước sửa, 2 ca Vitest thất bại khi đổi văn bản. Chrome desktop
  cổng 3307 không tìm thấy nút thử lại sau khi trở về COMPANION.
- UI008-RETRY2 — 32/32 Vitest trong 8 tệp membership. Văn bản mới ẩn lỗi và tạo
  mã mới. Khôi phục văn bản cũ có khoảng trắng ngoài giữ mã cũ.
- UI008-RETRY3 — 14/14 Playwright community-chat-v2.spec.ts trên gói standalone
  cổng 3308. Ngắt POST đầu, sang Sảnh cộng đồng gõ nháp rồi quay lại Phòng Đồng
  hành. Chrome desktop dùng Enter, mobile mô phỏng chạm sau khi xoay ngang
  844×390. Hai POST có cùng nội dung và mã, giao diện hiện một tin kết quả, nháp
  ở sảnh vẫn còn.
- Lint, format root và backend, typecheck đạt sau sửa kiểm tra kiểu dữ liệu
  mock. Webpack 99/99 trang tĩnh. Nguồn src trong lab khớp workspace. Build
  Yxhoi_Wvza7p6tGG-Qn7J, dấu vân tay D33
  `1844e59c4c58e62001cf06e43b6989de1b40a6578a1c3802c18a5d4263bf76bf`.
- Không chạy toàn bộ npm test, thiết bị thật hay staging. Chưa kiểm chứng xử lý
  trùng tại backend, IME thật, PWA, nguồn thông báo D30 và LCP cold D05.

## M03 · THV2-UI-008 · Phản hồi sao chép · 14/12/2026

D39 · modernization/thv-2.0 tại dba9011a và thay đổi local. Windows, Chrome,
Next 16.4.5 standalone, API giả 4286. Dùng 24 tin tổng hợp và giả lập
clipboard.writeText thành công để tránh ghi vào bộ nhớ tạm của máy.

- UI008-COPY1 — Playwright community-chat-v2.spec.ts, ca copy feedback. Trên D38
  cổng 3308, sau khi sao chép tin áp cuối ở cuối danh sách, scrollHeight trừ
  clientHeight và scrollTop bằng 24 px ở cả desktop, Pixel 7 và tablet cảm ứng
  820×1180 mô phỏng.
- UI008-COPY2 — D39 cổng 3309. 16/16 Playwright chat desktop và mobile, thêm 1/1
  ca copy feedback trên tablet. Cùng phép đo đạt ngưỡng tối đa 1 px trên cả ba.
  Mở lại phòng, cuộn đến đầu rồi sao chép tin đầu vẫn có scrollTop bằng 0. Không
  suy rộng sang quyền clipboard thật.
- UI008-COPY3 — 14/14 test root, 32/32 Vitest membership. Format root và
  backend, lint và typecheck đạt. Webpack 99/99 trang tĩnh. Thư mục src của lab
  khớp workspace. Build 1i1ZRllq5fdsTr3-4N8jq, dấu vân tay D33
  `c52857387cc5395b2a5858f9ab9a815e39fecb43dcc44bcd7162ac26164c528b`.
- Chưa chạy toàn bộ npm test, IME và PWA thật, staging hoặc đo LCP cold D05. Giữ
  giới hạn nguồn thông báo D30.

## M03 · THV2-UI-006 · Thanh định dạng khi lưu chậm · 14/12/2026

D40 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Chrome,
Next 16.4.5, dữ liệu giả và API mock cổng 4286.

- UI006-LOCK1 — Trước sửa, trì hoãn phản hồi tạo nháp sau khi bấm đăng. Vitest
  thấy 8 nút Markdown còn bật. Trên D39 cổng 3309, Chrome desktop thấy ô nội
  dung khóa nhưng nút In đậm còn bật.
- UI006-LOCK2 — 26/26 Vitest community-post-editor và community-markdown. Trong
  khi chờ, không nút nào trên thanh định dạng khả dụng. Hai sự kiện submit chỉ
  tạo một yêu cầu tạo nháp.
- UI006-LOCK3 — Playwright community-post-editor.spec.ts trên gói D40 cổng 3310.
  12/12 Chrome desktop và Pixel 7, 6/6 tablet cảm ứng 820×1180 mô phỏng. Kiểm
  tra khóa In đậm và Hoàn tác khi chờ, giữ nội dung, bật lại định dạng ở tài
  khoản sau và hoàn tác sau lỗi ngoại tuyến. Phản hồi muộn không đăng thay người
  mới.
- 14/14 test root, format root và backend, lint và typecheck đạt. Webpack 99/99
  trang tĩnh. src trong lab khớp workspace. Build FNfRDe-Y0MVRh2rdJdrh9, dấu vân
  tay D33 `a5c2e497a220523e700a97ef7556787df1861eb6da17a7143a29a5a728ce98dc`.
- Chưa chạy toàn bộ npm test, PWA và IME thiết bị thật, staging hoặc đo D05.
  Docker CLI không kết nối được Linux engine, chưa kiểm khóa hàng PostgreSQL
  D34. Không suy ra máy chủ có thể chống trùng khi mất ID bản nháp.

## M03 · THV2-UI-006 · Enter sau mất phản hồi · 14/12/2026

D41 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Next
16.4.5, Chrome, API giả cổng 4286. Dữ liệu thử tổng hợp.

- UI006-ENTER1 — D40 cổng 3310. Ngắt phản hồi tạo nháp, sửa nội dung và tiêu đề,
  nhấn Enter tại tiêu đề. Chrome desktop ghi hai POST trước khi bấm lưu lại.
  Vitest 408 và 503 cũng ghi hai lần gọi tạo, ca 422 vẫn đạt.
- UI006-ENTER2 — Phép thử độc lập trên SQLite trong bộ nhớ. Dùng \_create_draft
  của test_community_submit_concurrency.py tạo nháp đầu. Đọc category_id, dùng
  AsyncSession mới gọi CommunityService.create_draft cùng chủ, tiêu đề, nội dung
  và chuyên mục. Đọc lại bằng phiên thứ ba thấy hai DRAFT khác ID. Route
  create_draft chuyển principal và payload tới dịch vụ. Đây là hai giao dịch
  tuần tự, không đo tranh chấp PostgreSQL hoặc khẳng định cả hai bài đã đăng.
- UI006-ENTER3 — D41 cổng 3311. Playwright community-post-editor.spec.ts đạt
  12/12 trên Chrome desktop và Pixel 7, 6/6 trên tablet cảm ứng 820×1180 mô
  phỏng. Enter tại tiêu đề giữ nội dung và chỉ có POST đầu. Enter trên nút lưu
  tạo POST chủ động. Khi đã nhận ID, lần tự lưu tiếp dùng PATCH. Sự kiện keydown
  tổng hợp có isComposing không bị hủy. Chưa kiểm bộ gõ trên máy thật.
- 26/26 Vitest editor và Markdown, 14/14 test root. Format root và backend,
  lint, typecheck đạt. Webpack 99/99 trang tĩnh, src lab khớp workspace. Build
  pqXQSouW0A0ideS4PsfYN, dấu vân tay D33
  `a5a6ba72646d2b53bbdc8ca6560ae5b32b1a39cf2ed6be801246555261a1bcb5`.
- Không chạy toàn bộ npm test, staging hoặc thiết bị thật. Chưa có Linux engine
  Docker cục bộ cho D34. Giữ D05. Không thay đổi hợp đồng tạo nháp hay cơ sở dữ
  liệu ứng dụng.

## M03 UI-006 và M08 MOB-001 · Tiêu điểm khi lưu ngoại tuyến · 14/12/2026

D42 · modernization/thv-2.0 tại dba9011a cùng thay đổi local, Windows, Next
16.4.5, Chrome và API giả 4286. Chỉ dùng bản nháp thử nghiệm.

- UI006-FOCUS1 — Trước sửa trên D41 cổng 3311, sửa nháp khi ngoại tuyến và bấm
  Lưu thay đổi ở cuối biểu mẫu. Playwright mobile ghi viewport ratio 0 cho cảnh
  báo. Vitest xác nhận tiêu điểm ở ngoài cảnh báo.
- UI006-FOCUS2 — D42 cổng 3314. 12/12 Playwright community-post-editor.spec.ts
  trên Chrome desktop và Pixel 7 mô phỏng. Lần lưu lỗi đầu nhận tiêu điểm tại
  cảnh báo, Tab tới chuyên mục, Enter trên nút lưu khi vẫn ngoại tuyến đưa tiêu
  điểm về lỗi. Không phát yêu cầu ghi trước khi thử lại trực tuyến. Khi mất phản
  hồi đăng, nút kiểm tra trạng thái vẫn nhận tiêu điểm.
- UI006-FOCUS3 — Ở 844×390 trên /community/new, sau lỗi ban đầu, thực hiện 5
  lượt Tab từ cảnh báo rồi Enter trên nút lưu ngoại tuyến bằng Playwright. Đo
  sau mỗi lượt 900 ms. Bản chỉ focus (3312) và bản cuộn tức thời khi hiện lỗi
  (3313) đều có 2/5 lượt giữ tiêu điểm nhưng cảnh báo cuộn lên khỏi màn hình.
  Bản 3314 dùng scroll-behavior auto trong trình soạn. Mở rộng thử nghiệm cuối
  lên 10 lượt, cả 10 giữ tiêu điểm và thấy hai mép cảnh báo (y khoảng 128–182
  px). /community vẫn dùng smooth.
- MOB001-FOCUS — Ca keeps an offline edit đạt 4/4 với 320×568, 390×844, 820×1180
  và 844×390 cảm ứng mô phỏng. Sau hai lần lỗi đều thấy toàn bộ cảnh báo. Lần
  hai kiểm thêm elementFromPoint ở giữa chiều ngang cách mép trên và dưới 2 px.
- 26/26 Vitest editor và Markdown, 14/14 test root. Format root và backend, lint
  và typecheck đạt. Webpack 99/99 trang tĩnh, src lab khớp workspace. Build
  kGoMrYYTIQJfto8Dkdcea, dấu vân tay D33
  `5ff901c900fa5f1bc2e55d3e656a082abc83b1220f92d5ff5f8584af8a71729d`.
- Chưa chạy toàn bộ npm test, trình đọc màn hình, PWA, notch, IME thật hoặc
  staging. Chưa có PostgreSQL thử nghiệm D34. Không xác nhận chống trùng phía
  máy chủ D41 hoặc hiệu năng D05.

## M03 · THV2-UI-008 · Sửa tin nhắn bằng bàn phím · 14/12/2026

D43 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Chrome,
Next 16.4.5 và dữ liệu giả, API mock cổng 4286.

- UI008-EDIT1 — Trước sửa, Vitest và Chrome mobile trên D42 cổng 3314 xác nhận
  vùng sửa đã hiện nhưng chưa nhận tiêu điểm khi mở từ menu.
- UI008-EDIT2 — 32/32 Vitest membership trong 8 tệp. Kiểm tra tiêu điểm khi mở
  và sau khi lưu thành công. 14/14 test root.
- UI008-EDIT3 — Playwright community-chat-v2.spec.ts cổng 3315. 20/20 Playwright
  Chrome desktop và mobile, 8/8 lượt bổ sung ở bốn kích thước mô phỏng. Cỡ bổ
  sung 320×568, 390×844, 820×1180 và 844×390. Dùng phòng 24 tin, bật quyền sửa
  cho tin cuối. Enter mở sửa đúng văn bản, nút lưu hiển thị trọn vẹn. Tab đến
  Hủy và Enter trả về menu, giữ nguyên tin gốc. Ca khác trì hoãn phản hồi PATCH
  đến khi đã gõ nháp mới, kiểm tra nội dung cập nhật và ô soạn vẫn có tiêu điểm
  cùng nháp.
- Format root và backend, lint và typecheck đạt. Webpack 99/99 trang tĩnh. src
  lab khớp workspace. Build oUQTEWDZu88Wiounoa9f4, dấu vân tay D33
  `9ff6a1f17915a905a5efe97126deda66955750e0934600cfcd67a712a4cc62e4`.
- Chưa chạy toàn bộ npm test, IME và PWA thật, staging hay đo LCP cold D05.
  Không xác nhận nguồn thông báo thật D30 hoặc thay đổi phân quyền.

## M03 · THV2-UI-008 · Thử lại khi sửa tin cuối · 14/12/2026

D44 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Next
16.4.5, Chrome, API mock 4286 và dữ liệu tổng hợp.

- UI008-RETRYEDIT1 — D43 cổng 3315. Phòng 24 tin, dùng Enter để sửa tin cuối,
  ngắt phản hồi PATCH. Chrome mô phỏng Pixel 7 chỉ thấy 45% cảnh báo. Vitest xác
  nhận nút lưu không nhận tiêu điểm.
- UI008-RETRYEDIT2 — D44 cổng 3316. 24/24 Playwright chat trên Chrome desktop và
  mobile, 12/12 lượt bổ sung ở bốn cỡ mô phỏng. Playwright
  community-chat-v2.spec.ts kiểm hai lần lỗi liên tiếp với hai lần nhấn Enter,
  đúng hai yêu cầu cùng nội dung. Mỗi lần đều thấy trọn cảnh báo và nút lưu. Khi
  phản hồi thành công hoặc thất bại sau lúc chuyển sang soạn tin mới, nháp và
  tiêu điểm vẫn ở ô soạn. Ba ca này chạy thêm trên 320×568, 390×844, 820×1180,
  844×390.
- 32/32 Vitest membership, gồm lần đầu lỗi rồi lưu thành công. 14/14 test root.
  Format root và backend, lint và typecheck đạt. Webpack 99/99 trang tĩnh, src
  lab khớp workspace. Build oBk8K0e2UUHn1j1nXgv5s, dấu vân tay D33
  `9c0f7ecbe0cfb84b8b9ab707e86f14bb472866086a2dd32feb7cb65dd877b9c0`.
- Pytest chọn lọc đạt 45 ca, bỏ qua PostgreSQL D34 vì thiếu DB thử nghiệm, 2
  cảnh báo API cũ từ Starlette và websockets. Chạy test_community_api,
  test_community_submit_concurrency, test_membership_chat và
  test_membership_chat_api bằng pytest cục bộ. Không chạy toàn bộ npm test, IME,
  PWA thật, staging hoặc đo D05. Giữ giới hạn nguồn thông báo D30.

## M03 · THV2-UI-008 · Gỡ tin và thử lại · 14/12/2026

D45 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Chrome,
Next 16.4.5 và API giả cổng 4286. Dùng tin và tài khoản thử.

- UI008-REMOVE1 — Trước sửa trên D44 cổng 3316, ngắt yêu cầu DELETE đầu tiên.
  Chrome mobile hiện hai cảnh báo cho hai tin dù chỉ một tin có quyền gỡ. Vitest
  với lịch sử phân trang hiện bốn cảnh báo cho một lần thất bại.
- UI008-REMOVE2 — D45 cổng 3317, community-chat-v2.spec.ts. 28/28 Playwright
  chat trên Chrome desktop và mobile, 8/8 lượt bổ sung trên bốn cỡ mô phỏng. Chỉ
  tin bị tác động hiện lỗi. Enter mở lại menu, thử lần hai thành công, tin còn
  lại không bị gỡ và không còn cảnh báo. Khi ngắt phản hồi sau khi gõ nháp, ô
  soạn giữ cả tiêu điểm và nội dung. Hai ca này được kiểm thêm tại 320×568,
  390×844, 820×1180 và 844×390.
- 32/32 Vitest membership, 14/14 test root. Pytest test_membership_chat và
  test_membership_chat_api đạt 4/4, một cảnh báo websockets.legacy. Format root
  và backend, lint và typecheck đạt. Webpack 99/99 trang tĩnh, src lab khớp
  workspace. Build vTU0nfqaLc0eMUkM-uaK7, dấu vân tay D33
  `cfcbe33d5f85f17b3a741ad8a77ca96999e706058a9ff6ac15358ac5c5e02af8`.
- Chưa chạy toàn bộ npm test, PWA hoặc IME thật, staging hay đo D05. Chưa xác
  nhận nguồn thông báo thật D30.

## M03 · THV2-UI-008 · Tải lại trang tin cũ · 14/12/2026

D46 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Chrome,
Next 16.4.5 standalone, API mock 4286 và dữ liệu tổng hợp.

- UI008-HISTORY1 — Trên D45 cổng 3317, Chrome mobile gặp 503 khi tải thêm. Danh
  sách hai tin bị thay bằng lỗi toàn phòng, vẫn hiện nút tải tin cũ. Ca 403 đã
  ẩn tin. Vitest mô phỏng lỗi mạng không tìm thấy nút thử lại trang cũ.
- UI008-HISTORY2 — D46 cổng 3318. Playwright community-chat-v2.spec.ts đạt 38/38
  Chrome desktop và Pixel 7 mô phỏng. Chạy riêng nhóm older history failure đạt
  20/20 ở 320×568, 390×844, 820×1180, 844×390. Với 503, 408, 429 và ngắt kết
  nối, hai tin vẫn còn, nút thử lại giữ tiêu điểm. Enter yêu cầu đúng con trỏ
  lần hai, thêm đúng một tin và giữ nguyên nháp. Với 403, lịch sử và nút tải
  thêm đều ẩn, chỉ ghi nhận một yêu cầu có con trỏ.
- 32/32 Vitest membership, 14/14 test root, 4/4 pytest test_membership_chat và
  test_membership_chat_api với một cảnh báo. Format root và backend, lint,
  typecheck đạt. Webpack 99/99 trang tĩnh, src lab khớp workspace. Build
  eAIokj8kyRMX4JCXcPrym, dấu vân tay D33
  `fdfdce3a1052501c322516dc89201efff433eadaa427854e7040da47f4c990ca`.
- Không chạy toàn bộ npm test, PWA hoặc IME thật, staging và đo D05. Chưa xác
  nhận nguồn thông báo thật D30.

## M03 · THV2-UI-008 · Cuộn khi chờ lịch sử · 15/12/2026

D47 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Next
16.4.5, Chrome, API giả cổng 4286, tin nhắn tổng hợp.

- UI008-SCROLL1 — Playwright community-chat-v2.spec.ts, ca slow history. Phòng
  24 tin, giữ phản hồi trang cũ, cuộn tới giữa danh sách để đọc message-10 rồi
  trả thêm một tin trước danh sách. So sánh tọa độ mép trên của message-10 ngay
  trước khi trả kết quả và sau khi thấy tin cũ. D46 cổng 3318 lệch 754 px trên
  Pixel 7 mô phỏng.
- UI008-SCROLL2 — D47 cổng 3319. 40/40 Playwright Chrome desktop và mobile. Chạy
  riêng ca trên hai lần mỗi cỡ 320×568, 390×844, 820×1180 và 844×390 đạt 8/8 với
  ngưỡng lệch tối đa 1 px. Chỉ đo tình huống chèn tin khi chiều rộng màn hình
  giữ nguyên.
- 32/32 Vitest membership, 14/14 test root, 4/4 pytest test_membership_chat và
  test_membership_chat_api, một cảnh báo websockets.legacy. Format root và
  backend, lint và typecheck đạt. Webpack 99/99 trang tĩnh, src lab khớp
  workspace. Build d0idpV8y4hH78hQiVuTDL, dấu vân tay D33
  `9e6ab16640fe658500953ee60e9e187cba27841b684805f6f3f9cf0f90451d71`.
- Chưa chạy toàn bộ npm test, PWA hoặc IME thật, staging hay đo D05. Chưa xác
  nhận nguồn thông báo thật D30.

## M03 · THV2-UI-008 · Tiêu điểm sau trang cuối · 15/12/2026

D48 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Next
16.4.5, Chrome và API giả 4286 với tin nhắn tổng hợp.

- UI008-FOCUS1 — D47 cổng 3319. Sau lỗi 503, nhấn Enter thử lại và nhận trang
  cuối. Chrome mobile xác nhận vùng tin nhắn không nhận tiêu điểm. Vitest ghi
  nhận document.activeElement là body.
- UI008-FOCUS2 — D48 cổng 3320. Playwright community-chat-v2.spec.ts đạt 40/40
  trên Chrome desktop và mobile. Sau lỗi 408, 429, 503 hoặc ngắt kết nối, thử
  lại thành công đặt tiêu điểm tại vùng tin. Tab chuyển tới menu của tin cũ nhất
  trong fixture. Ca 403 vẫn ẩn lịch sử.
- UI008-FOCUS3 — Hai ca older history failure 503 và slow history đạt 8/8 trên
  320×568, 390×844, 820×1180 và 844×390. Khi phản hồi đến sau lúc người dùng
  nhập tin mới, ô soạn giữ nguyên tiêu điểm và nháp, độ lệch vị trí đọc không
  quá 1 px.
- 32/32 Vitest membership, 14/14 test root và 4/4 pytest test_membership_chat
  cùng test_membership_chat_api với một cảnh báo websockets.legacy. Format root
  và backend, lint, typecheck đạt. Webpack 99/99 trang tĩnh. src lab khớp
  workspace. Build \_GqTB4sbLm1VNa4gl563K, dấu vân tay D33
  `a0239c631cae90b8f93b342bea0a0293a9cd040874a0dd58b7d2bd1329561da3`.
- Chưa chạy toàn bộ npm test, trình đọc màn hình, IME và PWA thật, staging hay
  đo D05. Chưa xác minh nguồn thông báo D30.

## M03 · THV2-UI-006 · Tự lưu khi nhập tiếng Việt · 15/12/2026

D49 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Next
16.4.5, Chrome và API giả 4286. Chỉ dùng dữ liệu tổng hợp.

- UI006-IME1 — D48 cổng 3320. Với từng trường tiêu đề và nội dung, dùng CDP
  Input.imeSetComposition nhập “Việ”, tăng đồng hồ trang 3 giây rồi
  Input.insertText xác nhận “Việt Nam”. Chrome mobile ghi cả “Việ” và “Việt
  Nam”. Hai ca Vitest cũng thấy gọi tạo nháp trước khi xác nhận.
- UI006-IME2 — D49 cổng 3321. Playwright community-post-editor.spec.ts đạt 16/16
  Chrome desktop và Pixel 7 mô phỏng. Hai ca Vietnamese composition đạt thêm 8/8
  trên 320×568, 390×844, 820×1180 và 844×390. Mỗi trường có đúng một POST “Việt
  Nam” và một PATCH “Thành phố”, không có lần ghi trung gian “Việ” hoặc “Thà”.
- 28/28 Vitest editor và Markdown, gồm thử submit trong khi ghép chữ. 14/14 test
  root. Pytest chọn lọc trên test_community_api và
  test_community_submit_concurrency đạt 3, bỏ qua 1 do thiếu PostgreSQL D34, 2
  cảnh báo. Format root và backend, lint và typecheck đạt. Webpack 99/99 trang
  tĩnh. src lab khớp workspace. Build rgSLRtskPlipxIWPImsdE, dấu vân tay D33
  `cd91011a901edb8cb6add1b21b0f53768489ae1b01b3fe0e62a0bb9fe1af9dde`.
- CDP mô phỏng sự kiện, chưa kiểm bộ gõ hệ điều hành hoặc PWA trên thiết bị
  thật. Chưa chạy toàn bộ npm test, staging hoặc đo D05. D41 vẫn là đề xuất.

## M03 · THV2-UI-006 · Enter tìm tác phẩm liên quan · 15/12/2026

D50 · modernization/thv-2.0 tại dba9011a với thay đổi local. Windows, Chrome,
API giả 4286. Dữ liệu tổng hợp.

- Trước sửa trên bản D49 cổng 3321, Vitest và cả hai cấu hình Playwright đều
  phát hiện keydown Enter có isComposing bị hủy tại ô tìm tác phẩm.
- Sau sửa trên cổng 3322, sự kiện xác nhận “Gố” không bị hủy. Vitest kiểm không
  gọi API. Enter tiếp theo với “Gốm” chỉ gửi một truy vấn đúng từ khóa. 29/29
  Vitest editor và Markdown, 14/14 test root. Playwright
  community-post-editor.spec.ts đạt 18/18 desktop và mobile mô phỏng. Ca tìm tác
  phẩm đạt thêm 4/4 ở 320×568, 390×844, 820×1180 và 844×390.
- Format root và backend, lint và typecheck đạt. Next 16.4.5 Webpack 99/99 trang
  tĩnh, src lab khớp workspace. Build mlXaqA0tS59pRS2UKBYXe, dấu vân tay D33
  `6f8bad95a07cfea654e770e7c0dee4c9be3542bd222d7fe8656dbd86ac8e901e`.
- Sự kiện xác nhận dùng KeyboardEvent tổng hợp. Còn kiểm bộ gõ và PWA thật.
  Docker Desktop thiếu pipe Linux engine, chưa chạy D34. Không chạy toàn bộ npm
  test, staging hoặc benchmark D05. D41 chưa duyệt.

## M03 · THV2-UI-008 · Bàn phím khi gửi lại tin nhắn · 15/12/2026

D51 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Chrome,
API giả 4286, dữ liệu tổng hợp.

- Trước sửa trên D50 cổng 3322, Playwright community-chat-v2.spec.ts mô phỏng
  ngắt kết nối sau khi nhấn Tab rồi Enter. Cả desktop và mobile đều mất tiêu
  điểm ở nút thử lại. Hai ca chuyển tiêu điểm sang lịch sử đạt.
- Sau sửa trên cổng 3323, 44/44 Playwright chat đạt và 8/8 lượt bổ sung ở
  320×568, 390×844, 820×1180, 844×390. Khi lỗi, nội dung còn nguyên. Enter gửi
  lại dùng cùng clientMessageId, thành công trả tiêu điểm về ô nhập trống. Phản
  hồi lỗi muộn không kéo tiêu điểm khỏi lịch sử.
- Next 16.4.5 Webpack 99/99 trang tĩnh, mã runtime lab trùng workspace. Build
  nC7hAfK1llLKeoltwkSA\_, dấu vân tay D33
  `655bebed6d242443b9bc305a1e4b893aac880558e0c2daf9072b152553c5ef0d`. Định dạng
  root và backend, lint, typecheck đạt.
- npm test bắt đầu trước sửa, root 14/14 và Vitest 1.340/1.340. Sau sửa, 32/32
  kiểm thử hội viên và npm run test:frontend 1.340/1.340 trên 269 tệp đạt. npm
  test kết thúc với mã 0. Pytest 1.487 đạt, 4 bỏ qua, 359 cảnh báo trong
  1.613,18 giây. Ba ca cần PostgreSQL cô lập (quảng cáo, gửi bài D34 và lời mời
  nhân viên), một ca cần bật Anvil. Có cảnh báo API cũ và SQLAlchemy bỏ qua phản
  chiếu chỉ mục biểu thức. Không có PytestUnhandledThreadExceptionWarning trong
  lượt này. Chưa kết luận đã xử lý cảnh báo cũ.
- Chưa xác minh thiết bị thật, trình đọc màn hình, PWA, nguồn thông báo D30 hoặc
  staging D05.

## M03 · THV2-UI-008 · Tiêu điểm khi gỡ tin bằng bàn phím · 15/12/2026

D52 · modernization/thv-2.0 tại dba9011a với thay đổi local. Windows, Chrome,
API giả 4286, dữ liệu tổng hợp.

- D51 cổng 3323. Vitest community-chat.test.tsx thấy tiêu điểm ở document.body
  sau khi gỡ lại. Playwright community-chat-v2.spec.ts lọc removal đạt 4/6. Cả
  desktop và mobile đều mất tiêu điểm khi thử lại thành công.
- D52 cổng 3324. Playwright chat đạt 46/46, nhóm removal bổ sung đạt 12/12 ở
  320×568, 390×844, 820×1180, 844×390. Sau lỗi kết nối và thử lại bằng Enter,
  hai yêu cầu DELETE tới cùng tin, còn một tin và tiêu điểm ở vùng lịch sử. Nếu
  người dùng đã chuyển sang soạn tin, phản hồi thành công hoặc lỗi đều giữ tiêu
  điểm cùng nội dung nháp.
- 32/32 Vitest nhóm hội viên, 14/14 test root. Format root và backend, lint và
  typecheck đạt. Next 16.4.5 Webpack 99/99 trang tĩnh, src lab khớp workspace.
  Build 6cMkZKkbkJSv0FDscO4jf, dấu vân tay D33
  `97a41f6c3a8d84f7b245e06b9383e86fa2821d5c4e6730161bb6ba2311389b71`.
- Không chạy lại toàn bộ npm test sau D51. Chưa xác minh IME, PWA trên máy thật,
  trình đọc màn hình, nguồn thông báo D30 hoặc staging D05.

## M03 · THV2-UI-008 · Sao chép tin và chuyển phòng · 15/12/2026

D53 · modernization/thv-2.0 tại dba9011a với thay đổi local. Windows, Chrome,
API giả 4286, dữ liệu tổng hợp và clipboard giả.

- Trước sửa, Vitest community-chat.test.tsx tái hiện lỗi cũ hiện sau khi đổi
  phòng và sau lần sao chép thành công kế tiếp. Playwright
  community-chat-v2.spec.ts lọc keyboard copy trên D52 cổng 3324 mất tiêu điểm ở
  cả desktop và mobile.
- D53 cổng 3325. 34/34 Vitest hội viên, 14/14 test root. Playwright chat đạt
  48/48. Nhóm copy và removal đạt thêm 20/20 ở 320×568, 390×844, 820×1180,
  844×390. Enter trả tiêu điểm về nút mở menu. Lần sao chép thứ hai xóa thông
  báo thành công cũ khi đang chờ. Phản hồi lỗi giữ nguyên tiêu điểm và bản nháp
  đang viết.
- Format root và backend, lint, typecheck đạt. Next 16.4.5 Webpack 99/99 trang
  tĩnh, src lab khớp workspace. Build wrgx842gj6J_TeAFVUFss, dấu vân tay D33
  `982eb55393db606210c41231745c365acfe0aeb6047a6cd0d70472fbe178bc88`.
- Chưa kiểm quyền clipboard hệ điều hành, IME và PWA trên máy thật, nguồn thông
  báo D30 hoặc staging D05. Không chạy lại toàn bộ npm test sau D51.

## M03 · THV2-UI-008 và THV2-MOB-001 · Vùng an toàn phòng chat · 15/12/2026

D54 · modernization/thv-2.0 tại dba9011a với thay đổi local. Windows, Chrome,
API giả 4286, tin nhắn tổng hợp. Playwright community-chat-v2.spec.ts dùng CDP
Emulation.setSafeAreaInsetsOverride.

- D53 cổng 3325. Cả hai cấu hình Chrome đều lỗi ở 844×390. Desktop với mép tránh
  trái và phải 47 px, trên 24 px, dưới 21 px. Nút quay lại bắt đầu tại (16,
  8,5), ô nhập và tin cuối bắt đầu tại x = 14. Mép phải nút gửi ở x = 830 vượt
  giới hạn 797 px.
- D54 cổng 3326. 50/50 Playwright chat trên desktop và Pixel 7 mô phỏng. Ca
  changing safe areas lần lượt kiểm 844×390 như trên, 667×375 tránh 44 px bên
  trái rồi bên phải và 21 px phía dưới, 390×844 tránh 44 px trên và 34 px dưới,
  cuối cùng 320×568 không có inset. Kiểm hình chữ nhật của nút quay lại, tin
  cuối, ô nhập, nút gửi trong vùng an toàn và nội dung nháp không đổi.
- 34/34 Vitest nhóm hội viên, 14/14 test root. Format root và backend, lint và
  typecheck đạt. Next 16.4.5 Webpack 99/99 trang tĩnh, src lab khớp workspace.
  Build V1b-Bwor1LSuQEhWrYZUK, dấu vân tay D33
  `fc68eb91c9b93a665c457ef81ed85386ee1a35dfd7c30cee0a6b7ad1da6f1937`.
- Vùng tránh được giả lập. Chưa kiểm máy có phần khuyết, IME và PWA thật, nguồn
  thông báo D30 hoặc staging D05. Chưa chạy lại toàn bộ npm test sau D51.

## M03 · THV2-UI-008 và THV2-MOB-001 · Thay đổi mép dưới khi mở bàn phím · 15/12/2026

D55 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Chrome,
API giả 4286 và dữ liệu tổng hợp. Playwright community-chat-v2.spec.ts, ca
bottom safe area.

- Xoay ngang 844×390, giả lập visualViewport cao 260 px, lệch trên 36 px và hai
  cạnh tránh 47 px bằng CDP. Giữ chiều cao khung, tăng đệm dưới từ 8 lên 34 px.
  Đợi hai khung hình rồi đo scrollHeight trừ clientHeight và scrollTop.
- D54 cổng 3326. Desktop và mobile đều còn cách đáy 26 px, vượt dung sai 1 px.
- D55 cổng 3327. 52/52 Playwright chat trên desktop và Pixel 7 mô phỏng. Khoảng
  cách đáy tối đa 1 px khi theo tin cuối, mép dưới tin cuối và nút gửi trong
  giới hạn. Khi cuộn lên đọc lịch sử rồi tăng đệm lần nữa, scrollTop giữ ở 100
  px. Nội dung nháp không đổi.
- 34/34 Vitest hội viên, 14/14 test root. Format root và backend, lint và
  typecheck đạt. Next 16.4.5 Webpack 99/99 trang tĩnh, src lab khớp workspace.
  Build leioeMcceTK5fsxVNRqhh, dấu vân tay D33
  `a5da6089731a950887684b3640a327e95050e880fbb609e1aa2ec961e1fb66dc`.
- Chưa kiểm bàn phím, phần khuyết và PWA trên thiết bị thật, nguồn thông báo D30
  hoặc staging D05. Chưa chạy lại toàn bộ npm test sau D51.

## M03 · THV2-UI-006 · Hoàn tác và tự lưu sau khi ghép chữ · 15/12/2026

D56 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Chrome,
API giả 4286 và dữ liệu tổng hợp.

- Trước sửa trên D55 cổng 3327, cả desktop và mobile gửi PATCH “Tinh hoa Việ”
  khi nhấn Hoàn tác sau khi xác nhận “Tinh hoa Việt”. Ba ca Vitest tái hiện chữ
  dở trong lịch sử sau xác nhận hoặc rời ô và mất khả năng làm lại khi hủy.
- Sau sửa trên cổng 3328, Playwright community-post-editor.spec.ts đạt 20/20
  trên desktop và Pixel 7 mô phỏng. Ca undo and redo dùng CDP
  Input.imeSetComposition và Input.insertText. Sau mỗi thao tác tăng đồng hồ
  trang 3 giây. API nhận lần lượt POST “Tinh hoa Việt”, PATCH “Tinh hoa” khi
  hoàn tác và PATCH “Tinh hoa Việt” khi làm lại. Ô nhập giữ khoảng trắng cuối
  sau hoàn tác. Nhóm composition và IME confirmation đạt thêm 16/16 trên
  320×568, 390×844, 820×1180 và 844×390.
- 32/32 Vitest trình soạn và Markdown, 14/14 test root. Format root và backend,
  lint và typecheck đạt. Next 16.4.5 Webpack 99/99 trang tĩnh, src lab khớp
  workspace. Build 0wDooiNp1CF43iAZL8AQU, dấu vân tay D33
  `beba4ce992fbc1e7f866fb21fa5e163201f5130d5b86fae1406a333454a6430d`.
- Phạm vi là nút trên thanh công cụ. Chưa kiểm tổ hợp phím của hệ điều hành, bộ
  gõ thật, PWA, PostgreSQL D34 hoặc staging D05. D41 chưa duyệt. Chưa chạy lại
  toàn bộ npm test sau D51.

## M03 · THV2-UI-006 · Kiểm tra trạng thái đăng bài bằng bàn phím · 15/12/2026

D57 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Chrome,
API giả 4286, dữ liệu tổng hợp.

- D56 cổng 3328. Ngắt kết nối khi gửi bài, nhấn Enter trên nút kiểm tra rồi trả
  về DRAFT. Vitest ghi nhận tiêu điểm ở thân trang. Playwright
  community-post-editor.spec.ts lọc keyboard recovery đạt 2/4. Cả desktop và
  mobile đều mất tiêu điểm ở ca DRAFT.
- D57 cổng 3329. 24/24 Playwright trình soạn trên desktop và Pixel 7 mô phỏng.
  Nhóm keyboard recovery đạt thêm 8/8 trên 320×568, 390×844, 820×1180 và
  844×390. DRAFT đưa tiêu điểm tới thông báo trong vùng nhìn, Tab tới Chuyên
  mục. Với REJECTED, người dùng đã chuyển tới Về cộng đồng trong khi chờ nên
  tiêu điểm vẫn ở đó. Nội dung còn nguyên và sửa được. Mỗi ca chỉ có một lần
  tạo, một lần gửi và một lần đọc trạng thái trên các tuyến giả lập.
- 32/32 Vitest trình soạn và Markdown, 14/14 test root. Format root và backend,
  lint và typecheck đạt. Next 16.4.5 Webpack 99/99 trang tĩnh, src lab khớp
  workspace. Build Sp3z039o06G2mEU07fi5s, dấu vân tay D33
  `28acef423dd934674428cbbbf8a1ca616f35a4ad1a3cdcecdd3860e71419eab6`.
- Chưa kiểm trình đọc màn hình, IME và PWA trên máy thật, PostgreSQL D34 hoặc
  staging D05. Ca giả lập không chứng minh cơ chế chống trùng phía máy chủ D41.
  Chưa chạy lại toàn bộ npm test sau D51.

## M03 · THV2-UI-006 · Mở lại bản nháp sau lỗi mạng · 15/12/2026

D58 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Chrome,
API giả 4286 và dữ liệu tổng hợp.

- D57 cổng 3329. Trong community-post-editor.spec.ts, ngắt GET đầu tiên khi mở
  /community/new?postId=editor-test. Cả desktop và mobile đều thiếu nút thử lại.
  Vitest thất bại ở ca lỗi mạng, hai ca 403 và 404 giữ biểu mẫu đóng.
- D58 cổng 3330. 26/26 Playwright trình soạn trên desktop và Pixel 7 mô phỏng.
  Nhóm draft read retry và offline edit đạt thêm 8/8 trên 320×568, 390×844,
  820×1180 và 844×390. Biểu mẫu ẩn sau lỗi mạng. Enter thử lại đọc đúng nội dung
  và đặt tiêu điểm vào Chuyên mục. Hai GET tới đường dẫn bài của chủ sở hữu và
  một PATCH tới /api/v1/community/posts/editor-test sau khi sửa và lưu. Không
  POST.
- 35/35 Vitest trình soạn và Markdown, gồm lỗi mạng tiếp nối bằng 503, 403
  và 404. 14/14 test root. Format root và backend, lint và typecheck đạt. Next
  16.4.5 Webpack 99/99 trang tĩnh, src lab khớp workspace. Build
  KUx3e4LNo5zZXth6UAVu4, dấu vân tay D33
  `ac409b1afbd24b093c8877262f43177425e23b7f331feea4031bcca5a781863d`.
- Các ca giả lập kiểm hành vi giao diện. Chưa kiểm máy thật, PostgreSQL D34 hoặc
  staging D05. D41 còn chờ duyệt. Chưa chạy lại toàn bộ npm test sau D51.

## M03 · THV2-UI-006 · Thử tải lại chuyên mục · 15/12/2026

D59 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Chrome,
API giả 4286 và dữ liệu tổng hợp.

- D58 cổng 3330. Ngắt kết nối khi lấy danh sách chuyên mục. Hai cấu hình Chrome
  thiếu nút thử lại. Vitest cũng tái hiện khi đã có danh sách và đang nhập nội
  dung.
- D59 cổng 3331. Playwright community-post-editor.spec.ts đạt 30/30 trên desktop
  và Pixel 7 mô phỏng. Nhóm category retry và draft read retry đạt thêm 12/12 ở
  320×568, 390×844, 820×1180 và 844×390. Enter tải lại chuyên mục phát sinh một
  lượt đọc chuyên mục. Nếu bài đã tải thành công, tổng cộng chỉ một GET bài. Nếu
  cả hai lỗi, tiêu điểm chuyển tới nút tải lại bài và Enter mới thực hiện GET
  bài thứ hai. Cả hai ca giữ đúng tiêu đề, nội dung và chuyên mục, không gửi yêu
  cầu ghi trên các tuyến giả lập.
- 36/36 Vitest trình soạn và Markdown. Khi làm mới chuyên mục thất bại và thử
  lại thành công, ô nhập vẫn là cùng phần tử với nội dung chưa lưu. 14/14 test
  root. Format root và backend, lint và typecheck đạt. Next 16.4.5 Webpack 99/99
  trang tĩnh, src lab khớp workspace. Build ItCGLwmdvUl7V1SRakZ7W, dấu vân tay
  D33 `4c7094101da75e3e91c5b59fbab2c9be5342b2fd6a913611c5448fd5e36f8ca9`.
- Chưa kiểm IME và PWA trên máy thật, PostgreSQL D34 hoặc staging D05. D41 chưa
  duyệt. Chưa chạy lại toàn bộ npm test sau D51.

## M03 · THV2-UI-006 · Đổi từ khóa tìm tác phẩm khi soạn bài · 15/12/2026

D60 · modernization/thv-2.0 tại dba9011a với thay đổi local. Windows, Chrome,
API giả 4286 và dữ liệu tổng hợp.

- D59 cổng 3331. Sau khi đổi “Gốm” sang “Lụa”, cả desktop và mobile vẫn hiển thị
  nút chọn “Gốm Việt”. Hai ca Vitest tái hiện kết quả cũ đến muộn và nút thử lại
  còn trên màn hình sau khi xóa từ khóa.
- D60 cổng 3332. Playwright community-post-editor.spec.ts đạt 32/32 trên desktop
  và Pixel 7 mô phỏng. Nhóm changing work keywords và IME confirmation đạt thêm
  8/8 ở 320×568, 390×844, 820×1180 và 844×390. Thêm khoảng trắng hai đầu giữ kết
  quả. Đổi từ khóa ẩn kết quả cũ, chỉ hai lần Enter mới phát sinh hai truy vấn.
  Khi lưu, một POST mang relatedWorkId của tác phẩm gốm đã chọn dù đang xem kết
  quả lụa.
- 38/38 Vitest trình soạn và Markdown, 1.351/1.351 Vitest toàn frontend, 14/14
  test root. Format root và backend, lint và typecheck đạt. Next 16.4.5 Webpack
  99/99 trang tĩnh, src lab khớp workspace. Build uykQvgS-EqvpGN_Xj7_AE, dấu vân
  tay D33 `c6b534581bb343bcf54b7ed34554e4116dadcbd18e860e8f7119adb1853e0a85`.
- Vitest trên 269 tệp với 5 worker báo môi trường mô phỏng chưa hỗ trợ
  window.scrollTo và điều hướng sang tài liệu khác. Chưa kiểm IME và PWA trên
  máy thật, PostgreSQL D34 hoặc staging D05. Chưa chạy lại toàn bộ npm test sau
  D51.

## M12 · THV2-SEC-006 · Kiểm tra gói standalone · 15/12/2026

D61 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Node
24.18.0. Dùng lại build D60 uykQvgS-EqvpGN_Xj7_AE trên cổng 3332, API giả 4286.
Dấu vân tay trước khởi động theo D60. Quy trình trong
[kế hoạch kiểm thử](../quality/TEST_PLAN.md).

- Trước sửa, lệnh đọc ba thư mục phát triển ngay cả khi truyền --standalone. Sau
  sửa, test root 15/15 đạt. Fixture xác minh scope lồng nhau, cùng tên khác
  phiên bản ở cấp cha, gói ngoài lock, thiếu hoặc hỏng metadata, sai tên và
  thiếu Next. Không ghi nội dung metadata hỏng. node --check trên hai tệp mjs và
  npm run lint:root đạt.
- Lệnh mặc định trả mã 1 như D28. Gốc 3/3, frontend 35/37, contracts 1/1. next
  và eslint-config-next ở 16.4.3 thay vì 16.4.5. Không sửa cài đặt local. Dùng
  bản cô lập để kiểm trình duyệt.
- Chế độ standalone trả mã 0 ở cả .next/standalone của lab và thư mục chạy riêng
  D60, mỗi nơi 41/41 gói khớp, Next 16.4.5. Đây là tập gói khác với 41 khai báo
  trực tiếp. Playwright community-chat-v2.spec.ts và
  community-post-editor.spec.ts cùng bản chạy đạt 84/84 trên Chrome desktop và
  mobile mô phỏng.
- Không build lại frontend hoặc chạy lại toàn bộ npm test vì chỉ đổi công cụ
  Node và test root. Chưa xác nhận nội dung gói, Alpine, scanner với fixture giả
  hoặc báo cáo CI gắn digest ứng viên. Chưa đủ điều kiện phát hành.

## M12 · THV2-SEC-006 · Kiểm tra mẫu giả Gitleaks · 15/12/2026

D62 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows x64,
Gitleaks 8.30.1, SHA-256 gói tải khớp checksum công bố
`d29144deff3a68aa93ced33dddf84b7fdc26070add4aa0f4513094c8332afc4e`.

- Tái hiện lỗi thiếu cấu hình trả 1. Kiểm thử cấu trúc mới thất bại trước sửa.
  Sau sửa, [test root](../quality/TEST_PLAN.md) đạt 16/16, không bỏ qua. Dữ liệu
  sạch trả 0. google-oauth-client-secret-json và provider-credential-json-file
  đều trả 42 đúng ID. Thiếu cấu hình trả 1. stdout và stderr không chứa nguyên
  giá trị giả.
- Git Bash kiểm tra cú pháp và chạy script trong lab với Git và Docker mô phỏng.
  Hai bước đầu trả 0 thì chỉ mẫu trả 42 được chấp nhận. Mẫu trả 0, 1 hoặc 125
  đều bị từ chối. Lỗi 1 ở từng bước trước đều chặn script. Tổng 6/6 đạt. Node
  kiểm tra cú pháp và npm run lint:root đạt.
- Docker Desktop thiếu pipe dockerDesktopLinuxEngine ngay cả khi kiểm tra ngoài
  sandbox. Chưa đo thời gian CI hoặc xác minh image, lịch sử và digest ứng viên.
  Chưa xử lý hai sai lệch local D61. Không quét dữ liệu thực. Không thay runtime
  web nên giữ bằng chứng trình duyệt D61, không chạy lại build, E2E hoặc
  backend.

## M12 · THV2-SEC-006 · Đối chiếu manifest và lock · 15/12/2026

D63 · modernization/thv-2.0 tại dba9011a cùng thay đổi local, Windows.
[Quy trình kiểm](../quality/TEST_PLAN.md).

- Trước sửa, hai test giả đổi khai báo và chuyển nhóm đều nhận mã 0 thay vì 1.
  Sau sửa, npm run test:root với Gitleaks 8.30.1 đạt 16/16, gồm thiếu manifest
  và kiểm tra không ghi chuỗi khai báo sai. node --check và lint:root đạt.
- 41 khai báo khớp lock. npm run check:installed trả 1 đúng dự kiến. Gốc 3/3,
  frontend 35/37, contracts 1/1 phiên bản đã cài khớp. next và
  eslint-config-next cùng 16.4.3 so với lock 16.4.5. Giữ nguyên môi trường hiện
  có, loại bản cài lệch khỏi bằng chứng ứng viên cho cả hai gói.
- --standalone trên lab33 và bản chạy D60 cùng trả 0, mỗi nơi 41/41 gói khớp.
  Tập gói truy vết khác tập khai báo trực tiếp. Build uykQvgS-EqvpGN_Xj7_AE cổng
  3332, API giả 4286. Playwright community-profile.spec.ts đạt 6/6 trong 18,6
  giây trên Chrome desktop và mobile mô phỏng. Kiểm hồ sơ công khai, chuyển
  hướng tên cũ, chỉnh tác phẩm và bằng xác lập nổi bật độc lập.
- Chỉ thay công cụ Node và test root. Không build lại web hay chạy toàn bộ
  backend. Chưa xác minh Docker, CI theo digest, nội dung từng gói hoặc thiết bị
  thật.

## M12 · THV2-SEC-006 · Bản cài sạch Windows · 15/12/2026

D64 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Node 24.18.0, npm
11.16.0. [Quy trình](../quality/TEST_PLAN.md).

- Trước sửa, gói giả khác tên cùng phiên bản trả 0 thay vì 1. Sau sửa, npm run
  test:root với Gitleaks 8.30.1 đạt 16/16, gồm bí danh npm hợp lệ. node --check,
  lint:root và git diff --check đạt.
- Gốc và contracts cài offline. Frontend thiếu cache, cài lại trong lab với
  --prefer-offline từ npm theo lock, tắt scripts, audit và fund cả ba nơi.
  SHA-256 của sáu manifest và lock khớp nguồn. Kiểm trực tiếp trả 0 với 3/3,
  37/37 và 1/1. Workspace trả 1, vẫn giữ nguyên next và eslint-config-next
  16.4.3 thay vì 16.4.5. Dùng lab cho kiểm tra, loại workspace lệch khỏi bằng
  chứng release.
- Kiểm bổ sung một chiều từ node_modules/.package-lock.json sang lock nguồn theo
  đường dẫn. Tên và phiên bản trên đĩa cùng trường integrity giữa hai lock khớp
  4 mục gốc, 808 frontend và 1 contracts. Không băm nội dung sau giải nén hoặc
  suy ra mọi gói tùy chọn đều được cài.
- Playwright 1.62.0 từ lab chạy community-profile và public-verification trên
  D60 cổng 3332, API giả 4286. Chrome desktop và mobile mô phỏng đạt 16/16 trong
  27,3 giây, gồm chỉnh tác phẩm và bằng xác lập riêng, chia sẻ khi bị từ chối
  clipboard, giao diện sáng tối và lỗi lịch sử tra cứu.
- Không đổi runtime, không build lại web hay chạy backend. Chưa có phép đo CI
  hoặc kết quả quét gắn digest Linux. Không dùng lab thay cho ứng viên.

## M12 · THV2-SEC-006 · Đóng gói backend · 15/12/2026

D65 · modernization/thv-2.0 tại dba9011a và thay đổi local. Windows, Python
3.12.13, Hatchling 1.27.0 trong venv riêng.
[Cách kiểm](../quality/TEST_PLAN.md).

- Hai lần build từ cùng thư mục nguồn ra hai thư mục khác nhau, cùng SHA-256
  `f43f01da11999a50d5b9bc41be9fda7a39bcd0bff76cb51edc729102912e414c`. Wheel khớp
  21 yêu cầu runtime, 8 dev, Python, builder, 532 tệp nguồn và RECORD. Đây là
  khai báo trong wheel, chưa kiểm phụ thuộc bắc cầu của image.
- Kiểm thử phát hiện phiên bản đầu chấp nhận RECORD rỗng. Sau sửa, chấp nhận bản
  gốc và từ chối 9 bản thay đổi riêng lẻ gồm thiếu pin, sai yêu cầu Python, sai
  builder, RECORD rỗng, thêm test, thêm module blockchain đã loại, sửa hoặc bỏ
  app/main.py và thêm metadata khác. Ruff, mypy strict trên hai tệp mới,
  lint:root và test:root với Gitleaks 8.30.1 đạt 16/16 test root.
- Gói có app/scripts/export_qa_api_inventory.py và smoke_qa_sessions.py.
  Workflow delivery gọi công cụ xuất danh mục từ nguồn. Cả hai có điều kiện chạy
  trực tiếp. Chưa xác nhận nhu cầu mang theo trong image. Giữ nguyên cấu hình và
  kiểm lại phạm vi trước phát hành.
- Docker info vẫn thiếu pipe dockerDesktopLinuxEngine. Chưa có kết quả CI theo
  digest. Không đổi mã ứng dụng hoặc chạy lại build web, pytest ứng dụng hay
  browser. D64 là lần kiểm Chrome gần nhất, không phải bằng chứng cho wheel.

## M12 · THV2-SEC-006 · Phạm vi đóng gói lệnh QA · 15/12/2026

D66 · modernization/thv-2.0 tại dba9011a cùng thay đổi local, Windows, Python
3.12.13 và Hatchling 1.27.0 theo [quy trình](../quality/TEST_PLAN.md).

- Test mới thất bại trên D65 vì có lệnh QA. Sau khi sửa pyproject.toml, chấp
  nhận bản gốc mới và bác 11 bản sửa gồm cả hai lần thêm lại từng script. Wheel
  mới có SHA-256
  `348777e3377c22c4d8b6b580587765f0aa4a6413062f569930db5bd17bd94c5c`. So ZIP với
  D65 chỉ mất app/scripts/export_qa_api_inventory.py và
  app/scripts/smoke_qa_sessions.py. Trong các tệp chung chỉ RECORD thay đổi. 530
  tệp ứng dụng còn lại khớp checkout.
- Từ bản sao nguồn sạch trong lab, chạy lệnh xuất API như delivery. Dùng lại
  script nguồn qua runpy với app từ wheel giải nén riêng, CSV giống từng byte
  cho 638 thao tác. Cả hai module QA đều không tìm thấy trong bản giải nén.
  Import smoke từ nguồn và xác nhận main có thể gọi. Chưa chạy tạo phiên vì
  thiếu Compose cô lập. Không dùng tài khoản thực.
- Pytest test_certificate_public_api_contract.py với app từ wheel giải nén đạt
  1/1, một cảnh báo chưa phân loại. Ruff format, Ruff check và mypy strict trên
  hai tệp kiểm wheel đạt. lint:root và test:root với Gitleaks đạt 16/16. Không
  chạy toàn bộ pytest hoặc browser vì chỉ đổi phạm vi wheel và kiểm thử. D64 là
  bằng chứng trình duyệt gần nhất. Còn image Linux và CI đúng digest.

## M12 · THV2-SEC-006 · Phụ thuộc bắc cầu và khởi động wheel · 15/12/2026

D67 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Python
3.12.13, packaging 26.3. [Cách chạy](../quality/TEST_PLAN.md).

- Đối chiếu SHA-256 với D66 trước khi giải nén. Pytest hợp đồng công khai 1/1
  với một DeprecationWarning. Chạy import web3 với cảnh báo này thành lỗi trong
  tiến trình riêng xác định legacy_websocket.py dòng 24 nạp
  websockets.legacy.client. Websockets 15.0.1 thỏa Web3 7.16.0 (>=10 và <16) và
  uvicorn[standard] 0.52.0 (>=13). Giữ cảnh báo theo D67.
- tests/test_backend_dependencies.py đạt 2/2. Kiểm 112 gói runtime và 126 gói
  gồm dev trong cùng venv. Fixture kiểm chu trình, nhiều ràng buộc trên cùng
  gói, extra kích hoạt muộn, marker không áp dụng, trùng tên, thiếu gói và
  extra. Ruff và mypy strict đạt trên tệp mới.
- Playwright với Chrome thật gọi Uvicorn loopback từ wheel D66 giải nén trong
  thư mục tạm, cấu hình local và probe Redis, Anvil giả. GET /health và /ready
  trả 200, trạng thái ok và ready, request_id khớp X-Request-ID. GET
  /openapi.json trả 200, 548 đường dẫn, có /api/v1/certificates. Số đường dẫn
  khác số thao tác vì một đường dẫn có thể có nhiều phương thức. Đã đóng trình
  duyệt và máy chủ thử nghiệm.
- Docker info vẫn thiếu pipe dockerDesktopLinuxEngine. Chưa chạy Compose, kiểm
  tra phiên, Linux hoặc CI theo digest. Chỉ thêm test và tài liệu, không build
  lại frontend hoặc chạy lại toàn bộ bộ test ứng dụng.

## M12 · THV2-SEC-006 · Đối chiếu Trivy với manifest · 15/12/2026

D68 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Node.
[Quy trình](../quality/TEST_PLAN.md). Đối chiếu cấu trúc
[báo cáo Trivy 0.68.2](https://github.com/aquasecurity/trivy/blob/v0.68.2/pkg/types/report.go)
với phiên bản trong delivery.yml.

- Fixture phân biệt scan theo tag với scan có tham chiếu digest. Tái hiện trường
  hợp báo cáo ghi RepoDigests khác vẫn được nhận trước khi bổ sung kiểm tra. Sau
  sửa đã từ chối. Kiểm thêm thay đổi một byte manifest, tag thay digest, nhầm
  repo, ImageID, kiến trúc, index, JSON lỗi, thiếu nhóm quét, lỗi cấu trúc, mức
  HIGH, CRITICAL và secret mức LOW. Chuỗi đánh dấu giả không xuất hiện trong
  stdout hoặc stderr.
- node --test với tests/repository-structure.test.mjs và
  tests/image-report.test.mjs đạt 17/17, có Gitleaks 8.30.1. node --check cả hai
  tệp mới và lint:root đạt.
- Docker info vẫn thiếu pipe dockerDesktopLinuxEngine. Không chạy Trivy thật,
  không có SHA ứng viên sạch hoặc báo cáo gắn digest, chưa đo thời gian CI. Chưa
  kiểm chứng khả năng tương thích với JSON thực. Không đổi runtime, không chạy
  lại build, pytest hoặc trình duyệt. D67 là lần kiểm Chrome gần nhất.

## M12 · THV2-SEC-006 · Thu thập ID image trong Delivery · 15/12/2026

D69 · modernization/thv-2.0 tại dba9011a với thay đổi local. Windows, Git Bash
và Node. [Quy trình](../quality/TEST_PLAN.md).

- Trước sửa test CLI mới thất bại. Sau sửa 18/18 test repository-structure và
  image-report với Gitleaks 8.30.1. Deployment-config đạt 19/19 sau bổ sung kiểm
  workflow. node --check, lint:root và Prettier workflow đạt.
- Đọc YAML, kiểm bash -n trên bước build. Chạy đoạn quét đến hết bước publish
  với Docker giả trong thư mục tạm. PR quét hai image, không push. Push hợp lệ
  tạo hai bản config-only. Scanner thứ hai xuất JSON hợp lệ nhưng trả 7 thì dừng
  trước push. ID sai sau push trả 1. Cả 4 tình huống đạt. Dữ liệu đánh dấu không
  xuất hiện trong tệp tạm hoặc đầu ra CLI kiểm thử.
- Docker info vẫn thiếu pipe dockerDesktopLinuxEngine. Chưa kiểm Trivy thật,
  RepoDigests thực, upload artifact hoặc thời gian CI. Không có image nào được
  đẩy trong lab. Chưa có SHA ứng viên sạch và báo cáo quét theo digest. Không
  thay runtime hoặc UI, giữ bằng chứng trình duyệt D67. Chưa chạy build web hay
  pytest ứng dụng trong phiên này.

## M12 · THV2-SEC-006 · Quét secret độc lập · 15/12/2026

D70 · modernization/thv-2.0 tại dba9011a cùng thay đổi local. Windows, Git Bash,
Node. [Quy trình](../quality/TEST_PLAN.md).

- Test cấu hình mới thất bại trước sửa vì chỉ có một lệnh quét. Sau sửa
  repository-structure, deployment-config và image-report đạt 37/37 với Gitleaks
  8.30.1. lint:root đạt.
- Đọc YAML, bash -n và mô phỏng đoạn quét đến hết publish. 7/7 đạt gồm PR, push
  thành công, lỗi scanner vuln, sai ID sau push, secret ở backend, secret ở
  frontend và lỗi công cụ secret. Giả lập phát hiện LOW trả 1, lỗi công cụ
  trả 7. Các trường hợp lỗi quét đều không gọi push. Chuỗi đánh dấu giả không
  xuất hiện trong log hay tệp kết quả.
- Dùng mẫu
  [Alpine](https://github.com/aquasecurity/trivy/blob/v0.68.2/integration/testdata/alpine-39-high-critical.json.golden)
  và
  [BusyBox](https://github.com/aquasecurity/trivy/blob/v0.68.2/integration/testdata/busybox-with-lockfile.json.golden)
  để ghép hai nhóm Results, đặt tag giả. CLI D69 từ chối khi còn cảnh báo và
  chấp nhận sau khi bỏ trường Vulnerabilities trong mẫu đối chứng. Đây là kiểm
  tra định dạng, không phải kết quả quét image thật.
- Docker info thiếu pipe dockerDesktopLinuxEngine. API GitHub trả 404 cho
  release v0.68.2 khi tìm binary riêng. Chưa chạy Trivy, CI hoặc đo thời gian
  thực. Không thay runtime, không chạy lại trình duyệt, build web hoặc pytest.
  D67 là bằng chứng Chrome gần nhất.

## M03 · THV2-UI-006 và M12 · THV2-SEC-006 · 16/12/2026

D71 · modernization/thv-2.0 tại dba9011a với thay đổi local. Windows, Python
3.12.13. [Quy trình](../quality/TEST_PLAN.md).

- Dùng PostgreSQL 17.6 Windows tạm từ Maven Central, io.zonky.test.postgres
  embedded-postgres-binaries-windows-amd64 17.6.0. SHA-256 của gói khớp checksum
  công bố `c91d39b6db91cf8811e3b20d941e74a0396e277360873821daab47cdb4c1282c`.
  Loopback, cổng động, SCRAM và dữ liệu giả. Tách stdout của pg_ctl trên Windows
  để tiến trình máy chủ không giữ pipe. Đã dừng và dọn cluster.
- Trước sửa, SQLite đạt nhưng PostgreSQL báo UndefinedObjectError với citext
  ngay cả khi public đã có extension. Sau sửa search_path và cô lập bảng, tái
  hiện DuplicateTableError với post_user. Sau đồng bộ tên ORM, 2/2 đạt trên
  SQLite và PostgreSQL có bảng public.users đối chứng. Bảng này giữ nguyên. Ca
  PostgreSQL tiếp tục đạt riêng trên DB trống và sau khi áp dụng Alembic head
  với 212 bảng public. Không còn schema thử nghiệm. Không ghi người dùng vào
  public.users và không để lại citext trên DB trống.
- Trong mỗi ca PostgreSQL, cả hai PID đều bị chặn trước khi nhả khóa. Kết quả
  một published, một conflict, đúng một log, một event, trạng thái cuối
  PUBLISHED. Pytest API cộng đồng và hợp đồng công khai đạt 41/41, hai cảnh báo
  API cũ từ Starlette và websockets. Ruff check backend đạt, 1106 tệp đúng định
  dạng, mypy backend đạt 531 tệp.
- Chrome với Playwright từ lab D64 chạy 10/10 ca trên desktop và mobile mô
  phỏng, bản D60, API giả. Bao gồm hai tab, mất phản hồi đăng và đổi tài khoản.
  Kiểm trình duyệt và PostgreSQL tách biệt. Chưa đo thiết bị thật hay xác minh
  tạo lại khi chưa nhận ID nháp.
- Hatchling build lại wheel, SHA-256
  `d0207b646039582c195c21298db500871241f575035a543f96b85b3ff5821857`. Chấp nhận
  gói và từ chối 11 bản sửa. Docker info vẫn thiếu pipe
  dockerDesktopLinuxEngine, chưa có báo cáo CI hoặc image Linux đúng digest.

## M12 · THV2-SEC-006 và THV2-SEC-005 · D72 · 16/12/2026

- Nguồn local dba9011a kèm thay đổi chưa commit. Mã kiểm tra tập nguồn lab trước
  D73 là `699576bfc8a649318fd3705dd3f19c774aa7c29d9873ed657e44cc31d7f0896b`,
  không phải SHA phát hành. Docker Desktop 29.6.2 linux/amd64, Buildx --load,
  Dockerfile của repo, cấu hình giả. Không đẩy image.
- SEC-006-72A. Cache hit apk upgrade của backend. Trivy 0.68.2 HIGH/CRITICAL trả
  1 với 29 HIGH thuộc 24 mã, 0 CRITICAL. Xử lý toàn bộ bằng làm mới stage
  runtime. busybox, busybox-binsh, ssl_client lên 1.37.0-r32, krb5-libs
  1.22.4-r0, libcrypto3 và libssl3 3.5.10-r0, musl và musl-utils 1.2.6-r3,
  sqlite-libs 3.54.1-r0, zlib 1.4-r0. Frontend runner cũng chạy lại apk. Không
  có ngoại lệ. Trivy secret không lọc mức, cả hai ban đầu trả 0.
- SEC-006-72B. Cùng cache DB Trivy, --offline-scan --skip-db-update, nguồn
  Docker, hai lượt secret và vuln HIGH,CRITICAL trả 0, không có phát hiện. D69
  --summary nhận cả hai tag lab 40 ký tự giả, ID khớp docker inspect. Backend
  `sha256:f1624caec2057e9985f313472691d3bb6a25a12bce3b878771ddf98b7f1e3d38`
  159620012 byte, quét 5,78 và 5,42 giây. Frontend trước D73
  `sha256:164f8dee9fc25260498b3f32ec78418b1f5e3fc474dd13f1a796c8454ee09785`
  160993171 byte, 4,78 và 4,50 giây. ID Docker local, chưa có digest registry.
  Test Delivery mới đỏ trước sửa, xanh sau sửa. Node test repository-structure,
  image-report, deployment-config với Gitleaks 8.30.1 đạt 38/38, lint:root đạt.
- QA-72. Compose thv72 loopback riêng. PostgreSQL 17.6 tạm ở Alembic
  0182_sqlite_username_index, Redis 8.4, Firebase Auth Emulator cns-local,
  Mailpit, Anvil chain 31337 không tài khoản, API, frontend, Nginx. Khắc phục
  500 do rewrite localhost trong container bằng proxy /api local và chuẩn hóa
  Base64 hai khóa giả trong lab. /ready từ 503 về 200 sau khi bật Anvil. Trang
  chủ, Mailpit, Firebase trả 200, chain ID đúng. Chạy smoke_qa_sessions trên bản
  sao lab, khách 401, hai phiên viewer và một applicant, đăng xuất một phiên
  không ảnh hưởng phiên còn lại. Không gửi thư hoặc giao dịch thật.
- SEC-005-72. GET /api/v1/public/works trên danh mục lab, HTTP keep-alive tuần
  tự. Mỗi nhóm bỏ một lượt làm nóng rồi lấy 20 lượt, p95 là mẫu thứ 19 sau sắp
  xếp. Thứ tự newest, popular, featured, other. API trực tiếp p95 lần lượt 10,12
  / 9,65 / 14,06 / 6,24 ms. Qua Nginx 11,60 / 7,45 / 13,71 / 5,35 ms. Ba nhóm
  đầu luôn 200, nhóm cuối luôn 422. Không so hai đường thành mức cải thiện. Chưa
  có p95 staging, chưa duyệt policy HTML.
- QA-72-Browser. Chrome Playwright giới hạn loopback, 320, 390, 768, 1440 px,
  cao 900. /, /works, /community, /guide, /process, /search, /install đều 200,
  không tràn hoặc pageerror, API quan sát được đều 200, /auth/me khách 401. Phát
  hiện hai main ở /install và khi kiểm thêm trang đề cử không tồn tại. Không coi
  smoke này là kiểm thử PWA thật hoặc đủ mọi vai trò.

## M08 · THV2-MOB-001 và M12 THV2-SEC-006 · D73 · 16/12/2026

- Nguồn dba9011a và thay đổi local D72. Cùng tham số lab, cập nhật hai page
  install, works/[slug]/not-found, globals.css và shells.test.tsx trong bản sao
  frontend. Không sửa layout chung hoặc logic nghiệp vụ.
- MOB-001-73A. npm run test:frontend với shells.test.tsx, install-page.test.tsx
  và theme.test.ts. Hai ca mới lỗi do tìm thấy nhiều main trước sửa. Sau sửa
  78/78 đạt, bao gồm main-content duy nhất, liên kết bỏ qua và h1 trong main.
  npm run typecheck, npm run lint và npm run format:check đạt. Build frontend
  Next trong Docker sinh 99/99 trang tĩnh. Không chạy toàn bộ npm test.
- MOB-001-73B. Chrome Playwright local trên 320×640, 390×844, 768×1024, 844×390
  và 1440×900. /install từ hai main về một ở cả năm cỡ. Vị trí và kích thước h1,
  nút và liên kết không đổi sau khi font tải. Chuyển động editorial-page-enter
  còn hoạt động và tắt khi bật reduced motion. Đề cử không tồn tại từ hai main ở
  390 về một trên cả năm cỡ. Cả hai trang không tràn ngang, tâm nút cài đặt và
  liên kết /verify không bị che sau focus và cuộn vào khung nhìn. Không xác minh
  bằng thật.
- MOB-001-73C. E2E_EXTERNAL_SERVERS=1, E2E_APPLICATION_PORT=3000, npm run
  test:e2e -- e2e/pwa-install.spec.ts chạy 2/2 trên Chrome desktop và Pixel 7 mô
  phỏng, có kiểm manifest và đăng ký service worker. Chưa thử cài đặt trên máy
  thật, notch và zoom hệ thống. Đã để mở /, /works, /community và /install ở
  localhost cổng 3000 trong ngữ cảnh trình duyệt riêng.
- SEC-006-73. Image frontend đang chạy thay bản D72, Docker ID
  `sha256:e620c2cb8fffc32ffc33ba3c8b8fa43cccb94846136d1eeb3561b2a8674688df`,
  160993282 byte. Trivy D72 qua Docker, secret 6,11 giây và vuln HIGH,CRITICAL
  5,17 giây đều trả 0, D69 --summary đạt. Backend giữ bản D72. Không có bằng
  chứng CI, SHA phát hành, số đo staging hay phê duyệt release.
- Bàn giao local. Compose project thv72 chạy riêng, chỉ bind loopback. Khi cần
  xem trạng thái trên chính máy lab, từ thư mục .tmp/thv04/qa72 chạy
  `docker compose --env-file lab.env -p thv72 ps`. Cấu hình và dữ liệu thử không
  vào Git. PostgreSQL dùng tmpfs, dừng container sẽ mất dữ liệu thử. Không dùng
  cấu hình này cho staging hay production.

## M02 · THV2-UI-001 và M12 THV2-SEC-006 · D74 · 16/12/2026

- Nguồn modernization/thv-2.0 tại dba9011a và working tree, không phải bản phát
  hành. So với D73 trong lab thv72, API và DB thử giữ nguyên. Xem
  [HomeDiscovery](../../../frontend/src/components/public/home-discovery.tsx),
  [CSS](../../../frontend/src/components/public/home-discovery.module.css) và
  [kiểm thử](../../../frontend/e2e/home-editorial.spec.ts).
- UI-001-74A. Trước sửa, 3 ca đỏ do h1 cũ và hai form trong phần giới thiệu. Sau
  sửa, npm run test:frontend chọn home-page, theme, featured-assets, shells và
  install-page đạt 86/86. Kiểm guest, preview không mở nộp hồ sơ, USER, tìm kiếm
  và thứ tự thông tin thành lập. Build đầu báo TS2532 trong test, sửa truy cập
  NodeList. Next 16.4.5 build Docker linux/amd64 đạt 99/99 trang tĩnh. npm run
  lint, format:check và typecheck đạt. Không chạy toàn bộ npm test.
- UI-001-74B. E2E_EXTERNAL_SERVERS=1, E2E_APPLICATION_PORT=3000, chạy node
  e2e/run-e2e.mjs tại frontend với home-editorial, public-shell-layout,
  applicant-task-overview và home-hero-contrast, chọn ca trang chủ, PDF và ảnh.
  Chrome desktop và Pixel 7 mô phỏng đạt 21, bỏ qua 5 theo project. Kiểm sáng,
  tối, 320–1440 px, Axe, thứ tự lưới, CTA, quay lại, PDF, retry và focus. Một ca
  đo vùng chạm 43,99998 px lúc đầu. Đã nâng lên 46 px và giữ ngưỡng 44 px. Ba
  liên kết dệt, gốm và áo dài đều mở đúng query trong /works và quay lại được.
  Cả hai tab Chrome đều có h1 mới và ba ảnh trên /.
- Lượt đầu npm lồng làm mất bộ lọc và chạy nhầm ca applicant cần máy chủ giả. Đã
  dừng lượt này. Chạy riêng applicant sees older và preview public home với
  mock-auth-server, Next dev ở loopback. Đạt 2/2 sau khi đóng tiến trình dev còn
  giữ cổng sau test. Không dùng kết quả mock để xác nhận quyền thật.
- UI-001-74C. Chrome Playwright, sáng, DPR 1, không throttle, context mới, chặn
  bên ngoài và service worker, đọc PerformanceObserver và Resource Timing sau
  load, font ready và 1,5 giây. Đơn vị KiB từ transferSize của tài nguyên, không
  tính HTML. Lần đầu D74 ở 390 có CLS 0,0995 do font dự phòng làm tiêu đề xuống
  dòng. Sau sửa, ca chặn font ở 320, 390, 430 đều vừa một dòng. Qua gateway
  3000, trung vị ba lượt trước/sau cho LCP 390 tăng 300 → 360 ms, 1440 tăng 284
  → 328 ms. Máy có tải nền khác nhau. Đo bổ sung xen kẽ D73 và D74 trên hai
  container độc lập, cùng máy và cấu hình, bỏ một lượt làm nóng mỗi bản mỗi cỡ,
  trung vị 5 lượt mỗi ô như bảng. Chưa chứng minh cải thiện LCP trên staging.
  INP và field p75 chưa đo.

| Viewport | Bản | LCP ms | CLS    | Ảnh KiB | JS KiB | Tổng KiB | API đầu trang |
| -------- | --- | ------ | ------ | ------- | ------ | -------- | ------------- |
| 390×844  | D73 | 296    | 0,0256 | 200     | 283    | 778      | 0             |
| 390×844  | D74 | 288    | 0      | 161     | 283    | 737      | 0             |
| 1440×900 | D73 | 272    | 0,0341 | 346     | 283    | 929      | 0             |
| 1440×900 | D74 | 256    | 0,0042 | 297     | 283    | 881      | 0             |

- Ảnh local không đưa vào Git. Xem .tmp/thv04/qa72/before74-390.png,
  after74-390.png, before74-1440.png và after74-1440.png trên máy lab. Đối chiếu
  D04, giữ header ứng dụng và các lối theo phiên. Review diff không thay API,
  xác thực, truy vấn FeaturedAssets, cache hoặc thanh toán.
- SEC-006-74. Frontend đang chạy Docker ID
  `sha256:ee0a590d38a134bdb102887a33f6dd85cbebb02710339a7276348a2146f51f46`,
  161330964 byte. Trivy 0.68.2 local theo D72 trả 0 cho secret (8,99 giây) và
  vuln HIGH,CRITICAL (6,81 giây), --summary đạt. Chưa có digest registry. Chờ
  đối chiếu CI, SEC-002, D05, reviewer và thiết bị thật. Không deploy.

## M02 · THV2-UI-001 và M12 THV2-SEC-006 · D75 · 16/12/2026

- Nền dba9011a và working tree D74, lab thv72. Trước sửa, Vitest nhận hai ảnh
  trong liên kết đầu trang. Chrome xác nhận khung dưới rộng 64 cao 80 làm cắt
  ảnh vuông. Sau sửa, header công khai có một ảnh chữ vàng, liên kết về / và
  logo chân trang giữ nguyên. Không sửa ảnh gốc hoặc phân quyền.
- Vitest brand-mark, shells, home-page và theme đạt 88/88. Playwright chọn
  public-shell-layout và home-editorial trên Chrome desktop và Pixel 7 mô phỏng,
  7 đạt, 3 bỏ qua theo project. Kiểm thêm sáng/tối ở 320, 360, 390, 430, 680,
  736, 767, 768, 1024 và 1440 px, DPR 2,5. Cả 20 tổ hợp khớp vị trí và kích
  thước ảnh với khung, chữ không tràn. 390 px đạt 64×64, 1440 px đạt 80×80. Ảnh
  ngoài Git trong .tmp/thv04/qa72 gồm before75.png, after75-dark.png và
  after75-light.png. Chưa thử máy thật.
- Typecheck, lint, format:check và build Next Docker 99/99 trang tĩnh đạt.
  Frontend local
  `sha256:813c9c6be1f2124fc1d8ee633bd03fb0770288a7b63c4383d0dadacf03bcaefd`.
  Trivy secret và HIGH,CRITICAL trả 0, --summary đạt. Không có CI đúng digest,
  chưa deploy.

## M02 · THV2-UI-001 và THV2-SEC-006 · D76 · 16/12/2026

- dba9011a và working tree D75, lab thv72. Ca heritage logo fits trong
  public-shell-layout.spec.ts đo tâm lệch 112 px trên màn hình 320 px trước sửa.
  Sau sửa, Playwright đạt ở cả 7 chiều rộng. Chrome DPR 2,5 kiểm lại 10 chiều
  rộng D75 ở sáng và tối. 20/20 có tâm lệch dưới 1 px, ảnh khớp khung vuông. Ảnh
  local .tmp/thv04/qa72/after76-dark.png và after76-light.png.
- Đo khung và ảnh trong cùng lần đọc bố cục để tránh sai lệch dọc 0,53 px khi
  đổi viewport giữa hai lệnh. Ca hồi quy đạt 2/2 lượt sau điều chỉnh. Next build
  Docker 99/99, typecheck, lint và format:check đạt. Trivy local secret và
  HIGH,CRITICAL trả 0 với frontend
  `sha256:6228ec397afd852229d7993428ff10836fd5459e81033be4843e85ba9d0062f9`.
  Chưa thử thiết bị thật, chưa có digest từ CI, không deploy.

## M02 · THV2-UI-002 và THV2-SEC-006 · D77 · 16/12/2026

- Nguồn modernization/thv-2.0 tại dba9011a cùng working tree D76. Route /works
  thật trên thv72 dùng dữ liệu công khai của lab (0 đề cử). Fixture Playwright
  chạy riêng trên Next dev và mock, không đưa dữ liệu mẫu vào app.
- Đối chiếu D04 và pilot. Tìm kiếm trên mục nổi bật, gỡ từng bộ lọc về trang
  đầu, giữ sắp xếp. Thư viện rỗng, kết quả rỗng và trang ngoài phạm vi có hướng
  dẫn riêng. Hộp lọc hẹp dùng ngày xếp dọc. Bìa mặc định không bị nhãn danh mục
  che tên thương hiệu. Đưa năm lịch sử vào hàng thông tin của PublicWorkCard
  dùng chung. Không sửa API, cache, vai trò hay cách chọn tác phẩm nổi bật.
- Vitest qua npm run test:frontend -- src/components/public
  src/components/search đạt 91/91 trong 19 tệp. Trước sửa, hai ca lọc và rỗng
  thất bại, hai kiểm tra thẻ phát hiện lặp danh mục và nhãn lịch sử nằm trên
  bìa.
- Playwright e2e/catalog-return.spec.ts trên desktop-chrome và mobile-chrome. 13
  tác phẩm giả cho từ khóa video, 12 ở trang đầu. Chuyển sang trang 2, mở chi
  tiết, Back, kiểm URL, trường lọc, thứ tự, focus, tọa độ và xóa lọc. Kiểm tra
  thêm cùng một tác phẩm ở hai vùng bằng Enter và click. Phép đo cũ có lúc lệch
  17–31 px do cuộn trước khi kích hoạt liên kết. Đo tại thời điểm mở trên khung
  article để bỏ ảnh hưởng của hiệu ứng hover. Giữ ngưỡng dưới 4 px. Hai vòng
  cuối với --trace=off đạt 12/12. Khi ghi trace đạt 11/12, lượt desktop đầu chờ
  quá 45 s vì chưa thấy lựa chọn brand. Trace chưa có request API, chưa kết luận
  nguyên nhân. Chạy riêng ca lọc desktop với --trace=on đạt 1/1 trong 5,6 s.
- Chrome kiểm 10 chiều rộng từ 320 tới 1660 px ở sáng và tối, 20/20 không tràn
  ngang, các nút lọc và trường tìm kiếm cao ít nhất 44 px. Escape trả focus về
  nút Bộ lọc. Axe trên .public-library-page ở 390 và 1440 px cho hai giao diện
  không báo vi phạm. Với service worker local đã kích hoạt, tìm kiếm rồi gỡ từ
  khóa vẫn giữ sort, Back khôi phục từ khóa. Chưa thử PWA cài đặt trên thiết bị
  thật hoặc thu hồi nội dung ngoại tuyến.
- Với fixture 12 thẻ, Chrome kiểm 320, 390, 768, 1024 và 1440 px không tràn
  ngang, đã mở trang 2. Ảnh cục bộ không đưa vào Git tại .tmp/thv04/qa72/ gồm
  filled77d-390.png, works77-320-dark.png và filters77c-light.png.
- Chrome local, URL /works không lọc, nền sáng, tắt service worker, không giới
  hạn mạng, ba context mới cho mỗi cỡ ở D76 và D77. Trung vị LCP ở 390×844 từ
  160 lên 204 ms, CLS 0,0001 lên 0,001 và tài nguyên 602 lên 604 KiB. Ở 1440×900
  LCP 208 xuống 184 ms, CLS 0,0002 lên 0,0023, tài nguyên 549 lên 552 KiB. Mỗi
  cỡ thêm 1 KiB JS, vẫn 2 request API. Tổng transferSize tài nguyên không gồm
  HTML. Bố cục chữ, bộ lọc và CSS đã đổi. Mẫu nhỏ và thư viện rỗng, chưa cô lập
  nguyên nhân tăng LCP mobile hay đo INP. Cần đo lại với bộ ảnh và dữ liệu đại
  diện.
- npm run typecheck, lint, format:check, build Next.js Docker 99/99 đạt. ESLint
  và tsc kiểm thêm sau chỉnh sửa cuối trong test trình duyệt. Image frontend
  local
  `sha256:6d3c7be5822e81571d060feea98e518e8026afc791d4f3d33842c43fc0ddb10e`.
  Trivy local secret 8,61 s và HIGH,CRITICAL 5,92 s đều trả 0. Chưa xác minh SHA
  production, digest CI hay thiết bị thật. SEC-002 và D05 vẫn mở. Không deploy.

## M02 · THV2-UI-002, THV2-SEC-002 và THV2-SEC-006 · D78 · 16/12/2026

- Baseline dba9011a, modernization/thv-2.0 cùng working tree D77. Lab thv72 và
  máy chủ Playwright tách biệt. Chỉ mock cho truy vấn video, 13 tác phẩm trên
  hai trang dùng chung một ảnh WebP công khai có sẵn. Không đưa mẫu vào giao
  diện chạy thật.
- Hai ca Vitest trước sửa tái hiện danh sách cũ và thiếu thông báo khi lỗi. Sau
  sửa chạy test:frontend trên src/components/public và src/components/search đạt
  94/94 trong 19 tệp. Có ca kiểm cả vùng nổi bật, danh sách, lỗi trả về và
  onlineManager tạm dừng rồi nối lại. Không lưu thêm nội dung tác phẩm.
- Playwright e2e/catalog-return.spec.ts desktop-chrome và mobile-chrome
  --trace=off đạt 10/10. Đợi phản hồi giả khi Back, kiểm danh sách cũ không hiển
  thị, bỏ tác phẩm cuối, focus về kết quả, giữ query ở liên kết về trang đầu.
  Kiểm Enter, chuột, thẻ trùng và ảnh trên hai trang. Lượt chuẩn bị desktop từng
  timeout chờ danh mục, chưa xác định nguyên nhân.
- Chrome trên Next dev, cùng /works?query=video&page=2, mỗi cỡ 3 context mới,
  tắt service worker. Từ lệnh Back đến focus thẻ, 390×844 trước 486/69/62 ms,
  sau 117/110/108 ms. 1440×844 trước 64/58/68 ms, sau 121/120/116 ms. Trung vị
  tăng 41 và 56 ms. Có thêm 1 GET danh sách cho luồng lọc. Đây là phép đo local
  có chờ mạng và render, chưa có p95 staging.
- Chrome kiểm nguồn ảnh bằng currentSrc trên 320, 390, 680, 768, 1024, 1280,
  1440 px, cả lưới và kết quả đơn. Trước sửa hai kiểm thử sai kích thước. Với
  DPR 1,5, ảnh lưới ở 680 px đổi tham số coverWidth từ 640 lên 1280 cho khung
  637 px, 1024 px từ 960 xuống 640, 1280 px từ 1280 xuống 960. Ở 768 px DPR 2,
  ảnh đơn 448 px tăng từ 960 lên 1280 vì các mốc srcset. Mock trả cùng một file,
  không suy ra số byte tiết kiệm hay độ nét của ảnh thực.
- Typecheck, lint, format:check, build Next Docker 99/99 đạt. Chrome lab 20/20
  tổ hợp sáng và tối không tràn ngang, Escape trả focus về nút lọc. Axe trên
  .public-library-page ở 390 và 1440 px cho hai giao diện không báo vi phạm.
  Chrome DevTools kiểm lại URL có query và page trên lab khi service worker đang
  kiểm soát trang.
- Image frontend local
  `sha256:e8d5974b86e684aae9bc34adde7331a0ebdceeabb7d59fb6d4874f299e6957c0`.
  Trivy local secret 6,30 s và HIGH,CRITICAL 5,70 s đều trả 0. Chờ CI đúng
  digest. Kiểm thử trả về danh sách mới từ API giả chưa chứng minh thu hồi thực
  tế tại Redis, SSR, media, BFCache hay PWA offline. Chưa chạy toàn bộ suite,
  chưa truy cập staging hoặc production và không deploy.

## M02 · THV2-UI-002, THV2-SEC-002 và THV2-SEC-006 · D79 · 16/12/2026

- Baseline dba9011a, modernization/thv-2.0 và working tree D78. Thay đổi
  PublicLibrary, kiểm thử thành phần và e2e/catalog-return.spec.ts. Không sửa
  API, quyền hay luồng nghiệp vụ. Lượt D78 trước đó có 94 ca Vitest, 10 ca
  Playwright. D79 bổ sung 2 ca thành phần và 3 luồng trên mỗi loại màn hình.
- Trước sửa, bấm ô tìm kiếm đưa focus tới tiêu đề và Back lần hai không nhận kết
  quả mới. Hai thẻ cũ vẫn hiện khi mô phỏng đóng băng trang. Lúc thử tải lại
  toàn trang, React còn báo HTML không khớp do hiện thanh chờ quá sớm. Thêm kiểm
  tra pageerror để bắt lỗi này dù kết quả cuối đã đúng.
- Sau sửa, test:frontend trên src/components/public và src/components/search đạt
  96/96 trong 19 tệp. Playwright desktop-chrome và mobile-chrome, một worker,
  --trace=off đạt 16/16 trên Next dev với mock D78. Lần Back đầu còn tác phẩm,
  sau Forward và Back lần hai API giả trả trang trống. Hai lần có đúng hai lượt
  kiểm danh sách. Thử điều hướng qua /offline rồi Back không bấm thẻ. Mô phỏng
  pagehide và pageshow với persisted=true cùng context offline, không hiện thẻ
  cũ và chỉ đọc lại một lần khi nối mạng.
- Chrome lab localhost:3000 có service worker. Bỏ cờ tắt BFCache mặc định của
  Playwright. Trình duyệt báo response-cache-control-no-store, pageshow có
  persisted=false. Trên /works?query=video → /offline → Back, số GET danh sách
  phía trình duyệt từ 0 lên 1, giữ từ khóa và không có pageerror. Kiểm 20/20 tổ
  hợp sáng tối 320–1660 px không tràn ngang. Escape trả focus. Axe không báo lỗi
  trong .public-library-page ở 390 và 1440 px sáng và tối.
- Chrome Next dev với cùng fixture và 3 context mới mỗi cỡ như D78, không dùng
  service worker. Back lần đầu từ chi tiết tới focus ở trang 2 có lọc mất
  117/113/109 ms tại 390×844 và 189/119/125 ms tại 1440×844. Trung vị 113 và 125
  ms so với 110 và 120 ms D78, vẫn 1 GET. Chưa kết luận hồi quy từ mẫu nhỏ trên
  máy phát triển có chạy build đồng thời.
- npm run typecheck, lint, format:check và build Docker 99/99 trang tĩnh đạt.
  Next và eslint-config-next trên máy 16.4.3, lock 16.4.5, Docker Next 16.4.5.
  Image frontend local
  `sha256:45b3a24dd345adf4349d69f8872a3c9388d054ce8eebe724924c4010224892f2`.
  Trivy secret 6,59 s và HIGH,CRITICAL 6,00 s trả 0. Chưa có digest từ CI.
- Giới hạn — Chưa chạy toàn bộ suite. Chưa xác minh BFCache thật, PWA cài đặt,
  HTML trước hydration, thu hồi sau commit hoặc cache nguồn. Không truy cập
  staging hay production, không phát hành.

## M02 · THV2-UI-002, THV2-SEC-002 và THV2-SEC-006 · D80 · 16/12/2026

- Nguồn — modernization/thv-2.0 tại dba9011a cùng thay đổi local. Tiếp D79, sửa
  PublicLibrary, SearchAutocomplete và hai lượt đọc công khai trong client.ts.
  Thêm kiểm thử bên cạnh ba tệp và trong frontend/e2e/catalog-return.spec.ts.
  Không thay đổi giao diện được duyệt, nghiệp vụ, API máy chủ hay TTL.
- Tái hiện — Kết quả hoặc lỗi của từ khóa trước thay thế gợi ý mới. Enter có thể
  mở lựa chọn cũ. Trước sửa, khi đổi bộ lọc không có tín hiệu hủy cả danh sách
  và phần nổi bật. Sau khi nối tín hiệu, Playwright lần đầu chỉ đạt 13/20. Sáu
  ca ghi nhận lượt đọc thừa trong React Strict Mode, một ca hết thời gian vào
  chi tiết khi khởi động dev. Test hủy ngay trước khi gửi cũng thất bại.
- Sửa và rà soát — Kiểm tra hủy trước khi fetch, tách đăng ký mục nổi bật khi có
  lọc, giữ thời hạn GET 10 giây và mã 408. Không thay đổi cách xử lý phiên. Khi
  đổi từ khóa xóa lựa chọn cũ, bỏ cả thành công và lỗi tới muộn. Đã kiểm điều
  kiện nhập dấu, danh sách ẩn, focus và các lời gọi không truyền tín hiệu. Trình
  duyệt thiếu AbortSignal.any vẫn chờ mạng như D79, chưa thử trực tiếp.
- Vitest qua test:frontend với src/components/public, src/components/search và
  src/lib/api/client.test.ts đạt 135/135 trong 20 tệp. Playwright
  catalog-return.spec.ts trên desktop-chrome và mobile-chrome, một worker, trace
  tắt, Next dev 3277 và mock 4177 đã khởi động, đạt 20/20. Không đổi ngưỡng
  timeout hoặc số lượt đọc kỳ vọng. Chưa lặp lại với bộ biên dịch dev khởi động
  lạnh.
- Ca mới — Giữ yêu cầu Back trang 2 chưa hoàn tất, Forward tới chi tiết rồi
  Back. Lượt thứ hai trả trang trống ngay cả khi lượt đầu chưa trả, đúng hai
  lượt cho hai lần Back. Chọn gợi ý video rồi sửa thành “gốm” và Enter giữ đúng
  từ khóa trên URL. Chrome CDP mô phỏng IME trên cả dev và lab 3000, giữ “go”
  480 ms không gửi gợi ý, xác nhận “gốm” chỉ gửi một lần. Chưa thử bàn phím
  thiết bị thật.
- Đo Back trên Chrome dev theo D79, ba context mới mỗi cỡ, tắt service worker.
  Từ khi Back tới khi focus vào thẻ ở trang 2 mất 108/119/128 ms tại 390×844 và
  110/120/131 ms tại 1440×844. Mỗi lượt có một GET. Trung vị 119 và 120 ms, D79
  là 113 và 125 ms.
- Đo Chrome trên lab Docker D79 rồi D80, cùng
  /works?query=nghethuat&sort=popular&publishedFrom=2026-01-01 không có kết quả,
  sáng, ba context mới mỗi cỡ, tắt service worker. LCP quan sát tới networkidle
  và tổng transferSize cùng origin (navigation và resource), lấy trung vị.
  390×844 từ 240 ms và 633081 B thành 208 ms và 634884 B. 1440×844 từ 260 ms và
  577314 B thành 268 ms và 579119 B. Tăng khoảng 1,8 kB ở cả hai cỡ sau đổi mã
  truy vấn. Chưa tách đóng góp từng chunk. Mẫu nhỏ, máy chạy kiểm thử khác đồng
  thời, không suy ra cải thiện hoặc hồi quy LCP hay INP thực tế.
- Lab D80 sáng và tối, 320–1660 px đạt 20/20 tổ hợp không tràn ngang, Escape trả
  focus nút bộ lọc. Axe ở 390 và 1440 px không báo vi phạm trong
  .public-library-page. Không ghi nhận pageerror. Dữ liệu phân trang chỉ có
  trong fixture dev.
- npm run typecheck, lint và format:check đều đạt. Docker Next 16.4.5 sinh 99/99
  trang tĩnh. Image frontend lab
  `sha256:8c8a7d3e3296f11b5e7f4d6d86a33b08b4f9dd7cbaa2a2043e047b63e311e7ad`.
  Trên máy Next và eslint-config-next 16.4.3, dự án yêu cầu 16.4.5. Không đổi
  dependency.
- Giới hạn — Chưa chạy toàn bộ suite, chưa kiểm image mới cho SEC-006, chưa có
  CI gắn digest. Chưa xác minh HTML trước hydration, thu hồi sau commit, Redis,
  BFCache thật và PWA cài đặt. Chỉ dùng lab local, đã dừng 3277 và 4177, giữ
  localhost:3000. Không truy cập staging hoặc production, không phát hành.

## M02 · THV2-UI-002, THV2-SEC-002 và THV2-SEC-006 · D81 · 16/12/2026

- Nguồn — modernization/thv-2.0 tại dba9011a với thay đổi local D80. Phạm vi
  frontend/src/components/public/public-library.tsx, test cùng thư mục và
  frontend/e2e/catalog-return.spec.ts. Không đổi backend, quyền, cấu hình
  release hay lịch sử migration.
- Tái hiện — Bốn ca Vitest thất bại trước sửa. Khi Back gặp lỗi, thẻ tạm thời
  không có trong DOM nên nhánh tìm thẻ xóa mốc và đưa focus lên tiêu đề. Sau khi
  thử lại, dữ liệu đã về nhưng focus không về thẻ. Ở luồng không có mốc, nút
  biến mất khi tải thành công khiến bàn phím mất vị trí.
- Sửa và rà soát — Giữ mốc xuyên qua lỗi, đưa focus đến Thử lại khi quay về,
  ngăn hủy và gửi lại yêu cầu đang chạy. Trong lúc chờ không hiện thẻ, phân
  trang cũ hay nút gửi lần nữa. Sau khi thành công, khôi phục đúng thẻ hoặc tiêu
  đề khi thẻ đã mất. Không giành focus từ ô tìm kiếm đang dùng. Kiểm lỗi liên
  tiếp, mốc lịch sử khác và bộ lọc.
- Vitest qua test:frontend với src/components/public, src/components/search,
  src/lib/api/client.test.ts đạt 138/138 trong 20 tệp. Playwright
  catalog-return.spec.ts một worker, trace tắt trên desktop-chrome và
  mobile-chrome đạt 24/24 sau khi giới hạn selector alert ở thông báo có nút Thử
  lại để tránh trùng với Next route announcer. Mock 4177 và Next dev 3277. Trang
  2 có query, category và sort, lỗi 408 rồi trả thẻ hoặc trang trống, hai GET
  cùng URL.
- Giao diện — Axe trước sửa báo lỗi tương phản ở 320 và 768 px nền sáng. Dùng
  màu chữ chính và phụ đã duyệt, giữ khung lỗi và nút. Chạy lại bốn ca
  Playwright liên quan có thêm kiểm tra color-contrast đạt 4/4. Chrome trên lỗi
  408 ở 320, 768 và 1440 px sáng và tối không có vi phạm axe trong
  .public-library-page, không tràn ngang, nút 44 px bấm được. Kiểm ảnh 320 px
  sáng trước và sau. Không đưa ảnh chạy thử vào Git.
- Đo dev Chrome ở trang 2 với query=video, tắt service worker, ba context mới
  mỗi cỡ. Từ Enter trên nút thử lại đến thẻ hiện, 390×844 từ 35/39/40 ms lên
  49/42/47 ms, 1440×844 từ 38/38/34 ms lên 56/46/109 ms. Trung vị tăng 8 và 18
  ms. Mỗi lần có hai GET gồm lỗi 408 và lần thử lại. Cả hai điểm focus từ 0/6
  lên 6/6. Có thêm trạng thái tải khi giữ dữ liệu trong bộ nhớ. Chưa tách được
  chi phí kết xuất và nhiễu dev, chưa kết luận về INP. Vào chi tiết bằng bàn
  phím ở 390 và chuột ở 1440 cho cả hai bản đo vì một lượt thử bàn phím desktop
  ban đầu hết giờ chờ điều hướng. Kiểm bàn phím desktop riêng bằng Playwright đã
  đạt.
- npm run typecheck, lint, format:check đạt. So khớp 538 tệp src ngoài test với
  thư mục build biệt lập. Docker Next 16.4.5 tạo 99/99 trang tĩnh. Image
  frontend local
  `sha256:ce203f00c3e113e7bc518580fc941cc8de51214a6dfe685ac136dd67e2e4b62a`.
  Next và eslint-config-next máy phát triển vẫn 16.4.3. Chưa có kiểm tra image
  mới cùng CI theo digest cho SEC-006.
- Lab — Docker Desktop dừng trước build. Khi khởi động lại, PostgreSQL tạm của
  thv72 trống, API 500 do thiếu bảng dù healthcheck đạt. Xác nhận 0 bảng public
  trước khi chạy riêng dịch vụ migrate có sẵn trên lab, sau đó 212 bảng ở head
  0182_sqlite_username_index. Không sửa mã migration hay nạp dữ liệu thật. Đã
  dừng 3277 và 4177, giữ lab localhost:3000.
- Kiểm lại Chrome localhost:3000 sau khởi tạo, có đăng ký service worker. Trang
  2 query=video và sort=popular → /offline → Back, giả lập 408 lượt đầu rồi Thử
  lại với API local trả 200. Đúng hai yêu cầu, giữ URL và từ khóa, focus về tiêu
  đề khi không có kết quả, không có pageerror. Kiểm 20/20 tổ hợp 320–1660 px
  sáng/tối không tràn, Escape trả focus, không thấy HTTP 5xx. Axe 390 và 1440 px
  ở hai theme không có vi phạm trong vùng thư viện.
- Giới hạn — Lab không có tác phẩm. Dùng fixture riêng cho trường hợp có thẻ.
  Chưa chạy toàn bộ suite, chưa xác minh BFCache và PWA cài thật, SSR trước
  hydration, thu hồi sau commit hay Redis lỗi. Không truy cập staging hoặc
  production, không phát hành.

## M02 · THV2-UI-002, THV2-SEC-002 và THV2-SEC-006 · D82 · 16/12/2026

- Nguồn — modernization/thv-2.0 tại dba9011a với thay đổi local D81. Sửa
  frontend/src/components/public/public-library.tsx,
  frontend/src/lib/api/public-catalog-server.ts, kiểm thử cạnh hai tệp và
  frontend/e2e/catalog-return.spec.ts. Không sửa API, backend, cấu hình phát
  hành hoặc dữ liệu.
- Trước sửa — 7 ca mới thất bại. Không có nút thử lại khi phần nổi bật lỗi. Cả 6
  lượt Chrome mất mốc thẻ khi Back sau lỗi 408 dù tác phẩm còn trong lưới. Lỗi
  mạng hoặc phản hồi JSON không hợp lệ làm máy chủ bỏ cả dữ liệu của phần đọc
  thành công.
- Sau sửa — Hai kết quả độc lập khi dựng trang. Chỉ tải phần nổi bật ở trang đầu
  không lọc. Kiểm lại hai TTL, giới hạn 3, nguồn chọn và cách phân biệt thẻ theo
  đường dẫn và bố cục. Nếu chỉ phần nổi bật lỗi, vẫn xem được lưới. Nếu hai phần
  đều lỗi, khôi phục đúng nút của phần có thẻ gốc. Khi thử lại thành công nhưng
  danh sách nổi bật trống, trở về tiêu đề kết quả thay vì chọn nhầm thẻ trùng
  trong lưới.
- Vitest test:frontend cho src/components/public, src/components/search,
  src/lib/api/client.test.ts và src/lib/api/public-catalog-server.test.ts đạt
  146/146 trong 21 tệp. Playwright catalog-return.spec.ts đạt 30/30 trên
  desktop-chrome và mobile-chrome, một worker, trace tắt. Sáu ca mới bao gồm mở
  thẻ nổi bật, mở bản trùng ở lưới và kết quả nổi bật rỗng. Kiểm trạng thái chờ,
  focus, URL, tương phản và số lượt gọi. Next dev 3277 và mock 4177 đã dừng.
- Đo Chrome dev trên /works có cùng tác phẩm ở hai vị trí. Ba context mới mỗi
  cỡ, tắt service worker. Mở thẻ nổi bật rồi Back, giả lập lỗi 408 riêng phần
  nổi bật. Từ Back đến lúc thẻ lưới hiện, 390×844 từ 867/102/96 ms thành
  119/164/123 ms, 1440×844 từ 139/115/140 ms thành 147/151/121 ms. Trung vị tăng
  21 và 8 ms. Mẫu nhỏ có lượt làm nóng dev, chưa xác định nguyên nhân, chưa kết
  luận về INP. Sau sửa khôi phục đúng thẻ nổi bật 6/6 lần khi bấm Enter. Một GET
  lưới và hai GET nổi bật kể cả lần thử lại.
- Lỗi 408 ở 320/768/1440 px, sáng và tối. Nút thử lại cao 44 px, tâm nút không
  bị che. Không tràn ngang, không pageerror hoặc vi phạm axe trong
  .public-library-page. Kiểm ảnh local 320 px nền sáng. Không đưa ảnh kiểm thử
  vào Git.
- Lab Docker thv72 trên localhost:3000 có đăng ký service worker. /works →
  /offline → Back, phần nổi bật trả 408 giả lập, lưới trả 200. Thử lại chỉ gọi
  phần nổi bật, API local trả 200 rỗng, URL giữ nguyên, focus ở tiêu đề danh
  sách. Khi tắt JS, cả /works và trang 2 với query=video, sort=popular trả HTML
  200 đúng trạng thái trống, trang lọc giữ từ khóa. Kiểm 20 tổ hợp sáng/tối
  320–1660 px, không tràn ngang, Escape trả focus. Axe ở 390 và 1440 px không
  báo lỗi vùng thư viện.
- Chrome lab /works trống, sáng, không service worker, ba context mới mỗi cỡ.
  Trung vị LCP quan sát tới networkidle và transferSize cùng origin của
  navigation và resource. D81 → D82 ở 390×844 từ 256 ms và 632853 B thành 224 ms
  và 633095 B. 1440×844 từ 228 ms và 578814 B thành 228 ms và 579058 B. Chênh
  lệch 242–244 B, máy có chạy kiểm tra song song. Không thay thế D05.
- npm run typecheck, lint và format:check đạt. Docker Next 16.4.5 tạo 99/99
  trang tĩnh. Image frontend local
  `sha256:7f53f589472e9807dce3add89a7c8b21d46e3eeaf2d2a8cf7af1d1c58f11260e`.
  Next và eslint-config-next máy phát triển 16.4.3. Chưa có bằng chứng kiểm
  image và CI theo digest ứng viên.
- Giới hạn — Không dùng kết quả HTML trống để xác nhận thu hồi nội dung. Chưa
  kiểm HTML có tác phẩm bị thu hồi trước hydration, sau commit tại nguồn, Redis
  lỗi, BFCache thật hoặc PWA cài đặt. Chưa chạy toàn bộ suite. Không truy cập
  staging hoặc production, không phát hành.

## M02 · THV2-UI-002, THV2-SEC-002 và THV2-SEC-006 · D83 · 16/12/2026

- Nguồn — modernization/thv-2.0 tại dba9011a và thay đổi local D82. Sửa
  PublicLibrary, public-catalog-server, kiểu PublicCatalogInitialData, hai tệp
  test cùng thư mục và frontend/e2e/catalog-return.spec.ts. Không sửa API
  backend, nguồn tác phẩm, TTL hoặc quyền.
- Tái hiện — Bốn ca Vitest mới thất bại do thiếu thời điểm đọc và không kiểm lại
  dữ liệu quá hạn. Một ca riêng xác nhận FormData làm mất danh mục và thẻ. Ở
  Chrome 390/1440 px trên Next dev 3277 với fixture 4177, giữ các tệp JS ứng
  dụng, đợi DOM có cả thẻ nổi bật và lưới, chỉnh đồng hồ trình duyệt rồi cho
  React chạy. API trình duyệt giả lập danh sách mới rỗng tại cùng URL /works.
  D82 không đọc lại ở cả ba mốc, cả hai thẻ vẫn còn sau 70 giây mô phỏng.
- Sau sửa — Tính tuổi từ trước khi bắt đầu hai lượt đọc song song. TanStack
  Query nhận cùng thời điểm, mỗi truy vấn có ngưỡng riêng. Mở ngay không thêm
  GET. Sau 40 giây mô phỏng chỉ đọc lại mục nổi bật, sau 70 giây đọc lại cả hai.
  Trong khi giữ phản hồi mới, ẩn thẻ của phần quá hạn, không hiện thẻ cũ sau khi
  trả rỗng. Không gặp lỗi khớp HTML khi React tiếp quản. Vitest kiểm thêm đồng
  hồ máy chủ đi trước máy khách.
- Trước hydration — Mẫu 13 tác phẩm. Tắt toàn bộ JavaScript, HTML trang 2 có một
  thẻ đúng URL và liên kết phân trang. Hai kiểm tra ban đầu dùng role để tìm thẻ
  hiển thị đã thất bại vì Next đặt HTML trong vùng hidden và chỉ hiện màn chờ.
  Đã xác nhận hiện tượng ở cả dev và lab Docker. Tách kiểm DOM khỏi kiểm tương
  tác. Khi cho phép đoạn script nội tuyến mở nội dung nhưng chặn bundle ứng
  dụng, phân trang từ trang 2 về 1 hiển thị 12 thẻ và giữ query, category, tag,
  sort. Không coi đây là hỗ trợ duyệt trang khi tắt toàn bộ JS.
- Bộ lọc — Trước sửa trên desktop 1440 px, biểu mẫu có category và tag rỗng khi
  hai danh sách lựa chọn chưa về. Giữ giá trị URL nếu chưa nhận danh sách hoặc
  không có lựa chọn trùng. Giá trị tạm bị ẩn trong trình đơn, không bổ sung tên
  thẻ đã ngừng hoạt động. Sau sửa, gửi biểu mẫu thật trước hydration với ngày
  2026-01-01 giữ query=video, category=brand, tag=featured, sort=popular và bỏ
  page. Vitest kiểm hai phản hồi về lần lượt, giá trị vắng mặt, xóa và chọn lại.
  Trên lab Docker, Chrome DevTools cũng ghi nhận biểu mẫu mất cả hai giá trị khi
  danh sách đã trả về nhưng không có mã tương ứng. Sau sửa trên lab Docker ở 390
  và 1440 px, hai mã vẫn đi qua biểu mẫu khi thêm ngày, không mở thêm lựa chọn
  mới, không tràn ngang.
- Kiểm thử — test:frontend cho src/components/public, src/components/search,
  src/lib/api/client.test.ts và src/lib/api/public-catalog-server.test.ts đạt
  153/153 trong 21 tệp. Playwright catalog-return.spec.ts đạt 40/40 trên
  desktop-chrome và mobile-chrome, một worker, trace tắt. Đã dừng 3277 và 4177.
- Lab Docker thv72 tại localhost:3000 có thư viện trống. Chrome 390 px đăng ký
  service worker, ba mốc thời gian cho số GET như trên, các lượt đọc lại đều
  trả 200. 20 tổ hợp sáng/tối từ 320 đến 1660 px không tràn ngang. Escape trả
  focus nút bộ lọc. Không thấy HTTP 5xx, pageerror hoặc vi phạm axe trong
  .public-library-page ở 390 và 1440 px hai theme.
- Đo /works trống với Chrome sáng, tắt service worker, ba context mới mỗi cỡ
  trên mỗi image. LCP quan sát tới networkidle và transferSize cùng origin của
  navigation và resource. D82 → D83 ở 390×844, các lượt LCP 312/160/160 →
  840/284/252 ms, trung vị 160 → 284 ms và 633091 → 633199 B. 1440×844 từ
  320/204/208 → 508/308/272 ms, trung vị 208 → 308 ms và 579058 → 579142 B.
  Chênh lệch +124 và +100 ms. Mẫu nhỏ, lượt đầu ngay sau đổi image và máy đang
  kiểm thử song song. Đo bổ sung riêng D83 sau khi dừng các tiến trình kiểm thử,
  năm context mới mỗi cỡ. LCP trung vị 188/208 ms, TTFB trung vị 18/15 ms ở
  390/1440 px. Không dùng năm lượt này thay kết quả so sánh ba lượt do điều kiện
  tải máy khác nhau. Chưa tách được nguyên nhân, chưa đo INP thực tế hoặc kết
  luận hồi quy. Chờ đối chiếu theo D05.
- Lần đầu lint báo react-hooks/purity khi đọc đồng hồ trong component. Đã chuyển
  kiểm tra lệch giờ sang refetchOnMount. npm run typecheck, lint và format:check
  đều đạt. Next và eslint-config-next trên máy 16.4.3. Bản dựng Docker Next
  16.4.5 tạo 99/99 trang tĩnh. Đối chiếu năm tệp src liên quan khớp bản build.
  Image frontend local
  `sha256:77f73757b82b85dff32f3c8fd3f211096feeb3b013541ca8ab927504e2516b3c`.
  Chưa có kiểm image mới và báo cáo CI đúng digest.
- Giới hạn — HTML đã gửi có thể còn nội dung trước thay đổi. Chưa có bằng chứng
  thu hồi tại nguồn sau commit, thay đổi trong khoảng còn mới, Redis lỗi,
  BFCache thật hoặc PWA cài trên thiết bị. Chưa chạy toàn bộ suite. Chỉ thử cục
  bộ, không truy cập staging hay production.

## M02 · THV2-UI-002 và THV2-SEC-006 · D84 · 16/12/2026

- Nguồn — modernization/thv-2.0 tại dba9011a cùng thay đổi local. Sửa
  PublicLibrary, kiểm bằng public-library.test.tsx và
  e2e/catalog-return.spec.ts. Dùng dữ liệu giả cục bộ, không thay API hay
  backend.
- Tái hiện — Trên D83 hai test thành phần và sáu lượt Chrome mới thất bại khi
  lựa chọn đến muộn. Ô chọn được tạo lại, khôi phục giá trị đã xóa. Một ca khác
  trên Vitest và một trên Chrome xác nhận bảng mobile đã ẩn ở 1024 px mà body
  vẫn khóa cuộn.
- Đo đối chứng — Chrome dev với API giả, chặn GET danh mục ở trang 2, query
  video, category brand, tag featured, sort popular. Xóa danh mục rồi cho phản
  hồi đi tiếp. Ba lượt mỗi kích thước, cùng một GET mỗi lượt. Trước sửa 0/6 giữ
  được giá trị rỗng và focus, sau sửa 6/6. Trung vị từ lúc cho phản hồi đi tiếp
  đến khi có nhãn thật ở 390 px là 40 → 30 ms, ở 1440 px là 34 → 33 ms. Mẫu nhỏ,
  gồm thời gian chờ Playwright, không kết luận về tốc độ production.
- Hồi quy — Vitest 156/156 trong 21 tệp public, search và API liên quan.
  Playwright 48/48 với desktop-chrome và mobile-chrome, một worker. Kiểm xóa
  từng trường khi chờ, giữ trường còn lại, hủy rồi mở lại, áp dụng về trang đầu
  và giữ từ khóa, sắp xếp. Ca trước hydration dùng bố cục rộng cả ở dự án
  mobile. Qua 1023 → 1024 → 390 px kiểm focus, Tab, Escape, cuộn và URL.
- Docker local — Next 16.4.5 tạo 99/99 trang tĩnh. Hai tệp src sửa trong phiên
  khớp bản sao dựng bằng SHA-256. Image frontend
  `sha256:7d9e0e47c76fb35803013ae1f9855e553d479c531f4dd3a9ab23bd39a3e27675`.
  Chrome kiểm danh sách trống với API lab, giữ slug chưa có trong danh sách khi
  gửi thêm ngày ở 390 và 1440 px. Khi giả lập phản hồi danh mục muộn, cả hai
  chiều rộng đều giữ giá trị rỗng, focus và một GET. Đổi 390 → 1024 → 390 px trả
  cuộn, focus Danh mục ở desktop và không mở lại bảng. Hai giao diện sáng và
  tối, mỗi giao diện 10 chiều rộng từ 320 đến 1660 px không tràn ngang, không
  ghi nhận lỗi trang hoặc HTTP 5xx. Axe trên vùng thư viện tại 390 và 1440 px
  không báo vi phạm trong bốn lượt. Escape trả focus cho nút Bộ lọc.
- Rà soát — Giữ lựa chọn ẩn theo URL khi chưa có nhãn, chỉ hiển thị thẻ đang
  hoạt động. Khi đóng bảng, gỡ cả hai trình lắng nghe và trả giá trị overflow
  ban đầu. npm run lint, format:check và typecheck đạt. Next và
  eslint-config-next trên máy 16.4.3, lockfile 16.4.5.
- Giới hạn — Chưa chạy toàn bộ suite hoặc xác minh BFCache thật, PWA thiết bị
  thật, thu hồi sau commit tại nguồn, Redis lỗi và trường hợp tắt hẳn
  JavaScript. Không truy cập staging hoặc production. Không dùng bản dựng local
  để thay báo cáo kiểm image và CI đúng digest.

## M02 · THV2-UI-002 và THV2-SEC-006 · D85 · 16/12/2026

- Nguồn — modernization/thv-2.0 tại dba9011a cùng thay đổi local.
  [PublicLibrary](../../../frontend/src/components/public/public-library.tsx),
  [Vitest](../../../frontend/src/components/public/public-library.test.tsx) và
  [Playwright](../../../frontend/e2e/catalog-return.spec.ts).
- Tái hiện với API giả — Tìm video, danh mục brand, sắp xếp popular. Bỏ danh
  mục, mở bảng, điền ngày nhưng chưa áp dụng, rồi Back và Forward. D84 giữ bảng
  trên kết quả mới, body vẫn bị khóa. Một test Vitest và hai lượt Chrome mới
  thất bại trước khi sửa.
- Sau sửa — Vitest 157/157 trong 21 tệp public, search và API. Playwright
  catalog-return 50/50 trên desktop-chrome và mobile-chrome, một worker. Ca mới
  đặt 768 và 390 px, kiểm số điều kiện, URL, tiêu điểm, cuộn bằng wheel, mở lại
  không còn ngày nháp, Escape và Back lần nữa. Rà soát phần gỡ khóa cuộn, gỡ
  listener và tránh lấy focus từ thao tác khác. Không thêm truy vấn hay thay cơ
  chế khôi phục tác phẩm.
- Lab — Docker Desktop ban đầu dừng. Sau khi khởi động, healthcheck đạt nhưng
  API trả 500/503. PostgreSQL tmpfs của thv72 có 0 bảng public. Chạy dịch vụ
  migrate sẵn có riêng trên lab, xác nhận 212 bảng, head
  0182_sqlite_username_index. Không sửa migration hay nạp dữ liệu thật. Bỏ kết
  quả lượt lab thiếu bảng.
- Xác minh lại — Chrome trên localhost:3000, API local, thư viện trống. Back và
  Forward tại 320, 390, 768, 1023 px đều đóng bảng, trả focus và mở cuộn. 1440
  px kiểm chuyển bộ lọc trên desktop. Cả năm cỡ không tràn ngang, không có
  pageerror hoặc HTTP 5xx. Axe không báo vi phạm trong vùng thư viện ở 390, 768
  và 1440 px. Thử riêng 390 px có cảm ứng mô phỏng và service worker kiểm soát
  trang, cả hai chiều đều trả focus cho Bộ lọc, scrollY vẫn bằng 0.
- Bản dựng — npm run lint, format:check và typecheck đạt. Docker Next 16.4.5 tạo
  99/99 trang tĩnh, hai tệp src khớp bản sao dựng. ID image local
  `sha256:a887f7d81ed50f6d56687ec776095cdbc9ea324cd1f12fe2de1c021fab2c1031`. Giữ
  lab tại localhost:3000, đã dừng hai máy chủ tạm 3277 và 4177.
- Giới hạn — Chưa chạy toàn bộ suite, chưa kiểm chứng thu hồi dữ liệu tại nguồn,
  Redis lỗi, BFCache thật hoặc PWA cài trên thiết bị. Chưa kiểm image này và CI
  theo digest ứng viên. Không truy cập staging hay production.

## M12 · THV2-SEC-002 và THV2-SEC-006 · D86 · 16/12/2026

- Nguồn — modernization/thv-2.0 tại dba9011a và thay đổi local D85. Hai phép thử
  dưới đây độc lập. Không dùng tài khoản, dữ liệu thật hoặc staging.
- API —
  [Kiểm thử danh sách](../../../backend/app/tests/test_public_work_listing.py)
  chạy FastAPI qua ASGI, SQLite tạm, RedisPublicCatalogCache với FakeRedis. Mỗi
  yêu cầu dùng session riêng. Làm ấm danh sách theo danh mục và phần nổi bật với
  hai tác phẩm. Session khác commit HIDDEN hoặc PRIVATE cho một tác phẩm. Giữ
  nguyên hai mục cache, giả lập TimeoutError rồi khôi phục. Cả hai lần đọc chỉ
  còn tác phẩm đối chứng, tổng danh sách bằng một. Sau khi phục hồi, cả hai mục
  cache đã thay nội dung.
- Frontend — Image local D85 trong container tạm, Next 16.4.5, API giả trên
  loopback bên trong container. Lần đầu proxy chưa khớp cổng, loại kết quả này.
  Đọc /works và /works?query=video&category=brand&sort=popular, mở trang lọc
  trên Chrome 390 px và bỏ danh mục. Chuyển fixture từ hai tác phẩm còn một, đọc
  lại API và HTML, bấm Back rồi mở /works trong ngữ cảnh Chrome mới 1440 px. Tắt
  service worker trong phép thử.
- Kết quả P0 — API danh sách và nổi bật chỉ còn đối chứng. HTML của hai URL vẫn
  chứa cả hai tên. Back hiện tác phẩm cũ và không phát sinh yêu cầu API danh
  sách từ trình duyệt. Phiên mới cũng thấy tác phẩm cũ ở cả hai phần. Toàn bộ
  lượt có đối chứng mất 3,272 giây, trong khoảng 30/60 giây. Không có lỗi trang
  hay HTTP 5xx trong lượt này. Chưa tách được mức đóng góp riêng của từng cache
  phía client. Đã dừng container tạm.
- Kiểm tra — npm run test:backend với bộ lọc public_work_listing,
  public_catalog, public_work_detail đạt 24/24, 1.469 ca ngoài phạm vi. Hai cảnh
  báo deprecation của Starlette TestClient và websockets. Lint, format:check và
  typecheck đạt. Không sửa mã chạy sản phẩm, dùng lại image D85. Không chạy toàn
  bộ suite.
- SEC-006 — check:installed còn 39/41. Next và eslint-config-next trên máy là
  16.4.3, lockfile 16.4.5. Next trong container là 16.4.5. Trivy 0.68.2 quét
  secret ngoại tuyến, không lọc mức độ, trả 0 trong 28,78 giây và không có phát
  hiện. So ImageID trực tiếp với ID Docker không khớp vì khác tầng. Đã xác minh
  lại từ ID D85 qua manifest linux/amd64 đến config
  `sha256:be924756b5a6cdd949bb43877b14f2ae0aa14c0b69862952946baee98737d89b` khớp
  ImageID của báo cáo. Chưa có kết quả kiểm dependency và CI chính thức cho
  digest ứng viên.
- Giới hạn — Chưa xác minh trên staging, PostgreSQL và Redis thật khi sự cố, PWA
  thật, các đường dẫn ngoài thư viện hay yêu cầu đang bay tại thời điểm commit.
  Không kết luận về production. Giữ chặn phát hành, chờ D86.

## M08 · THV2-MOB-001 và THV2-SEC-006 · D87 · 16/12/2026

- Nguồn — modernization/thv-2.0 tại dba9011a và thay đổi local.
  [SiteMobileNavigation](../../../frontend/src/components/layout/site-mobile-navigation.tsx),
  [CSS điều hướng](../../../frontend/src/components/layout/navigation.css),
  [kiểm thử](../../../frontend/e2e/navigation-redesign.spec.ts). Không thay
  chính sách thư viện D86.
- Tái hiện — Chrome /install local. Đặt font-size gốc 200% và giả lập vùng an
  toàn qua CDP. Ở 320 × 640 với đáy 34 px, D85 tràn ngang tới 416 px, menu tràn
  81 px và thanh dưới chiếm 224 px trong khi chỉ chừa 170 px. Ở 844 × 390, vùng
  an toàn ngang 44 px nhưng nút menu cách mép 12 px. Ca mới thất bại trên D85.
  Sau lần sửa đầu kiểm Tab tại 667 × 375 vẫn thấy tâm liên kết chân trang bị
  header che, đã thêm kiểm thử và sửa khoảng cuộn.
- Kết quả — 320 px còn đúng 320 px, menu không tràn. Thanh dưới cao khoảng 185
  px và khoảng chừa khớp trong 1 px. Tại 667 × 375 header cao 67 px thay cho 121
  px. Tab qua menu và chân trang ở 320, 390, 667 và 844 px không ghi nhận tâm
  mục tiêu bị che. Kiểm lại Escape, focus và vị trí đóng menu.
- Docker D87 — 20/20 tổ hợp sáng và tối từ 320 tới 1440 px, gồm ngang, dọc, vùng
  khuyết một bên và hai bên, chữ 100% và 200%. Khi đo quá sớm ba lượt còn khoảng
  chừa cũ. Kiểm sau khi ResizeObserver cập nhật với giới hạn một giây đều đạt,
  bao gồm trở về desktop. Không có pageerror hay HTTP 5xx. Axe tại menu ở 320 và
  844 px, hai theme, không báo vi phạm theo nhóm WCAG A/AA đã chọn. Service
  worker điều khiển phiên sáng, chặn ở phiên tối.
- Hồi quy — Vitest layout, PWA, theme, public đạt 182/182 trên 24 tệp.
  Playwright navigation-redesign với desktop-chrome và mobile-chrome, API giả,
  10 đạt và 4 lượt mobile bỏ qua vì chỉ chạy ở dự án desktop. Lint,
  format:check, typecheck và git diff --check đạt. Next 16.4.5 trong Docker tạo
  99/99 trang tĩnh, hai tệp nguồn khớp bản sao dựng. Rà soát gỡ observer và giá
  trị inline, giữ CSS dự phòng và không sửa điều kiện phân quyền.
- SEC-006 — Image frontend D87 local
  `sha256:58cbc9e47fa6922342b76eaa0ea3dd9dbbca61a62ea46cea20497ffc28c75d2d`.
  Trivy 0.68.2 secret ngoại tuyến, 24,91 giây, 0 phát hiện. Đã đối chiếu
  manifest linux/amd64 với ImageID cấu hình
  `sha256:d66ba01447c0545359a43372565040b283315d2a372a41da94ea46cc2d5f8a6f`.
  Không có kết quả CI theo digest ứng viên.
- Giới hạn — Phóng to chữ bằng CSS và giả lập vùng an toàn không xác nhận zoom
  hệ thống, notch hay PWA cài trên máy thật. Chưa chạy toàn bộ suite. Không truy
  cập staging hoặc production. Đã dừng máy chủ tạm 3277, 4177 và giữ
  localhost:3000.

## M03 · THV2-UI-008 và M12 · THV2-SEC-006 · D88 · 16/12/2026

- Nguồn — modernization/thv-2.0 tại dba9011a cùng thay đổi local.
  [Chat](../../../frontend/src/components/membership/community-chat.tsx),
  [CSS](../../../frontend/src/components/membership/community-chat.css),
  [Playwright](../../../frontend/e2e/community-chat-v2.spec.ts). Không sửa API,
  điều kiện quyền, gửi lại, quy tắc thông báo hay cache.
- Tái hiện — Chrome local với 24 tin giả, liên kết phòng COMPANION, tăng cỡ chữ
  gốc lên 200%, giả lập visualViewport và vùng an toàn. Ở 320 × 568 với 285 px
  khả dụng và đáy 34 px, vùng đọc ban đầu chỉ 27 px. Sự kiện cuộn tới trễ làm
  lệch cuối danh sách 2.680 px trong lần đo khi ngắt dòng lại. Trước sửa,
  Playwright mobile thất bại ở kiểm tra tin cuối. Lượt desktop đầu hết thời gian
  chờ dữ liệu, không tính là bằng chứng lỗi bố cục.
- Sau sửa — Vùng đọc cao 102 px ở cùng kích thước. Ở 844 × 390 với 260 px khả
  dụng và vùng an toàn trái/phải 47, trên 24, dưới 21 px, tăng từ 38 lên 74 px.
  Tin ngắn cuối nằm trọn trong danh sách. Khi người đọc cuộn lên 100 px tính từ
  đầu danh sách, đổi từ tablet sang ngang vẫn giữ offset đó.
- Ma trận Chrome dev — 100%, 150%, 200% trên 320 × 568, 390 × 844 (mở/đóng bàn
  phím), 667 × 375, 844 × 390, 768 × 1024 và 1440 × 900. Sau khi bố cục ổn định,
  21/21 trường hợp bám cuối, nút Gửi cao ít nhất 44 px và nhận hit-test ở tâm,
  không tràn ngang, không lỗi trang hoặc HTTP 5xx. Desktop ở 200% cần cuộn.
  Trước chỉnh khoảng cuộn, Tab rồi Shift+Tab còn che 12 px phía dưới ô nhập, sau
  chỉnh còn dư 20 px.
- Kiểm thử — Vitest membership và PWA 47/47. Playwright community-chat-v2
  desktop-chrome và mobile-chrome 56/56 gồm IME qua CDP, thông báo giả, lịch sử
  và gửi lại. Sau bổ sung scroll-margin và ca desktop, chạy riêng nhóm bàn phím,
  vùng an toàn, deep link và chữ lớn 18/18 (có trùng với lần đầu). Lint và
  format:check đạt trước chỉnh cuối, ESLint tệp E2E và Prettier ba tệp đạt sau
  chỉnh. Typecheck đạt, gồm mypy 531 tệp. Không chạy toàn bộ suite.
- Rà soát — Chỉ bỏ qua sự kiện đúng vị trí tự căn cuối khi đang theo dõi tin
  mới. Duy trì xử lý cuộn tay và ngắt observer khi tháo. Không giảm cỡ chữ. Bản
  dựng Docker lab Next 16.4.5 tạo 99/99 trang tĩnh, hai tệp nguồn khớp bản sao
  dựng. Chrome khách localhost:3000/community/chat trả 200, một liên kết đăng
  nhập, không có ô soạn, không yêu cầu lịch sử. Đã dừng 3277 và 4177.
- SEC-006 — Image frontend thv72 D88b local
  `sha256:838d853396a7ca310cdcf24dfcbd21193184a46baa1fb1ae96c0540c4f646360`.
  Trivy 0.68.2 quét secret ngoại tuyến 25,78 giây, 0 phát hiện. ImageID khớp cấu
  hình linux/amd64
  `sha256:d15cb4e955087c1043e97fa09c2e0d8198a561b4ee3a7c60b81808587ad33b83`.
  Thiếu CI theo digest ứng viên, còn lệch phiên bản môi trường dev D86.
- Giới hạn — Mô phỏng không xác nhận bàn phím, chữ lớn hệ thống, PWA thiết bị
  thật hay phát thông báo thực D30. Chưa đo hiệu năng cùng digest, không truy
  cập staging hoặc production. D86 chưa được phê duyệt.

## M12 · THV2-SEC-003 · D89 · 17/12/2026

- Nguồn — modernization/thv-2.0 tại dba9011a và thay đổi local.
  [Service](../../../backend/app/modules/payments/service.py),
  [kiểm thử tuần tự](../../../backend/app/tests/test_payment_service.py),
  [kiểm thử hai tiến trình](../../../backend/app/tests/test_wallet_webhook_concurrency.py),
  [cách chạy](../quality/TEST_PLAN.md). D89 được duyệt riêng tại local theo D06
  sau khi tái hiện. Không truy cập staging, production hoặc nhà cung cấp thật.
- Môi trường — Docker chưa chạy. Dùng Python 3.12.13 và PostgreSQL 17.6 sẵn có
  từ D71. Cụm tạm chỉ nghe loopback, thông tin kết nối ngẫu nhiên, dữ liệu giả.
  Hai tiến trình Python với hai kết nối độc lập cùng chờ khóa hàng trước khi xử
  lý. Kiểm PID và pg_blocking_pids. Chạy trên DB trống và DB đã nâng Alembic
  head. Mỗi lần tạo bảng ORM trong schema riêng, public lần lượt 0 và 212 bảng,
  sau thử không còn schema tạm. Đây không phải chạy trực tiếp trên bảng public
  đã migration.
- Trước sửa — Nạp ví đạt. Với đơn hồ sơ, cả hai cấu hình đều có một worker lỗi
  23505 tại uq_payment_events_provider_event_id. Hồ sơ, đơn ở PAID và chỉ có một
  sự kiện. Không có bằng chứng thu tiền hai lần. Kiểm thử tuần tự bổ sung cho
  thấy mã sự kiện cũ có thể khiến callback sai số tiền được xác nhận trước khi
  đối chiếu.
- Thay đổi — Đọc sự kiện sau khi khóa đơn, chấp nhận mã nhà cung cấp vừa được
  gán cho đơn dự phòng nếu trùng khớp. Đối chiếu đúng đơn, tiền, tiền tệ và mã
  đơn trước khi trả về cho lần phát lại. Giữ xác minh chữ ký, ràng buộc duy nhất
  và giao dịch gốc. Không bắt và bỏ qua lỗi toàn vẹn ở mã nghiệp vụ. Không thay
  ví, sổ cái, quyền, migration hoặc cấu hình.
- Sau sửa — 3/3 trên từng cấu hình. Với đơn thường và đơn mất phản hồi tạo giao
  dịch, hai worker trả đúng đơn PAID, hồ sơ PAID, tổng một lần gọi hàm xếp hàng
  cấp bằng. Phát lại giữ nguyên ID sự kiện và không xếp hàng thêm. Với nạp ví,
  sai chữ ký, sai tiền và timeout khóa 55P03 không tăng số dư. Sau tranh chấp và
  phát lại, một sự kiện payment.paid ngoài checkout.details, một journal có hai
  vế đối nhau, số dư tăng đúng một lần và một thông báo. Các ID không đổi.
- Đo callback lặp — HTTPX ASGI gọi POST /api/v1/webhooks/payments/mock với cùng
  một đơn PAID trên PostgreSQL tạm. So service tại HEAD và bản sửa xen kẽ, bỏ 10
  lượt làm nóng mỗi bản, 100 yêu cầu đo mỗi bản. Cả hai đều trả 200, hai lệnh
  SQL mỗi lần theo SQLAlchemy. p50 từ 4,240 lên 4,440 ms, p95 từ 5,818 lên 6,203
  ms. Mức tăng p95 0,385 ms trong một lần đo. Đường lặp có lấy khóa đơn. Không
  tách được chi phí khóa khỏi nhiễu máy local. Chưa đo p95 khi tranh chấp hoặc
  trên VPS.
- Hồi quy — Sau sửa, 48/48 ca dịch vụ, API ví và thanh toán, cổng giả đạt. 54/54
  ca bổ sung ở 15 tệp về phí, voucher, ví, giao dịch và migration đạt. Lint,
  format:check, typecheck và git diff --check đạt. Lượt pytest toàn backend đã
  nạp mã trước sửa nên dừng ở 19%, không dùng làm bằng chứng cho bản mới. Chưa
  kiểm toàn bộ suite sau sửa.
- Trình duyệt — Playwright payment, payment-lifecycle và wallet-banking với mock
  độc lập trước khi sửa service, Chrome desktop 2 đạt, 1 bỏ qua theo cấu hình
  mobile, mobile 3 đạt. Kiểm thu phí, hiển thị xác nhận, hủy và rút tiền giả.
  Máy chủ Next tạm còn chạy sau khi mock dừng, đã dừng đúng tiến trình để
  Playwright kết thúc. Kết quả này không xác nhận tích hợp webhook thật.
- Còn thiếu — Reviewer độc lập, hàng đợi và tích hợp trên staging cùng digest
  theo D05. SEC-003 chuyển REVIEW. Giữ D86 và M13 NO-GO.

## M12 · THV2-SEC-003 · D90 · 17/12/2026

- Nguồn — modernization/thv-2.0 tại dba9011a cùng thay đổi local D89.
  [Fixture](../../../backend/app/tests/test_payment_service.py) và
  [ca tranh chấp](../../../backend/app/tests/test_wallet_webhook_concurrency.py).
- PostgreSQL tạm 17.6 trên loopback, Alembic head 0182_sqlite_username_index. Ba
  bản sao DB trống người dùng, mỗi bản 212 bảng. Trước sửa nạp ví đạt, ca hồ sơ
  dừng khi tạo trùng SUPER_ADMIN. Sau sửa cả ba luồng D89 đạt trực tiếp trên
  bảng public ở ba bản sao, không chạy create_all. Đã kiểm nguồn vẫn không có
  user và dọn cụm tạm.
- Hồi quy — 3/3 trên schema ORM ở DB trống và 3/3 khi public đã nâng head.
  Pytest payment_service, wallet_service, payment_api, wallet_api,
  payment_gateway đạt 48/48. Ruff đạt hai tệp. Không gọi cổng thật, chưa xác
  nhận staging, không thay đổi luồng người dùng.

## M12 · THV2-SEC-002 · D91 · 17/12/2026

- D86 được duyệt sửa và thử cục bộ. Dùng Next 16.4.3, build 99/99, Chrome độc
  lập, chặn service worker, dữ liệu giả trên loopback. Lockfile 16.4.5.
- Đọc /works và /works?query=video&category=brand&sort=popular khi còn hai tác
  phẩm. Bỏ lọc danh mục, loại một tác phẩm khỏi API, đọc lại HTML và Back. Trước
  sửa HTML, Back và lần mở mới còn thẻ đó, Back không gọi lại API. Sau sửa cả
  hai HTML trả 200 chỉ giữ thẻ đối chứng, kể cả mục nổi bật ở trang mặc định.
  Back ở 390×844 gọi danh sách đúng một lần, giữ lọc, không tràn ngang hoặc lỗi
  JS. Mở mới chỉ còn thẻ đối chứng.
- Sáu ngữ cảnh Chrome mới không đọc trùng danh sách hoặc mục nổi bật khi
  hydrate. LCP / TTFB theo ms ở 1440×844 trang mặc định lần lượt 472/17, 184/14,
  272/18 và ở 390×844 có lọc 240/14, 208/20, 196/17. Mẫu lab nhỏ, không có cặp
  thời gian trước sửa. Không suy diễn cải thiện hiệu năng.
- Vitest public-catalog-server, public-library và client 76/76. Kiểm thử
  no-store thất bại trước sửa. Playwright catalog-return.spec.ts trên Chrome
  desktop/mobile 52/52, gồm Back khi chưa mở chi tiết, lỗi 408, thử lại, mất
  mạng và phục hồi lịch sử. Dùng API giả, không sửa quyền hoặc Redis.
- SEC-002 còn BLOCKED. Cần đối chiếu mọi projection sau commit với Redis lỗi,
  phản hồi muộn, PWA cài thật, p95 API và số truy vấn. Chưa qua D05 hoặc M13.

## M03 · THV2-UI-008 · D92 · 17/12/2026

- Playwright community-chat-v2.spec.ts, dữ liệu giả, Chrome tại local. Chặn POST
  để mô phỏng lỗi mạng. Trước sửa ở 320×568, visualViewport 285, đáy an toàn 34
  px, cỡ chữ gốc 200%, cảnh báo kết thúc tại 305,39 px thay vì nằm trên mốc 251
  px. Ca mới thất bại trước sửa.
- Sau sửa tại 200% — Đáy cảnh báo lần lượt 251, 356, 239 px trên 320×568,
  390×844 và 844×390 với chiều cao khả dụng 285, 390 và 260 px, vùng đệm dưới
  34, 34 và 21 px. Ngang ở 100% cũng đạt. Cả bốn giữ focus Thử gửi lại, nút nhận
  thao tác ở tâm, tin ngắn cuối nằm trọn trong danh sách, không tràn trang theo
  chiều ngang. HTTP 429 giả ở 320 px cuộn bằng phím End đến hết cảnh báo. Nội
  dung ô nhập vẫn cuộn khi chữ lớn và chiều rộng hạn chế.
- Vitest community-chat 8/8. Playwright desktop/mobile 59/60 lần đầu. Ca mobile
  phản hồi sửa thành công đến muộn hết 90 giây khi đợi menu tin cuối, trước khi
  gửi sửa. Máy chủ dev cũng có lúc không phản hồi trong 3 giây. Chạy riêng ca đó
  đạt 1/1 trong 3,9 giây. Chưa kết luận nguyên nhân timeout.
- Rà soát — CSS giới hạn trong phòng chuyên dụng có lỗi gửi ở kích thước điện
  thoại. Nội dung báo lỗi kết nối ngắn hơn, giữ phản hồi API và mã gửi lại. Chưa
  thử bàn phím hệ thống, PWA cài đặt hoặc thông báo thực.

### Kiểm tra cuối D90–D92

- Lint ban đầu phát hiện cấu hình do Next tự thêm và React Compiler bỏ qua tối
  ưu khi ghi nhớ khóa truy vấn. Đã bỏ đúng hai đường dẫn types tạm, trả tsconfig
  về trạng thái ban đầu. Dùng hàm tạo khóa theo URL thay cho useMemo. Chạy lại
  Vitest thư viện 76/76 và 20/20 ca Playwright liên quan, có trùng với nhóm 52
  ca. Không cộng gộp.
- Dựng lại 99/99, thử lại HTML, Back và mở mới theo D91. Kết quả nhất quán,
  không lỗi trang. Sáu lần tải không đọc trùng. LCP / TTFB cuối tính theo ms
  trên máy tính 376/19, 220/12, 240/13 và di động 208/14, 192/14, 240/20.
- format:check, lint, typecheck (gồm 531 tệp mypy) và git diff --check đạt. Chỉ
  chạy các nhóm kiểm thử liên quan. Chưa chạy toàn bộ npm test hoặc CI. Đã dừng
  máy chủ tạm. Giữ nguyên trạng thái M13 NO-GO.

## M12 · THV2-SEC-002 · D93 · 17/12/2026

- Nguồn dba9011a cùng thay đổi local D92. PostgreSQL 17.6 tạm chạy Alembic head,
  Redis 8.4.0-alpine riêng trên loopback, FastAPI qua httpx ASGI, session theo
  yêu cầu. Hai tác phẩm giả cùng danh mục, đều nổi bật. Giữ truy vấn và cache
  thật, thay đồng hồ, bỏ giới hạn tần suất trong fixture.
- Trước sửa — Khi cache trượt, chặn ngay trước Redis EVAL bằng hai sự kiện, chờ
  phiên SQL khác commit HIDDEN hoặc PRIVATE rồi cho ghi tiếp. Danh sách có lọc
  và nổi bật trả cả hai thẻ trong 4/4 trường hợp. Lần đọc mới chỉ còn đối chứng.
  Không suy từ kết quả local sang production.
- Kiểm tra riêng sau commit với cache đã ấm, Redis CLIENT PAUSE 350 ms trên
  instance thử, timeout socket 50 ms, tắt retry. Cả bốn lượt và bốn lần phục hồi
  chỉ trả đối chứng. Không thay cấu hình Redis dùng chung.
- Mốc trước sửa — Mỗi nhóm 30 lượt tuần tự, p95 theo thứ hạng 29, tính thời gian
  HTTP trong tiến trình. Đếm lệnh SQL qua before_cursor_execute. Danh sách khi
  trúng/trượt 9,22/12,08 ms, nổi bật 8,01/10,77 ms. Mỗi endpoint 1/4 lệnh. Không
  đo mạng bên ngoài hoặc SLA. Giữ chặn M13.
- Sau phê duyệt —
  [Hai API dùng chung bước kiểm sau ghi](../../../backend/app/modules/public/catalog_query_service.py).
  [Kiểm thử hồi quy](../../../backend/app/tests/test_public_work_listing.py)
  dùng giao dịch thứ hai tại bước ghi. Trước sửa 4 ca mới thất bại, 2 ca timeout
  đạt. Sau sửa 34/34 kiểm thử liên quan đạt, 1.466 ca ngoài phạm vi, hai cảnh
  báo deprecation Starlette và websockets. Format, lint, typecheck đạt.
- Lặp trên cụm tạm cùng phiên bản và fixture. 4/4 phản hồi đang ghi và 4/4 lần
  đọc kế tiếp chỉ có thẻ đối chứng. 4/4 khi Redis tạm dừng và 4/4 sau khôi phục
  cũng đúng. Độ trễ khi tạm dừng 124,3–129,5 ms. Không giữ giao dịch qua I/O
  Redis, không lặp ghi khi trạng thái thay đổi.

| API       | Cache | SQL trước → sau | p95 trước → sau (ms) |
| --------- | ----- | --------------- | -------------------- |
| Danh sách | Trúng | 1 → 1           | 9,22 → 7,84          |
| Danh sách | Trượt | 4 → 5           | 12,08 → 13,89        |
| Nổi bật   | Trúng | 1 → 1           | 8,01 → 7,17          |
| Nổi bật   | Trượt | 4 → 5           | 10,77 → 13,21        |

- Thêm một lần kiểm cả nhóm sau khi ghi danh sách có dữ liệu. Mẫu nhỏ, không quy
  giảm p95 cache trúng cho thay đổi này. Nếu kiểm tra thất bại do thu hồi, truy
  vấn lại danh sách đầy đủ một lần với tham số gốc.
- Chrome → Next standalone 16.4.5 → FastAPI → PostgreSQL và Redis thật trên
  loopback. Dùng dữ liệu giả, chỉ nối hai endpoint danh mục, chặn service
  worker. Làm ấm danh sách lọc, bỏ danh mục, đổi generation, bấm Back và commit
  HIDDEN ngay trước EVAL. HTTP 200, tổng một, chỉ còn đối chứng. HTML và giao
  diện /works ở 390, 768, 1440 px cùng kết quả, không lỗi JS hoặc tràn ngang.
  Lần đầu thiếu đường dẫn Chrome đã loại khỏi kết quả.
- Giới hạn — Nội dung cache cũ vẫn có thể tồn tại đến khi thay thế hoặc hết TTL.
  Luôn kiểm tra ID khi đọc. Phép thử không bảo đảm thu hồi sau lần kiểm cuối
  hoặc sau khi phản hồi rời máy chủ. Cần kiểm C1 cho các bề mặt khác, PWA thật
  và staging theo D05.

## M12 · THV2-SEC-006 · D94 · 17/12/2026

- Node 24.18.0, npm 11.16.0. Bản cài tạm theo
  [test plan](../quality/TEST_PLAN.md), tắt script cài npm, so khớp hash sáu
  manifest và lockfile. Kiểm 3/3 gốc, 37/37 frontend, 1/1 contracts. So khớp
  SHA-256 của 1.073 tệp nguồn, cấu hình, kiểm thử và tài nguyên frontend đã sao
  chép. Giữ nguyên node_modules trên máy chính ở trạng thái D86, không thêm
  dependency.
- Next 16.4.5 build 99/99 trên Windows, check:installed --standalone đạt 27/27.
  Vitest 270 tệp, 1.392/1.392 đạt trong 200,75 giây. Có cảnh báo jsdom về
  scrollTo và điều hướng. Root 15 đạt, một ca thiếu GITLEAKS_BIN đã chạy riêng
  đạt với Gitleaks 8.30.1. Không chạy toàn bộ backend hay npm test.
- Chrome trên standalone với fixture D91 xác nhận Back đọc một lần, HTML mới
  loại thẻ đã ẩn, không lỗi JS. Luồng API thật cục bộ xem D93.
- Docker Desktop BuildKit, không dùng cache cho stage runner, apk upgrade thực
  thi. Next 16.4.5 tạo 99/99 trang tĩnh, image local 161.335.243 byte. Không gắn
  SHA ứng viên cho worktree chưa commit.
  - Index
    `sha256:d7854752b9f63388191d95a44e63630f2232a45c318c10884a7cbe765b10fd77`
  - Manifest linux/amd64
    `sha256:a3b3ca03cb7a701951e8ed5f56ce222592f55a420378faa1622ab769f8b87ddb`
  - Config
    `sha256:e5b140a81e3b18a489f73ff6db63d2e20a354c6bfa9d83cd09598f13c0edeb5f`
- Trivy 0.68.2, archive local, container quét không mạng. Xác minh SHA-256 của
  các blob và đối chiếu ImageID với config. Quét secret không giới hạn mức độ
  trong 17,61 giây, mã ra 0, không phát hiện. Lần quét lỗ hổng đầu không ghi
  được vào cache chỉ đọc, loại kết quả. Sao chép DB vào container tạm, quét đạt
  nhưng DB cũ. Tải DB v2 mới riêng, cập nhật lúc 01:08:52 UTC ngày 17/12/2026.
  Quét lại 29,75 giây, có cả os-pkgs và lang-pkgs, không có HIGH/CRITICAL, mã
  ra 0. Chỉ lưu số liệu đã lọc.

### Backend và đối chiếu hai image D94

- Sao chép và kiểm hash 728 tệp backend dùng cho bản dựng, bỏ app/tests theo
  .dockerignore. Python 3.12.13, Hatchling 1.27.0. Kiểm tra 21 pin runtime, 8
  pin dev và 530 tệp wheel. Chấp nhận bản gốc, từ chối 11 bản sửa. SHA-256 wheel
  cục bộ `41633a379efb89404f39a93b18681951c23ca62d14345cac9505d3317dd0d1c8`. Hai
  ca test_backend_dependencies đạt trong venv Windows với 112 gói runtime và
  tổng 126 gói gồm dev. Kết quả này tách riêng với Linux.
- Dựng backend với --no-cache-filter runtime. Đã chạy apk upgrade.
  - Index
    `sha256:304038116b9f07ac456df79b9c15f6082dd505781e71e542469a572b06f152e4`
  - Manifest linux/amd64
    `sha256:e48f02b86c1be520c064285a07cc55e22b3e3dc09df8a2f55459a20829f9665c`
  - Config
    `sha256:f064f9a9921f286cbad5c62bd049fce66aa048303d134c634298e7ddcf8d6327`
- SHA-256 catalog_query_service.py trong site-packages khớp tệp D93 tại
  workspace. Trivy 0.68.2 ngoại tuyến, DB như trên ngày 17/12. ImageID khớp
  config. Secret 29,84 giây, 0 phát hiện. HIGH/CRITICAL 40,30 giây, 0 phát hiện,
  có os-pkgs và lang-pkgs. Cả hai trả mã 0.
- check-image-size.sh trên Docker Desktop báo backend 153/320 MiB, frontend
  154/310 MiB. Phải kiểm lại trên runner. Chưa kiểm health/ready toàn stack,
  chưa có artifact CI của SHA ứng viên, digest registry hay duyệt phát hành. Giữ
  SEC-006 IN_PROGRESS.

## M12 · THV2-SEC-002 · D95 · 17/12/2026

- Nhánh modernization/thv-2.0, HEAD dba9011a cùng thay đổi local D94.
  [Dịch vụ](../../../backend/app/modules/public/detail_service.py),
  [truy vấn](../../../backend/app/modules/public/catalog_repository.py),
  [hồi quy](../../../backend/app/tests/test_public_work_detail.py).
- Trước sửa — 15/18 ca hồi quy mới thất bại trên SQLite. Khi thay đổi trạng thái
  tác phẩm chính trong lúc GET hoặc SET, phản hồi vẫn hiển thị nội dung hoặc
  thiếu noindex. Sau commit trên thẻ liên quan, cache tác phẩm chính vẫn trả thẻ
  cũ. Ca độc lập PostgreSQL tái hiện cùng kết quả.
- Lab — FastAPI ASGI, PostgreSQL 17.6 tạm, Alembic head, Redis 8.4.0-alpine
  riêng trên loopback. Dùng dữ liệu giả và session riêng cho từng yêu cầu, bỏ
  giới hạn tần suất trong fixture. Thử tác phẩm chính hoặc một thẻ liên quan,
  HIDDEN/PRIVATE/UNLISTED, bốn thời điểm gồm sau commit khi cache ấm, trong GET,
  trong EVAL và timeout sau commit. Tạm dừng Redis riêng 350 ms, timeout 50 ms
  và không retry. Giữ thẻ đối chứng.
- Trước sửa 9/24 phản hồi đầu đạt. Sau sửa 24/24 phản hồi đầu và 24/24 lần đọc
  tiếp theo đạt. Liên kết không niêm yết giữ 200 và X-Robots-Tag noindex,
  nofollow. Tác phẩm bị ẩn hoặc riêng tư trả 404. Cả ba thay đổi trên thẻ liên
  quan đều loại thẻ khỏi phản hồi, giữ thẻ đối chứng.
- Đo cùng fixture, 30 lượt tuần tự mỗi nhóm, HTTP trong tiến trình, p95 theo
  hạng 29. Cache trúng 8,45 → 9,50 ms, 1 → 2 lệnh SQL. Cache trượt 14,56 → 18,88
  ms, 9 → 10 lệnh. Thêm một truy vấn chung, không suy ra SLA.
- Sau sửa, 89/89 pytest liên quan đạt, 1.429 ngoài phạm vi, hai cảnh báo
  deprecation. Ca hồi quy dùng SQLite trong bộ nhớ để giảm thời gian tạo DB.
  format:check, lint, typecheck gồm mypy 531 tệp và git diff --check đạt. Chưa
  chạy toàn bộ backend. Không thay frontend.
- Kiểm Chrome riêng — Xét duyệt tự động không chạy bước ghép Chrome và
  PostgreSQL ngoài sandbox vì workspace hết tín dụng xét duyệt. Dùng Next
  standalone 16.4.5 D94, API chi tiết FastAPI trong sandbox, SQLite và
  FakeRedis. Các API khác dùng phản hồi giả, chặn service worker. Lần chạy đầu
  hết giờ khi đóng stdin, loại khỏi kết quả. Sau khi đóng đúng luồng, Chrome xác
  nhận HTML và DOM chỉ còn thẻ đối chứng cùng tác phẩm chính ở 390/768/1440 px,
  không tràn ngang hoặc lỗi JS. Ở 390 px, UNLISTED giữ nội dung với noindex. Khi
  ẩn tác phẩm, API 404. HTML Next đã stream trả 200, noindex và không chứa tên
  cả ba tác phẩm. Không tính đây là 404 ở tầng HTML.
- Review — Không giữ giao dịch qua I/O Redis. Không sửa xác thực, quyền, chứng
  nhận, đường dẫn, cấu trúc API hoặc thiết kế. Chưa kiểm staging, PWA đã cài,
  thu hồi sau lần kiểm cuối hoặc phản hồi ngoài API chi tiết. D94 không bao gồm
  thay đổi backend này.

## D96 · SEC-006 · Kiểm lại bản đóng gói sau D95 · 17/12/2026

- Bản sao sạch đối chiếu 728 file backend. Python 3.12.13, Hatchling 1.27.0. Phụ
  thuộc trực tiếp khớp 21 runtime và 8 dev, môi trường 112 và 126 gói tương ứng.
  Kiểm tra phụ thuộc Windows 2/2. Wheel 530 file, SHA-256
  `11b75a6c8b9bb90f3d4d395b72350ce2ab49174870114579754de5f0526529ef`. Chấp nhận
  bản gốc và từ chối 11 biến thể đã sửa.
- Docker linux/amd64, build lại tầng runtime. Image 153 MiB trong mức 320.
  SHA-256 của catalog_repository.py và detail_service.py trong image khớp
  workspace. Đối chiếu index từ build với image local và kiểm chuỗi băm bản
  xuất.
  - Index
    `sha256:3ffdd605d1e126faaa94ff6ecfd51b623b5b90b8d54542d1b4751bcd0cde5d55`.
  - Manifest
    `sha256:faec43f26b1786e8e9827ae2186441b6f6465a8c803e8e2799e752adcb3ba837`.
  - Config
    `sha256:d73296e6529c41793488c2b4de81b1552f20842fd65b000e9eca727a48ed26a7`.
- Trivy 0.68.2 ngoại tuyến với DB D94. Quét secret không lọc mức độ, không phát
  hiện. Quét OS và gói ngôn ngữ không phát hiện HIGH hoặc CRITICAL. Áp dụng cho
  bản local sau D95. Chưa chứng minh cặp image cùng SHA ứng viên trên CI hay
  staging.

## D97 · SEC-002 và SEC-006 · Tìm kiếm, gợi ý và tác phẩm liên quan · 17/12/2026

Người dùng duyệt D97 tại local. Nhánh modernization/thv-2.0 tại dba9011a kèm
thay đổi chưa commit. Chỉ dùng dữ liệu giả. So sánh cache cũ khi chưa đổi
generation với truy vấn không cache. SQLite ban đầu trả sai 9/9. Bộ hồi quy mở
rộng trong
[test_search_cache_visibility.py](../../../backend/app/tests/test_search_cache_visibility.py)
tái hiện 24/24 ca sai trước sửa, sau sửa đạt 24/24 cả lượt đầu và đọc lại. Kiểm
mục đối chứng, tag mất tác phẩm cuối và trang kích thước 1 cần bù kết quả cùng
cursor.

- PostgreSQL 17.6 qua Alembic và Redis 8.4.0 tạm trên loopback. Ba tác phẩm cùng
  danh mục. Phiên ghi độc lập commit PRIVATE, UNLISTED hoặc HIDDEN khi cache đã
  ấm hoặc trong lúc chờ EVAL. Mỗi nhóm có 6 ca. Trước sửa, cả 4 nhóm đều sai
  6/6. Sau sửa tìm kiếm, gợi ý, thẻ liên quan và nguồn đều đạt 6/6, tổng 24/24.
- SQLite với Redis mô phỏng. Đổi trạng thái khi ghi cache gặp TimeoutError
  12/12, khi giải phóng khóa gặp TimeoutError 3/3 và khi chờ ghi sự kiện 3/3.
  Đây là kiểm thử lỗi mô phỏng.
- Chrome qua Playwright, Next standalone D94, FastAPI trên SQLite và cache bộ
  nhớ. Chuyển yêu cầu gợi ý đến API local, mô phỏng dữ liệu ngoài phạm vi. Gõ
  lại cùng từ khóa trên /works và kiểm DOM sau mỗi lần tải, đọc kèm hai API tìm
  kiếm và liên quan. Công khai 390 px, riêng tư 390 px, không niêm yết 768 px,
  ẩn 1440 px đều đúng. Không tràn ngang hoặc lỗi JS. Không kiểm PWA đã cài hay
  Back trong lần này.
- npm run test:backend với bộ lọc search, public_work_listing, public_catalog,
  public_work_detail, public_work_api, public_media, public_seo và
  public_work_editor đạt 160/160, bỏ chọn 1.382, hai cảnh báo deprecation của
  Starlette và websockets. Format, lint, typecheck đạt. Không sửa frontend. Chưa
  chạy toàn bộ pytest hay E2E.
- Review đường trúng và trượt cache, trả khóa, điều kiện danh mục, chứng nhận,
  hồ sơ thử, nguồn, đối chứng công khai và thứ tự. Không thay hợp đồng HTTP hay
  quyền. Thống kê sự kiện có thể lệch nếu phải đọc lại trang. Không suy rộng kết
  quả sang dữ liệu đã gửi, chia sẻ, media, xác minh, lịch sử hay staging.

### Chi phí tại biên dịch vụ

Lab PostgreSQL và Redis như trên, 30 lượt tuần tự mỗi ô, p95 là mẫu thứ 29 sau
sắp xếp. Trượt cache bằng cách xóa DB Redis tạm chuyên dụng trước từng lượt
ngoài thời gian đo. Tính cả ghi sự kiện tìm kiếm. So sánh trước với lượt cuối
sau sửa có chạy kiểm thử khác song song. Không dùng làm số đo API staging hay
cam kết độ trễ.

| Luồng     | SQL trúng | p95 trúng (ms) | SQL trượt | p95 trượt (ms) |
| --------- | --------- | -------------- | --------- | -------------- |
| Tìm kiếm  | 4 → 5     | 4,96 → 6,79    | 6 → 7     | 9,12 → 11,49   |
| Gợi ý     | 0 → 1     | 1,43 → 7,89    | 2 → 3     | 8,61 → 14,57   |
| Liên quan | 0 → 1     | 1,44 → 5,89    | 4 → 5     | 6,61 → 13,26   |

Thêm một truy vấn theo nhóm khi có dữ liệu và bật cache. Trang tìm kiếm stale
còn cần chạy lại truy vấn gốc. Chưa đo riêng nhánh này. Gợi ý và liên quan khi
trúng cache nay cần DB. Cần đo lại với dữ liệu đại diện và tải đồng nhất trên
staging theo D05.

### Bản đóng gói thay D96 để kiểm tại local

- Bản sao sạch khớp 728 file. Python 3.12.13, Hatchling 1.27.0. Khớp 21 pin
  runtime, 8 dev, 530 file. Chấp nhận wheel gốc, loại 11 bản sửa. SHA-256 wheel
  `de74234095a3085b7f1e4867e746c3d45087bab309c135839cf7aca213ddcfb3`.
- Linux amd64, build lại tầng runtime. Image backend 153/320 MiB. Bốn file
  repository, service của tìm kiếm và discovery khớp SHA-256 trong image và
  workspace. Kiểm chuỗi digest và đối chiếu ID trong báo cáo Trivy 0.68.2 ngoại
  tuyến với DB D94. Không phát hiện secret, không phát hiện HIGH/CRITICAL ở gói
  hệ điều hành và ngôn ngữ.
  - Index
    `sha256:3c45882bd37086c35a4e76f6c28a8f5dd0569fae03fc46a930dccfb705744ce8`.
  - Manifest
    `sha256:ed41479b04835a5eb76e4ff423011e1246cc5c635d692d9698a1fb6bcc2b041b`.
  - Config
    `sha256:50cda0279a00cbcf78ac093cfdc01a15881b9256533c93b4d7c156983adb430f`.
- SEC-006 IN_PROGRESS. Chưa có cặp digest CI cùng SHA ứng viên. SEC-002 BLOCKED
  chờ đủ C1. Chưa truy cập staging hoặc production, chưa push hay phát hành.

## D98 · SEC-002 · QR và ảnh chia sẻ · 17/12/2026

- Local tại dba9011a kèm thay đổi chưa commit. SQLite với phiên ghi khác. Trước
  sửa, thử ban đầu cho thấy 3 mã QR và 4 chuyển hướng vẫn được trả khi đã mất
  quyền. Bộ hồi quy mở rộng
  [QR](../../../backend/app/tests/test_public_share_qr.py) trước sửa sai 8/10.
  Sau sửa, chặn trường hợp ẩn, riêng tư, không niêm yết và thu hồi link ở cả
  bước tạo QR và chuyển hướng. Hai đối chứng công khai đạt. Pytest chọn share,
  qr, public_work_detail và engagement đạt 83/83, bỏ chọn 1.469, hai cảnh báo.
- [Kiểm thử ảnh](../../../frontend/src/app/publication-share-image.test.tsx)
  trước sửa sai 6/9, sau sửa đạt 9/9 trong 26 kiểm thử Vitest chọn lọc. Kiểm 404
  rỗng khi ngừng công khai, thay ảnh, thay ID hoặc API lỗi. Giữ nguyên PNG dự
  phòng cho tác phẩm còn hợp lệ.
- Đối chiếu 1.065 file của bản cài D94 trước build Next 16.4.5. Build đạt 99
  trang tĩnh. Chrome thật chạy standalone và API giả trên loopback. Trước sửa
  hai lượt thu hồi lúc chờ ảnh đều trả 200. Sau sửa cả hai trả 404, có no-store.
  Tác phẩm đã ẩn chỉ gọi chi tiết một lần, không gọi media. Ảnh động và ảnh dự
  phòng hợp lệ đều trả 200, hai lần đọc chi tiết và một lần đọc media mỗi ca.
  Không đo p95 trên staging.
- Code review kiểm tra bước ghi nhận lượt quét chỉ chạy một lần, giữ header cho
  ảnh hợp lệ, bỏ stream không còn đủ điều kiện. Giới hạn ở thời điểm đọc cuối,
  không thu hồi bản bên thứ ba đã lưu. E2E rộng phát hiện bộ chọn Danh mục khớp
  cả liên kết xóa bộ lọc. Đã giới hạn vào trường chọn category. Còn kiểm media
  D99 và C1 trên staging.

### D98 · Kết quả E2E bổ sung

Lệnh test:e2e ở root chuyển tiếp sai tùy chọn lọc nên chạy cả public.spec.ts.
Next dev trên desktop hết hạn 120 giây ở điều hướng thư viện, ca ảnh đạt. Khi
chạy standalone, phát hiện bộ chọn Danh mục khớp hai phần tử, đã sửa để kiểm giá
trị trường select. Đặt đúng APP_BASE_URL loopback và sửa bản sao thư mục public
trong môi trường tạm, đối chiếu SHA-256 font Noto Serif Bold với workspace.
Không thay font, thiết kế hay cấu hình ứng dụng. Chạy lại
[e2e/public.spec.ts](../../../frontend/e2e/public.spec.ts) qua run-e2e.mjs với
E2E_EXTERNAL_SERVERS, mock-auth-server và Next 16.4.5 standalone. Desktop Chrome
2/2, mobile Chrome 2/2. Gồm bộ lọc, QR, tra cứu, font, sitemap và ảnh chia sẻ.
Chưa xác nhận lại khởi động lạnh dev hoặc PWA cài thật.

## D99 · SEC-002 và SEC-006 · Phân phối media · 17/12/2026

- Cùng workspace D98, fixture giả. Mô phỏng ban đầu vẫn trả ảnh trong 3/3 ca
  thay đổi trạng thái khi đọc tệp. Bổ sung
  [kiểm thử media](../../../backend/app/tests/test_public_media_delivery.py) với
  SQLite, hai phiên SQLAlchemy, thay đổi ở bước đọc nội dung. Bộ trước sửa sai
  8/32 gồm 5 ca thu hồi và 3 ca header poster. Sau sửa cả 32 đạt trong nhóm
  pytest 110/110, bỏ chọn 1.449, hai cảnh báo deprecation. Không cộng dồn với
  D98 vì có giao nhau.
- Phủ ẩn, riêng tư, xóa tệp, bỏ đồng ý công khai, gỡ liên kết, đối chứng công
  khai và không niêm yết. Kiểm poster lưu sẵn và chuyển hướng, Range 206, giới
  hạn đoạn video và từ chối trước khi gọi nhà cung cấp. Không gọi kho media
  thật.
- Chrome với FastAPI trên loopback, SQLite và provider giả. Origin HTML phục vụ
  riêng bằng Playwright. Cùng URL bìa trả 200 có dữ liệu, sau đó 404 khi phiên
  khác commit PRIVATE trong lúc đọc, tiếp tục 404 ở lượt sau. Provider chỉ được
  gọi hai lần. Cả ba có no-store tại biên HTTP.
- Đo tại biên dịch vụ, bản sao D97 và mã D99. SQLite, cùng fixture ảnh lịch sử,
  mô phỏng đọc và cắt ảnh, một lần làm nóng và 30 lượt tuần tự mỗi bản. P95 lấy
  mẫu thứ 29. Số lệnh SQL mỗi lượt từ 3 lên 6, p95 từ 10,01 lên 16,97 ms. Chi
  phí gồm đọc lại quan hệ và tệp, ngữ cảnh xuất bản và điều kiện công khai. Máy
  có chạy kiểm tra khác đồng thời. Không suy rộng cho tải VPS hay p95 API.
- Review kiểm tra lại sau khi chờ, so sánh thuộc tính nguồn trước khi ORM nạp
  lại, giữ bước kiểm quản trị và không giữ giao dịch qua xử lý ảnh. Còn rủi ro
  bản sao, URL đã phát và thay đổi sau lần kiểm cuối. Chưa diễn tập thu hồi bên
  nhà cung cấp.
- Format và lint đạt sau khi chuẩn hóa tệp test ảnh, typecheck đạt. Kiểm tra
  wheel từ 728 file backend đã đối chiếu. Python 3.12.13 và Hatchling 1.27.0,
  khớp 21 pin runtime, 8 dev và 530 file. SHA-256
  `c5247cc1abbdd83e9c10f52faf7153ca7879e4ad7617015caa44ce64a69fa138`. Nhận bản
  gốc và loại cả 11 biến thể. Chưa quét hai image mới. Không dùng kết quả Trivy
  cũ để nghiệm thu mã hiện tại. D05, D06 và M13 còn hiệu lực.

## D100 · SEC-006 · Image sau D98–D99 · 17/12/2026

Nguồn dba9011a kèm thay đổi chưa commit. BuildKit linux/amd64 với
no-cache-filter runner và runtime tương ứng. Đối chiếu index từ log build,
manifest và config trong archive cùng ID trong báo cáo. Trivy 0.68.2 tắt mạng,
DB v2 D94 cập nhật 17/12 lúc 01:08 UTC, cả os-pkgs và lang-pkgs. Hai image đều
không phát hiện secret hoặc HIGH/CRITICAL. Không có bằng chứng release CI.

| Image    | Đối chiếu                                   | MiB     | Quét secret / lỗ hổng |
| -------- | ------------------------------------------- | ------- | --------------------- |
| Frontend | 964 file, Next 16.4.5, 99 trang tĩnh        | 154/310 | 19,98 / 34,78 giây    |
| Backend  | 728 file, 7 module khớp SHA-256 trong image | 153/320 | 21,44 / 35,58 giây    |

SHA-256 theo thứ tự index, manifest, config.

- Frontend — `0647d03ffd67c47a6a70892ab3a88365d1a4e5eb3b4f48b3a3a4fbcb12cce71a`,
  `13c5391bb3fa6e262a2e1ce65d9f215d9f3229a1d85d196e7fa0ffaad4f226e6`,
  `2d4f3eed785e4c5bf839c232038c831edd435481ef95ecb085061f45a3a3f756`.
- Backend — `1fd8437e0328785ad1751cfc01338bd5a32ccf83832d9634cb848aaa14b247e1`,
  `0eb9ea76479eb9ca1f807f932d1cbbdc6f3bafec08c90e5702105e4fb95bc50b`,
  `416c8a9d3b950eea2a634c7f80681dd982501be6b101b0a5bb0ab179866b6a12`.

## D101 · SEC-002 và SEC-006 · API xác minh · 17/12/2026

- Local, nguồn D100 cộng sửa backend. Mô phỏng chuyển trạng thái trong lúc lấy
  proof từ cache, gateway và ghi cache. Trước sửa 9/9 lượt đầu báo VALID, lần kế
  mới REVOKED.
  [Kiểm thử trạng thái](../../../backend/app/tests/test_public_verification.py)
  trước sửa sai 17 ca mới, 9 ca cũ đạt. Sau sửa kiểm cả mất kết nối gateway, hết
  hạn, thay phiên bản, mất kết quả, đổi metadata, ẩn liên kết tác phẩm và audit
  ghi đúng trạng thái một lần.
- [SQLite hai phiên](../../../backend/app/tests/test_public_dossier_verification.py)
  giữ entity trong phiên đọc, phiên khác commit thu hồi. Token của phiên bản 1
  vẫn trỏ về bản 1 và đọc được REVOKED. Bộ pytest chọn lọc xác minh, tài liệu,
  danh mục, API công khai, repository và rebrand đạt 62/62, bỏ chọn 1.514. Năm
  cảnh báo deprecation từ Starlette, websockets và bộ chuyển datetime SQLite.
- So sánh D100 và D101 cùng fixture SQLite, tra số bằng, cache proof giả, audit
  SQL thật. Một lượt làm nóng, 30 lượt tuần tự mỗi bản, đo trong dịch vụ sau khi
  nạp trước entity. SQL từ 2 lên 3, p95 mẫu thứ 29 từ 16,47 xuống 15,13 ms. Khi
  phiên ghi đổi trạng thái trong cache.set, kết quả từ VALID thành REVOKED. Máy
  đồng thời chạy tác vụ khác, không kết luận nhanh hơn hoặc đạt SLA.
- Review giữ khóa tra cứu đã chuẩn hóa, không gọi lại gateway, không thay phiên
  bản lịch sử. Không xác nhận RPC thật hay staging. Wheel D101 SHA-256
  `56dbb0d60268acbc86ed0dd9ba630e2bdc3cb0b0edf37985928bcd06c296b48d`. Khớp 21
  pin runtime, 8 dev, 530 file, nhận bản gốc và loại 11 bản sửa.
- Image backend sau D101, cùng quy trình D100, 728 file nguồn, 7 module trong
  image khớp hash, 153/320 MiB. Trivy offline quét secret 25,92 giây, OS và gói
  ngôn ngữ 49,19 giây, không phát hiện secret hay HIGH/CRITICAL. Index
  `sha256:4927da5a820402d0433031c640ee771597256aedb0122bdb46d804001505a544`,
  manifest
  `sha256:12b01e07f050118cd39d5e82150b6ab2c37240a29c4b43cbb5332e800c9bb747`,
  config
  `sha256:350c51cafd25ef9b9140057d26adf24bf683b1d9bfa9377edf0d6fff88b6b6f8`.
  Chưa gắn SHA ứng viên trên CI.

## D102 · SEC-002 và SEC-006 · Xác minh sau mất mạng và khôi phục trang · 17/12/2026

- Trước sửa, Chrome 390 px giữ thông báo có hiệu lực khi ngoại tuyến và khi mô
  phỏng pageshow có persisted. Back thực tế tải lại, kết nối lại cũng đã lấy
  đúng trạng thái. Bốn ca Vitest mới thất bại trước sửa. Đã cô lập trạng thái
  mạng giữa các test để tránh lỗi dây chuyền.
- [VerificationPanel](../../../frontend/src/components/public/verification-panel.tsx)
  ẩn kết quả và lịch sử trước khi lưu trang, khi tab ẩn hoặc mất mạng. Khi tiếp
  tục, tách khóa của cả hai truy vấn khỏi lượt trước. Review kiểm phản hồi đến
  muộn và tránh refetch kép khi focus hoặc nối mạng. Vitest 58/58 trong
  verification-panel, digital-certificate và public-library, gồm chuyển trạng
  thái hiển thị trong jsdom.
- Format, lint và typecheck đạt. Bản sao sạch khớp 1.065 tệp nguồn và cấu hình
  frontend, Next 16.4.5 build 99 trang. Playwright với Next standalone và
  mock-auth-server trên loopback chạy public.spec.ts và
  public-verification.spec.ts đạt 7/7 desktop (17,9 giây) và 7/7 mobile (20,2
  giây).
- Chrome 390, 768 và 1.440 px, mỗi kích thước có 3 lượt VALID trước và 3 lượt
  REVOKED sau khi quay lại. Đã thử offline/online, Back thật và mô phỏng
  pagehide/pageshow có persisted, không tràn ngang. Back thật có
  persisted=false. Chrome headless không phát sự kiện ẩn tab khi thử chuyển tab.
- Service worker thật tại /sw.js, hai tab 390 px, 4 lượt xác minh. Cả hai ẩn kết
  quả khi mất mạng. Tải lại tab thứ hai nhận trang ngoại tuyến, Cache Storage
  chỉ có /offline. Nối mạng lại, tab đầu tự kiểm, tab thứ hai tải lại, cả hai
  hiện thu hồi.
- Image frontend linux/amd64 khớp 964 tệp đầu vào, Next 16.4.5, 154/310 MiB.
  Trivy 0.68.2 dùng DB offline D94 như D100. Không phát hiện secret (27,48 giây)
  hoặc HIGH/CRITICAL trong gói hệ điều hành và thư viện (40,55 giây). SHA-256
  index `57acc469345ddc3c5611c5810e0ad9a83ecd8bfad5357d26c8acd9e621637edf`,
  manifest `2823f8443bcaface127f6855e2503c48dc1f1f4e62593edfd37eea98675bdbaa`,
  config `5fd953e0e21489fcc907ddb8b8868e6616b8aae1c6b45bb6db002d9005a71a71`.
- Còn BFCache thật, PWA đã cài trên thiết bị, CI cùng SHA và C1 staging đúng
  digest. Chưa chạy toàn bộ npm test. SEC-002 BLOCKED, SEC-006 IN_PROGRESS.
  Không phát hành.

## D103 · SEC-002 · Back, BFCache và chuyển tab trên Chrome · 17/12/2026

- Nhánh modernization/thv-2.0, HEAD dba9011a và thay đổi local. Đối chiếu 1.065
  tệp frontend, cấu hình và E2E trước khi thêm
  [public-return.spec.ts](../../../frontend/e2e/public-return.spec.ts). Dùng lại
  bản standalone D102 Next 16.4.5 và mock trên loopback, Chrome 159.0.8154.59.
  Không sửa mã chạy, build, header thật, quyền hay thiết kế.
- Bỏ cờ tắt BFCache của Playwright. Trên /verify và /verify/demo-token, Back với
  header gốc tạo tài liệu mới. Chrome báo no-store cho tài liệu và tài nguyên do
  JavaScript yêu cầu. Bài kiểm BFCache không nhận tín hiệu persisted khi giữ
  nguyên header.
- Chỉ trong bài BFCache, bộ kiểm thử đặt private, no-cache trên HTML giả. Chrome
  khôi phục thực sự. Tại pageshow có isTrusted và persisted, không có bằng, lịch
  sử hoặc thẻ cũ. Khi giữ phản hồi API, dữ liệu cũ vẫn ẩn. Khi nhả, bằng và lịch
  sử cùng báo thu hồi. Trên /works, danh sách và mục nổi bật cùng rỗng, mỗi phần
  một GET. Kiểm riêng 390 và 1.440 px không có pageerror.
- Playwright standalone public-return, public-verification và public đạt 11/11
  desktop (20,0 giây) và 11/11 mobile (21,7 giây), gồm 8 lượt mới. Bộ
  catalog-return chạy riêng trên cùng standalone đạt 26/26 desktop và 26/26
  mobile (32,8 giây mỗi nhóm). Tổng 74/74.
- Dev ban đầu có Fast Refresh khi biên dịch /robots.txt, mobile báo lỗi khởi tạo
  router và không hiện kết quả thu hồi. Dùng ảnh tĩnh sẵn có làm trang trung
  gian để thử Back. Trên bản cuối, dev đạt 2/2 desktop và 2/2 mobile (offline và
  Back). Hai ca BFCache mỗi kích thước chỉ chạy trên standalone. Đã dừng các máy
  chủ thử nghiệm.
- Chuyển tab bằng Playwright mặc định không phát visibilitychange, kể cả mở
  Chrome có cửa sổ. Chrome tạm kết nối CDP với noDefaults=true phát hai sự kiện
  thật. Tại /verify/demo-token, khi ẩn không còn bằng. Khi hiện lại, DOM chưa
  hiển thị hiệu lực cũ, một lần tra cứu lại cho kết quả thu hồi.
- Root 15 đạt và 1 bỏ qua ban đầu. Ca Gitleaks chạy riêng với bản ghim 8.30.1
  đạt. Vitest theo lock đạt 1.403/1.403 trên 270 tệp, jsdom cảnh báo scrollTo và
  navigation. Format, lint và typecheck đạt. Bản cuối kiểm riêng ESLint và
  TypeScript theo lock.
- Phạm vi local với dữ liệu giả. Chưa có PWA đã cài trên thiết bị, C1 staging,
  CI cùng SHA hay duyệt phát hành.

## D104 · SEC-002 · Thư viện khi chuyển tab · 17/12/2026

Chrome tạm như D103, /works dùng header gốc, đợi cả hai phần và bộ lọc sẵn sàng.
Khi tab bị ẩn, đặt fixture cho cả hai API trả rỗng. Trở lại trước 30 giây. Ở
390, 768 và 1.440 px đều nhận hai sự kiện visibilitychange thật theo thứ tự
hidden rồi visible. Sau 2,5 giây, mỗi trường hợp có 0 GET danh sách, 0 GET nổi
bật và cả hai vùng vẫn hiển thị thẻ. Dữ liệu SSR chưa được đọc lại. Không suy
diễn ảnh hưởng trên production. [D104](../DECISIONS.md) đã được duyệt sửa tại
local. SEC-002 vẫn BLOCKED.

### Sau khi sửa D104

- [PublicLibrary](../../../frontend/src/components/public/public-library.tsx)
  hủy yêu cầu cũ, đánh dấu hết hạn đúng các khóa đang dùng và tạm dừng khi tab
  ẩn, mất mạng hoặc được lưu vào BFCache. Tab trở lại chỉ đọc khi có mạng, giữ
  dữ liệu cũ ẩn lúc chờ và lúc lỗi. Không thay API hay điều kiện công khai.
- Trước sửa, 4 ca mới thất bại trong
  [Vitest thư viện](../../../frontend/src/components/public/public-library.test.tsx).
  Sau sửa 41/41 đạt. Bao gồm ẩn tab, offline, hai sự kiện chồng nhau, hủy yêu
  cầu của trang đã lọc và trả muộn sau lỗi. Bộ lọc không gọi phần nổi bật.
- Lặp trên Chrome 159 với cùng fixture và ba chiều rộng. Mỗi lần đều có hai sự
  kiện thật hidden và visible, từ 0 lên 1 GET danh sách và từ 0 lên 1 GET nổi
  bật. Cả hai vùng hết thẻ cũ khi dữ liệu mới rỗng. Khác với D103, phép thử
  chuyển tab này giữ nguyên header.
- Playwright 38/38 desktop và 38/38 mobile, gồm catalog-return, public-return,
  public-verification và public.
  [Bài hồi quy](../../../frontend/e2e/public-return.spec.ts) bổ sung mất mạng
  ngay khi đang ở thư viện. Thẻ biến mất lúc mất mạng, trong khi đợi và khi API
  trả rỗng. Cả hai phần chỉ gọi lại một lần.
- Next 16.4.5 trong bản sao cô lập, Webpack dựng 99 trang. Format, lint và
  typecheck đạt. Không có số liệu p95 staging. Không tính Chrome mô phỏng mobile
  là PWA cài trên thiết bị.

### D104 · SEC-006 · Bản dựng có thay đổi thư viện

- Vitest theo lock sau D104, 1.407/1.407 ca trên 270 tệp. Còn cảnh báo jsdom về
  scrollTo và điều hướng. Bản standalone và 76 lượt E2E nêu trên khác với image
  dùng để quét.
- Dựng lại image frontend linux/amd64 từ 964 tệp đầu vào đã đối chiếu, Next
  16.4.5, 161.335.949 byte (154/310 MiB). SHA-256 index
  `f002ef8b1a00c200a1e25a7810f9acaaec2fc39b413a7f2dae755974d1d032af`, manifest
  `b4041f8359cd5a1afa223fe2bca655a14186985d32d8f19bb5bf8bcab98c0d6e`, config
  `914465842a2a30785bc4517747e91094edc669d802ab398405ab3a80ffa4e4b9`.
- Trivy 0.68.2, DB offline D94 cập nhật ngày 17/12 UTC, kiểm trùng ID cấu hình.
  Không phát hiện secret (37,81 giây) hoặc HIGH/CRITICAL trong gói OS và thư
  viện (57,20 giây). Chỉ dùng D104 cho lần quét frontend này. Còn CI và đối
  chiếu staging đúng digest.

## D105 · M12 · Hồi quy và đối chiếu PostgreSQL · 17/12/2026

- Chạy riêng từng nhóm root, frontend và backend để cô lập môi trường. Trước sửa
  fixture, từ backend chạy
  `python -m pytest app/tests -q --tb=short --disable-warnings --maxfail=4`,
  1.569 đạt, 7 bỏ qua, 359 cảnh báo trong 1.810,22 giây. Không phân loại lại
  từng cảnh báo trong lượt này.
- [Fixture quảng cáo](../../../backend/app/tests/test_advertising_postgres_concurrency.py)
  thất bại khi kiểu citext không nằm trong đường tìm kiếm và khi giá trị khóa
  ngoại chưa được sinh. Rà soát phát hiện thêm truyền sai đối tượng phiên. Khi
  chạy độc lập còn thiếu model liên quan đến media. Sửa riêng bài kiểm thử,
  không đổi mã dịch vụ hoặc làm yếu điều kiện tranh chỗ.
- PostgreSQL 17.6 tạm trên loopback. Sau sửa, bài quảng cáo độc lập trên DB
  trống đạt, 1 cảnh báo, 0 bảng public. Cụm mới có migration head và dữ liệu giả
  đạt 6/6 trong 58,06 giây, 1 cảnh báo. Gồm giữ vị trí quảng cáo cuối, gửi cùng
  bản nháp, chấp nhận cùng lời mời và ba luồng webhook D89. Đã dừng cụm thử.
  Kiểm lại Ruff format, lint và mypy backend đạt.
- Đây là lượt bổ sung cho sáu ca bị bỏ qua. Không chạy lại toàn bộ backend sau
  sửa fixture. Còn ca gateway cần Anvil với registry thử và tài khoản local,
  chưa bật BLOCKCHAIN_INTEGRATION. SEC-003 chờ review và staging. Không deploy.

## D106 · SEC-006 · Ca Anvil còn thiếu của D105 · 17/12/2026

- Nhánh modernization/thv-2.0 tại dba9011a cùng thay đổi local. Foundry v1.7.1
  có sẵn, Anvil chain 31337, cổng 8545 chỉ mở trên loopback. Dùng tài khoản thử
  của nút mới. Không dùng khóa riêng, không ghi log nút hoặc thay manifest.
- Solidity 0.8.30. Khớp 7/7 tệp nguồn theo metadata của artifact, ABI, địa chỉ
  của manifest local và bytecode chạy sau khi tạo registry thử. Không biên dịch
  lại hoặc đổi hợp đồng.
- [Gateway](../../../backend/app/tests/test_blockchain_gateway.py) 1/1 đạt, 3
  cảnh báo, 0,88 giây. Đọc đúng bằng phiên bản 1, chưa thu hồi, kiểm bằng chứng
  tài liệu đúng và từ chối giá trị bị thay đổi. Đã dừng nút.
- Kết hợp D105, cả 7 ca từng bỏ qua đã được chạy riêng và đạt. Không tính thành
  một lần chạy toàn bộ mới, không thay cổng CI cùng SHA hay D05.

## D107 · SEC-002 và MOB-002 · Hai tab khi thay service worker · 17/12/2026

- Chrome 159 trên bản standalone D104 và API giả loopback.
  [Playwright](../../../frontend/e2e/pwa-install.spec.ts) mở /works và
  /verify/demo-token, dùng cùng worker qua hai URL để kích hoạt install và
  activate. Không phải nâng hai build khác nhau.
- Ban đầu kiểm controller quá sớm khi cache cũ chưa được dọn. Sau khi đợi trạng
  thái activated, cả hai tab giữ nguyên timeOrigin, cache cũ của THV bị xóa,
  cache thử ngoài THV được giữ, chỉ có tài liệu /offline. Các thẻ và bằng bị ẩn
  khi chuyển offline.
- Next dev với Webpack đạt 2/2 desktop và 2/2 mobile. Prettier, ESLint và
  TypeScript theo phạm vi frontend đạt. Không dựng lại ứng dụng hoặc chạy lại
  toàn bộ suite vì chỉ bổ sung E2E và tài liệu. Đã dừng các máy chủ của lab.
- Bản standalone D104 đạt 2/2 desktop, 1/2 mobile. Một lần tải lại ngoại tuyến
  mobile nhận phản hồi từ worker nhưng Chrome hiển thị lỗi. Trace xác nhận
  ChunkLoadError khi lấy chunk trang /offline. Không có bằng cũ trong DOM lỗi.
  Kiểm riêng 4 lần một tab với và không thay worker, thêm 4 lần hai tab có thay
  worker ở 390 và 1.440 px với cache HTTP lạnh và ấm. Cả 8 đều nhận HTML đúng,
  không lấy được chunk ngoại tuyến và vẫn hiện thông báo tiếng Việt. Lỗi hiển
  thị không ổn định, chưa nghiệm thu. Một lượt thăm dò riêng hết thời gian chờ
  controller trước khi thử offline, không tính vào 8 lượt.
- Còn cập nhật giữa hai phiên bản, thiết bị cài PWA, bản nháp và đăng xuất. Chưa
  sửa mã chạy. [D107](../DECISIONS.md).

## D108 · SEC-002 · Chi tiết khi chuyển tab hoặc mất mạng · 17/12/2026

- Cùng môi trường D107, hồ sơ Chrome tạm với noDefaults=true. 390, 768 và 1.440
  px đều phát visibilitychange thật hidden rồi visible. Fixture chi tiết đã mở,
  đặt API giả trả 404 sau khi sang tab khác.
- Khi quay lại, cả ba kích thước gọi lại một GET. Sau 1,2 giây giữ phản hồi, cả
  ba vẫn hiện tiêu đề cũ. Sau 404 cả ba đều ẩn tiêu đề và chuyển sang trạng thái
  không còn công khai. Mở lại fixture hợp lệ rồi ngắt mạng, cả ba vẫn hiện tiêu
  đề. Không suy diễn ảnh hưởng trên production. Chờ [D108](../DECISIONS.md).

## D107 và D108 · M08 và M12 · 18/12/2026

- Người dùng duyệt sửa và kiểm thử hai phạm vi tại local. Branch
  modernization/thv-2.0, dba9011a cộng thay đổi chưa commit. Chrome với dữ liệu
  giả, loopback.
- D107 trước sửa, ca kiểm HTML không cần JS/CSS ngoài đếm 17 phần tử trên
  desktop và 9 trên mobile. Sau sửa, [worker v3](../../../frontend/public/sw.js)
  tải lại tài liệu /offline khi cài.
  [HTML độc lập](../../../frontend/src/app/offline/route.ts) không cần Next
  hydrate. Đã đối chiếu các đường dẫn trong audit và handoff. Kiểm riêng hai
  tab, cache HTTP lạnh và ấm, 390 và 1.440 px đạt 4/4 trên build đầu. Không lỗi
  chunk, không hiện lại bằng cũ.
- D108 trước sửa,
  [Vitest](../../../frontend/src/components/public/public-work-detail.test.tsx)
  còn thấy article khi offline. Bản đầu sau sửa đạt 18/18 Chrome nhưng rà soát
  phát hiện mất báo cáo đang nhập do unmount. Tái hiện bằng ca gửi sau nối mạng,
  giữ form trong bộ nhớ, chỉ render lại cho đúng ID. Sau sửa đạt 19/19 nhóm chi
  tiết và chia sẻ. Kiểm phản hồi muộn, thử lại sau lỗi, 404, đếm lượt xem, tra
  cứu lại bằng, preview và báo cáo. API chi tiết dùng cùng hàm đọc no-store có
  hủy và timeout như thư viện.
- SEC-006 đối chiếu nguồn và lab. Mọi tệp hiện tại của src (809), public (143),
  e2e (111) và scripts (1) trùng byte. Lab có thêm bản sao trang cũ đổi đuôi
  không phải mã nguồn và một spec cũ ngoài danh sách chạy. tsconfig trong lab
  thêm hai glob sinh từ D98 thuộc đường dẫn đã loại. Lock frontend SHA-256
  `509987b218d3dbbf425db588a326e810dd4effb43a9254105323e14f442723a5`. Next và
  eslint-config-next 16.4.5 trong lab khớp lock, workspace vẫn 16.4.3. React và
  react-dom 19.2.8 khớp. Webpack 99 trang, build cuối `GnBgXz0Ws7lCpqYwF7kmt`.
  Chưa có image mới hay kết quả CI đúng SHA.
- npm run format:check, lint và typecheck đạt. Lượt đầu typecheck báo đường dẫn
  cũ trong .next/dev/types. Đã chuyển riêng cache kiểu sinh tự động đã cũ vào
  thư mục tạm sau khi kiểm không có khóa dev. Không thay tsconfig để bỏ kiểm
  tra.
- [Chrome 159](../../../frontend/e2e/public-return.spec.ts) đạt 42/42 desktop và
  42/42 mobile trên build cuối. Chạy qua e2e/run-e2e.mjs với public-return,
  catalog-return, public, public-verification và pwa-install. BFCache kiểm sự
  kiện persisted thật với header chỉ thay cho HTML fixture. Không thay header
  API. [PWA](../../../frontend/e2e/pwa-install.spec.ts) kiểm offline, hai tab,
  chỉ cache /offline, nút thử lại và mở lại bằng xác lập sau nối mạng.
- Chrome tạm với noDefaults, visibilitychange thật ở 390/768/1.440 px. Từ 3/3
  còn thấy tiêu đề ngày 17/12 xuống 0/3 khi giữ 404 và 0/3 lúc mất mạng. Không
  còn tiêu đề cũ trên tab đang chờ. Mỗi lần quay lại vẫn đúng một GET chi tiết.
  Chưa có p95 API staging.
- Nâng hai build khác nhau bằng proxy loopback trên cùng origin, từ bản dựng
  nguồn D104 `vctLNJ-dKqr1eQsmfeCuz` sang D108. npm ci offline thiếu cache
  React, dùng bản cài lab sau khi so trùng lock. 390/768/1.440 px đều chuyển v2
  sang v3, hai tab giữ timeOrigin và nội dung báo cáo giả chưa gửi. Xóa cache
  HTTP rồi offline, tải lại tab xác minh nhận trang dự phòng từ worker, không có
  script, link tài nguyên hay bằng cũ, không tràn ngang. Kiểm ảnh 390 px, nút và
  tiêu đề hiện đủ. Kết nối lại về trang chủ. Mở lại tác phẩm trên D108, bản nháp
  ẩn khi offline và trở lại khi có mạng. Không có pageerror. Đây là kiểm tra
  Chrome local, chưa chứng minh đăng xuất, nháp đã lưu hay PWA cài trên thiết
  bị.
- test:frontend chạy 270 tệp với 4 worker, 1.407 đạt và 2 timeout 5 giây khi
  chạy đồng thời với build và browser. Chạy riêng verdict-review-form.test.tsx
  một worker ở cùng thời hạn đạt 4/4. Có cảnh báo jsdom scrollTo và navigation.
  Không tính là một lần chạy toàn suite xanh. test:root đạt 15, bỏ qua một ca
  Gitleaks. Chạy riêng ca đó với 8.30.1 đạt. Không chạy lại backend pytest hoặc
  toàn bộ npm test vì phạm vi chỉ thay frontend và tài liệu. Xem D105–106.
- Review D107–108 giữ URL, 404, hai nơi preview quản trị, điều kiện ghi lượt xem
  và hợp đồng báo cáo. Không thay API backend, quyền, Redis hoặc hạ tầng.
  SEC-002 và MOB-002 còn chờ C1, MOB-001, kiểm thiết bị và staging theo D05.

## D109 · SEC-006 · 18/12/2026

- Gitleaks 8.30.1 quét thư mục standalone với redaction, exit 1, năm cảnh báo
  generic-api-key. Đối chiếu báo cáo đã che với hai build và nguồn Next 16.4.5.
  Hai khóa preview được ghi ở cả prerender-manifest và preview-props. Một khóa
  mã hóa của server-reference-manifest. Ba giá trị thay đổi giữa hai bản dựng.
- So khớp chính xác trong bộ nhớ, không xuất giá trị. Không tìm thấy trong
  .next/static (268 tệp), public (143), .next/server/app (396), frontend/src
  (809) hay docs/modernization (26). Không kết luận về biến thể đã mã hóa hoặc
  máy chủ bên ngoài. [D109](../DECISIONS.md) giữ cổng kiểm image và CI.

## D110 · M12 SEC-006 và M08 MOB-002 · 18/12/2026

- Nhánh modernization/thv-2.0 tại dba9011a cùng thay đổi local. Bản sao chứa 965
  tệp trùng byte, bỏ đường dẫn page.tsx đã được thay bằng route.ts, không lấy
  .env. Dựng Docker Desktop linux/amd64 bằng buildx --load với --no-cache-filter
  runner. Next 16.4.5 Turbopack sinh 99 trang. Bước apk upgrade chạy thật, 18
  gói. Node 24.18.0, uid 1000, không có thư mục npm của base image. 161.324.988
  byte, dưới 310 MiB.
- SHA-256 index
  `b171ac26d39dc738f18088d4933c8a62be1c20fcc35cbbc43f4a38b596f03428`, manifest
  `e0df4005d40e644d43059fe6abaa14a60580b278faf2c19b727e4c2a0e83a636`, config
  `501edbef8ce83b03950a9557da80493c2ca52cf08a2311e64d452889a9998cb9`. Index
  trùng BuildKit, kiểm hash blob và đối chiếu ImageID cả hai lượt Trivy.
- Trivy 0.68.2, DB cập nhật 18/12 lúc 01:19 UTC. Quét archive không kết nối
  mạng. Secret mọi mức 0 phát hiện trong 34,52 giây. Gói OS và thư viện không có
  HIGH/CRITICAL trong 45,91 giây. Không thay kết luận D109.
- [Ca Playwright](../../../frontend/e2e/pwa-install.spec.ts) lọc “older
  unrelated cache”, chạy với máy chủ ngoài của bộ test trên loopback. Tạo cache
  giả trước khi đăng ký worker và xác nhận tra toàn cục trả bản giả. Ngắt mạng,
  mở /works, kiểm phản hồi worker, tiêu đề, đường dẫn thử lại và không phụ thuộc
  script hoặc stylesheet ngoài. D104 thiếu tiêu đề 2/2. D110 đạt desktop và
  mobile 2/2. ESLint theo tệp và typecheck frontend đạt. Chỉ thêm kiểm thử,
  không sửa mã chạy hay chạy lại toàn suite.
- Chưa kiểm /health và /ready trên stack đầy đủ, logout và PWA cài thật. Còn CI
  và so digest ứng viên, staging theo D05. Không push hoặc triển khai.

## D111 · M12 SEC-006 · 18/12/2026

- Cùng workspace và DB Trivy với D110. Quét lại image backend D101 sau cập nhật
  DB, trùng index, manifest và config đã ghi. Exit 1 trong 35,81 giây. Ba HIGH
  cùng CVE-2026-124747 trên busybox, busybox-binsh và ssl_client 1.37.0-r34.
  D101 không còn đủ bằng chứng nghiệm thu image.
- 728 tệp đầu vào D111 khớp workspace và D101. Bỏ 419 tệp .pyc trong bản sao lab
  cũ. Buildx linux/amd64 --load --no-cache-filter runtime, log xác nhận nâng cả
  ba lên 1.37.0-r35. Không sửa mã backend hoặc Dockerfile. 159.628.912 byte dưới
  mức 320 MiB. User 10001:10001.
- SHA-256 index
  `c7ab8fe10f5c1391c78a314df2ddec2adb1509f9e9e2ab015092e9e1732e9c85`, manifest
  `e34183d2571c7a6aa3205fda7781810020371beb25f1492d1bc4777d05f4ecbd`, config
  `8fd8b7b50243b402d9f2abebb65f8598f4f9544e52211ab77b587fadd10212ac`. Kiểm trùng
  ImageID. Trivy 0.68.2 offline trên archive mới, secret mọi mức 0 phát hiện
  trong 34,03 giây. Không có HIGH/CRITICAL trong gói OS và thư viện trong 46,09
  giây. Hai lệnh trả 0.
- Smoke Docker Compose riêng thv111 trên loopback. Lượt đầu thiếu biến lab,
  PostgreSQL không khởi động. Dùng cấu hình giả của lab rồi chạy migration head
  trên PostgreSQL trống và Redis tạm. /ready trả 503 do Anvil down, Redis up.
  Bật Anvil không tài khoản trong cùng lab. Backend /health, /ready và gateway
  Nginx /offline, /sw.js, /works đều trả 200. Chỉ kiểm HTTP, không đăng nhập,
  không gửi giao dịch. Đã dừng và dọn stack. Không đo staging hoặc production.
- Chưa có CI cùng SHA, chưa so digest registry hoặc kiểm toàn bộ luồng trên
  thiết bị thật. Không chuyển trạng thái DONE.

## D112 · THV2-MOB-002 · 21/12/2026

- modernization/thv-2.0 tại dba9011a cộng thay đổi chưa commit. Lab D108
  standalone GnBgXz0Ws7lCpqYwF7kmt, 952 tệp src và public cùng lock trùng byte
  với workspace. Chỉ sửa E2E và tài liệu. Máy chủ mock và web trên loopback.
- [Helper](../../../frontend/e2e/pwa-worker.ts) kiểm hai controller, timeOrigin
  và đúng một URL /offline trong Cache Storage của context thử. Cùng script, URL
  khác. Không kiểm toàn bộ HTTP cache hay bộ nhớ thiết bị.
- [Đăng xuất](../../../frontend/e2e/public-session-foundation.spec.ts) kiểm hai
  phản hồi hồ sơ, logout 204, giao diện khách cả hai tab, tải lại ngoại tuyến và
  trở về trang chủ khi có mạng. [CMS](../../../frontend/e2e/cms.spec.ts) lưu
  nháp giả, kiểm không hiện tiêu đề và nội dung khi tải lại offline. Sau
  reconnect, API danh sách trả thành công, trạng thái DRAFT và nội dung xem
  trước đúng.
- Lượt đầu [PWA](../../../frontend/e2e/pwa-install.spec.ts) gặp ERR_ABORTED ở
  bước đi ngay từ trang chủ đến xác minh trên cả hai kích thước. Đợi banner và
  load xong trước điều hướng tiếp. Lượt kế tiếp desktop 4/5, mobile 5/5. Desktop
  vẫn thấy controller cũ trong ca logout. Đã đợi GET hồ sơ từ cả hai tab trước
  cập nhật thay vì chỉ dựa vào menu có thể render từ server.
- Lượt cuối dùng e2e/run-e2e.mjs trên ba spec trên với --grep "worker update" và
  --repeat-each=2, desktop-chrome và mobile-chrome. đạt 6/6 desktop và 6/6
  mobile mô phỏng. Prettier, ESLint bốn tệp và typecheck frontend đạt. Không
  chạy lại build hoặc toàn bộ suite. Chưa kiểm trên iOS/Android cài thật, API
  staging hay hai phiên bản khác nhau với nháp CMS. Không thay đổi runtime hoặc
  triển khai.

## M03 UI-008 và M04 UI-009 · D113–114 · 21/12/2026

Nhánh modernization/thv-2.0 tại dba9011a kèm thay đổi local. Next 16.4.5 theo
lock trong thư mục thử riêng, webpack standalone, mock API trên loopback.
Format, lint, typecheck gốc và build đạt. Vitest 49/49 trên 7 file về guard, hồ
sơ, login, register, Firebase email action, đích nội bộ và chat.

- D113 · Chrome mô phỏng bàn phím, safe area và chữ 200%. Test trước sửa thất
  bại với 1,125 em. Sau sửa, vùng nội dung tại 320 px tăng từ 36 lên 112 px (3,5
  em), tại 844 px vẫn khoảng 430 px. Ảnh kiểm tại local cho thấy nhãn thử lại
  còn nguyên. Ô nhập chỉ hiện dòng đầu ở chiều cao giả lập 285 px, giá trị bản
  nháp còn đủ. Playwright community-chat-v2 đạt 10/10 desktop và 10/10 mobile mô
  phỏng cho bàn phím, xoay màn hình, sửa, sao chép, gửi lại và nhập tiếng Việt.
- D114 · Trước sửa, Playwright nhận /login khi có next hợp lệ. Vitest thiếu
  trạng thái chờ khi có user ban đầu và ghi nhận hai lần replace khi user do
  client tải. Sau sửa, cả hai nhánh gọi replace và refresh mỗi hàm một lần.
  account-setup.spec.ts lọc verification và return destination đạt 5/5 desktop,
  5/5 mobile. Kiểm liên kết login và register, thiếu next, next trùng, ngoài
  miền hoặc có fragment, không chuyển token xác minh, lưu đúng một POST rồi tải
  lại workspace bằng phiên onboarding giả lập.

Đối chiếu phép đo UI-009 ngày 13/12. Chrome vi-VN giảm chuyển động, mỗi kích
thước 5 context mới, mỗi context tải lạnh rồi ấm. Nhấn sau DOMContentLoaded và
1.100 ms. Phản hồi xác minh giả lập tại fetch. HTTP 200, không lỗi trang, không
tràn ngang và giữ đích 20/20 (trước 0/20). Trung vị sau sửa như sau.

| Khung      | Cache | TTFB ms | LCP ms | Byte truyền | Nhấn đến thông báo ms |
| ---------- | ----- | ------: | -----: | ----------: | --------------------: |
| 390 × 844  | Lạnh  |      14 |    140 |      596038 |                    88 |
| 390 × 844  | Ấm    |      11 |     60 |       32874 |                    77 |
| 1440 × 900 | Lạnh  |       8 |     92 |      597040 |                    74 |
| 1440 × 900 | Ấm    |      10 |     56 |       32874 |                    77 |

Ở 390 px lạnh, LCP tăng 24 ms và tải thêm 1.290 byte so với ngày 13/12. Hai bản
dựng khác nhiều thay đổi, chưa cô lập nguyên nhân. Chưa có p95 API hay bằng
chứng email gửi thật có next. Không gọi Google thật. Còn D05, IME và PWA cài
thật. D110 là image cũ. Chưa chạy toàn bộ npm test hay CI.

## D115 · M04 UI-009 · Xác minh và thử lại · 21/12/2026

- D114 giữ nguyên phạm vi /verify-email. Với fixture không gửi mail,
  FirebaseVerificationEmailRequest từ chối next với extra_forbidden.
  FirebaseAdminGateway dùng SDK giả trả về link THV chỉ có mode và oobCode tại
  /auth/action, kể cả khi SDK có continueUrl. FirebaseEmailAction hiện trỏ
  /login cố định. Chưa kết luận luồng đăng ký thật giữ được đích.
- Vitest src/components/auth và src/lib/auth đạt 110/110 trong 20 tệp trên bản
  sao theo lock. Thêm ca mã hết hạn trong StrictMode và lỗi lưu hồ sơ. Lỗi không
  điều hướng, lần thử lại thành công chỉ replace và refresh mỗi hàm một lần.
- Playwright account-setup lọc verification và return destination trên bản dựng
  D114 với mock loopback đạt 6/6 desktop và 6/6 mobile. Lần đầu trả 409 sau kiểm
  tra tên khả dụng, form báo xung đột, giữ URL và không hiện thông báo lưu thành
  công. Đổi tên, kiểm tra lại, lưu và reload workspace. Đếm hai POST khi có xung
  đột và một POST ở luồng bình thường.
- Prettier, ESLint ba tệp kiểm thử và typecheck frontend đạt. Chưa gửi email,
  gọi Google thật hay đo p95 staging. Đây là mốc trước khi duyệt
  [D115](../DECISIONS.md).

### D115 sau phê duyệt · 21/12/2026

- Trước sửa, 3 kiểm thử giao diện mới thất bại và schema thiếu next. Sau sửa,
  API nhận next tùy chọn khi đăng ký hoặc gửi lại. Bỏ đích ngoài miền, fragment,
  trường mã xác minh, đích lồng và chuỗi quá 2.048 ký tự. Kiểm tra độc lập ở
  trang /auth/action cho verifyEmail. Thư dự phòng Firebase không nhận next. Khi
  hoàn tác, hạ frontend trước backend.
- Vitest 182/182 trên 28 tệp auth và API. Pytest lọc firebase hoặc
  send_verification_email đạt 37/37 trong venv của lab sau khi Python mặc định
  thiếu openpyxl. HTTP ASGI kiểm 202 cả có và không có next, không ghi cookie,
  422 nếu gửi danh sách. Fixture thư kiểm cả HTML và text. Mã thành công và hết
  hạn dùng SDK giả.
- Build Next 16.4.5 webpack đạt 99 trang. Playwright account-setup cùng bộ lọc
  cũ đạt 7/7 desktop, 7/7 mobile. Bổ sung /auth/action khi thiếu mã, link gửi
  lại và các đích bị loại. Lần đầu locator bắt cả alert của Next, đã giới hạn
  theo nội dung. Không gửi thư thật. Prettier, Ruff, ESLint và typecheck đạt sau
  khi rút ngắn tên test Python và chạy ESLint từ frontend. Chưa chạy toàn bộ npm
  test.

## D116–117 · M12 SEC-006 · 21/12/2026

Docker Desktop local, linux/amd64, workspace dba9011a kèm thay đổi chưa commit.
D116 tải DB Trivy 0.68.2 cập nhật 01:14 UTC ngày 21/12, lần cập nhật kế tiếp
01:14 UTC 22/12. D117 dùng 965 tệp frontend và 728 tệp backend đối chiếu theo
byte, bỏ .env và test backend. Buildx --load làm mới runner và runtime. Quét
ngoại tuyến archive có kiểm tra index với BuildKit, manifest, config và ImageID.
Mỗi image đạt cả hai lượt, không phát hiện secret hoặc HIGH/CRITICAL trong OS và
thư viện.

### Frontend

- index
  `sha256:639e0013897c7531fff38af2ff5e7124492f901c5bd0105681b466157ebd7228`
- manifest
  `sha256:f5c4ce1b28e7f0f5763954473e0d08b7f6f6441ce106348bac063de9d8a107af`
- config
  `sha256:d6ecbb14f39253aa01fc0a9f65c43bcea4b4a1250b0f526f3affc579c78857eb`
- Secret 26.94 giây, kiểm gói 49.2 giây.

### Backend

- index
  `sha256:5ee1367895796888b7fddc924b7a9e641f9cbdffd67972c57b20f69e1e0fbef7`
- manifest
  `sha256:f7095c5be0cdae36e0e631ffadd2884fab322a3c295be3c06b6d9fac5924ea14`
- config
  `sha256:ef95610b27fa2c4c812b7ffbbd0c38abe3abdca803cf9cea7d8108c87f506ce8`
- Secret 52.66 giây, kiểm gói 59.23 giây.

Smoke riêng với network none đạt. Frontend Node 24.18.0 uid 1000 trả HTTP 200
tại /auth/action và giữ /works trong link login. Backend nhập module và kiểm
đích nội bộ hợp lệ, loại đích bắt đầu bằng hai dấu gạch chéo. Chưa smoke liên
dịch vụ hoặc chạy CI đúng SHA. Kiểm tra Chrome sử dụng bản standalone webpack
riêng.

## D118–119 · M04 UI-009 · Kiểm tra thư trên stack D117 · 21/12/2026

- PostgreSQL 17.6 trống nâng tới head, Redis tạm, Anvil không tài khoản, Nginx,
  Firebase Emulator và Mailpit. Không dùng tài khoản thật. Docker internal không
  xuất cổng ra máy, nên chỉ nối gateway thử với loopback. Emulator dùng cổng
  9099 đúng CSP của dev. Không đổi CSP.
- Qua gateway, bốn POST gửi thư đạt 202. Cả HTML và text của thư đầu giữ nguyên
  hai tham số bộ lọc. Ba thư còn lại bỏ next khi ngoài miền, chứa token hoặc
  thiếu đích. Emulator xác minh 4/4 lần đầu, 4/4 lần dùng lại nhận 400. Không
  đưa thư hay mã một lần vào Git.
- Kiểm trình duyệt lần đầu bị lỗi trao đổi phiên vì tên miền .invalid bị bộ kiểm
  email từ chối. Một lượt thử lại vẫn gọi nhầm script cũ. Chạy đúng fixture với
  example.com trên lab cô lập, xác minh qua SDK, đăng nhập, hoàn thiện hồ sơ và
  reload giữ đúng đích. Không thay quy tắc email. Thử trực tiếp API với và không
  làm mới phiên đều đạt.
- Image frontend D117 không có cấu hình Firebase thật. Chrome chạy ba ca liên
  kết tài khoản trên hai kích thước qua Nginx, 6/6. SDK dùng emulator chỉ chạy
  trên Next dev.

## D120 · M04 UI-009 và M12 SEC-006 · 21/12/2026

- Nhánh modernization/thv-2.0, dba9011a cùng thay đổi local. Kiểm thử trước sửa
  thất bại ở hai ca pytest và một ca Vitest. Đích dài 512 được giữ, 513 hoặc
  vượt 512 sau mã hóa bị loại. Sau sửa, 183/183 Vitest auth/API và 40/40 pytest
  lọc Firebase đạt. Format, lint và typecheck qua. Kiểm riêng ESLint cho bản sửa
  cuối của account-setup.
- Hai image linux/amd64 dựng lại bằng buildx --load, làm mới runner và runtime.
  965 đầu vào frontend, 728 backend trùng byte với bản sao thử. Không lấy .env.
  Trivy 0.68.2 offline, DB D116 cập nhật 21/12 01:14 UTC. Đối chiếu index của
  container đang chạy, manifest và config trong archive, ImageID khi quét. Cả
  hai không phát hiện secret hoặc HIGH/CRITICAL trong gói OS và thư viện.

### Frontend

- index
  `sha256:578de2735183cc68c0d0f9ae30a36190787dbef0fbcda807f2629a10ac3f03d6`
- manifest
  `sha256:ed971ec7718b1bd276dd2af5d885cd4714c20f01b24067fabe3bac88165f39bb`
- config
  `sha256:7e3fad11d7c890355ca7f6cd6970fe95c4f10c2c8c6776469d2ffe9e129b6a8f`
- Secret 32.98 giây, kiểm gói 76.22 giây.

### Backend

- index
  `sha256:e9fe3e2814517245009d0536624a41a304671a8528a82a410f5c21ea1fa58f8b`
- manifest
  `sha256:2cd04ff3b0889581318b78d088bbae2c2c02093f3e4fbcf6a2fbc98b1a058720`
- config
  `sha256:e7262b3c50f1bd2581f52b95e368576bf9c7172c24d53434c761772d8e372b10`
- Secret 30.44 giây, kiểm gói 74.34 giây.

### Liên dịch vụ và trình duyệt

- D120 qua Docker Compose riêng. Health và ready của FastAPI, /works, /offline,
  /sw.js, /login và /auth/action qua Nginx đều trả 200. Chrome dùng gateway và
  frontend đóng gói đạt 6/6 cho nhóm liên kết login, register và xác minh, gồm
  biên 512, 513 và tiếng Việt sau mã hóa.
- Next dev webpack theo lock 16.4.5 cùng mã nguồn, Chrome rộng 390, 768 và 1.440
  px, mỗi lượt một context mới. Chỉ cho phép loopback, chặn tải script Google
  bên ngoài. Nhập dữ liệu tổng hợp, đăng ký bằng SDK với Firebase Emulator, nhận
  thư từ API D120 qua Mailpit, giữ path và query của liên kết rồi thay origin
  bằng dev để dùng SDK emulator. Sau xác minh, kiểm link login, đăng nhập, hoàn
  thiện hồ sơ và tải lại /works?category=heritage&page=2.
- Mỗi lần có một POST gửi thư (202), một exchange (200), một onboarding (200) và
  một lần tới đích trước reload. Cả ba giữ URL, không tràn ngang sau reload. Có
  một request local bị hủy trong lúc reload ở 768 px, chưa phân loại tài nguyên.
  Không kiểm Google OAuth thật hoặc khẳng định tốc độ staging.
- Hai thư riêng qua API D120 với đích dài 512 và 513. HTML và text lần lượt giữ
  và bỏ next, cả hai mã dùng lần đầu trả 200 và dùng lại trả 400. Đã dừng và dọn
  riêng thv118, thv119, thv120. Không lưu mã hoặc email vào tài liệu.

### Kiểm thử tổng và phạm vi sau thay đổi

- npm test bắt đầu trước D120, exit 0. Root đạt 15, bỏ qua 1. Chạy riêng ca
  Gitleaks với bản ghim 8.30.1 đã kiểm checksum archive đạt 1/1. Frontend đạt
  1.421/1.421. Backend dùng venv lab, 1.578 đạt, 7 bỏ qua, 359 cảnh báo trong
  2.085,50 giây. Có cảnh báo API thử nghiệm cũ và SQLAlchemy bỏ qua phản chiếu
  index biểu thức uq_community_profiles_username_ci.
- PostgreSQL 17.6 tạm riêng có migration head và fixture tổng hợp chạy 6/6 ca bị
  bỏ qua về tranh chỗ quảng cáo, gửi cùng bản nháp, chấp nhận lời mời và ba ca
  webhook. Còn test_gateway_reads_certificate_from_anvil chưa chạy. Test này
  opt-in và cần tài khoản phát giao dịch cùng registry đã triển khai. Lab dùng
  Anvil không tài khoản.
- Sau D120 chạy lại toàn bộ frontend 1.422/1.422 trong 270 tệp. Có thông báo
  jsdom chưa hỗ trợ scrollTo và navigation. Backend chạy lại nhóm bị ảnh hưởng
  40/40, chưa chạy lại toàn bộ pytest sau sửa. Chưa chạy toàn bộ Playwright, CI,
  PWA cài thật hoặc staging.

## D121 · M12 SEC-006 · Gateway và Anvil · 21/12/2026

- dba9011a cùng thay đổi local. Nút Anvil v1.7.1 trống, 31337 trên loopback, tài
  khoản thử mở khóa. D106 đối chiếu 7/7 tệp nguồn, ABI hiện hành và mã chạy với
  artifact Solidity 0.8.30 có sẵn. Không biên dịch lại hợp đồng. Ca D120 còn
  thiếu đạt 1/1 trước mở rộng. Cộng sáu ca PostgreSQL riêng, cả bảy ca bỏ qua
  của D120 đã chạy độc lập.
- Trước sửa, RPC giả gặp eth_accounts đầu tiên trong cả ba trường hợp. Sau sửa
  từ chối sai chain, sai loại nút và thiếu mã tại địa chỉ registry trước khi đọc
  tài khoản. [Kiểm thử](../../../backend/app/tests/test_blockchain_gateway.py)
  mở rộng đạt 1/1 trên nút mới, 3 cảnh báo, 3,49 giây. Sáu giao dịch thử gồm
  khởi tạo, cấp quyền thử, cấp bằng, cập nhật, thu hồi và ghi bằng chứng tài
  liệu. Đọc đúng bản 1 và 2, giữ hai bộ hash riêng khi cả hai trả trạng thái thu
  hồi và cùng lý do. Nút thử đã dừng và dọn.
- Gateway, xác minh bằng và API tài liệu đạt 31/31, 1 cảnh báo, loại riêng ca
  Anvil đã chạy. Format, lint, typecheck và Next webpack build đạt. Chỉ sửa test
  backend. Không chạy lại toàn bộ npm test.
- ABI tại contracts/artifacts/CertificateRegistry.abi.json khớp artifact. ABI
  lưu trong contracts/artifacts/releases/local khớp checksum của manifest lịch
  sử nhưng thiếu getCertificateVersion và CertificateVersionNotFound bổ sung ở
  54a21941. Cùng thiết lập compiler, SHA-256 runtime lưu là
  `d64a48daeef0b896e658dd1ac1879d115d1b7c41edb818feb0e0b4f973c83722`, artifact
  thử là `13dcf6380ae86f960d959096eda7d71c8292c86df3510a70f010b8e4cc9cefec`.
  Chưa có kết luận về mã đang chạy ở môi trường khác.

## D122 · QA-001 · Hồi quy giao diện theo vai trò · 21/12/2026

[Ma trận Chrome](../../../frontend/e2e/production-ux-role-matrix.spec.ts), một
worker, Next 16.4.5 trong lab, API giả cùng repo. Đối chiếu 809 tệp src, 143 tệp
public và 112 tệp E2E trùng byte. Không chọn spec thử bổ sung trong lab. Bản
Webpack tối ưu sinh 99 trang. Image Turbopack D120 chạy trên loopback với mock
trong cùng container. Dev dùng cấu hình Playwright mặc định, chạy local, chưa
phải CI trên SHA ứng viên.

Mỗi lượt gồm 6 vai trò × 7 độ rộng (360, 390, 430, 768, 1024, 1440, 1920 px) × 2
giao diện sáng và tối. Có kiểm tràn ngang, tiêu đề, Axe ở 390 và 1440 px và điều
hướng /data-manager. Số bên dưới là số mục PerformanceResourceTiming ban đầu,
một mẫu mỗi ô, không phải KiB hay p95.

| Vai trò      | Đường dẫn        | Dev Webpack | D120 Turbopack | Webpack tối ưu |
| ------------ | ---------------- | ----------: | -------------: | -------------: |
| Khách        | /                |          22 |             31 |             38 |
| Viewer       | /workspace       |          18 |             22 |             30 |
| Applicant    | /workspace       |          23 |             22 |             30 |
| Data manager | /data-manager    |          21 |             29 |             42 |
| Reviewer     | /workspace       |          19 |             22 |             33 |
| Super admin  | /admin/dashboard |          19 |             21 |             36 |

- Dev 6/6, D120 6/6. Webpack tối ưu 2/6. Cả bốn lỗi là kiểm số tài nguyên ban
  đầu vượt 32. Không có lỗi Axe, tràn ngang hay điều hướng do spec báo. Chưa
  tách chi phí từng chunk, không suy ra thay đổi LCP hoặc kết luận nguyên nhân
  chỉ do bundler.
- Dev ghi một lỗi ghi stream phía máy chủ khi chuyển trang, chưa xác định nguyên
  nhân. Mock đã dừng nhưng tiến trình Next giữ cổng 3322. Sau khi kiểm PID,
  đường dẫn lab và cổng, dừng riêng tiến trình đó. Playwright xuất kết quả 6/6,
  exit 0. Đã dọn container D120 thử. Không dùng kết quả này thay kiểm quyền API
  thật, thiết bị, PWA hay phê duyệt M13.

## D123 · QA-001 · 21/12/2026

Next 16.4.5 Webpack tối ưu, standalone loopback, mock D122, Chrome 1280 × 720,
giảm chuyển động, 5 context mới mỗi đường dẫn. Trung vị tại load và h1 hiện. Mỗi
ô lần lượt là tổng tài nguyên, số tệp .js, KiB truyền và KiB giải nén theo
Resource Timing. Không tính URL trong báo cáo. Số đầu có thể dao động khi các
yêu cầu song song kết thúc. Không dùng để kết luận LCP, INP hoặc p95.

| Trang               | Gốc                  | Mức 6                | Mức 3                |
| ------------------- | -------------------- | -------------------- | -------------------- |
| /                   | 35 / 23 / 234 / 756  | 31 / 19 / 235 / 769  | 30 / 18 / 239 / 785  |
| /data-manager       | 44 / 33 / 329 / 1068 | 34 / 27 / 327 / 1081 | 32 / 26 / 331 / 1097 |
| /workspace reviewer | 33 / 24 / 237 / 769  | 26 / 20 / 238 / 782  | 25 / 19 / 242 / 797  |
| /admin/dashboard    | 30 / 23 / 232 / 753  | 24 / 19 / 233 / 766  | 23 / 18 / 237 / 782  |
| /login              | 32 / 26 / 313 / 1016 | 28 / 22 / 308 / 1016 | 27 / 21 / 312 / 1031 |
| /works              | 35 / 23 / 234 / 755  | 31 / 19 / 231 / 755  | 30 / 18 / 235 / 771  |

- Mức 6 có 33–39 tài nguyên ở quản lý dữ liệu. Lần dựng lặp mức 6 không dùng làm
  mẫu mức 3. Mức 3 có 32–38, ma trận 5/6, quản lý dữ liệu 35. Đọc được ba số JS
  ở cả sáu attachment mới. Lệnh nối ma trận ban đầu sai thư mục, đã chạy riêng
  từ root.
- Hai mức chỉ thử trong bản sao. Không sửa next.config.ts. D122 vẫn là đối chứng
  trước thay đổi theo route.

## D124 · UI-022 và QA-001 · 21/12/2026

- Khôi phục next.config.ts gốc trong lab. Cùng phép đo D123, /data-manager từ 44
  xuống 33 tài nguyên trung vị, 33 xuống 22 tệp JS, truyền 329 xuống 229 KiB,
  giải nén 1068 xuống 745 KiB. Năm lượt sau lần lượt 28, 33, 34, 34, 33 tài
  nguyên. LCP quan sát ngắn 116 xuống 104 ms, không suy ra cải thiện thực địa.
  Năm trang đối chứng không đổi trung vị số tệp JS và KiB truyền.
- Vitest historical-nominations 33/33 trên 6 file. Bốn ca render route gồm đường
  dẫn trả về, redirect cũ, nội dung riêng và danh sách mặc định. Format sau
  Prettier, lint, typecheck và git diff --check đạt.
- Webpack tối ưu Chrome, mock, một worker. historical-data-manager-save 3/3. Ma
  trận QA-001 0/6 do ngân sách 32, theo thứ tự D122 là 35, 33, 41, 37, 34, 36.
  Tệp JS tương ứng 23, 24, 24, 22, 24, 23. Không thấy lỗi Axe, tràn ngang, điều
  hướng hay pageerror trong spec. Trace có prefetch trong toàn phiên, chưa quy
  được bao nhiêu ở thời điểm h1.
- Smoke riêng Chrome rộng 360, 768, 1440 px. Link cũ chuyển đúng trang công bố,
  mở được nhóm công cụ bằng, về hồ sơ không còn nhóm này. Không tràn ngang trang
  công bố hoặc lỗi JavaScript. Không thực hiện publish.
- Turbopack mặc định, cùng lab Windows, Next 16.4.5, Chrome và mock. Build đạt,
  8/9 ca đạt gồm ba ca hồ sơ và năm vai trò. Tổng tài nguyên lần lượt 34, 22,
  22, 26, 22, 21. Chỉ trang khách vượt 32. Smoke riêng ba chiều rộng như trên
  đạt cả ba. Không so trực tiếp với image Linux D120.
- Còn thiếu quyền thật, hai nguồn hồ sơ, archive, correction, bảo toàn nguồn và
  kiểm chứng không cấp bằng khi publish. Chưa đo p95 API, thiết bị thật hoặc
  kiểm cùng digest ứng viên. D120 có trước thay đổi này.

## D125 · QA-001 · 21/12/2026

Next 16.4.5 Turbopack standalone trên Windows, full, PWA bật, mock loopback.
Chrome Playwright Desktop Chrome và Pixel 7 giả lập. Mỗi mẫu mở context mới. So
trung vị 5 lượt trên máy tính trước và sau, 5 lượt điện thoại sau. Resource
Timing đếm toàn bộ entry và phần có tham số \_rsc. Mốc quan sát phụ 1,2 giây sau
load và h1, không dời mốc kiểm 32 trong ma trận.

| Chỉ số                                        | Máy tính gốc | Máy tính sau | Điện thoại sau |
| --------------------------------------------- | -----------: | -----------: | -------------: |
| Tài nguyên tại h1 trong phép đo riêng         |           28 |           28 |             27 |
| Tài nguyên sau 1,2 giây                       |           54 |           32 |             30 |
| Lượt RSC trước thao tác                       |           18 |            2 |              2 |
| Byte truyền RSC                               |        17573 |         1939 |           1939 |
| Nhấp khám phá đến quan sát URL /works, ms     |           29 |           24 |             39 |
| Tổng tài nguyên tích lũy sau Back và 1,2 giây |           68 |           46 |             44 |

- Ban đầu kiểm thử mới phát hiện tải trước /community, /verify, /process. Sau
  sửa desktop, thanh dưới còn gọi /dossiers/new, /community, /login. Sau sửa cả
  hai, chỉ /works còn trong tập RSC trước thao tác ở cả 10 lượt. Không có
  baseline điện thoại đủ 5 lượt. URL đổi không đồng nghĩa nội dung đã vẽ xong.
- Vitest home-page, shells và pwa-install-button 46/46. Format, lint, typecheck,
  build đạt. Chrome 16/16 desktop (10 trang chủ và 6 vai trò), 10/10 mobile. Số
  tài nguyên theo thứ tự D122 là 28, 22, 22, 23, 22, 21.
- Smoke 7 liên kết desktop và 3 mobile đạt kể cả chuyển qua đăng nhập từ
  /dossiers/new. Không tính các lượt trước do script đổi nhầm địa chỉ khi đánh
  số báo cáo. Đã dựng lại với APP_BASE_URL và API_BASE_URL loopback và đo lại
  toàn bộ. Lỗi ARIA khi chờ dữ liệu được kiểm riêng.
- Không kiểm lại bản Webpack của D124, chưa kết luận về feed PERF-002, thiết bị
  thật, p75, staging hoặc bản phát hành. Không thay đổi ngân sách. Không gửi
  biểu mẫu.

## D126 · QA-001 · 21/12/2026

- Chrome và mock loopback trên bản D125 đã sửa URL. Giữ phản hồi danh sách
  historical-nominations bằng Playwright route. Trước sửa, không tìm được status
  tên Đang tải hồ sơ. Sau sửa tìm được trạng thái bận, nhả phản hồi trong
  finally và kiểm nhãn biến mất.
- Next 16.4.5 Turbopack build đạt sau sửa kiểu cookie fixture. Desktop Chrome
  10/10 gồm 4 ca hồ sơ và 6 vai trò. Mobile Chrome giả lập Pixel 7 đạt 4/4 ca hồ
  sơ. Không cộng lại các vai trò đã kiểm ở D125.
- Typecheck toàn repo đạt. Format và lint toàn repo đạt ở D125. Lần cuối gặp
  EPERM khi Prettier duyệt frontend/test-results-wallet-evidence/pytest-tmp-1
  sau lỗi Windows 1909. Không thay quyền hoặc xóa dữ liệu. Kiểm Prettier và
  ESLint riêng cả bảy tệp mã, test đã sửa đạt. Chưa thay bằng chứng kiểm quyền
  thật hay release.

## D127 và D128 · Khung trang và điều hướng · 21/12/2026

Nhánh modernization/thv-2.0, dba9011a với thay đổi local. Next 16.4.5 Webpack
tối ưu, standalone loopback, mock, Chrome 1280 × 720 giảm chuyển động. Trước là
D126, sau gồm D127 và D128. Trung vị 5 context mới mỗi đường dẫn. Tài nguyên và
KiB JS truyền theo Resource Timing tại load và h1 hiện. RSC đếm URL có \_rsc sau
1,1 giây, trước thao tác. Không tính kết quả này thay số đo Playwright theo vai
trò.

| Trang               | Tài nguyên | Tệp JS  | KiB JS    | Lượt RSC | Byte RSC      |
| ------------------- | ---------- | ------- | --------- | -------- | ------------- |
| /                   | 35 → 32    | 23 → 20 | 234 → 223 | 2 → 2    | 1852 → 1853   |
| /login              | 32 → 25    | 26 → 19 | 313 → 271 | 4 → 4    | 5698 → 5525   |
| /works              | 35 → 32    | 23 → 20 | 235 → 224 | 18 → 18  | 15950 → 15950 |
| /data-manager       | 28 → 28    | 22 → 22 | 229 → 224 | 8 → 0    | 9742 → 0      |
| /workspace reviewer | 30 → 30    | 24 → 24 | 237 → 232 | 24 → 2   | 21773 → 1873  |
| /admin/dashboard    | 28 → 30    | 23 → 23 | 232 → 227 | 31 → 2   | 30013 → 1871  |

- Đối chiếu tệp JS theo URL tài nguyên thực tế sau sửa. Không thấy mã sidebar
  trong mẫu trang chủ và đăng nhập. Trang đăng nhập không tải tìm kiếm công
  khai. Ba trang nội bộ không tải thanh đầu trang công khai. Manifest chung và
  document.scripts riêng lẻ không đủ để đếm tài nguyên.
- Tổng tài nguyên quản trị tại h1 tăng hai dù tổng sau 1,1 giây giảm 67 → 36.
  Cửa sổ ngắn có tác vụ kiểm tra khác chạy đồng thời. LCP trang chủ 244 → 304 ms
  và /works 184 → 240 ms. Cần đo lại riêng trên cùng profile D05. Không kết luận
  cải thiện LCP hoặc INP.
- Hồi quy bắt được thanh bên tải trước các đích chưa chọn. Test bàn phím đo
  trước Enter, kiểm URL sau Enter. Test vùng an toàn trước đây có lần đo 626 px
  khi nút đang dịch chuyển về mốc tối đa 623 px. Chờ animation.finished, giữ
  nguyên giới hạn.
- 146/146 Vitest trên 19 tệp, format:check, lint và typecheck đạt. Bản Webpack
  trước sửa 1/6 vai trò. Sau sửa 12/14 gồm 8/8 điều hướng và 4/6 vai trò. Số tài
  nguyên theo thứ tự D122 là 32, 30, 30, 31, 33, 33. Reviewer và super-admin còn
  vượt một. Trace cho thấy nhiều lượt đọc API hoàn tất sát h1. Không dịch mốc
  đo.
- Turbopack mặc định trên cùng bản sao, 18/18 desktop (4 hồ sơ, 8 điều hướng, 6
  vai trò). Mobile Chrome 7 đạt và 5 bỏ qua theo điều kiện chỉ chạy desktop. Số
  tài nguyên vai trò lần lượt 27, 21, 21, 22, 21, 20.
- Còn thiếu kiểm grant từng tài khoản và URL trực tiếp, digest ứng viên, kiểm
  thiết bị thật và duyệt D05. Chưa mở M13.

## D129 · Kiểm tra chéo Webpack · 21/12/2026

- Chỉ đổi maxInitialRequests thành 6 cho Webpack client tối ưu trong bản sao.
  Cùng phương pháp D127–128. Trung vị tài nguyên tại h1 của trang chủ, đăng
  nhập, thư viện, quản lý dữ liệu, thẩm định và quản trị lần lượt 28, 24, 28,
  27, 28, 25. JS truyền lần lượt 224, 270, 220, 225, 232, 226 KiB. JS giải nén
  reviewer 745 → 758 KiB và super-admin 730 → 742 KiB.
- Playwright riêng 5/6 vai trò, theo thứ tự D122 là 33, 28, 25, 27, 25, 25.
  Khách còn vượt 32. Trace có hai entry gallery-01-large.webp cùng w=1920 trước
  yêu cầu RSC đầu tiên. Trace ghi 148.635 byte truyền trong 92 ms ở lượt đầu và
  0 byte trong 1 ms ở lượt sau, cùng kích thước nội dung 147.966 byte. Không
  tính hai lần truyền ảnh trong mẫu này.
- Đã trả next.config.ts trong lab về cấu hình gốc. Bản build thử trong thư mục
  bị Git bỏ qua cần dựng lại trước khi dùng làm đối chứng. Kết quả áp dụng cho
  mã dự án là D127–128.

## D130 và D131 · Phản hồi ở mốc h1 · 21/12/2026

Nhánh modernization/thv-2.0, dba9011a và thay đổi local, Next 16.4.5 standalone,
Chrome và mock loopback. Không dùng tài khoản thật. Không gửi biểu mẫu.

### D131 · Thử nghiệm độc lập trên mã D128 trước sửa IntentLink

Webpack tối ưu, desktop 1280 × 720 giảm chuyển động, 5 context mới mỗi trang.
Trung vị tại load và h1. So cấu hình mặc định với bản sao thêm nhóm TanStack
Query, chỉ client Webpack tối ưu. Không đổi giới hạn toàn cục.

| Trang                                    | JS mặc định → thử | KiB JS truyền | KiB JS giải nén |
| ---------------------------------------- | ----------------- | ------------- | --------------- |
| /                                        | 20 → 17           | 223 → 219     | 718 → 714       |
| /workspace (viewer, applicant, reviewer) | 24 → 20           | 232 → 227     | 745 → 737       |
| /data-manager                            | 22 → 18           | 224 → 220     | 721 → 716       |
| /admin/dashboard                         | 23 → 19           | 227 → 223     | 730 → 725       |
| /login                                   | 19 → 18           | 271 → 275     | 892 → 908       |
| /works                                   | 20 → 17           | 224 → 220     | 717 → 715       |

- Ma trận riêng bản thử đạt 6/6. Theo thứ tự D122 có 31, 26, 27, 25, 27, 26 tài
  nguyên. Số API đã hoàn tất lần lượt 0, 0, 1, 1, 1, 2. Chưa có RSC tại mốc
  chụp. Với reviewer API cuối kết thúc ở 361 ms và chụp ở 368 ms, super-admin
  lần lượt 292 và 313 ms.
- Vẫn có lượt riêng lẻ vượt 32, ví dụ applicant 35. Không suy ra SLA hoặc cải
  thiện tốc độ. LCP mẫu ngắn khách 224 → 356 ms, reviewer 128 → 188 ms trong khi
  lượt thử chạy đồng thời lint. Chưa tách ảnh hưởng CPU. Không thay thế nghiệm
  thu D05.

### D130 · Kiểm mã thực tế

- Trước sửa, đổi href sau mouseenter vẫn trả prefetch tự động. Sau sửa đích mới
  chỉ bật khi được chọn. Vitest 91/91 trên 10 tệp. Format, lint và typecheck
  toàn repo đạt sau chuẩn hóa định dạng test.
- Webpack cấu hình repo trước sửa thanh dưới trên mobile đạt 11/14. Cả tám ca
  điều hướng đạt. Ma trận theo thứ tự D122 có 32, 30, 38, 35, 34, 32 tài nguyên.
  Số phản hồi API lần lượt 0, 0, 8, 6, 4, 4. Cả sáu có 0 RSC ở mốc đo. Ca
  applicant nhận phản hồi API cuối ở 392 ms, chụp ở 399 ms. Data manager 334/396
  ms, reviewer 347/406 ms. Không trì hoãn API nghiệp vụ để đạt ngân sách. Chưa
  đo lại Webpack sau chỉnh thanh dưới.
- Turbopack cuối đạt 19/19 desktop, 8/8 mobile áp dụng, bỏ qua 5 chỉ chạy
  desktop. Theo thứ tự D122 có 27, 21, 21, 22, 21, 20 tài nguyên. Tại mốc h1
  không ghi nhận phản hồi API hoặc RSC ở sáu mẫu. Không suy ra giảm số API toàn
  phiên.
- Trên desktop, trước thao tác không có RSC tới đích nhắc cập nhật tên hoặc
  trang cha quản trị, Enter đến đúng URL gồm hash. Pixel 7 giả lập mở đúng đích
  nhưng ghi hai lượt tải trước /account từ thanh điều hướng của reviewer. Sau
  chỉnh thanh dưới, Chrome desktop bằng bàn phím và Pixel 7 giả lập bằng chạm mở
  đúng đích ở cả 4 lượt và không còn tải trước tới hai đích trước thao tác. Đã
  thêm test kiểm liên kết Tài khoản tại 390 px.
- Còn thiếu kiểm từng quyền và direct URL thật, field, digest CI và điều kiện
  D05. Không mở release.

## D132 · Trang chủ và ảnh thư viện · 21/12/2026

- M09 MEDIA-002 và M13 QA-001. HEAD dba9011a cùng thay đổi local. Bản sao Next
  16.4.5 Turbopack standalone, API giả lập, Chrome phiên mới, bỏ qua service
  worker. So trước và sau ở DPR 1, một mẫu mỗi cỡ, đo 1,5 giây sau load trước
  khi cuộn. Cộng encodedBodySize của tài nguyên gallery, không tính header hay
  ảnh hero.
- 390×844, 768×1024 và 1440×900 đều từ 1 yêu cầu 294.782 byte xuống 0 yêu cầu.
  Cuộn đến khung cho ảnh có naturalWidth dương. Chiều cao trước và sau tải lần
  lượt 218,75 / 409,5 / 671,98 px, bằng bản cũ. Không suy ra CLS toàn trang hoặc
  tiết kiệm nếu người dùng cuộn xem ảnh.
- Vitest heritage-gallery và institution-media từ 1 lỗi eager trên 9 ca về 9/9.
  Playwright home-editorial kiểm yêu cầu trước cuộn, tải thật, lỗi 503 và thử
  lại. Không thay ảnh, giao diện, API hay điều kiện nghiệm thu.
- Rà trace Webpack D130 ở ba vai trò vượt ngưỡng. Trong nhóm 8/6/4 API ban đầu
  không có đường dẫn lặp trong từng vai trò. Ưu đãi đăng nhập khác danh sách
  voucher, danh sách hồ sơ khác tổng hợp. Không trì hoãn các yêu cầu này chỉ để
  thay số quan sát tại h1.
- Build đạt, format:check, lint, typecheck đạt. Playwright desktop 16/16 gồm 6
  vai trò, mobile 10/10. Tại h1 ghi nhận 26/21/21/22/21/20 tài nguyên, chưa có
  API hoàn tất ở mẫu này, không kết luận đạt ngưỡng Webpack D131.
- Đo riêng 1,8 giây sau load bằng PerformanceObserver và Resource Timing. Mỗi
  ảnh hero có một lượt theo currentSrc, không có yêu cầu gallery cả sáu ca. Cột
  rộng ảnh ghi tham số w của ảnh chính và hai ảnh phụ cùng kích thước. Font tính
  tổng encodedBodySize woff hoàn tất trước LCP.

| Rộng | DPR | w chính / phụ | LCP ms | Phần tử | Byte font |
| ---- | --- | ------------- | ------ | ------- | --------- |
| 390  | 1   | 384 / 384     | 940    | IMG     | 214880    |
| 390  | 2   | 750 / 750     | 352    | IMG     | 0         |
| 768  | 1   | 384 / 256     | 504    | IMG     | 214880    |
| 768  | 2   | 750 / 384     | 384    | IMG     | 214880    |
| 1440 | 1   | 750 / 384     | 688    | H1      | 214880    |
| 1440 | 2   | 1920 / 750    | 388    | H1      | 214880    |

Một mẫu mỗi cấu hình, chưa kiểm soát cache máy chủ. 0 byte font trước LCP không
có nghĩa là không tải font. Desktop 2× chọn w=1920 cho khung 632 px. Cần so byte
và độ nét với 1280 trước khi chỉnh sizes. Chưa xác nhận digest bản in, PWA thực
hay staging. Cả hai task giữ BLOCKED.

## D133 · Ảnh đầu trang và đối chiếu PDF · 21/12/2026

M09 MEDIA-002 và M13 QA-001, HEAD dba9011a với thay đổi local. Next 16.4.5
Turbopack standalone, Chrome mới từng cỡ, API giả, bỏ qua SW, không bóp mạng.
Bản sao Windows thiếu hai DLL libvips nên Sharp trả lỗi nạp và Next gửi nguyên
JPG 140.541 byte cho mọi mức ảnh dệt. Do đó số byte D132 chỉ phản ánh lab đó. Đã
tách cache cũ và đưa thư mục DLL của Sharp 0.35.5 cùng bản cài vào PATH riêng
cho tiến trình đo trước và sau. Không sửa môi trường hệ thống hoặc cấu hình
deploy. Chưa kiểm tra gói Linux.

- So 390, 768, 1024, 1280, 1366, 1440, 1920 px cao 900, DPR 1/2. Mỗi ô một lượt
  trước và sau, currentSrc từng ảnh có đúng một Resource Timing entry. Tại 1440,
  ảnh chính rộng 632 px và hai ảnh bên rộng 317 px. Tính tổng encodedBodySize
  của ba ảnh, không tính header. Các cỡ khác không đổi byte. 1366 DPR 2 đổi
  w=1920 sang 1200 nhưng cùng payload. Kiểm thêm w=1280 nhận HTTP 400, ba mức
  1080/1200/1920 trả WebP rộng 1024 px cùng SHA-256 rút gọn f98174e9ccea.
- 1440 DPR 1 chọn 640/384/384 thay 750/384/384, từ 77.592 về 67.634 byte. DPR 2
  chọn 1920/640/640 thay 1920/750/750, từ 142.892 về 130.686 byte. Ca Playwright
  mới đỏ trước sửa ở w=750 so với trần 640. D132 kiểm lại không tải ảnh thư viện
  trước cuộn ở ba cỡ.
- Đối chiếu git show dba9011a với renderer, ba font, logo và trống đồng backend.
  Sáu đầu vào khớp. ReportLab 5.0.0, template và generator local-v1, mẫu
  THV-TEST-001, tên Dệt lụa Việt Nam, danh mục Nghề truyền thống, tóm tắt Mẫu
  kiểm thử tổng hợp, chủ thể Đơn vị mẫu, URL
  https://example.invalid/verify/test. Khi dùng hai thư mục khác nhau digest
  khác do tên tài nguyên phụ thuộc đường dẫn. Nạp hai phiên bản renderer với
  cùng đường dẫn tới bộ tài nguyên đã đối chiếu cho PDF giống nhau từng byte,
  2.364.045 byte, SHA-256
  70fa28a7e9b3f107f13632786bc14ea83a113e751834282e18adf0599fff4aea. Chỉ áp dụng
  mẫu tổng hợp cùng môi trường. Pytest test_certificate_generation và
  test_certificate_pdf_download đạt 12/12.
- Sau sửa, 5 cặp mỗi DPR tại 1440×900, context mới rồi mở lại cùng URL, server
  đã ấm. Lấy LCP cuối quan sát sau khi giải mã ba ảnh và chờ thêm 1,2 giây.
  transferSize theo Resource Timing của ba ảnh, mỗi ô median bằng max. Không suy
  ra cải thiện LCP trước/sau, chưa có mạng chậm, field p75 hoặc staging.

| DPR | Trạng thái | n   | LCP median / max (ms) | transferSize (byte) |
| --- | ---------- | --- | --------------------- | ------------------- |
| 1   | Mới        | 5   | 256 / 804             | 68534               |
| 1   | Lại        | 5   | 64 / 96               | 0                   |
| 2   | Mới        | 5   | 252 / 276             | 131586              |
| 2   | Lại        | 5   | 68 / 88               | 0                   |

Build, format:check, lint và typecheck đạt. Chrome home-editorial và ma trận 6
vai trò đạt 17/17 desktop, home-editorial đạt 11/11 mobile. Ca đo 1440×900 cố
định viewport ở cả hai project. D05, AUD-003 và xác minh artifact CI vẫn mở.

## D134 · SEC-006 · Tệp nhị phân Sharp · 22/12/2026

- Nhánh modernization/thv-2.0 tại dba9011a cùng thay đổi local.
  [Cách chạy](../quality/TEST_PLAN.md). Không có digest ứng viên CI được xác
  nhận.
- Gói Windows standalone của D133 đạt kiểm metadata 27/27. Với --sharp-target
  win32-x64 trả mã 1 do thiếu libvips-42.dll và libvips-cpp-8.18.7.dll. Bản sao
  lab bỏ cache ảnh, bổ sung hai DLL từ bộ cài Sharp 0.35.5 của build, trả mã 0
  với 3 tệp khớp. Giữ nguyên gói gốc.
- Chrome với máy chủ local và API giả, không thêm DLL vào PATH. Bảy chiều rộng
  từ 390 đến 1920, DPR 1/2, cả 14 dòng đo ảnh trùng D133, mỗi ảnh một lượt. 1440
  DPR 2 ảnh dệt WebP 76.116 byte. Mức 1280 vẫn trả 400 như dự kiến.
- Hai ca mới ban đầu lỗi vì CLI chưa hỗ trợ tùy chọn. Fixture Windows và Linux
  musl kiểm thiếu thư viện đối chứng, thiếu tệp giao, sai nội dung cùng kích
  thước, khớp và sai phiên bản tham chiếu. npm run test:root đạt 18/18 với
  Gitleaks local, lint:root và node --check hai tệp đạt. Không đổi mã ứng dụng,
  không build lại frontend.
- Giới hạn — Linux musl mới có fixture. Chưa xác minh thư viện hệ thống, ảnh
  container, scanner và digest CI của bản phát hành. Giữ SEC-006 IN_PROGRESS và
  M13 NO-GO.

## D135 · SEC-006 · Docker Desktop Linux x64 · 22/12/2026

- modernization/thv-2.0 tại dba9011a cùng thay đổi chưa commit. Dùng Dockerfile
  hiện tại với src, public, scripts, manifest, lock và cấu hình build frontend,
  loại tệp môi trường. Chạy không mạng dừng ở apk upgrade. Build mặc định thành
  công, npm ci dùng cache cùng bước dependencies. Không push.
- thv72-frontend:d135-local, manifest linux/amd64
  sha256:c26784f468c8b1c68832789d4c79f3413e53fb5917629503db6553a472027d90, index
  local sha256:6c0aac5ea3554fb9080a91f9493270cc271830ae360564a0b87ffe71c468715a.
  Đây là image frontend local, không phải SHA ứng viên CI.
- Lấy package.json của Sharp và hai gói @img đích từ stage dependencies cùng
  cache. Sao chép cả thư mục sharp sang Windows vướng symlink của semver nên chỉ
  lấy manifest cần thiết cùng hai gói nền tảng. Gắn thư mục đối chứng chỉ đọc.
  Chạy [D135](../quality/TEST_PLAN.md) trong runner không mạng, --standalone
  /app --sharp-target linuxmusl-x64. Khớp 28/28 tên và phiên bản, index.cjs và 2
  tệp nhị phân. Bản sao Windows đã bổ sung DLL ở D134 khớp 27/27, bộ nạp và 3
  tệp nhị phân. Bản Windows gốc chưa được sửa.
- Chrome kết nối container qua loopback. Chặn yêu cầu trình duyệt ngoài origin
  thử. 390, 768, 1024, 1280, 1366, 1440, 1920 px cao 900, DPR 1/2, ba ảnh giải
  mã thành công mỗi cấu hình. Kết quả currentSrc theo w, số lượt, byte và kiểm
  riêng mức 1280 trùng nhật ký D134. Đã dừng container thử.
- Fixture Windows và Linux musl đều đỏ trước sửa khi thay bộ nạp. Sau sửa kiểm
  thiếu và sai nội dung, root 18/18 với Gitleaks, lint:root và node --check đạt.
  Chưa chạy quét toàn bộ image bằng CI. Còn cần commit ứng viên, digest và báo
  cáo scanner cùng bản. Không cấp GO.

## D136 · SEC-006 · So sánh image frontend Alpine · 22/12/2026

- modernization/thv-2.0, HEAD dba9011a với thay đổi local. Trivy 0.68.2 DB v2
  cập nhật 01:12:17 UTC ngày 22/12. Dùng docker image save, quét riêng secret
  với exit-code 1 và vuln mọi mức trên cùng archive mỗi bản, không nối mạng khi
  quét. Đối chiếu SHA-256 của manifest từ build, config blob, ImageID,
  linux/amd64 và chuỗi 9 DiffID của báo cáo với cấu hình. Không dùng ID của
  index thay cho config. Tệp thô ngoài Git.
- D135 manifest
  c26784f468c8b1c68832789d4c79f3413e53fb5917629503db6553a472027d90, config
  fa4e1d4872939cbbff10e3c414b7454dd51dda8f4876f70100c690633b84ea29. Không có
  cảnh báo OS. Hai MEDIUM CVE-2026-137201 tại semver 6.3.1 cấp đầu và 7.8.5 dưới
  sharp. Quyết định vá cả hai theo D136. Quét bí mật exit 0.
- Lock mới sha256
  0cd0f2a1f772e901cc62eb852bcd414ffb65501c10c6845b79c99ec3fa5f90ba khớp đầu vào
  build. Lần đầu npm ci gặp ECONNRESET. Bản thử dùng Dockerfile tạm sao từ bản
  gốc, sao chép cache npm từ stage dependencies D135, dùng npm ci
  --prefer-offline --no-audit --no-fund --fetch-retries=1. Không sao chép
  node_modules cũ, không sửa Dockerfile repo. Còn cảnh báo peer React của
  use-sync-external-store và các gói SDK cũ. Chưa đánh giá nâng SDK.
- D136 manifest
  05e70d45363542ddbd77739c9ca62cbd18716867edcaa4b38391d16df7d1072d, config
  be84fb756f19ad012a0e9a3fdde1a3b49370c10fcdfd88694a288c00df55043c. Trivy
  os-pkgs 0 và lang-pkgs 0, secret exit 0. Trivy cảnh báo chưa có Alpine 3.24
  trong danh sách EOL, không kết luận vòng đời hỗ trợ. D135 checker khớp 28/28
  gói với lock mới và 2 tệp Sharp cùng bộ nạp so với đối chứng D135 không đổi
  phiên bản Sharp.
- Next build Alpine đạt. Vitest Alpine 32/32 trong 9 tệp nhóm wallet, ảnh và
  trang chủ. Chrome loopback 7 chiều rộng × DPR 1/2, kết quả giải mã, byte và số
  lượt tải ảnh trùng D135. Container trình duyệt đã dừng. Workspace root 18/18
  gồm Gitleaks, format:check, lint:frontend, typecheck và git diff --check đạt.
  Không cài lại node_modules của workspace, không suy ra đã chạy toàn bộ suite
  trên lock mới.
- Chưa có SHA ứng viên và scanner CI cùng digest frontend/backend. D136 chỉ là
  kết quả frontend local. Không push hoặc deploy.

## D137 · SEC-006 · Xác thực và image backend · 22/12/2026

Cùng nhánh và HEAD với D136. Trivy 0.68.2, cùng DB 22/12, quét vuln và secret
trên archive local trong container không mạng. Đối chiếu SHA-256 của index và
manifest linux/amd64 với config ImageID trong báo cáo. Chỉ giữ tóm tắt đã lọc.

- D120 manifest
  2cd04ff3b0889581318b78d088bbae2c2c02093f3e4fbcf6a2fbc98b1a058720, config
  e7262b3c50f1bd2581f52b95e368576bf9c7172c24d53434c761772d8e372b10. PyJWT 2.14.0
  có CVE-2026-101918 và CVE-2026-102275 mức MEDIUM, không báo secret. Xử lý cả
  hai theo phê duyệt D137.
- thv72-backend:d137-local từ Dockerfile gốc với source hiện tại, manifest
  16fc200d0b20dedebcb5721cc85ace996fccdd875a4599672e5bc5b01167642c, config
  72a96e795fd241ea9e63b8dafb6f58b4d65d252e11c8679291d2da0ea2ac3011. Kiểm trực
  tiếp trong runner chỉ đọc không mạng xác nhận PyJWT 2.15.0. Có cả nhóm os-pkgs
  và lang-pkgs, 0 cảnh báo và 0 secret. Trivy cảnh báo về độ chính xác của SBOM
  bên thứ ba và thiếu mục vòng đời Alpine 3.24. D120 là bản cũ, không coi đây là
  phép so chỉ khác một gói.
- Python 3.12.13, wheel mới trong thư mục thử riêng, xác minh phiên bản trước
  pytest. Nhóm auth, token, Firebase, OAuth, data manager, quyền hiệu lực, phân
  quyền thanh toán và nhân sự, loại migration, đạt 85/85 với 12 cảnh báo. Venv
  sao riêng chỉ chứa PyJWT mới đạt tests/test_backend_dependencies.py 2/2, 112
  gói runtime, 126 tính dev. Mypy đạt cho tokens.py và firebase_provider.py.
  Không gửi thư, không kiểm Firebase thật hay chạy toàn bộ backend.
- Không thay môi trường Python hệ thống. Chưa có CI cùng SHA/digest, chưa đủ
  điều kiện M13.

## D138 · Kiểm hai báo cáo và hồi quy phiên sau D137 · 22/12/2026

- modernization/thv-2.0 tại dba9011a cùng thay đổi local.
  [Hướng dẫn --pair](../quality/TEST_PLAN.md). Fixture ban đầu lỗi do chưa hỗ
  trợ chế độ mới, sau đó bắt thêm trường hợp lẫn tệp ngoài danh sách. Kiểm SHA
  khác, đảo thành phần, sai manifest, trùng config, khác registry, thiếu báo
  cáo, thừa trường và sai bộ lọc. Không in dữ liệu fixture. Node image-report và
  deployment-config đạt 23/23, test:root 18/18 gồm Gitleaks, lint:root và node
  --check đạt.
- Stack riêng thv138 với backend D137, frontend D136, PostgreSQL trống nâng
  head, Redis, Anvil không tài khoản, Nginx, Firebase Emulator và Mailpit.
  Chrome desktop/mobile qua gateway đạt 6/6 ca account-setup về đích đăng nhập,
  đăng ký, xác minh và tham số mơ hồ.
- Thử SDK riêng bằng Next dev webpack 16.4.5, cùng source frontend, không dùng
  kết quả này để xác nhận lock D136. Chặn trình duyệt gọi ngoài loopback. Tại
  390/768/1440 px, mỗi lần dùng tài khoản giả riêng, nhận thư nội bộ, giữ path
  và query khi đổi origin sang dev, xác minh email, đăng nhập, hoàn thiện hồ sơ,
  về /works?category=heritage&page=2. Mỗi lượt đúng một yêu cầu gửi thư,
  exchange và onboarding. Sau reload đúng URL, không tràn ngang, /api/v1/auth/me
  trả 200 đúng tài khoản, context khách mới nhận 401 ở cả ba cỡ. Lần thử đầu đọc
  nhầm email ở gốc thay vì data.email, đã sửa phép kiểm và chạy lại đầy đủ.
- Đã dọn stack tạm. Chưa kiểm Firebase thật, PWA cài trên thiết bị hay báo cáo
  CI độc lập. Chưa có commit ứng viên cho thay đổi chưa commit. SEC-006 tiếp tục
  IN_PROGRESS.

## D139 · M04 UI-009 · Hồ sơ khi đổi phiên · 22/12/2026

- HEAD dba9011a cùng thay đổi local. Next 16.4.5 standalone trên Windows, API
  giả loopback. Chỉ thay frontend/e2e/public-session-foundation.spec.ts và tài
  liệu. Kiểm tra src và public bản sao với workspace không thấy lệch nội dung
  nguồn hiện có. Không dùng kết quả này thay cho nghiệm thu image CI.
- Chrome desktop và mobile mở /account?section=profile có tên mẫu, đăng xuất ở
  tab công khai khác. Giữ yêu cầu auth/me đến khi hiển thị trạng thái xác thực,
  ô họ tên và tên mẫu không còn trong DOM. Cho phép tiếp tục hoặc trả 503. Ghi
  nhận đúng một lần chuyển sang login trước reload, giữ next gồm query và không
  hiện lại ô hồ sơ sau reload. Bốn ca mới đạt.
- Chạy public-session-foundation và account-setup trên standalone đạt 14/15 mỗi
  project, gồm cập nhật worker và tải lại ngoại tuyến. Hai lượt mô phỏng Google
  không chuyển trang vì alias firebase/auth chỉ bật với Webpack dev và
  AUTH_E2E_SHIM. Lần đầu chạy dev desktop hết 90 giây trong bước thiết lập tài
  khoản, dừng runner treo lúc dọn máy chủ.
- Chạy riêng ca Google sau khi tải trước /login, /complete-profile và /workspace
  trên Next dev Webpack cùng mock. Desktop 1/1 trong 8,5 giây, mobile 1/1 trong
  6,9 giây. Không thay timeout, không dùng tài khoản thật. Không cộng các lượt
  này thành kết quả standalone.
- format:check, lint:frontend, typecheck frontend/backend và git diff --check
  đạt. Chưa đo p95 staging theo D05 hoặc xác minh trên PWA cài thật. UI-009 giữ
  REVIEW.

## D140 · M04 UI-009 · Thử lại khi lưu và đăng ký PWA · 23/12/2026

- Windows, HEAD dba9011a kèm thay đổi local. Playwright desktop-chrome và
  mobile-chrome giả lập, một worker, API giả. Dùng lại Next 16.4.5 standalone
  của lab D139, không phải ứng viên phát hành. Chỉ thay file kiểm thử.
- account-setup và public-session-foundation, trừ @firebase-shim. Desktop 14/15
  và mobile 15/15. Cả hai qua ca 503 mới. Sau lỗi, vẫn ở trang hoàn thiện với
  username cũ, bấm thử lại không nhập thêm, đúng hai POST, vẫn ở /workspace sau
  reload. Ca 409 và lưu một lần cũng đạt.
- Google giả lập trên Next dev Webpack riêng, thư mục build mới. beforeAll có
  120 giây chuẩn bị, test giữ 90 giây. Desktop 1/1 và mobile 1/1. Không tải
  trước thủ công, không dùng dịch vụ Google thật.
- PWA desktop hết 90 giây ở reload tab thứ hai, chưa rõ nguyên nhân. Sau khi chờ
  load và kiểm HTTP, chạy lặp desktop 2/3 và mobile 3/3. Một lần controller vẫn
  là /sw.js thay vì bản cập nhật. Thêm mốc hoàn thành register từng tab. Lượt
  thử đổi cổng mock lỗi 6/6 tại users/me vì rewrite vẫn trỏ cổng 4198 trong
  server.js. Trả mock về đúng cổng trước khi đo lại.
- Chạy riêng worker update với --repeat-each=3 sau đồng bộ, desktop 3/3 và
  mobile 3/3. Không cộng vào lần chạy đầu. Chưa loại trừ lỗi gián đoạn.
  format:check, lint:frontend, typecheck hai phía đạt, sau sửa cuối ESLint file
  PWA và typecheck frontend đạt. Còn thiếu thiết bị thật và D05.

## D141 · M04 UI-009 · Chờ lưu và trả về đích có query · 23/12/2026

- HEAD dba9011a cùng thay đổi local, lab Windows Next 16.4.5 D140, mock loopback
  và một worker. Chỉ sửa account-setup.spec.ts và hồ sơ kiểm thử.
- Chạy nhóm `profile return destination` trên standalone, desktop-chrome 3/3 và
  mobile-chrome 3/3. Lưu lần đầu có một POST, trùng username 409 rồi đổi tên
  hoặc gặp 503 rồi thử lại có hai POST. Khi giữ yêu cầu cuối, nút Đang lưu bị
  khóa, URL còn ở complete-profile, chưa hiện thông báo thành công.
- Khi tiếp tục, cả sáu lượt chỉ có một sự kiện framenavigated của khung chính
  tới /workspace?tab=overview&source=profile trước reload. Sau reload đúng URL,
  có tiêu đề workspace và không còn trường username. Đây là ca với phiên giả,
  không dùng làm số đo p95 hay nghiệm thu PWA trên thiết bị thật.
- Cùng hàm lưu trên Next dev Webpack, @firebase-shim với /workspace không có
  query đạt 1/1 desktop và 1/1 mobile. Kiểm nút chờ, giữ đích và tiêu đề. Bộ đếm
  điều hướng chỉ áp dụng cho sáu ca standalone ở trên.
- ESLint file sửa, typecheck frontend, format:check và git diff --check đạt.
  Chưa build ứng viên mới hoặc chạy toàn bộ suite. Không thay mã runtime.

## D142 · SEC-006 · Kiểm descriptor ngoại tuyến · 23/12/2026

- modernization/thv-2.0 tại dba9011a và thay đổi local. Trước sửa, CLI trả 0 với
  config thiếu size. Sau sửa, kiểm cả Docker và OCI, 7 biến thể descriptor sai
  với digest được tính lại, không in dữ liệu fixture. image-report và
  deployment-config 23/23. test:root 17 đạt, 1 bỏ qua do thiếu GITLEAKS_BIN. Đặt
  lại biến cho Gitleaks 8.30.1 có sẵn rồi chạy riêng ca đó đạt 1/1. node
  --check, format:check và git diff --check đạt.
- Kiểm độc lập kích thước và digest các blob của 4 archive D135–137 bằng script
  local. Hai backend mỗi bản 13 layer, hai frontend mỗi bản 9 layer. Cả 4
  manifest tương thích với CLI khi dùng báo cáo giả. Không phải kết quả quét mới
  hay đối chiếu image CI. Vẫn thiếu SHA và digest của ứng viên.

## D143 · QA-001 · D131 sau phê duyệt · 23/12/2026

- Windows, Chrome 1280 × 720, chuyển động giảm, mock loopback, mỗi dòng năm
  context mới mỗi bản. HEAD dba9011a và thay đổi local. Lab Next 16.4.5 theo
  D140, hai thư mục build độc lập, npm run build -- --webpack. Cùng mã ứng dụng,
  chỉ khác nhóm Query của Webpack client tối ưu và test cấu hình. Cả hai build
  thành công. Không dùng bản Turbopack có sẵn để so Webpack.
- Đo tuần tự sau build, mặc định rồi D131. Trung vị JS tại load và h1, hai cột
  cuối là số tài nguyên từng lượt cùng mốc. Guest là trang chủ, public là người
  xem. Public, applicant và reviewer cùng vào /workspace.

| Vai trò hoặc trang | JS tệp  | KiB truyền | KiB giải nén | Tài nguyên trước | Tài nguyên sau |
| ------------------ | ------- | ---------- | ------------ | ---------------- | -------------- |
| guest              | 20 → 17 | 223 → 219  | 719 → 714    | 32,31,31,31,31   | 29,28,28,28,28 |
| data-manager       | 22 → 18 | 224 → 220  | 721 → 716    | 34,31,31,31,28   | 24,30,27,27,27 |
| reviewer           | 24 → 20 | 232 → 227  | 746 → 738    | 34,35,34,34,30   | 30,30,29,30,26 |
| super-admin        | 23 → 19 | 227 → 223  | 730 → 725    | 32,30,32,32,32   | 28,28,28,28,28 |
| public             | 24 → 20 | 232 → 227  | 746 → 738    | 33,33,30,33,30   | 29,29,26,29,29 |
| applicant          | 24 → 20 | 232 → 227  | 746 → 738    | 38,30,35,35,35   | 35,31,26,26,31 |
| login              | 19 → 18 | 271 → 275  | 892 → 908    | 25,25,25,27,25   | 24,24,24,24,24 |
| works              | 20 → 17 | 224 → 220  | 718 → 715    | 32,36,32,32,32   | 29,29,29,29,29 |

- Trong 40 lượt mỗi bản, số lượt trên 32 giảm từ 13 xuống 1. Riêng sáu vai trò
  của ma trận giảm từ 12/30 xuống 1/30. Applicant vẫn có một lần 35. Thời điểm
  API hoàn tất ảnh hưởng số tài nguyên quan sát được. Không suy ra SLA hoặc kết
  luận đã đạt ổn định. Login tải ít hơn một file nhưng thêm 4 KiB truyền và 16
  KiB giải nén vì gom chung Query như dự kiến khi duyệt.
- Kiểm cấu hình trước sửa thất bại do nhóm chưa tồn tại. Sau sửa Vitest
  security-headers và public-route-contract 14/14. typecheck, lint, format:check
  và git diff --check đạt. Không thay ngưỡng, cấu hình máy chủ hay Turbopack.
- Ma trận production-ux-role-matrix.spec.ts độc lập trên desktop-chrome,
  360/390/430/768/1024/1440/1920 px và hai theme. Bản mặc định 2/6, user 38,
  data manager 34, moderator 34 và super admin 33. Lượt này trùng lúc build bản
  sau nên không so thời gian. Bản mới đạt 6/6. Dùng bảng đo sau build để so chi
  phí. Chờ kiểm applicant và các dependency của QA-001, D05 chưa duyệt. Không có
  bằng chứng staging, PWA cài thật hay phê duyệt release.
- Bổ sung bộ đếm local tại h1, 10 context mới riêng applicant trên bản D131. Cả
  10 có 20 JS, 6 tài nguyên khác và 0 RSC. Chín lượt có 0 phản hồi API và một
  lượt có 1, tổng 26–27. Chưa tái hiện 35 nên chưa kết luận nguyên nhân mẫu đó.
  Không gộp phép đo này vào bảng trước và sau.

## D144 · QA-001 · Phân tích workspace người đề cử · 23/12/2026

- modernization/thv-2.0, HEAD dba9011a kèm thay đổi local. Dùng lại bản D131
  Webpack 16.4.5 của D143, Windows Chrome 1280 × 720 giảm chuyển động, API giả
  loopback và context mới từng lượt. Chỉ sửa bài kiểm thử, không build lại.
- 30 lượt tại load và h1 đầu tiên có 15 lượt 26, một lượt 27 và 14 lượt 31. Có
  20 JS, 6 tài nguyên khác, 0 RSC và lần lượt 0, 1 hoặc 5 API. Sau 450 ms cả 30
  lượt có 35 gồm 20 JS, 8 phản hồi API từ 8 đường dẫn riêng và 7 tài nguyên
  khác. Không dùng thời gian chờ này trong test hồi quy.
- 30 lượt riêng chờ h1 đúng tên, có 9 lượt 26, 2 lượt 27, 1 lượt 28, 1 lượt 30
  và 17 lượt 31. Lấy thêm mẫu sau phản hồi tổng hợp hồ sơ hoặc tối đa 500 ms nếu
  đã lỡ sự kiện, 14 lượt có 34 và 16 lượt có 35. Khác biệt là một yêu cầu ảnh.
  Hai lượt kiểm ảnh riêng nhận diện khung đại diện hạng đồng. Không kết luận đây
  là nguyên nhân duy nhất của mẫu D143 tại h1.
- Sau sửa production-ux-role-matrix.spec.ts, desktop-chrome 6/6 qua 7 chiều rộng
  và 2 theme. Kiểm 6 attachment navigation-timing. Tổng tại h1 của guest,
  viewer, user, data manager, moderator, super admin lần lượt 29, 26, 26, 31,
  29, 26. Tổng các nhóm khớp từng mẫu. ESLint file sửa, typecheck frontend,
  format:check và git diff --check đạt. Chưa xác nhận staging, thiết bị thật hay
  ứng viên CI. Không thay đổi ngưỡng hoặc quyền.

## D145 · M03 UI-006 · Chống trùng khi mất phản hồi · 23/12/2026

- modernization/thv-2.0 tại dba9011a và thay đổi local. Người dùng duyệt header
  tùy chọn, migration và kiểm thử local. [Quy trình](../quality/TEST_PLAN.md).
- Trước sửa, hai POST cùng khóa qua TestClient nhận hai ID. Sau sửa 48/48 ca API
  và giới hạn tần suất đạt. Bổ sung tác giả thứ hai rồi chạy riêng ca API và đối
  chứng SQLite, đạt 2/2. Cùng nội dung mặc định tags trả ID cũ. Khác nội dung
  hoặc đã PATCH trả 409. UUID sai trả 422. Không khóa tạo được bài khác. Không
  dùng dữ liệu thật.
- PostgreSQL 17.6 tạm trên loopback. Sandbox chặn pg_ctl, chạy ngoài sandbox với
  cụm riêng. Hai kết nối chờ khóa trước khi tạo bằng cùng mã, kiểm một bản ghi,
  một ID, hai lần gửi chỉ một lần xuất bản. Đạt trên schema tạm của DB trống và
  DB đã nâng head. Một lượt riêng kiểm 0183 → 0182 → 0183 trên public, số cột
  mới và chỉ mục unique lần lượt 2/1, 0/0, 2/1. Kiểm lại giao dịch trên schema
  tạm đạt. Không còn schema thử, đã dừng cụm tạm.
- Vitest editor và community-api 41/41. Lần build đầu lỗi thiếu async trong
  callback test, đã sửa. Webpack Next 16.4.5 lab build 99/99 trang tĩnh. Chrome
  desktop 5/5 và mobile mô phỏng 5/5 trên standalone với API giả. Kiểm đổi tài
  khoản khi phản hồi muộn, cập nhật worker ở tab thứ hai trong lúc tự lưu, mất
  phản hồi rồi gặp 409, thử lại cùng khóa khi chưa tạo và tra cứu nháp tab mới.
  Cập nhật worker giữ chỉnh sửa, một POST và một PATCH đúng ID, cache chỉ có
  /offline. Khi xung đột vẫn giữ nội dung và không tự ghi lại. Không gộp kết quả
  browser mock thành E2E với PostgreSQL.
- test:root 18/18 gồm Gitleaks fixture. Typecheck frontend đạt, đã bổ sung kiểu
  trả về repository sau cảnh báo mypy, backend 531 file đạt. Lint, format:check,
  git diff --check đạt. Chưa chạy toàn bộ npm test. D05, thiết bị thật và kiểm
  tích hợp còn mở. Không thay đổi production.

## D146 · M03 UI-006 · Kiểm DB sau mất phản hồi · 23/12/2026

- modernization/thv-2.0 tại dba9011a và thay đổi local. Dùng lại standalone
  Webpack 16.4.5 D145, Chrome 390/768/1440 × 900, giảm chuyển động. Cụm
  PostgreSQL tạm trên loopback nâng Alembic đến 0183. Lần đầu khởi tạo FastAPI
  lỗi cấu hình chain, chưa chạy ca nào. Chạy lại trong thư mục lab cách ly với
  cấu hình test local của backend. Đã dừng cụm sau thử.
- Cầu nối tạm qua pipe dùng FastAPI TestClient cho POST và PATCH thật, chuyển
  JSON và khóa từ Chrome, cắt kết nối sau 201 đầu. Các phần còn lại dùng mock.
  Dùng principal fixture, thay dependency CSRF và giới hạn ghi trong tiến trình
  test. Không có thay đổi xác thực trong ứng dụng.
- 3/3 lượt thử lại nguyên nội dung nhận 201 cùng ID, PATCH sau đó trả 200 và lưu
  phần mới. 3/3 lượt sửa trước khi thử lại nhận 409, phần mới còn trong trình
  soạn. Kiểm từng lượt bằng session DB độc lập, tổng tăng từ 0 đến 6, đúng khóa,
  ID, nội dung dự kiến và DRAFT. Không đo p95.
- Ca Playwright mới kiểm hai POST cùng khóa và payload, trạng thái tạm dừng biến
  mất rồi đúng một PATCH theo ID không gửi khóa. Toàn bộ
  community-post-editor.spec.ts dùng mock đạt desktop 19/19 và mobile 19/19. Đây
  là bộ riêng với sáu lượt tích hợp. ESLint file sửa, typecheck frontend,
  format:check và git diff --check đạt.
- [Cách kiểm](../quality/TEST_PLAN.md). Chưa kiểm giao thức qua gateway, IME,
  thiết bị thật, staging D05 hoặc toàn bộ npm test. Không sửa runtime.

## D147–149 · 23/12/2026 · M12, M02, M03, M04, M06, M08

Nền dba9011a + thay đổi local modernization/thv-2.0. Agent thực hiện và review
theo ủy quyền, không có chữ ký độc lập. Fixture tổng hợp, không gửi tiền, thư
hay truy cập production. [Cách kiểm](../quality/TEST_PLAN.md).

### SEC-003 và SEC-005

- Python 3.12.13, pytest nhóm test_cms*, test_public_work_listing,
  test_payment*, test_wallet_service, test_payos_gateway đạt 92/92, 32 cảnh báo.
  Ruff đạt trên sanitizer và test mới. Hai ca host hỏng ban đầu ném ValueError,
  năm ca đối chứng đạt. Sau sửa cả bảy đạt. POST hướng dẫn có host hỏng trả 201,
  giữ nhãn và bỏ href. CMS service áp sanitizer trước khi ghi, preview bài dùng
  bodyHtml từ bản đã lưu, reader nhận HTML đã xử lý. Không coi mọi preview là
  text. D72 có 120/120 sort hợp lệ và 40/40 ngoài enum bị từ chối. Không thay
  sort.
- PostgreSQL 17.6 tạm loopback sau Alembic head, 212 bảng public. pytest -k
  postgres trên test_wallet_webhook_concurrency và
  test_community_submit_concurrency đạt 4/4, một ca tuần tự nằm ngoài bộ lọc.
  Schema thử riêng. Hai worker, ba luồng D89 và gửi đồng thời một nháp. Đối
  chiếu D89–90, callback trùng sau khóa chỉ trỏ đúng đơn. Kiểm lại chữ ký, tiền,
  tiền tệ, event và journal. Không sửa ledger hay payment service trong đợt này.
- So trực tiếp lớp service thanh toán hoặc sanitizer từ Git HEAD với local, còn
  lại cùng stack lab. Hai biến thể xen kẽ, đảo thứ tự sau mỗi cặp, bỏ năm cặp
  khởi động mỗi đợt. Một POST mỗi mẫu. ASGI nội bộ, webhook mock đã PAID qua
  router FastAPI + PostgreSQL, chỉ một lần lên lịch cấp bằng kể cả callback đầu.
  CMS FastAPI + SQLite tạm tạo bài khác slug, mỗi bài 20 liên kết. Đã kiểm 201
  và 20 rel đúng. Thời gian chờ đầu cuối trong tiến trình tính bằng ms, p95
  nearest rank. Dùng số đo này cho chức năng local, không suy ra tải thực.

| API           | n mỗi bản | median cũ → mới | p95 cũ → mới  | max cũ → mới  |
| ------------- | --------- | --------------- | ------------- | ------------- |
| Callback lặp  | 50        | 4,14 → 4,20     | 5,92 → 6,57   | 6,75 → 7,21   |
| Callback lặp  | 100       | 3,84 → 3,83     | 6,82 → 5,85   | 9,84 → 10,29  |
| Tạo hướng dẫn | 50        | 24,73 → 24,64   | 27,40 → 27,97 | 30,86 → 29,12 |
| Tạo hướng dẫn | 100       | 16,92 → 17,00   | 19,98 → 19,65 | 22,64 → 22,82 |

Cả hai p95 tăng ở đợt 50 rồi giảm ở đợt 100, max webhook tăng 0,45 ms ở đợt sau.
Có build dùng chung máy, thời gian dao động giữa hai đợt. Không kết luận nhanh
hơn. Chấp nhận sai khác cho lab vì giữ kiểm tra đúng đơn và tránh lỗi lưu, không
phát sinh lượt gọi client. Chưa đo hàng đợi thật, gateway, tải đồng thời trên
staging hoặc p75 field.

### Tài khoản, bài viết, chat, xác minh và PWA

- Next 16.4.5 Webpack standalone bản trước chỉnh header. Chạy account-setup,
  cms, community-chat-v2, community-post-editor, payment-lifecycle,
  public-verification, pwa-install. Desktop 72 đạt, một bỏ qua do chỉ dành
  mobile, một lỗi. Mobile 75 đạt, một lỗi. Lúc chạy mobile có thêm hai ca
  payment mới. Hai lỗi cùng ca @firebase-shim vì bản build tắt shim. Dev Webpack
  tách biệt bật shim, nhóm onboarding và hai ca payment mỗi profile. Năm đạt
  ngay, một desktop onboarding timeout 90 giây khi biên dịch lần đầu rồi đạt
  retry. Không ghi nhận Google thật.
- Chrome 159.0.8154.113 hồ sơ tạm. Cài PWA local. Hai lần mở ở display-mode
  browser không tính. Đặt tùy chọn ứng dụng standalone rồi xác nhận bằng
  matchMedia ở đầu và cuối. Đăng nhập → đăng ký → đăng nhập giữ đích có query.
  Mất hồi đáp lần tạo nháp, lần thử lại giữ nguyên khóa và nội dung, giao diện
  báo lưu. Tắt mạng, tải lại /works hiện trang ngoại tuyến, kết nối lại thấy
  main. Gỡ app tạm. API giả, đối chiếu riêng D146 cho DB. Không suy ra PWA trên
  điện thoại hoặc IME thật.
- UI-016 cả hai đường return và cancel với query thành công vẫn chờ trước và sau
  tải lại khi API pending. Khi fixture đổi trạng thái đúng đơn sang PAID,
  polling hiện xác nhận. Kiểm hủy thật trong mock mobile. Chưa đo p95 endpoint
  đọc hoặc kiểm PSP staging.

### D149–150 · UI-004, MOB-001 và UI-016 · 23/12/2026

- Trước sửa, desktop /help/[slug] hai h1. Sau đổi ngữ nghĩa còn tràn ngang 1765
  px ở viewport 1280 khi tăng chữ 200%. Đo biên phải xác định nhóm thao tác
  header và nút đăng xuất. Không dùng ẩn overflow để né kiểm thử.
- Sau sửa, Next 16.4.5 Webpack standalone trên bản sao lab biên dịch và
  TypeScript đạt, sinh 99 trang. So nội dung src và public với workspace không
  lệch tệp nguồn nào, bản sao có thêm page.old107 không được build thành route.
  ESLint ba tệp TS/TSX đạt, Vitest guide, payment và layout 36/36 trước bước
  chỉnh CSS. Không chạy toàn bộ CI.
- Chạy guide-theme.spec.ts và payment-lifecycle.spec.ts trên bản cuối. Desktop
  và mobile mỗi nhóm 7 đạt, một bỏ qua theo profile (hủy trên mobile, đổi kích
  thước trên desktop). Kiểm /guide và /help mở trực tiếp, 404 và link về, một h1
  trên danh sách, bài, /events, /process và /policies. Ở 1440, 1280, 1024, 768
  px chữ 200% nút đăng xuất nhận focus, nằm trọn viewport và không tràn trang
  /help. Đối chiếu 2 đường thanh toán và hủy theo D149.
- /help Chrome desktop 1280 × 900, applicant giả, loopback, tắt SW, mỗi build 5
  context mới rồi mở lại cùng URL, đợi networkidle. LCP cuối quan sát trước tăng
  chữ, transferSize navigation + resource làm tròn KiB. Sau đó đặt font gốc 200%
  và focus đăng xuất. Hai build trước D149 và sau D150, cùng nguồn ứng dụng khác
  phần header. Chỉ đo trang danh sách, không phải p75 field hoặc staging.

| Build | LCP cold ms         | LCP warm ms     | KiB cold | KiB warm       |
| ----- | ------------------- | --------------- | -------- | -------------- |
| Trước | 488,160,136,160,136 | 100,84,72,68,72 | 561 × 5  | 28,28,28,29,28 |
| Sau   | 432,160,140,140,152 | 100,64,72,76,72 | 561 × 5  | 28,28,29,29,28 |

Median cold 160 → 152 ms, warm 72 → 72 ms. Max 488 → 432 và 100 → 100 ms. Cả 10
lượt sau sửa có một h1, scrollWidth 1280, nút kết thúc ở 1216 px. Trước sửa hai
h1, scrollWidth 1737–1763. Còn thiếu kiểm các vai trò, thiết bị thật, p95 đọc
đơn và staging đúng digest.

## D151–153 · 23/12/2026 · M02, M06, M08

Nền dba9011a kèm thay đổi workspace. Agent review theo D147. Fixture tổng hợp
local. Không kết nối PSP, không ký lệnh chi. Không tính đây là bằng chứng
staging.

### UI-016 · Đọc đơn và tác động callback

FastAPI router, httpx ASGI, SQLAlchemy, PostgreSQL 17.6 tạm loopback với schema
thử, gateway giả và principal chủ đơn được inject. Cùng một đơn. Mỗi lượt gọi
đúng một GET bằng mã provider hoặc ID. Đổi thứ tự PaymentService từ Git HEAD và
workspace sau mỗi cặp. Bỏ 5 cặp khởi động mỗi ô. Trước callback không lần nào
xếp hàng. Sau một POST đã ký bằng mock, đúng một lần xếp hàng và giữ nguyên
trong mọi lượt đọc. Cả 800 mẫu đo trả 200, đúng ID và trạng thái. Median, p95
mẫu thứ 95 và max tính bằng ms. Không đo mạng ngoài, đăng nhập hoặc worker thực.

| Trạng thái và GET     | n mỗi bản | median trước → sau | p95 trước → sau | max trước → sau |
| --------------------- | --------- | ------------------ | --------------- | --------------- |
| PENDING theo provider | 100       | 2,36 → 2,40        | 3,63 → 3,81     | 4,68 → 4,37     |
| PENDING theo ID       | 100       | 2,25 → 2,28        | 3,49 → 3,01     | 4,63 → 4,28     |
| PAID theo provider    | 100       | 2,30 → 2,33        | 3,83 → 4,32     | 4,75 → 6,38     |
| PAID theo ID          | 100       | 2,37 → 2,41        | 4,65 → 5,11     | 5,89 → 6,89     |

Cùng D149 kiểm cả return, cancel và reload trong Chrome. Tăng p95 lớn nhất 0,49
ms. Chưa tách được nhiễu máy. Không suy ra SLA.

### UI-004 và MOB-001 · Header và các trang nội dung

Bổ sung D150, Chrome 1280 × 900, loopback, SW tắt, applicant giả. So build trước
D149 với sau D150. Mỗi đường dẫn 5 cặp context mới rồi tải lại cùng URL. Các ô
ghi đủ mẫu, sau dấu ngoặc là median/max. LCP cuối quan sát và responseStart tính
bằng ms, transferSize tổng navigation và resource làm tròn KiB. Đây là số đo
trình duyệt, không phải JS riêng hay thời gian API thật.

| Trang     | Bản   | Cache | LCP                               | KiB                               | responseStart                |
| --------- | ----- | ----- | --------------------------------- | --------------------------------- | ---------------------------- |
| /guide    | trước | cold  | (552, 232, 192, 176, 160) 192/552 | (574, 573, 573, 573, 572) 573/574 | (126, 12, 15, 15, 12) 15/126 |
| /guide    | trước | warm  | (88, 140, 88, 80, 112) 88/140     | (39, 39, 38, 39, 39) 39/39        | (14, 19, 14, 7, 11) 14/19    |
| /process  | trước | cold  | (248, 240, 192, 188, 256) 240/256 | (614, 614, 614, 614, 614) 614/614 | (11, 12, 10, 11, 13) 11/13   |
| /process  | trước | warm  | (80, 80, 76, 104, 76) 80/104      | (30, 30, 30, 30, 30) 30/30        | (9, 8, 9, 10, 10) 9/10       |
| /policies | trước | cold  | (204, 156, 224, 232, 160) 204/232 | (543, 543, 542, 542, 542) 542/543 | (12, 8, 7, 16, 10) 10/16     |
| /policies | trước | warm  | (60, 64, 96, 84, 76) 76/96        | (26, 26, 26, 26, 26) 26/26        | (8, 7, 12, 11, 12) 11/12     |
| /events   | trước | cold  | (176, 152, 144, 160, 140) 152/176 | (545, 545, 545, 545, 545) 545/545 | (13, 10, 13, 20, 10) 13/20   |
| /events   | trước | warm  | (80, 112, 72, 72, 68) 72/112      | (17, 17, 17, 17, 17) 17/17        | (9, 12, 9, 9, 9) 9/12        |
| /guide    | sau   | cold  | (556, 172, 144, 196, 196) 196/556 | (574, 574, 572, 572, 573) 573/574 | (136, 9, 8, 20, 11) 11/136   |
| /guide    | sau   | warm  | (80, 68, 64, 76, 68) 68/80        | (39, 39, 39, 39, 39) 39/39        | (10, 9, 9, 9, 8) 9/10        |
| /process  | sau   | cold  | (244, 196, 176, 176, 192) 192/244 | (614, 614, 614, 614, 614) 614/614 | (13, 9, 9, 10, 11) 10/13     |
| /process  | sau   | warm  | (76, 84, 64, 64, 64) 64/84        | (30, 30, 30, 30, 30) 30/30        | (10, 10, 9, 9, 12) 10/12     |
| /policies | sau   | cold  | (224, 188, 172, 144, 172) 172/224 | (543, 543, 543, 543, 543) 543/543 | (13, 8, 11, 10, 14) 11/14    |
| /policies | sau   | warm  | (68, 76, 72, 68, 68) 68/76        | (26, 27, 26, 26, 26) 26/27        | (9, 7, 8, 8, 7) 8/9          |
| /events   | sau   | cold  | (240, 156, 136, 152, 108) 152/240 | (546, 545, 545, 545, 545) 545/546 | (14, 10, 9, 9, 9) 9/14       |
| /events   | sau   | warm  | (76, 84, 92, 68, 60) 76/92        | (17, 17, 17, 17, 17) 17/17        | (7, 10, 12, 6, 6) 7/12       |

Sau sửa 40 lượt đều có một h1, trước đó /events có hai. LCP median /guide cold
và /events warm tăng 4 ms, max /events cold tăng 64 ms, median cold /events giữ
152 ms. Có biến động lịch chạy giữa build. Chưa chứng minh nguyên nhân. Kiểm
header 200% cho applicant, reviewer, super-admin qua fixture trên /help. Bàn
phím mở thông báo, đóng trả focus, đổi ba chế độ giao diện, nút cài có tên và
trong viewport. Đây là kiểm UI với cookie persona giả, không chứng minh phân
quyền backend.

### UI-017 và UI-018

- Vitest trước sửa có 1/5 lỗi khi xóa và nhập lại số tiền sau timeout. Sau sửa
  giữ khóa theo biến của mutation lỗi, bỏ khi thành công hoặc gửi nội dung khác.
  Hai lần bấm chỉ gửi một, ngân hàng bị gỡ không xác nhận được. Chrome mock ngắt
  POST cả ba lần, kiểm cùng khóa cho hai lần cùng nội dung, khóa mới khi số tiền
  đổi. Kiểm tài khoản che, phí cố định 5.000 và thực nhận 95.000/195.000. pytest
  test_wallet_withdrawal_service đạt 9/9. Chưa kiểm mất phản hồi sau commit qua
  gateway, retry sau reload hoặc payout thật.
- UI-018 trước sửa 11 dòng trên một trang, sau sửa 10 + 1. Journal do API trả,
  hiển thị ID bút toán, không phải mã ngân hàng. Kiểm dấu âm, dòng hoàn dương,
  trang trước/sau, focus, rỗng và nạp chờ tách riêng. Không cộng lại số dư, chỉ
  một lần đọc summary trong test đổi trang. Không phân trang server vượt giới
  hạn 50.
- Webpack Next 16.4.5 bản sau sửa ví, TypeScript và ESLint phạm vi đạt. Vitest
  wallet, membership và payment 69/69 trước thay đổi báo giá. Playwright
  guide-theme và payment-lifecycle desktop 12 đạt, mobile 9 đạt, 5 lượt bỏ qua
  theo profile. Không cộng dồn các vòng lặp. Còn p95 API ví, đối chiếu dữ liệu
  tích hợp và kiểm thiết bị.

### D152 · UI-019 và kiểm chung cuối đợt

- Trước sửa Vitest 2/10 lỗi, sau khi chọn lại voucher và báo giá bị từ chối vẫn
  dùng được nút xác nhận. TanStack Query giữ data cũ khi refetch thất bại. Sau
  sửa chỉ dùng dữ liệu success và fetchStatus idle để hiển thị giá và xác nhận.
  Hai fixture lỗi hết hạn và đã dùng kiểm nút bị khóa, không gọi mua, thử lại
  với giá mới 45.000 thay cho 40.000. Không thay mã chống lặp mua thẻ.
- Playwright mock gia hạn chủ động hoãn lần đọc lại và trả 409. Xác nhận bị khóa
  khi chờ, giá cũ biến mất, bỏ ưu đãi nhận báo giá hợp lệ. Không gửi yêu cầu
  mua. Không phải chứng minh thời điểm hết hạn trong khi để yên hộp thoại hoặc
  kiểm thanh toán thật.
- Bản lab cuối Next 16.4.5 Webpack, TypeScript đạt, sinh 99 trang. ESLint và
  Prettier đạt các file thay đổi. Vitest nhóm wallet, membership, guide và
  payment 93/93 trên 20 file. Pytest voucher, membership và membership_api
  16/16, một cảnh báo deprecation, cộng với 9 ca withdrawal riêng. Playwright
  guide-theme, membership-wallet, payment-lifecycle một worker mỗi profile,
  desktop 16 đạt và 1 bỏ qua, mobile 13 đạt và 4 bỏ qua theo thiết bị. Không
  chạy full CI. Thiếu p95 ứng viên các API rút, lịch sử và báo giá. Không truy
  cập production.

### D154 · 27/12/2026 · M06 · UI-017–019

Agent đối chiếu trên nhánh modernization/thv-2.0, dba9011a kèm thay đổi local.
Kiểm các router FastAPI bằng httpx ASGI, PostgreSQL 17.6 tạm trên loopback, tạo
bảng từ metadata, tài khoản, ngân hàng và provider giả. Thay dependency xác
thực, CSRF và ánh xạ lỗi báo giá trong lab. Không thử mạng ngân hàng, middleware
thật hay migration.

- UI-017 — 800.000 đồng khả dụng, gửi rút 500.000. Lượt đối chứng bỏ kết quả,
  lượt hai đóng phản hồi 200 rồi phát ReadTimeout ở transport. Phiên DB khác
  thấy đúng một ID trước khi thử lại. Mỗi lượt 105 yêu cầu lặp cùng mã trả lại
  ID đó, PENDING_REVIEW, tài khoản che. Còn 300.000 khả dụng, 500.000 giữ, không
  phát lệnh chi. Bổ sung ca hồi quy ASGI dùng SQLite. Cùng kiểm tra đổi ngân
  hàng và bấm lặp D151.
- UI-018 — Lần đầu PostgreSQL bác REFUND. Đổi fixture Vitest và Playwright sang
  REVERSAL. Kiểm journal trống rồi nạp 100.000, chín lần trừ 10.000 và đảo
  10.000. So từng ID, số thay đổi và số dư sau giao dịch với SELECT. Số dư
  20.000 dù còn nạp chờ 100.000. Kiểm trang và trạng thái rỗng riêng trong
  Chrome.
- UI-019 — Gói 100.000, voucher 200.000, giảm 100.000, còn 0. Buộc claim hết hạn
  rồi kiểm báo giá bị từ chối. Test SQLite ban đầu kỳ vọng sai lớp lỗi khi mua.
  Xác nhận DomainError VOUCHER_EXPIRED 409, không có đơn và bút toán. D152 kiểm
  voucher đã dùng và gia hạn trên fixture.

Mỗi ô là median / p95 / max (ms), 5 lượt khởi động rồi 100 mẫu tuần tự mỗi API
mỗi lần, p95 mẫu thứ 95. Mỗi thao tác một HTTP request, chọn lại bộ lọc hay thử
lại chủ động tính riêng.

| API          | Đối chứng local     | Mô phỏng mất phản hồi rút |
| ------------ | ------------------- | ------------------------- |
| POST rút lặp | 2,58 / 3,94 / 5,81  | 2,73 / 6,23 / 8,24        |
| GET ví       | 3,00 / 4,15 / 5,57  | 3,38 / 5,08 / 6,59        |
| POST báo giá | 6,85 / 9,74 / 10,86 | 7,91 / 13,36 / 21,62      |

Cùng mã dịch vụ, hai DB khởi tạo riêng. Không suy ra cải thiện hay nguyên nhân
chênh lệch, không đại diện cho p95 tạo lệnh mới hoặc tải đồng thời. Pytest hai
file 15/15, cảnh báo websockets.legacy. Ruff đạt. Vitest wallet và membership
49/49. Chrome payment-lifecycle và membership-wallet trên Webpack w226 khớp mã
ứng dụng, 8 desktop và 9 mobile đạt, bỏ qua 1 ca chỉ dành cho mobile trên
desktop. API trong Chrome là mock. Cần tích hợp gateway và thiết bị thật ở M13.

### D155 · UI-020 · 27/12/2026

- AffiliateWorkspace trước sửa thiếu bộ lọc tháng, Vitest 1 lỗi trong 5 ca. Sau
  sửa 5/5 đạt gồm trạng thái rỗng, tháng, đảo giao dịch, kết hợp cho kết quả
  rỗng và xóa bộ lọc. Pytest affiliate API và service đạt 11/11, một cảnh báo
  deprecation.
- Chrome với dữ liệu giả trên /affiliate. Kiểm 5.000 chờ và 3.000 đã thu hồi,
  mỗi lần mở có đúng một GET danh sách dù thay đổi hai bộ lọc. Không tràn ngang.
  Turbopack đạt desktop và mobile với hai ngày giữa tháng. Kiểm thêm ở 768 ×
  1024 với 16:59:59 và 17:00:00 UTC ngày 30/11, tương ứng hai tháng tại Việt
  Nam. Webpack đạt ca ranh giới tháng trên desktop và mobile. Cả hai bản build
  Next 16.4.5 trong lab đã qua TypeScript và tạo 99 trang.
- Đo riêng GET /api/v1/affiliate/me/commissions?limit=50 qua ASGI, SQLite tạm,
  principal giả từ test_affiliate_service, tạo hoa hồng 100.000, duyệt, hết giữ,
  đảo và kiểm số dư về 0. Mỗi lượt có 5 mẫu khởi động và 100 mẫu đo. Hai lần
  trên cùng mã, p95 PENDING 9,30 và 8,92 ms, REVERSED 10,56 và 9,06 ms. Kiểm
  no-store, trạng thái, ngày ghi nhận và tiền ở mỗi lượt. Có tiến trình build
  chạy cùng lúc. Không suy ra cải thiện hiệu năng.
- Agent review theo D147. Hạn chế ở 50 khoản mới nhất. Không phải báo cáo lịch
  sử đầy đủ. Chưa kiểm thiết bị thật hoặc staging. ESLint và Prettier đạt trên
  các file frontend đã sửa. Không thay quyền, sổ cái hay cấu hình triển khai.

### D156 · 27/12/2026 · MEDIA-001

- Nhánh modernization/thv-2.0, dba9011a kèm thay đổi local. SQLite, hai phiên,
  khóa và dữ liệu giả, kho tệp trong bộ nhớ. Trước sửa, 3/3 lượt chủ tệp vẫn tải
  được nội dung khi phiên khác chuyển ACTIVE sang QUARANTINED, REJECTED hoặc
  DELETED trong lúc đọc. Ảnh bài đăng, avatar và bìa cũng sai 3/3 khi chuyển
  sang REJECTED. SELECT trả đối tượng ORM đang giữ trạng thái cũ. Bìa cộng đồng
  còn thiếu lần đọc cuối.
- Sau sửa, làm mới đối tượng trên SELECT của đường phân phối và dùng chung kiểm
  tra ảnh trước và sau khi đọc. Cả sáu ca đạt. Thử lại tệp riêng và xin lại URL
  đều bị từ chối, chỉ đọc kho một lần. Thêm hai ca chuyển REJECTED và
  QUARANTINED cho ảnh bìa tác phẩm công khai. Pytest media_service, media_api,
  media_inspection, public_media_delivery, public_media_service và
  review_media_access đạt 71/71. Có cảnh báo websockets.legacy. Gồm kiểm người
  khác, scan lỗi, thu hồi đồng ý, trạng thái xuất bản và Range.
- GET content qua FastAPI ASGI, 5 khởi động và 100 mẫu tuần tự mỗi bản. Median /
  p95 / max trước 4,52 / 6,27 / 7,30 ms, sau 4,66 / 6,26 / 6,79 ms. Cùng 210
  SELECT mỗi 105 lượt, private, no-store. Sau khi đã từ chối, GET lại URL cũ với
  Range trả 409 không kèm nội dung ở cả hai bản. Ca này khác với thu hồi ngay
  trong lúc đọc. Chưa đo tải thật.
- Agent review theo D147. Ảnh bìa cộng đồng thêm một SELECT. Chưa chứng minh thu
  hồi tức thì ở nhà cung cấp sau 307 hoặc URL ký trực tiếp trước khi hết TTL.
  Không truy cập dịch vụ bên ngoài. Giữ REVIEW.

### D157 · 27/12/2026 · SEC-006

- CLI trả 0 khi cùng blob có hai kích thước, dù manifest đã tính lại digest. Sau
  sửa từ chối cả xung đột giữa các layer và giữa config với layer. Ca lặp hợp lệ
  vẫn đạt. node --check, image-report và deployment-config đạt 23/23. Không ghi
  dữ liệu đầu vào trong thông báo lỗi.
- Agent review theo D147. Workspace còn thay đổi chưa commit. Thiếu manifest và
  báo cáo CI cùng SHA ứng viên, không dùng báo cáo giả làm bằng chứng phát hành.

### D158 · 27/12/2026 · UI-024

- Trước sửa, 7 ca Vitest lỗi ở điểm vào và menu. Sau đó 1 ca thiếu /help và 1 ca
  đường dẫn cha tới /admin cũng tái hiện. Sau sửa 115/115 Vitest auth và layout,
  28/28 Vitest quản trị và hội viên. Pytest 15/15 kiểm quyền hiệu lực, staff,
  audit, quyền trả qua API và đọc người dùng. Hai cảnh báo thư viện HTTP và
  websockets. ESLint đạt. Build đầu lỗi kiểu dữ liệu trong script Playwright
  tạm. Khai báo kiểu cặp quyền và đường dẫn trong lab rồi build lại. Build
  Turbopack cuối đạt 99 trang và TypeScript.
- Cơ sở SQLite tạm, Alembic đến head. Có 106 mã trong bảng permissions. Đối
  chiếu 33 mã trong cấu hình điều hướng và bảng điểm vào, 32 mã tồn tại.
  work.allocations.manage không có trong bảng, đích chỉ dành cho SUPER_ADMIN
  theo role. Không thêm grant. Kiểm 31 đường dẫn quản trị tĩnh có trang tương
  ứng trong source.
- Mock auth loopback trên Chrome. Thử 21 cặp quyền và URL theo ba persona. Ban
  đầu chỉ đọc tiêu đề nên phân loại chưa đúng trang có thông báo cục bộ. Kiểm
  lại với thông báo từ chối và giả lập 403 của API người dùng khi không có
  grant. Sau sửa, 63/63 kết quả trùng trước sửa cả URL cuối, HTTP và trạng thái
  giao diện. Với quyền đơn, 14 trang có tiêu đề và 7 trang từ chối (gồm phân
  công công việc vốn đã giới hạn). SUPER_ADMIN mở được 21/21. Không có grant bị
  từ chối 21/21. Không có nghĩa mọi thao tác máy chủ đã được duyệt.
- Hai profile Chrome, mỗi profile 10 trường hợp trên /workspace. Trước sửa,
  hr.attendance.worksites.manage, dashboard.read, staff.read, audit.read,
  reports.read và public_content.manage đều cho liên kết chết. Sau sửa không có
  liên kết lỗi ở sáu trường hợp. Khi có thêm community.moderate, đích chuyển từ
  /admin/dashboard sang /admin/community. Không quyền và SUPER_ADMIN giữ nguyên.
  Mỗi profile kiểm riêng nhân viên và SUPER_ADMIN trên bốn URL. Nhân viên chỉ
  thấy /admin/attendance và /help trong tập link đã lọc trên trang chấm công. Ba
  URL phụ vẫn từ chối nhân viên và mở cho SUPER_ADMIN. Đường dẫn cha /admin
  không còn trên trang chấm công của nhân viên.
- GET /api/v1/auth/me qua Next tới mock cùng một quyền audit.read, bỏ 5 lượt
  đầu, 100 lượt mỗi bản. Median / p95 trước 15,39 / 17,46 ms, sau 15,58 / 17,34
  ms. Không thay API hay gọi thêm mạng khi chọn đích. Lab không đo tải VPS.
  Người review là agent theo D147. Cần QA với catalog đích, quyền thực và tài
  khoản bị thu hồi. Không gửi lệnh ghi dữ liệu thật.

- D25 còn riêng phần đọc chấm công nhóm. Bốn ca HR đạt gồm USER và MODERATOR có
  hr.attendance.read vẫn bị từ chối ở dịch vụ, lịch sử cá nhân và SUPER_ADMIN.
  Trang /admin/attendance vẫn nhận grant đó. Chưa duyệt thay đổi quyền và URL
  trực tiếp. Không đóng UI-024 khi còn chênh lệch.

### D159 · 27/12/2026 · UI-023 và UI-024

- Nhánh modernization/thv-2.0, dba9011a và thay đổi local. Agent review theo
  D147 và duyệt D159. Cơ sở SQLite cô lập, Chrome desktop và mobile mô phỏng,
  mock loopback. Không gọi máy chủ thật. Trước sửa, USER và MODERATOR chỉ có
  quyền tương ứng nhận 403 ở 12/12 ca dịch vụ. Trên mỗi profile, sáu trang vẫn
  mở và phát 12 GET quản trị. Sau sửa, cả sáu hiện thông báo từ chối, không có
  GET quản trị. Không đổi quyền trang cá nhân.
- Lệnh kiểm theo phạm vi trong lab gồm pytest test_hr_service.py và
  test_payroll_service.py, vitest run cho HR, auth, layout và lib/auth,
  Playwright attendance-role-preview.spec.ts và community-post-editor.spec.ts
  (nhóm ghép chữ và thử lại). Chủ trì kiểm và review local là Codex.
- Trước sửa 19/82 ca Vitest không đạt, sau sửa 82/82 đạt. Thêm một ca đường dẫn
  cha thất bại, đã sửa. Lần mở rộng 290/291 vì fixture cũ cho nhân viên xem
  lương. Sửa kiểm mất SUPER_ADMIN khi vẫn còn grant, 291/291 trên 42 file. HR và
  payroll pytest 51/51. Ruff, ESLint trong phạm vi sửa và format:check đạt.
- Next 16.4.5 Turbopack trong lab. Bản w253 bắt đầu build trước thay đổi đường
  dẫn cha, kiểm mở rộng thất bại trên cả hai profile với /admin/attendance thay
  vì /workspace. Build w256 qua TypeScript, 99 trang, Chrome desktop và mobile
  24/24 gồm tự phục vụ, đổi bộ phận, đơn nghỉ, tăng ca và phân trang 120 bản
  ghi.
- Ma trận D158 với 21 cặp quyền và đích, 3 persona. 63/63 đối chiếu đúng.
  SUPER_ADMIN mở 21, không grant bị từ chối 21, USER có một grant mở 8 và bị từ
  chối 13. Chỉ sáu đích HR thay đổi so với D158. API người dùng giả lập 403 khi
  không có grant. Đối chiếu đường dẫn, thông báo và đích redirect. Không suy
  diễn cấp quyền từ HTTP 200.
- GET auth/me qua Next tới mock hr.attendance.read trên w240 và w253, bỏ 5 lượt
  đầu, 100 mẫu mỗi bản. Median / p95 trước 15,36 / 17,19 ms, sau 15,42 / 17,29
  ms. Không có cơ sở kết luận API nhanh hơn. Đo Chrome cold w240 → w256, 5
  context mới mỗi cỡ và route mỗi bản, chặn worker, median LCP ms / byte
  navigation và resources / số request / ms đến networkidle và kiểm hiện phần
  tử. Có tác vụ quét file song song đầu lượt trước. Mẫu nhỏ, không đại diện p75.
  - /admin/attendance 390 px 160/319156/26/818 → 124/318320/25/778. 1440 px
    184/320937/30/893 → 144/319634/29/798. Sau sửa là trang từ chối, không suy
    ra tốc độ bảng quản trị.
  - /community/new 390 px 476/428404/47/1096 → 412/428686/47/1014. 1440 px
    444/369404/44/1025 → 400/369405/44/1020. Chênh lệch tối đa 282 byte, số
    request giữ nguyên.
- Đối chiếu ba giá trị khóa sinh khi build w256, không thấy trong static, public
  của standalone, app render, frontend/src và docs/modernization tại thời điểm
  quét. Không thay kiểm CI SEC-006.
- Lab ban đầu thiếu danh mục cho editor và tìm nút đổi giao diện của dashboard ở
  editor. Bổ sung danh mục giả và chọn thv-theme trước reload. Axe WCAG 2 A, AA
  và 2.1 AA trên /admin/attendance/worksites bị từ chối và /community/new, sáng
  và tối ở 390, 768, 1440 px. 12/12 không phát hiện vi phạm, tràn ngang hoặc
  pageerror.
- Rủi ro còn lại — UI-023 cần kiểm PWA trên thiết bị thật và dữ liệu QA theo
  D05. Chưa chứng nhận M07 hoặc M13.

### D160 · 27/12/2026 · UI-006

- Kiểm mới trên Chrome với clock giả lập. Hủy ghép chữ sau mất phản hồi, chờ 3
  giây trước và sau hủy, chỉ có một lần tạo trước khi chủ động thử lại. Sau thử
  lại giữ mã và nội dung. Không ghi giá trị mã vào evidence.
- 35/35 Vitest editor, gồm đổi người và đăng xuất. Chrome kiểm ghép chữ ở tiêu
  đề và nội dung, chỉnh ngoại tuyến, thử lại và hủy ghép chữ. w256 đạt 5/5
  desktop và 5/5 mobile. D145 và D146 có bằng chứng đối chiếu DB riêng, lần này
  dùng API giả. Chưa kiểm IME và PWA điện thoại thật.

### D161–162 · 27/12/2026 · SEC-006 và UI-009

- Codex review local trên modernization/thv-2.0, dba9011a và thay đổi workspace.
  SEC-006 trước sửa chấp nhận layer khác kích thước giữa hai manifest. Sau sửa
  kiểm cả layer với layer và config với layer, cùng kích thước vẫn được phép.
  node --check và Prettier đạt, node --test tests/image-report.test.mjs
  tests/deployment-config.test.mjs đạt 23/23. Có thể hoàn tác riêng thay đổi
  kiểm cặp, không được bỏ yêu cầu CI đúng SHA và digest.
- Next 16.4.5 standalone w256, mock loopback Chrome desktop và mobile,
  account-setup.spec.ts trừ @firebase-shim đạt 16/16 ban đầu. Sau thêm Enter khi
  đang chờ, chạy cùng account.spec.ts đạt 20/20. Sáu ca lưu gồm thành công, 409
  và 503, một POST thành công và đúng một lần về đích, giữ query sau reload,
  không hiện tiêu đề đích trong lúc chờ. Đăng ký, xác minh, đích mơ hồ, token và
  đăng nhập theo ca E2E, đối chiếu thêm bằng chứng D118–120 và D138–141 về
  Mailpit, Emulator và đổi phiên. Không gửi thư thật.
- POST /api/v1/auth/onboarding qua Next tới mock, loại 5 lần đầu rồi đo 100 lần
  tuần tự mỗi bản. Median và p95 từ 15,35 và 17,35 ms (w240) đến 15,34 và 16,87
  ms (w256). Đo hồi quy local, không phản ánh DB hoặc p95 staging. D05 và cổng
  M13 giữ nguyên.

### D163 · 27/12/2026 · M04 UI-011

- Codex review local theo D147, dba9011a cùng workspace trên
  modernization/thv-2.0. Next standalone 16.4.5 w256. Playwright account.spec.ts
  với /account, Chrome desktop, mobile và 768 × 1024 hệ thống tối. Ban đầu
  selector bắt cả khung hội viên làm hai ca lỗi. Giới hạn vào URL avatar, 3/3
  đạt. Kiểm tên chỉ đổi sau lưu, PDF bị từ chối, hủy PNG không gọi
  upload-signature, chọn lại gọi một lần. Tên, đường dẫn ảnh trong DOM header và
  trạng thái liên kết khớp sau reload. Mobile ẩn identity theo breakpoint. Đổi
  sang applicant khác ID rồi reload không còn tên và ảnh cũ. Mock mô phỏng lưu,
  không kiểm DB. Không thay runtime, có thể bỏ riêng fixture.
- public-session-foundation.spec.ts đăng xuất tab khác khi chờ hoặc gặp 503 đạt
  4/4. Vitest account, file-uploader và dashboard-auth-guard 43/43. ESLint báo
  prefer-const trên biến fixture, khởi tạo rõ trạng thái chưa đổi tài khoản.
  ESLint và tsc --noEmit đạt. test:root ban đầu 17 đạt, bỏ qua Gitleaks do thiếu
  biến đường dẫn. Trỏ GITLEAKS_BIN tới bản local, 18/18 đạt. Không suy diễn kết
  quả quét CI.
- GET users/me qua Next với mock, 5 lượt làm nóng và 100 mẫu mỗi bản. Median/p95
  ms w240 15,31/17,37 và w256 15,53/18,24. p95 tăng 0,87 ms, chưa xác định
  nguyên nhân, không kết luận cải thiện. Chrome mỗi bản một lượt mỗi cỡ với
  fixture, mỗi lần mở và reload một GET hồ sơ. Thời gian từ đầu ca đến sau
  reload desktop 2808 → 2863 ms, mobile 1736 → 1623 ms, gồm thao tác tự động.
  Không đổi mã sản phẩm giữa các lượt trong phiên. Cần đo lại D05.

### D164 · 27/12/2026 · UI-012 và UI-015

- Codex review local theo D147. Nhánh modernization/thv-2.0 HEAD dba9011a và
  thay đổi local. Các ca D164–167 dùng fixture ẩn danh, Chrome desktop và mobile
  giả lập, loopback, Next 16.4.5. Không thay quyền hoặc kết luận kiểm chứng.
- task-centered-dashboard.spec.ts trên w269. Ban đầu page.route không thay được
  vai trò SSR, hai ca vẫn mở dashboard người nộp. Chuyển sang mock persona ở máy
  chủ, cả hai mở /reviews, không đọc danh sách hồ sơ cá nhân. Trễ hạn trước còn
  hạn rồi không hạn trên cùng trang. Viewer có /works, người nộp có yêu cầu bổ
  sung, axe sáu kích thước desktop, viewer thêm mobile. Tổng 5 đạt, một bản sao
  mobile của nhóm sáu cỡ được skip theo spec. Vitest dashboard, hàng đợi,
  role-workspaces và hai form 53/53 gồm không có việc và hồ sơ cũ ngoài trang
  đầu.
- GET auth/me cùng persona qua Next, 5 lượt làm nóng và 100 mẫu tuần tự mỗi bản.
  p95 w256 → w269 17,17 → 17,58 ms. /workspace cold 3 lượt mỗi cỡ, median đến
  networkidle 390 px tối 890 → 798 ms, 1440 px sáng 792 → 858 ms. Số resource
  giữ 32 và 26. Máy đang chạy tác vụ khác, không suy diễn hiệu năng staging.
- certificate-versions.spec.ts trên w269, 6/6. Phiên bản cũ và hiện tại có hai
  URL tra cứu khác nhau. Bản chờ không có PDF hoặc đường tra cứu trong fixture.
  Thu hồi hiển thị đúng, lỗi 403 không mở lịch sử hoặc PDF. Kiểm URL đích, không
  dùng kết quả này để xác nhận proof thực. Đối chiếu 5 pytest
  test_certificate_version_service.py gồm sửa nội dung, phiên bản mới, yêu cầu
  của chủ sở hữu và giới hạn người duyệt.

### D165 · UI-010 · 27/12/2026

- Trước sửa 4 ca lỗi trong 9 Vitest, gồm hai ca hiện nội dung API nguyên văn.
  Sau sửa 9/9, mở rộng thêm mã đã dùng và lỗi mạng. Không xác nhận tài khoản có
  tồn tại. Giao diện báo đúng người liên hệ và không chuyển mã cũ sang /login
  hoặc /forgot-password. Ban đầu bộ chọn nhận cả vùng thông báo của Next, đã
  giới hạn theo lời mời. Chrome staff-invitation.spec.ts 6/6 ca mới trên w269.
- test_staff_invitations.py đạt 7, bỏ qua 1 do thiếu PostgreSQL. Sau khi sandbox
  chặn pg_ctl, chạy lại ca đồng thời trong PostgreSQL 17.6 loopback tạm đã
  migration. Chỉ một tài khoản được tạo, 1/1 đạt, đã dừng cụm tạm. Không gọi
  Firebase thật.
- Axe trước sửa báo ba lỗi tương phản mỗi trang mời ở giao diện sáng, tỷ lệ
  1,62, 2,41 và 1,34. w269 có thêm lỗi trên thông báo đặt lại mật khẩu tối 3,28.
  Dùng token theme cho văn bản. W277 và lượt build đầu w280 dừng do kiểu mảng
  trong script đo tạm. Sửa khai báo kiểu và kiểm TypeScript lại trong lab.
- Bản cuối w280 Next build 99 trang. staff-invitation.spec.ts 6/6 Chrome. Axe
  WCAG 2 A/AA và 2.1 AA không ghi nhận lỗi, không tràn ngang hay pageerror trên
  4 trang × 390 tối và 1440 sáng. Cold context, chặn worker, ba mẫu mỗi cỡ và
  trang mỗi bản. Median tới networkidle ms w256 → w280 ở 390 rồi 1440. Staff 753
  → 754 và 763 → 789, employee 756 → 768 và 790 → 778, reset 829 → 775 và 771 →
  832, workspace 890 → 852 và 792 → 838. Staff và employee giữ 28 resource,
  workspace giữ 32 và 26. Reset 30 → 33. Xác nhận hai lượt prefetch
  /forgot-password khi hiện link mới, không có khi mã đúng định dạng. Chưa quy
  nguồn resource thứ ba. Chưa chứng minh regression thời gian với ba mẫu. Không
  có API khôi phục khi mở link hỏng, không đo p95 Firebase thật.

### D166 · UI-013 · 27/12/2026

- Trước sửa không tìm thấy thời gian lưu trong status. Vitest
  use-dossier-preparation, dossier-create-form, staff-invitation-form và
  firebase-recovery đạt 32/32 gồm giờ xác nhận đúng người và ẩn lúc có thay đổi.
  Hai ca pytest test_dossier_preparation.py đạt. w280 Chrome desktop và mobile
  4/4. Quay lại từ danh sách và reload giữ bước thông tin và timestamp. Khi mất
  mạng thời gian cũ biến mất. Đối chiếu hai tab không tạo hồ sơ. Reload bước xem
  lại rồi tạo nháp gửi đúng một POST. GET preparation và certificate versions
  qua Next mock, 100 mẫu sau 5 lần làm nóng, p95 w256 → w280 17,13 → 17,58 ms và
  17,44 → 17,25 ms. Dao động dưới 0,5 ms, chưa kết luận staging.

### D167 · UI-021 · 27/12/2026

- reviewer.spec.ts trên w269. Chrome desktop 3/3, mobile 3/3. Tải lại khi hủy
  phân công, xung đột hoặc 403 không có form, không có nút gửi hoặc ghi dữ liệu.
  Chưa kiểm thu hồi ngay trong lúc gửi, hai phiên thẩm định và hiển thị kết quả
  hội đồng.
- Nhóm pytest test_review_assignment, test_review_assignment_api,
  test_review_media_access, test_certificate_listing_api và
  test_certificate_public_api_contract đạt 13/13, có hai cảnh báo thư viện.
  TypeScript và ESLint trong phạm vi sửa. Không thay quyền, workflow hoặc API.

## D168 · 27/12/2026 · UI-021

- Local dba9011a kèm thay đổi workspace. Next 16.4.5 standalone w280, API giả
  lập loopback. Lần đầu 8/10, hai ca thành công lỗi console 404 do tài nguyên
  nằm trong public/public. Chép nội dung public vào đúng standalone/public trong
  bản thử. Không sửa Dockerfile hay bỏ kiểm tra lỗi.
- Playwright reviewer.spec.ts đạt 5 desktop và 5 mobile. Sáu ca giữ phản hồi rồi
  từ chối 403/404/409 chỉ gửi một lần, không báo thành công. Hai ca gửi thành
  công và quản trị đọc báo cáo, hai ca chờ báo cáo.
- Pytest test_review_scoring, test_council_session_service, test_council_api đạt
  31/31. Reviewer khác không thấy phân công, chủ phân công mất vai trò bị từ
  chối. SQLite hủy qua phiên khác trước khi gửi gây ReviewConflictError, phiên
  thứ ba xác nhận submitted_at trống và không có review.completed. Có kiểm túc
  số, xung đột, phiếu và quyết định. Không mô phỏng hai giao dịch PostgreSQL
  chạy đồng thời.
- Vitest 65/65 trong 17 tệp reviews, review-lifecycle-panel, nomination-archive
  và review-assignment-queue. Kiểm duyệt, từ chối, bổ sung, không bỏ phiếu và
  chặn quyết định lặp. Ruff, ESLint, Prettier trên tệp liên quan và TypeScript
  đạt. Dùng lại build vì chỉ đổi kiểm thử và tài liệu.
- So sánh hai build local w256 → w280 với tài nguyên đúng. API giả lập, 5 lượt
  làm nóng rồi 100 lượt tuần tự mỗi phép đo. p95 danh sách 20 mục 18,44 → 17,75
  ms, chi tiết 16,42 → 17,37 ms. Chrome trung vị 3 ngữ cảnh mới mỗi cấu hình,
  tắt service worker. Thời gian đến liên kết hàng đợi và từ nhấp đến tiêu chí
  hiển thị lần lượt là 426/453 → 465/469 ms ở 390 px tối và 429/451 → 421/469 ms
  ở 1440 px sáng. Mỗi luồng gọi API phân công hai lần. Mẫu nhỏ, kết quả tăng
  giảm khác nhau, không kết luận cải thiện.

## D169 · 27/12/2026 · SEC-002

- w280 sau sửa bản sao. Playwright public-return và catalog-return chọn 20 ca
  desktop/mobile, đạt 20/20. Kiểm Back lần hai sau Forward, rời trang khi phản
  hồi chậm, thu hồi bằng, mất mạng, khôi phục BFCache, che hai nhóm thẻ và chi
  tiết khi chờ 404. Riêng thử BFCache dùng private, no-cache cho tài liệu giả
  lập, giữ nguyên API.
- Pytest test_public_catalog_security_gate, test_public_catalog_cache,
  test_public_work_detail, test_public_catalog và test_public_search_api đạt
  43/43. Không dùng Redis thật hay production. C1 staging chưa nghiệm thu.

## D170–172 · 27/12/2026 · SEC-006

- Codex review local trên dba9011a kèm thay đổi workspace. Test mới thất bại
  trước khi thêm --pair-blobs. Fixture 2 config và 1 layer chung 200.000 byte.
  Từ chối SHA sai, sửa byte cuối dù cùng độ dài, config sai kích thước, thiếu
  hoặc là thư mục. Không in dữ liệu mẫu. Kết quả config-only chưa xác nhận scan
  theo digest.
- Node 24.18.0. Lượt chọn lọc 21 đạt, 1 bỏ qua vì thiếu GITLEAKS_BIN. Gắn binary
  local cho node --test tests/\*.test.mjs, 68/69 do fixture ngoại lệ phụ thuộc
  đồng hồ. Sau D171 đạt 69/69, không bỏ qua, 7,72 giây. Prettier 3 tệp đạt. Quy
  tắc audit thật không đổi.
- npm 11.16.0, npm audit --audit-level=high gồm dev. Sandbox không có báo cáo,
  chạy lại với registry. Root 0. Frontend thường 1 Critical, 8 High, 8 Moderate.
  Lượt --prefer-offline 1 Critical, 8 High, 15 Moderate. Không coi hai lượt có
  cùng dữ liệu advisory. Critical là Vite 8.3.5, High gồm parse5 8.0.1 và 7 nút
  từ es-toolkit 1.39.3 tới wagmi. Các nút không phải các lỗi độc lập. Vite và
  parse5 thuộc dev, chuỗi WalletConnect thuộc runtime.
- Bản sao D172, npm ci --ignore-scripts cài 809 gói. npm audit thường trả 0
  Critical, 0 High, 14 Moderate thuộc minimatch và chuỗi lint. Chưa kết luận an
  toàn phát hành. 219/219 Vitest trong 30 tệp auth, blockchain, ví và voucher.
  Kiểm import Core, tạo factory injected và walletConnect bằng fixture, đọc HTML
  và vòng mã hóa protobuf đạt. Không dùng ví thật. Lần tsc trực tiếp thiếu
  PageProps ở bốn vị trí vì chưa sinh kiểu route.

- Next 16.4.5 Turbopack sinh kiểu, TypeScript đạt, 99 trang. Lượt Chrome đầu
  dùng API_BASE_URL chỉ ở runtime, rewrite vẫn trỏ localhost:8000. Đạt 6/10. Gia
  hạn và rút tiền giả lập lỗi trên cả hai viewport vì thiếu dữ liệu ví.
- Build lại với API_BASE_URL loopback từ lúc build, xác nhận rewrite trong
  routes-manifest. TypeScript và 99/99 trang đạt. Cùng membership-wallet.spec.ts
  và wallet-banking.spec.ts đạt 5/5 desktop Chrome (13,0 s), 5/5 mobile Chrome
  (14,3 s). Không thay assertion. Chưa kiểm trên máy di động thật, không giao
  dịch thật.

## D173–174 · 27/12/2026 · SEC-006

Codex kiểm trên modernization/thv-2.0 tại dba9011a kèm thay đổi local. Node
24.18.0, npm 11.16.0. SHA-256 frontend/package-lock.json cuối tại workspace và
lab giống nhau,
`e34a91bd4365885e417e6556ff8ffd6789ad57acec9f41ede15df72ae3040743`.

| npm audit                     | Critical | High | Moderate |
| ----------------------------- | -------: | ---: | -------: |
| Trước sửa, đo lại trong phiên |        1 |    8 |       15 |
| D173, chỉ dev                 |        0 |    7 |        1 |
| D174, toàn bộ frontend        |        0 |    0 |        0 |
| D174, frontend --omit=dev     |        0 |    0 |        0 |

- D173 thay 40 mục dev, không có thay đổi ở mục runtime. Tách minimatch 3 và 11
  với brace-expansion 1 và 5 tương ứng. D174 chỉ đổi thêm es-toolkit 1.39.3 →
  1.53.1 và protobufjs 7.6.5 → 7.6.6. Hai bản sao npm ci --ignore-scripts đạt.
  Đồng bộ workspace offline ban đầu thiếu cache React. Cài lại qua registry được
  phép, tắt script. 41/41 gói trực tiếp root, frontend và contracts khớp.
- Next Turbopack standalone, API giả loopback gắn lúc build. Cả hai bản 99
  trang. Mỗi bản đạt 5 desktop và 5 mobile Chrome cho membership-wallet và
  wallet-banking, có hết hạn voucher và rút giả lập. Không dùng ví thật hay ký
  giao dịch. Thử cấu hình Polygon khi bật và tắt mã dự án giả, có đúng
  connector, trạng thái ngắt kết nối, không gọi fetch.
- Protobuf vòng ghi đọc tiếng Việt đạt. Giả định decoder phải ném lỗi khi trường
  chuỗi khai dài hơn dữ liệu không đúng, cả hai bản cùng trả chuỗi hiện có.
  Không coi đó là kiểm tra độ dài. Kiểm riêng verify sai kiểu và giải mã varint
  bị cắt đạt.
- Vitest 271 tệp, 1485/1485 cả bản D173 và workspace cuối, không cộng trùng.
  jsdom cảnh báo scrollTo và navigation. Cờ maxWorkers qua npm lồng nhau bị npm
  bỏ qua ở lượt cuối. Root 69/69 có fixture Gitleaks. Format ban đầu trượt
  certificate-versions.spec.ts, chỉ sửa khoảng trắng và xuống dòng, format toàn
  repo đạt. ESLint, tsc --noEmit, Ruff và mypy 531 tệp đạt. Không chạy lại
  pytest hoặc toàn bộ E2E. Không có image ứng viên và bằng chứng CI, chưa đủ
  nghiệm thu S7.

## D175–176 · 27/12/2026 · SEC-006

Codex kiểm trên modernization/thv-2.0 tại dba9011a kèm thay đổi local. BuildKit
chạy local, không publish. Lượt đầu dừng sau khi thấy context 961,55 MB. Hai
lượt test đỏ lần lượt do thiếu .tmp và .next.\_. Loại thêm .codex-runtime và
.next\_\_ cùng phạm vi. Chỉ riêng bản .next.stale-e2e có 781.970.142 byte. Không
lấy 72,95 kB tăng thêm ở build cuối làm kích thước context sạch.

| Image local linux/amd64 | Manifest SHA-256                                                 | Config SHA-256                                                   | Layer |
| ----------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------- | ----- |
| Frontend qa311          | d42b4c85c057ecfbbff1655be073b336bdb0d10f0a15d7226784ba8ad4df6213 | 8f61c27ce101bd53790f35e0cb5f291852a07d2a88651918908ce93f12d42aec | 9     |
| Backend qa313           | c7816113b39312fe43cb1e161e5a295cdcf97476e756ecce0712ed6ec12d20db | 9afe1d3225527876569dd5f873f3a6e677be58f0e5c3bd1e8944dfe0f31ffe23 | 13    |

- Đọc docker image save, xác nhận SHA-256 manifest từ metadata build, digest,
  kích thước config và từng layer. Lần đầu backend thiếu archive do lệnh thoát
  sau build, đã lưu lại đúng image trước quét. Trivy 0.68.2 trong container
  không mạng, DB 27/12 13:24:06 UTC, so ImageID và DiffIDs với config. Cả hai có
  os-pkgs và lang-pkgs, Alpine 3.24.1. Secret exit 0 cả hai. Vuln FE 0, BE exit
  9 theo cấu hình phát hiện mọi mức, 2 dòng MEDIUM cùng Pillow CVE-2026-137940.
  Xử lý theo D176. Không ghi dữ liệu thô vào Git.
- Root có Gitleaks 70/70. Prettier và ESLint phạm vi thay đổi, tsc --noEmit đạt.
  Không có CI theo commit ứng viên. Đây là bằng chứng lab.

## D177 · 27/12/2026 · QA-001

- npm run test:backend trên Python 3.12, 1610 đạt, 7 bỏ qua, 359 cảnh báo trong
  2161,82 giây. PostgreSQL tạm 17.6 ban đầu bị chặn ở pg_ctl trong sandbox. Chạy
  loopback riêng sau migration đạt 6/6 trong 36,32 giây gồm quảng cáo, gửi hồ
  sơ, lời mời và ba webhook. Anvil 31337 trên Docker local, đối chiếu 7 nguồn,
  ABI và bytecode registry. Gateway 1/1 trong 1,44 giây, 6 giao dịch fixture,
  dừng container. Đã phủ đủ 7 ca tách riêng.
- Chrome standalone D174, 7 spec về ký, bằng, thanh toán, voucher, phí và giới
  thiệu. 27 đạt, 3 bỏ qua, 4 lỗi login voucher do bản standalone không bật shim.
  Không dùng dịch vụ thật.
- Lượt Webpack dev đầu gặp timeout và lỗi JSON khi tải trang, dừng phần bị treo.
  Trace cho thấy 401 ở vouchers/mine và dossiers/summary. Kiểm trực tiếp trước
  sửa cả khách và phiên đều 401, sau sửa khách 401, phiên 200 trên cả hai đích.
  Thêm kiểm tra vào login.spec.ts.
- Sau sửa, Webpack dev với tải trước một số route, login và vouchers tổng 9 đạt,
  12 lỗi, 1 bỏ qua. Có lỗi khởi tạo router và timeout khi chuyển trang. Thử
  riêng Turbopack dev trong bản sao, chỉ thêm alias Firebase giả ở dev, 17 đạt,
  4 lỗi, 1 bỏ qua. Không đổi cấu hình bundler trong repo. Tải trước 5 route
  trong lượt chọn lọc kế tiếp đạt 7/8, còn một timeout desktop. Không tăng
  timeout hoặc bỏ assertion.

## D178 · 27/12/2026 · Voucher trên bản standalone

- Kiểm soát lab với phiên giả có sẵn đạt 4/4. Thử nhập tên người dùng qua giao
  diện đạt 4/4. Sau khi đưa vào spec, chạy hai tệp theo bộ lọc trong TEST_PLAN
  trên Next standalone D174 cùng mock đã sửa. Chrome desktop 5/5 trong 7,9 giây,
  mobile 5/5 trong 7,1 giây. Gồm đọc workspace, đăng nhập tên người dùng,
  refresh và nhận voucher hai theme. Không cộng trùng ca thử. ESLint và
  TypeScript đạt.
- Không đánh đồng với phiên Firebase thật, thiết bị vật lý hoặc kiểm thử
  staging.

## D179 · 27/12/2026 · QA-001

- Dev Turbopack trên bản sao có alias Firebase chỉ bật trong dev, tải trước các
  route. Trước khi bổ sung kiểm sau đăng xuất, hai tệp login và vouchers có 23
  đạt, 2 lỗi, 1 bỏ qua theo viewport. Desktop chưa về trang chủ sau đăng xuất
  qua email, trace ghi POST logout 204 và GET me 401. Mobile tối đăng nhập bằng
  tên người dùng chưa đến /vouchers đúng hạn. Không suy ra lỗi session hoặc
  nguyên nhân duy nhất từ thời gian biên dịch.
- Với helper đăng xuất mới, bản standalone D174 đạt 5/5 desktop trong 11,8 giây
  và 5/5 mobile trong 11,6 giây theo bộ lọc D178. ESLint, Prettier, tsc --noEmit
  đạt. Lượt kiểm riêng dev Turbopack tải trước trang chủ, login, workspace,
  voucher, notifications và offline đạt 2/3 desktop, 3/3 mobile. Desktop hết 30
  giây trước khi tới workspace từ email. Không đánh dấu DONE theo lần thử lại.
  Cần đối chiếu thời gian tải JS, điều hướng và trace trên môi trường CI đồng
  bản.

## D180 · 28/12/2026 · QA-001 · Chrome local

- Nhánh modernization/thv-2.0 tại dba9011a có thay đổi local. Dùng dữ liệu giả,
  PWA bật, mock loopback, một worker, không retry. Dev dùng bản sao có alias
  Firebase riêng cho Turbopack như D179. Tải trước 10 route, gồm login,
  workspace, vouchers, register và dashboard. Chạy login.spec.ts và
  vouchers.spec.ts với `--trace=off`.
- Trước khi thêm kiểm POST, desktop 12 đạt trong 41,1 giây và mobile 13 đạt
  trong 40,9 giây. Sau thay đổi, desktop 12 đạt trong 42,2 giây và mobile 13 đạt
  trong 45,8 giây. Mỗi lượt bỏ qua một ca đăng ký Google chỉ dành cho mobile
  trên desktop.
- Đọc trường duration trong JSON Playwright sau sửa. 17 lần đăng nhập có bước
  POST 57–286 ms và bước mở workspace 257–621 ms. Bốn lần đăng xuất có bước POST
  60–286 ms và về trang chủ 565–907 ms. Các bước tính từ trước click, bao gồm
  tương tác và chờ của Playwright. Cả 8 ca voucher chỉ nhận một lần. Không suy
  ra trace là nguyên nhân duy nhất hoặc Webpack đã đạt.
- Standalone D174, trace mặc định, lọc theo D178, desktop 5/5 trong 8,7 giây,
  mobile 5/5 trong 8,9 giây. ESLint phạm vi E2E và tsc --noEmit --incremental
  false đạt. Không thay cấu hình Next hoặc Playwright trong repo.

## D181 · 28/12/2026 · UI-006, UI-008 và QA-001

- Standalone D174 trên loopback, API giả, Playwright một worker, mặc định giữ
  trace khi lỗi. community-chat-v2.spec.ts đạt 30/30 mỗi profile gồm đổi chiều,
  vùng an toàn, ghép chữ và tin cuối. community-post-editor.spec.ts ban đầu đạt
  20/20 desktop, 19/20 mobile. Không gộp lượt chạy lại.
- Trace mobile cho thấy điều hướng tab thứ hai bắt đầu khoảng 1 ms trước khi tải
  sw.js, yêu cầu /works chồng với tải /offline. Tab thứ hai không có controller
  sau 15 giây. Ca chưa đến bước đổi worker. D181 chờ tab đầu được kiểm soát rồi
  mới mở tab thứ hai. Không kết luận đã sửa cài đặt đồng thời ngoài sản phẩm.
- Sau sửa, chạy riêng `-g "worker update during autosave" --repeat-each=4` đạt
  4/4 desktop và 4/4 mobile. Xác nhận một POST và một PATCH đúng ID, nội dung đã
  sửa, hai tab không reload và cache chỉ có /offline. ESLint, Prettier, tsc
  --noEmit đạt. Chưa có kết quả từ điện thoại thật.

## D182 · 28/12/2026 · MOB-002, UI-006 và QA-001

- Chrome standalone D174, API giả tại loopback, mặc định giữ trace khi lỗi, một
  worker. Lần đầu pwa-install.spec.ts đạt 4/4 desktop, 3/4 mobile. Ca cài lúc
  điều hướng đạt cả hai. Ca nâng worker mobile dừng vì thiếu controller gốc sau
  15 giây.
- Sau khi tách bước chuẩn bị, cả 4 ca PWA, ca phản hồi nháp trễ và ca nâng
  worker lúc tự lưu đạt 6/6 desktop (20,8 giây), 6/6 mobile (21,4 giây). Khi mất
  mạng, điều hướng mới từ tab thư viện nhận shell từ worker. Khi có mạng, lưới
  hiện lại, hai tab có controller và cache chỉ chứa /offline.
- Sau khi bổ sung kiểm hai khóa tạo khác nhau và hai PATCH đúng chủ nháp, chạy
  riêng ca nâng worker lúc tự lưu với --repeat-each=2. Desktop 2/2 và mobile 2/2
  (25,7 giây mỗi profile). ESLint, Prettier hai spec và tsc --noEmit đạt. Chỉ
  thay ID trong phản hồi auth/me của tab soạn bài. Chưa kiểm đổi phiên thật hay
  nâng giữa hai build.

## D183 · 28/12/2026 · QA-001 · Điều hướng và lỗi dev

- Bản sao local, Next dev Webpack với shim dev, trace mặc định, một worker,
  không retry, tải trước 6 đường dẫn. Chọn username login, Firebase email và
  voucher tối qua username. Desktop 2/3, mobile 2/3. Không suy rộng cho toàn bộ
  CI.
- Desktop username ghi nhận /notifications 500 rồi 200 sau Fast Refresh. Sau
  POST logout 204, me 401, Chrome tới /login rồi hết 15 giây chưa về trang chủ.
  Mobile email ghi nhận bước POST exchange đạt 94 ms, chưa chuyển sau 30 giây.
  Dev báo Unexpected end of JSON input và /workspace 500. Chưa xác định tệp JSON
  hay nguyên nhân. Hai ca voucher đều đạt.
- Đối chứng độc lập trên standalone D174, trong bản sao bài test username trì
  hoãn 1,5 giây yêu cầu JS chunk đầu tiên sau khi bắt đầu đăng xuất. Chrome
  desktop và mobile đều qua /login rồi mới về /, kiểm cookie và 401 đạt. Không
  ghi URL có tham số vào báo cáo.
- Vitest tạm trong lab ghép DashboardAuthGuard và LogoutButton, giữ signOut bằng
  Promise và giả lập currentUser từ chối. Hai ca nút riêng đạt. Ca mới đòi một
  replace thất bại, thấy hai lệnh tới login rồi trang chủ. Đã sửa lỗi mã hóa
  nhãn của test tạm trước khi lấy kết quả. Chưa sửa mã đăng xuất, chưa đưa test
  đỏ vào suite.

## D184 · 28/12/2026 · MOB-002 và QA-001

- Chrome, standalone D174, mock loopback, một worker.
  public-session-foundation.spec.ts đạt 7/7 desktop (21,2 giây), 7/7 mobile
  (28,3 giây). Sau bổ sung kiểm shell không có script hoặc preload và giữ kiểm
  tra reload trang chủ, chạy riêng worker update hai lượt mỗi profile, đạt 2/2
  desktop (16,7 giây), 2/2 mobile (22,4 giây).
- Sau POST logout 204, cả hai tab là khách. Offline mở /account?section=profile
  nhận shell từ worker, không có trường hồ sơ hoặc tên fixture. Nối lại, reload
  đưa về đăng nhập với đúng next, GET me trả 401 và cache chỉ giữ /offline. Phạm
  vi giả lập, không kết luận cho máy thật.

## D185 · 28/12/2026 · QA-001

- Webpack dev ở bản sao Windows, shim Firebase, trace mặc định, một worker,
  không retry, tải trước 6 route như D183. Thử riêng giữ trang 600 giây, 12
  entry, vẫn 4/6. Desktop gặp manifest rỗng ở notifications. Trace Next ghi nhận
  trigger từ tệp Playwright trong test-results, gồm .last-run.json và tài nguyên
  trace.
- Trở về cấu hình Next gốc, thử chuyển outputDir ra ngoài ứng dụng trong bản sao
  khác. Cùng bộ lọc D183 đạt 3/3 desktop (17,1 giây), 3/3 mobile (13,8 giây).
  Không thấy trigger test-results trong trace của lượt này. Không quy mọi lỗi
  500 cho một nguyên nhân.
- Test đường dẫn ban đầu thất bại, sau thay đổi deployment-config và
  repository-structure đạt 39, bỏ qua một ca Gitleaks. Ca đó đạt khi chạy riêng
  với binary local. PyYAML xác nhận đúng hai đường dẫn thu artifact ở cả hai
  workflow. ESLint, Prettier phạm vi sửa và tsc --noEmit đạt. Chưa chạy GitHub
  Actions hay tải lên artifact.

- Kiểm lại với cấu hình repo trên bản sao đã gặp lỗi D183, Webpack mặc định,
  cùng điều kiện tải trước và giữ trace. login.spec.ts và vouchers.spec.ts đạt
  12 desktop (1,2 phút), 13 mobile (39,2 giây), bỏ qua 1 đăng ký Google chỉ cho
  mobile trên desktop. Không thấy 500 trong log. Có cảnh báo LCP ảnh voucher.
  Chưa đo cold hay staging, chưa giải quyết D183 khi chunk chậm.

## D186 · 28/12/2026 · SEC-007 · Lỗi và mã đối chiếu

- Trước sửa, ba ca fixture đều thất bại. Sau sửa, test_core và
  test_audit_integrity đạt 34/34 trong 19,68 giây. Nhóm liên quan giới hạn truy
  cập ở bảy tệp đạt 13/13 trong 18,12 giây (66 không chọn). Ruff check và format
  bốn tệp đạt. Mypy đạt 531 tệp. Không chạy lại toàn bộ backend.
- X-Request-ID dạng 32 ký tự hex được chuẩn hóa về UUID. Mã header, JSON và một
  bản ghi JsonFormatter trùng nhau. Không có dấu hiệu từ đường dẫn, query,
  cookie giả hoặc traceback trong phản hồi hay bản ghi đã định dạng. 429 giữ giá
  trị chờ 17 giây của fixture. Tìm kiếm dùng retryAfterSeconds, cộng đồng dùng
  retry_after_seconds. Chưa xác nhận mọi route có thông tin chờ.
- httpx ASGITransport, FastAPI tối giản với RequestContextMiddleware và handler
  thật, gọi tuần tự. Mỗi mã HTTP chạy tắt, bật, bật, tắt log INFO vào bộ nhớ.
  Mỗi lượt bỏ 10 lần đầu, lấy 100 mẫu. Đơn vị ms, p95 theo thứ hạng 190/200.
  Không đo I/O đĩa hay mạng.

| HTTP | Tắt p50 / p95 | Bật p50 / p95 |
| ---- | ------------- | ------------- |
| 429  | 0,583 / 0,696 | 0,633 / 0,752 |
| 500  | 0,589 / 0,793 | 0,626 / 0,793 |
| 503  | 0,620 / 1,109 | 0,676 / 0,867 |

Mức tăng trung vị 0,037–0,056 ms trong lab. p95 của 503 dao động, chưa có cơ sở
kết luận ghi log làm nhanh hơn.

Đối chiếu tĩnh
[mẫu container](../../../infrastructure/nginx/production.conf.template) và
[mẫu host](../../../infrastructure/nginx/decu.tinhhoaviet.org.vn.conf.example).
Cả hai khai báo theo IP, nodelay. Các số dưới đây là request/giây và burst.

| Location                         | Container                               | Host       |
| -------------------------------- | --------------------------------------- | ---------- |
| /api/v1/verify/                  | 5 và 10                                 | 5 và 10    |
| /api/v1/media/{id}/verifications | 20 và 40                                | 20 và 40   |
| /api/                            | 20 và 40                                | 20 và 40   |
| /r/                              | 20 và 20                                | 20 và 20   |
| /api/v1/webhooks/payments/       | Location riêng không khai báo limit_req | Theo /api/ |

Không thấy limit_req_status hay Retry-After riêng trong hai mẫu. Chưa thể suy ra
mã trả khi proxy giới hạn, cách lọc log hiệu lực hoặc lớp nào đang chạy. Không
truy cập production. D176 không còn đại diện source backend sau D186.

## D187 · 28/12/2026 · QA-001

- Cùng bản sao frontend như D185, Playwright tự khởi động Webpack và mock, chế
  độ strict, một worker, trace mặc định, không retry. Dùng thư mục build mới
  riêng cho mỗi profile, không tải trước URL. login.spec.ts và vouchers.spec.ts
  đạt 12 desktop, 1 bỏ qua theo viewport. Mobile đạt 12, lỗi 1. Thời gian báo
  cáo gồm cả lúc dừng máy chủ, không dùng làm benchmark.
- Ca username mobile, POST trả 200 sau 22 ms. GET workspace đầu tiên trả 200 sau
  14.747 ms. URL vẫn ở login khi hết 15 giây. Không có bằng chứng lỗi 500 trong
  ca này. Trace Next ghi khoảng 5.746 ms compile-path cho workspace, chưa xác
  định phần thời gian còn lại. Còn cảnh báo LCP ảnh ưu đãi.
- Sau khi mock dừng, Next dev vẫn lắng nghe ở cả hai lượt Windows. Đã đối chiếu
  PID, đường dẫn bản sao và cổng rồi dừng riêng hai tiến trình thử nghiệm. Không
  sửa cách dừng máy chủ trong repo.

## 28/12/2026 · D188–192 · M12 · Kiểm tra cục bộ

- D188 · Chrome standalone D174, API giả lập, một worker.
  community-profile.spec.ts đạt 5/5 desktop và 5/5 mobile. Ảnh 404, ba trang mỗi
  trang 20 mục, Back về đúng bộ lọc heritage, Di, trang 3 và tác giả mục 13
  trong vùng nhìn. PUT chờ bị khóa, 503 giữ số 0, thử lại và reload được 1,
  DELETE và reload về 0. Tổng hai PUT và một DELETE. Đã sửa selector đếm trùng
  nhãn. ESLint và tsc đạt. Chưa kiểm đủ lưu và bình luận khi lỗi.
- D189 · Lượt trước mở rộng D188 đạt 8/8 mỗi viewport gồm 3 profile đã tính lại
  ở D188, 4 historical-data-manager-save và 1 structured-supplements. Có kiểm
  ngày, liên kết nhân viên, Back khi chưa lưu, danh sách chờ, yêu cầu theo tiêu
  chí, phản hồi và xử lý kèm lịch sử. Vitest 33/33 trên bốn nhóm feed, member
  profile, supplement requests, data manager. Pytest 18 đạt, 1 cảnh báo trên
  publication_historical_self_publish, publication_workflow,
  structured_supplements và structured_supplement_api. Truy vấn mới xác nhận
  cùng bản xuất bản, các trường nguồn lịch sử giữ nguyên, không sinh bằng. Nhánh
  hiện hành giữ nguyên hàng hồ sơ và bằng sau xuất bản, yêu cầu ẩn sai phiên bản
  và đình chỉ. Ruff đạt, mypy 531 tệp đạt.
- D190 · PostgreSQL 17.6 tạm, Alembic 0183_community_draft_key. Fixture nạp ví
  đồng thời và phát lại tạo hai sự kiện, một bút toán. Dừng sạch, sao chép cụm,
  khôi phục vào thư mục riêng. Từ lúc sao chép bản sao sang nơi phục hồi đến khi
  khởi động và kiểm xong là 0,89 giây trên mẫu nhỏ. Phiên bản, revision, số hàng
  và SHA-256 dữ liệu sắp thứ tự của wallets, wallet_topups, wallet_topup_events,
  wallet_journals khớp, tổng hai vế bằng 0. Đã sửa cấu hình chuỗi local và kỳ
  vọng số sự kiện của kịch bản. Chưa đo RTO/RPO staging, PITR, Redis, bằng và
  rollback image.
- D191 · Chrome mobile, Next dev Webpack khởi động mới trên Windows, một ca
  username. Thất bại ở giới hạn chuyển trang 15 giây. Trace POST 200 trong 91
  ms, workspace đầu 200 trong 13.997 ms, các lượt sau 245/243/120 ms. Hai tiến
  trình dừng bình thường lần này. Cần đối chiếu CI, không kết luận độ trễ
  production.

- D192 · UI-014. Trước khi sửa có 1 lỗi trong 52 ca. Sau sửa, Vitest
  file-uploader, upload và dossier-workspace đạt 81/81, gồm lỗi mạng từng tệp,
  từ chối và thay tệp. Pytest media_inspection khi chạy riêng ban đầu lỗi 7/10
  vì chưa đăng ký bảng dossiers. Sau import model trong test đạt 10/10, gồm từ
  chối vĩnh viễn và cách ly khi máy quét gián đoạn. Ruff, ESLint phạm vi sửa và
  TypeScript đạt.
- Bản thử đầu có test cũ ngoài nguồn trong thư mục tạm. Thay cây src bằng bản
  sao hiện tại, Next 16.4.5 build thành công. Lượt Chrome đầu nộp được nhưng có
  404 do chép public lồng nhau. Đồng bộ đúng gốc standalone, dossier.spec.ts đạt
  2/2 desktop và 2/2 mobile với API mô phỏng. Ép lần complete đầu REJECTED, kiểm
  không có nút thử lại và chưa gắn tài liệu, xóa, thay, nộp thành công. Ca riêng
  nộp bổ sung có xác nhận phiên bản. Chưa kiểm gián đoạn truyền thật và hạn URL
  nhà cung cấp. Không chạy toàn bộ CI hoặc truy cập production.

## D193 · 28/12/2026 · UI-007

- Trước sửa 3/12 ca thất bại ở community-post-card và community-comment-threads.
  Sau sửa Vitest đạt 21/21 trên hai nhóm này cùng community-post-engagement,
  community-saved-posts và community-post-detail. Mô phỏng mất kết nối, gửi lại
  và phản hồi chậm khi đang gõ. Chưa kiểm bình luận với máy chủ staging.
- Chrome standalone Next 16.4.5 build local, API giả lập, một worker.
  community-profile.spec.ts 6/6 desktop (17,3 giây), 6/6 mobile (15 giây). Lưu
  và bỏ lưu đều gặp lỗi 503 lần đầu, sau thử lại đối chiếu Back và reload. Mỗi
  viewport đúng hai PUT và hai DELETE. Gồm cả các ca D188. ESLint phần sửa, tsc,
  build đạt. Chưa thay thế kiểm tra thu hồi trên staging.

## D194 · 28/12/2026 · PERF-002 · Bảng tin khách

Next 16.4.5 standalone trước và sau IntentLink, Chrome local, mock Playwright 20
thẻ, một worker, không giới hạn mạng. Lần đầu và lần lặp cùng ngữ cảnh sau Back.
Playwright route vô hiệu hóa HTTP cache nên lần lặp không đại diện cache trình
duyệt thật. Các cột 2–5 từ lượt so đầu, ba cột cuối đo bổ sung sau lint, tách
hai lần đo. LCP là ứng viên gần nhất ở mốc 1,5 giây. Click đo tới URL, không đo
khi nội dung chi tiết sẵn sàng.

| Profile     | RSC sau cuộn | RSC chứa slug bài | Byte RSC      | Click ms | LCP ms    | RSC loại fetch | Click lặp phép đo ms |
| ----------- | ------------ | ----------------- | ------------- | -------- | --------- | -------------- | -------------------- |
| Desktop đầu | 72 → 30      | 42 → 0            | 90288 → 29414 | 54 → 85  | 524 → 452 | 72 → 30        | 56 → 67              |
| Desktop lặp | 71 → 29      | 42 → 0            | 89782 → 28912 | 39 → 56  | 104 → 108 | 72 → 30        | 46 → 49              |
| Mobile đầu  | 62 → 20      | 42 → 0            | 84504 → 23640 | 57 → 67  | 212 → 208 | 63 → 20        | 69 → 59              |
| Mobile lặp  | 63 → 21      | 42 → 0            | 85031 → 24149 | 56 → 57  | 96 → 104  | 63 → 21        | 56 → 58              |

Lần đầu trước cuộn desktop 34.570 → 27.483 byte RSC, mobile 22.785 → 15.698. Sau
cuộn giảm 67,4% và 72,0% tương ứng, riêng RSC. Tổng transferSize tài nguyên
desktop 5.728.184 → 5.667.310, mobile 5.815.277 → 5.754.413. Đổi lại click
desktop đầu tăng 31 ms trong lần đo đầu, vẫn dưới 200 ms. LCP lần lặp tăng 4 và
8 ms. Mẫu nhỏ, không suy ra p75. Back đạt cả hai lượt. Các tài nguyên RSC có
initiatorType fetch, không có stack initiator riêng lẻ.

Vitest 34/34 trên feed, card, saved, profile, intent-link, có phần trùng D193.
Chrome community-profile.spec.ts sau tối ưu 6/6 desktop và 6/6 mobile, kiểm thêm
số đích bài tải trước khi chuyển trang. Mã đo tạm ban đầu có lỗi TS2532 khi đọc
dấu thời gian, đã sửa trong lab. Build, lint và typecheck đạt. Chờ AUD-003,
staging và đo cache thật theo D05.

## D195–196 · 28/12/2026 · MEDIA-003 và QA-001

- Local trên modernization/thv-2.0 từ dba9011a có thay đổi chưa commit. Trước
  sửa, 3/5 ca trình xem thất bại. Chrome desktop và mobile đều ghi nhận 0 tín
  hiệu hủy thay vì 1 khi về danh sách. Sau sửa cả hai nhận đúng một tín hiệu
  trên fetch mô phỏng đang chờ. Chưa đo lượng byte tiết kiệm được khi hủy.
- Vitest đạt 34/34 ở certificate-pdf-viewer, certificate-detail,
  decision-document-viewer, public-work-detail và adaptive-video. Gồm đổi bằng,
  hủy, thử lại, đổi audio, HLS lỗi và timeout về MP4. Nhóm API đạt 63/63 trên 8
  tệp. Format, lint, typecheck toàn repo và build Next 16.4.5 bản sao local đạt.
- Chrome standalone, một worker, certificate-versions.spec.ts 6/6 desktop và 6/6
  mobile, gồm render canvas, zoom, mở PDF, quay lại, phiên bản và thu hồi. Kiểm
  bổ sung 4/4 lượt media trên cùng build, hai viewport nhân hai nhánh HLS. Dữ
  liệu tổng hợp và máy chủ giả lập loopback, không gọi nhà cung cấp.
- Không thấy chunk HLS.js và PDF.js khi cuộn /works. Danh sách /certificates
  chưa tải PDF hoặc worker. Sau mở chi tiết bằng, transferSize riêng chunk
  PDF.js 129.345 byte. Chi tiết video trước nhấn Phát chưa tải HLS.js, manifest,
  clip hay audio. Chrome báo hỗ trợ HLS ở mức maybe, nhánh gốc không tải HLS.js.
  Khi giả lập không hỗ trợ gốc, HLS.js tải 1 lần, 154.914 byte. Đây là byte của
  từng chunk, không phải tổng lưu lượng trang.
- Cả bốn lượt đều nhận 1 manifest lỗi 404, 1 clip WebM dự phòng tạo từ canvas và
  1 WAV im lặng khi chuyển sang audio. currentTime tăng ở cả hai. Trở về video
  có lại nút Phát và không còn phần tử audio. Kịch bản đo chunk trong lab tạm.
  Còn HLS thành công, dữ liệu mạng thật, AUD-003 và D05. Không dùng số liệu này
  làm SLA.

## D197 · 28/12/2026 · MEDIA-003, QA-001, SEC-006

- Trước sửa, Chrome desktop và mobile dùng HLS.js đều bị chặn media-src khi gán
  MediaSource, không có đoạn video và currentTime bằng 0. Ở thử nghiệm tách
  biệt, bổ sung blob: trong media-src của duy nhất phản hồi giả lập giúp 2/2
  phát thành công. Test Next và Nginx đều đỏ trước khi cập nhật cấu hình.
- Sau phê duyệt, build lại standalone Next 16.4.5 với cấu hình mới. Không sửa
  header trong kịch bản xác nhận. Trên cả hai viewport, HLS.js chỉ tải khi phát,
  154.914 byte, mỗi lượt có 1 manifest hợp lệ, 1 đoạn m4s, 0 lần gọi nguồn dự
  phòng. Ca 404 có 1 lần tải clip dự phòng. Cả 4/4 lượt đều phát audio và đổi
  lại video. Chrome certificate-versions 6/6 desktop và 6/6 mobile. Dữ liệu giả
  trong lab, không phải mạng phân phối thật.
- Khởi động Docker Desktop local. Image
  nginxinc/nginx-unprivileged:1.29.4-alpine có sẵn, không có mạng ngoài, không
  publish cổng. Mẫu container thay APP_DOMAIN, mẫu host dùng proxy_params giả,
  chứng thư tạm. Cả hai đạt nginx -t. Lượt đầu thiếu upstream trả 502, chưa kiểm
  được header. Thêm upstream loopback giả, cả hai HTTPS /works trả 200 và một
  CSP có blob: duy nhất tại media-src. Chưa xác nhận header thực trên VPS.
- Next headers 8/8, deployment-config 21/21. Ba bộ repository-structure,
  operational-readiness-regression, document-proof-production-gate đạt 27 và bỏ
  qua 1 do thiếu GITLEAKS_BIN. Chạy riêng ca còn thiếu với 8.30.1 đạt 1/1. Quét
  Gitleaks có che kết quả cho 10 tệp code, cấu hình và test trong phiên trả 0.
  ESLint và Prettier phạm vi D197 đạt. Chưa có CI và quét image mới gắn SHA ứng
  viên. Không commit, push hay deploy.

## D198 · 28/12/2026 · SEC-006

Workspace dba9011a kèm thay đổi local, sau D186 và D197. Docker Desktop BuildKit
linux/amd64, không dùng cache ở runner/runtime, không push, không dùng cấu hình
sản xuất, không có --pull như CI. Hai mẫu proxy D199 nằm ngoài context image.
Docker image save, kiểm SHA-256 và kích thước config, 9 và 13 layer, đối chiếu
manifest và DiffIDs. Lần smoke đầu dừng vì so Image ID của Docker Desktop với
config. Sau khi phân biệt hai định danh, đối chiếu đúng manifest và config của
cùng archive trước khi xác nhận.

| Image    | Manifest SHA-256                                                 | Config SHA-256                                                   | MiB / trần |
| -------- | ---------------------------------------------------------------- | ---------------------------------------------------------------- | ---------- |
| Frontend | 69bf1af24ebd0a23044a700ae2bab0bd8475cdf84be4e70c811a73a006b16bb0 | 9e4d40bf1f809a5387cd9184a822ac007f3d8e9b24960613eb58020f239a7075 | 154/310    |
| Backend  | d78eddb2656f046559f3bb09bbe2bb50c4b43734904a796d718511f7c27dadd8 | bcb6ff9c7bddfaa7ea94aa3f62af7dca92b678680fa13f70fe33078fcbaf460d | 153/320    |

- Trivy 0.68.2 offline, DB 27/12 13:24:06 UTC. Cả hai Alpine 3.24.1 có kiểm OS
  và ngôn ngữ. Secret exit 0. Frontend vuln exit 0, backend exit 9 khi lọc mọi
  mức, hai dòng MEDIUM cùng CVE-2026-137940 Pillow 13.0.0, trường phiên bản sửa
  còn trống. Không có HIGH/CRITICAL trong mẫu. Không miễn trừ cảnh báo.
- Python 3.12.13, 112 distribution, khớp 21/21 pin trực tiếp sau chuẩn hóa tên
  gói. Node 24.18.0, 28 manifest gói đọc được tại đúng đường dẫn standalone khớp
  lock, gồm Next 16.4.5 và React/React DOM 19.2.8. Không suy ra mọi thư viện đã
  bundle đều có manifest.
- Smoke không mạng, frontend /, /works, /community trả 200 và CSP D197. Backend
  /health trả 200 ok có X-Request-ID. Chưa kiểm readiness với dịch vụ thật hoặc
  CI gắn commit.

## D199 · 28/12/2026 · SEC-007

Docker Nginx unprivileged 1.29.4 Alpine, mạng none dùng chung loopback với
client Node. Chứng thư tạm, proxy_params giả và upstream cục bộ. Thử cả
production.conf.template và mẫu host. Mỗi mẫu trước sửa, 15 GET verify liên tiếp
cho 11 HTTP 200 và 4 HTTP 503 không mã đối chiếu hoặc thời gian thử lại. Access
log ghi dấu hiệu đường dẫn và truy vấn 15 lần, referrer 16 lần tính cả 503 chủ
động của upstream. Error log có 4 lần mỗi loại. Không thấy cookie giả.

Sau sửa mỗi mẫu có 11 lượt 200 và 4 lượt 429 với Retry-After 1. Sau 1,1 giây
nhận 200. Upstream 503 giữ nguyên, 429 của upstream giữ 17 giây. Cả 18/18 mỗi
mẫu khớp mã riêng và status với JSON, không thấy bốn dấu hiệu giả ở access hoặc
error log trong ca thử. Chưa bao phủ lỗi kết nối upstream hoặc cấu hình log thực
trên VPS. Test tĩnh hai mẫu đỏ trước sửa, sau sửa deployment-config 22/22, toàn
bộ node --test tests/\*.test.mjs 72/72 gồm Gitleaks. Quét 10 tệp D195–199 với
Gitleaks 8.30.1 exit 0.

Chi phí đọc /works HTTPS với upstream giả trả 200, chạy tắt/bật/bật/tắt access
log, mỗi lượt bỏ 10 đầu và giữ 100 mẫu, đơn vị ms. p50 và p95 theo thứ hạng 100
và 190 trên 200. Chỉ đại diện lab, không so sánh ổ đĩa host.

| Mẫu           | p50 tắt → bật | p95 tắt → bật |
| ------------- | ------------- | ------------- |
| Container     | 1,060 → 1,219 | 1,960 → 2,098 |
| Host mô phỏng | 1,344 → 1,476 | 2,462 → 2,438 |

## D200 · 28/12/2026 · QA-002

- PostgreSQL 17.6 Alpine tạm trên loopback, tmpfs, Alembic head và fixture nạp
  ví tổng hợp D190. Lần đầu kịch bản lỗi thụt dòng trước bước nạp. Đã sửa và
  chạy lại với cụm mới. pg_dump -Fc, tạo DB riêng và pg_restore --exit-on-error
  --single-transaction mất 1,31 giây tính từ khi bắt đầu tạo DB tới khi phục hồi
  xong, không tính dump.
- Cùng revision 0183_community_draft_key và 212 bảng public. Phiên chỉ đọc qua
  model của image backend D198, D176, D198 đều khớp nguồn với 1 ví, 1 lệnh, 2 sự
  kiện, 1 bút toán, tổng hai vế bằng 0. SHA-256 của hàng chuẩn hóa và sắp thứ tự
  trên bốn bảng là
  a77051f440b44e7497c81e560ba492fbe0051bfbd4ce68c7b43c7166d937d76c. Mốc hoàn tất
  đọc lần lượt 3,45 / 5,81 / 8,02 giây từ khi tạo DB. Không so từng hàng ở 208
  bảng còn lại. Container thử đã dừng.
- Khởi động frontend theo digest cũ D176 và mới D198 không mạng. /login, /works,
  /community trả 200 ở cả hai. Chỉ bản mới có blob: trong media-src. Không xác
  nhận khả năng phục hồi HLS ở bản cũ. Không đổi image trên VPS hay staging.
  Chưa diễn tập mất Redis, PITR, bằng và chứng cứ độc lập theo runbook.

## D201 · 29/12/2026 · QA-002

- PostgreSQL 17.6 Alpine tạm trên loopback, tmpfs. Nguồn D198 và bản khôi phục
  pg_dump -Fc / pg_restore một giao dịch trên DB riêng đều có 212 bảng public,
  revision 0183_community_draft_key. Tạo DB và restore mất 1,28 giây, loại trừ
  dump. Đọc lại D198 → D176 → D198 khớp ở các mốc 6,53 / 12,24 / 17,28 giây từ
  lúc bắt đầu tạo DB.
- Bốn bảng ví D200 và năm bảng dossiers, dossier_versions, certificates,
  certificate_versions, blockchain_transactions (mỗi bảng bổ sung một hàng) có
  cùng SHA-256 sau sắp xếp
  8d3493d762857451f0914013db4e4d88a6b84a44a6a9d7867fe9f970d01f09f1. Không so
  từng hàng 203 bảng khác.
- Kiểm liên kết phiên bản 1 và giao dịch. Dịch vụ xác minh đọc DB qua số bằng,
  token, giao dịch cho VALID 3/3 trên nguồn và 9/9 sau phục hồi. Trên clone
  riêng đổi metadata_json thành {} cho MISMATCH 3/3 với D198. RPC và audit mô
  phỏng. Đây là kiểm đọc local, chưa diễn tập dịch vụ staging, sao lưu thật,
  RPO/RTO hay ký nghiệm thu.

## D202 · 29/12/2026 · QA-001

- Trước sửa, kiểm thử trả mã 0 cho ca bỏ qua và ca khác tên không thấy công cụ
  từ chối. Sau sửa 4/4 Node đạt, gồm kiểm khai báo artifact delivery.yml. Đối
  chứng thật với plugin pytest cục bộ bỏ qua database trả FAIL, tiến trình thoát
  1, kết quả database/Redis/RPC lần lượt 1/0/0.
- Gỡ plugin đối chứng, ba ca mô phỏng đạt 3/3. SHA-256 báo cáo khớp manifest
  76bcf2f8e55852cf1cc696786e147b9a083ec077e44fa278c93335ae1123f35a. Không chạy
  Actions từ xa hay gây gián đoạn dịch vụ thật. Còn ma trận quyền và phụ thuộc
  QA-001.

## D203 · 29/12/2026 · SEC-006

- [PyPI](https://pypi.org/pypi/pillow/json) trả 13.0.0. Image backend D198 không
  mạng. Tìm ImageMath và \_imagingmath trong nguồn Python ở /app và
  site-packages chỉ khớp chính module PIL và một bình luận trong
  qrcode/image/styles/colormasks.py.
- Chặn import hai module trong tiến trình thử. qrcode.make (mẫu dùng cho ví,
  thanh toán và chia sẻ) và QRCode sửa lỗi Q theo mẫu PDF bằng đều xuất PNG (454
  và 1697 byte). Không kiểm giao dịch thật, không loại trừ nạp động ở luồng
  khác. Giữ cảnh báo D176.

## D204 · 29/12/2026 · SEC-007

- Kiểm thử mới thất bại trước khi có công cụ. Lượt Docker đầu thiếu frontend
  mẫu, phát hiện D205. Sau khi tách ca, dòng 17 của cả hai tình huống bị từ chối
  vì limit thực tế rỗng ở /works. Sửa bộ đọc và fixture. Node deployment-config
  23/23 đạt.
- Nginx 1.29.4 cách ly, TLS tạm, hai mẫu × hai trạng thái frontend × 19 dòng.
  Công cụ đọc 76/76 dòng. Mỗi lượt có bốn 429 proxy (Retry-After 1), một 429
  upstream (17), một 503 upstream và thêm một 502 khi frontend ngừng. Access log
  không chứa dấu thử đường dẫn, truy vấn, cookie hoặc referrer. Khi 502 có ID
  trong access log nhưng thiếu ở phản hồi, 18/19 đối chiếu được mỗi mẫu so với
  19/19 khi frontend chạy.
- Error log khi 502 chứa dấu đường dẫn và truy vấn mỗi loại hai lần, referrer
  một lần mỗi mẫu. Không ghi dấu cookie trong mẫu. Chưa xác nhận quyền,
  rotation, parser thực hay cấu hình VPS.

## D205 · 29/12/2026 · SEC-007

- Sau duyệt local, kiểm thử cấu hình mới thất bại khi thiếu error_log crit. Bổ
  sung vào cả bốn server trong hai mẫu. Node root đạt 74/74, không bỏ qua sau
  khi đặt GITLEAKS_BIN cho ca dùng binary local (lượt trước bỏ qua một ca).
- Chạy lại ma trận D204 sau sửa. Đọc đủ 76/76 dòng, 16 lượt 429 proxy, 4 lượt
  429 upstream, 4 lượt 503 và 2 lượt 502. Cả hai 502 có request_id 32 ký tự hex
  trong access log. Không gặp dấu thử đường dẫn, truy vấn, referrer hay cookie
  trong stdout và stderr của cả bốn lượt. Header 502 vẫn thiếu mã đối chiếu.
- Không kiểm lỗi crit, location tắt log, log ứng dụng hoặc hạ tầng thật. Mức
  crit giảm khả năng chẩn đoán. Trước phát hành cần kiểm quyền và rotation
  /var/log/nginx/error.log, cảnh báo 5xx từ access log, parser Ops và cấu hình
  hiệu lực. Chưa chạy CI từ xa hoặc deploy.

## D206 · 29/12/2026 · SEC-007

- Trước sửa, bộ đọc bỏ qua tham số và đếm 52 thay vì 50. Sau sửa, cửa sổ năm
  phút gồm mốc đầu, loại mốc cuối, 1/50 không vượt, 1/49 vượt. Từ chối ngày
  không tồn tại, mốc sai và cửa sổ trống. Vẫn kiểm dòng ngoài khoảng.
- Docker không mạng theo D205, frontend giả ngừng. Mỗi mẫu Nginx ghi 19 lượt,
  gồm 502 và 503, 4 lượt 429 proxy, 1 lượt 429 upstream. Hai lần đo đều cho 2/19
  (10,53%), aboveThreshold=true. Dịch mốc năm phút trả exit 1 và không có báo
  cáo. Không suy ra tỷ lệ API riêng, lưu lượng thật hay độ phủ toàn khoảng.

## D207 · 29/12/2026 · INFRA-002, QA-001

- Docker không mạng, Redis 8.4.0 Alpine tạm, backend D198, Celery prefork
  concurrency 2, queue celery. Task issue_certificate thật với \_process thay
  bằng hàm ghi nhận trong Redis hoặc ném CertificateGenerationError. Thời gian
  từ trước apply_async tới vào hàm lần đầu và tới client nhận kết quả, mỗi ca
  n=1, gồm cả publish và đọc kết quả.

| Ca                                          | Chờ (ms) | Tổng (ms) | Kết quả                                                    |
| ------------------------------------------- | -------: | --------: | ---------------------------------------------------------- |
| Chờ 1 giây trước khởi động worker           |   7799,6 |    7805,4 | Thành công                                                 |
| Worker nóng                                 |      2,9 |       5,3 | Thành công                                                 |
| Lỗi tạm thời                                |      8,5 |      27,5 | Thành công lần thứ hai                                     |
| Lỗi kéo dài, chờ 2 giây trước khởi động lại |   8448,6 |   17497,9 | FAILURE đúng dự kiến sau 1 lần đầu và 5 retry, queue trống |

- Gửi lại cùng ID sau thành công ghi nhận hai lượt xử lý. Kiểm riêng SQLite với
  renderer và storage giả, xóa identity map giữa lượt, cả có và không có lỗi PDF
  ban đầu đều còn một bằng, một phiên bản, một audit cấp và bản nháp riêng tư.
  Pytest test_certificate_issuance.py và test_certificate_storage.py đạt 22/22.
  Ruff check và format đạt. Không mô phỏng hai transaction đồng thời, mất worker
  giữa job hoặc tải staging. Không lấy số đơn làm p95.

## D208 · 29/12/2026 · INFRA-003

- Kiểm route platform-on-call, severity page, signal và mục runbook của
  queue_backlog và durable_job_queue_age. Mô hình local đọc YAML, chu kỳ 60
  giây, tuổi vượt 300 giây liên tục 10 phút hoặc vượt 600 giây liên tục 5 phút
  tương ứng.
- Mỗi chính sách đạt 5/5 kịch bản mô hình gồm bằng ngưỡng, vượt ngắn, thiếu mẫu
  khi chờ, duy trì chỉ mở một lần rồi đóng khi khỏe, tái mở sau hồi phục. Thời
  gian tính năm chuỗi lần lượt 22,8 và 10,0 micro giây, một lượt, không gồm đọc
  YAML. Chưa kiểm engine, receiver, xác nhận người trực hoặc SLO thật.
- Node root với Gitleaks local đạt 76/76, không bỏ qua. Agent review local D147.
  Không thay đổi hạ tầng, không phát hành.

## D209 · 29/12/2026 · MEDIA-001, SEC-002

- Lab D147. Kịch bản riêng ban đầu thiếu cấu hình test và dừng ở khởi tạo. Nạp
  conftest tổng hợp, 4/4 thay đổi vẫn trả chuyển hướng cũ. Trước sửa, 9/9 ca
  thay đổi mở rộng không bị chặn, hai đối chứng ổn định đạt. Sau sửa, 11/11 đạt.
  Hai phiên SQLite thay chiều rộng giữa lúc chuẩn bị Range và kiểm tra cuối.
  Lượt cũ bị từ chối, lượt mới dùng cấu hình mới. Điều chỉnh bộ đếm mock để kiểm
  riêng một lần ký của lượt bị hủy và hai lần hợp lệ.
- Pytest media_service, media_api, media_inspection, public_media_delivery,
  public_media_service và review_media_access đạt 82/82, cảnh báo
  websockets.legacy. Ruff và mypy ba tệp đạt sau khi đọc lại quan hệ trong kiểm
  thử worker và xác nhận URL khác None. Kiểm backend 531 tệp đạt, mặc định loại
  tests.
- Đo lớp dịch vụ với SQLite và gateway giả, không mạng, Range trên video ổn
  định. So cùng fixture giữa bản bỏ riêng bước so đích D209 và bản có kiểm, đảo
  thứ tự, mỗi bản 5 khởi động và 100 mẫu. Median / p95 / max trước 6,604 / 7,930
  / 8,189 ms, sau 6,580 / 7,998 / 8,721 ms. Tám câu SQL mỗi lượt ở cả hai bản.
  p95 tăng khoảng 0,068 ms trong lần đo, chưa đo HTTP hoặc độ trễ nhà cung cấp.
  Chưa truy cập kho bên ngoài. Agent review local.
- Kiểm PnP chỉ đếm thiết bị sau khi sandbox từ chối lần đầu. Không phát hiện
  thiết bị di động kết nối. Chưa xác minh IME hoặc notch thật.

## D210 · 29/12/2026 · SEC-006

- BuildKit linux/amd64, workspace dba9011a kèm thay đổi local. Ngữ cảnh chỉ gồm
  các đầu vào Dockerfile, không kèm cấu hình môi trường hay tests. Dùng cache,
  không --pull. Kịch bản đầu đọc index như manifest nên dừng trước quét. Lần sau
  kiểm SHA-256 của index và chọn duy nhất manifest linux/amd64, đối chiếu kích
  thước và digest config, 13 layer backend và DiffIDs trong Trivy.
- Backend index
  dbaa9a997b6727ca19d67e7ee28026d0ffe77082f20cb86c84f82cc688c0b6cd, manifest
  733608edd10eb1a3cce82ce448dcbd639d1fbe27b3dadf39c13689698011820d, config
  15d624ce8b62467f058e5c330dd25f3559e0d0e69f91e74af2645182e96556cf.
  check-image-size.sh đạt 153/320 MiB. SHA-256 của media_delivery.py khớp
  workspace. Python 3.12.13, 112 distribution, 21/21 pin trực tiếp khớp. /health
  200 ok có mã yêu cầu, không đo readiness.
- Trivy 0.68.2 không mạng sau tải DB ngày 29/12 lúc 01:15:59 UTC. Backend secret
  exit 0, vuln exit 9, hai dòng MEDIUM cùng CVE-2026-137940 Pillow 13.0.0,
  trường bản sửa trống. Không có HIGH/CRITICAL trong mẫu backend. Gitleaks 8 tệp
  mã và tài liệu liên quan D209 exit 0.
- Frontend dùng lại archive D198, manifest và config khớp D198, 9 layer đã đối
  chiếu. Cùng DB, Trivy secret và vuln đều exit 0. Không suy ra scan trên toàn
  bộ workspace hoặc SHA phát hành.

## D211 · 29/12/2026 · UI-014, QA-001

- D147 local, Next standalone build GCAyOP8z_umgh2W3AJyVh, Chrome, API giả trên
  loopback, một worker, không retry hoặc trace. Trước khi có endpoint ngắt
  truyền, kiểm đếm byte thất bại như dự kiến. Sau thêm fixture, 3/3 mỗi profile.
  Mở rộng mất phản hồi complete, lần đầu desktop đạt, mobile 3/4 vì bỏ lỡ thông
  báo chờ quét. Giữ kết quả ACTIVE đến khi kiểm trạng thái đang quét và chưa
  phát sinh yêu cầu gắn, nộp.
- Kết quả cuối dossier.spec.ts 4/4 desktop (17,2 s), 4/4 mobile giả lập (10,8
  s). Máy chủ nhận một phần multipart của tệp PNG đệm 1 MiB rồi đóng kết nối,
  lần sau đọc hết luồng trước khi xác nhận. Đây là ngắt TCP giữa proxy Next và
  máy chủ giả. Không suy ra số byte rời thiết bị. Mất phản hồi sau complete
  không tải tệp lần nữa. Cả hai đường đều gắn một lần, nộp một lần, xác nhận
  phiên bản 2 và tài liệu sau reload. Có ca tệp REJECTED được xóa và thay.
- Vitest file-uploader, upload và dossier-workspace 81/81. ESLint hai file và
  tsc --noEmit đạt. Pytest hai module hồ sơ ban đầu lỗi 13 ca do thiếu đăng ký
  bảng historical_nominations. Sau import model trong test, 14/14 đạt, gồm phiên
  DB khác đổi trạng thái sau khi gắn. QUARANTINED và REJECTED giữ phiên bản 1,
  ACTIVE tạo phiên bản 2. Ruff đạt. Chưa đo p95 API thật, chưa thử kho staging.

## D212 · 29/12/2026 · PERF-003

Chrome 159.0.8154.113, cùng build D211, loopback, profile mới, chặn tài nguyên
ngoài và service worker. DevTools CPU 4×, chờ 1,8 giây sau load. Một mẫu mỗi ô
trước tương tác, tỷ lệ ký tự CSS trong vùng đã dùng, không phải tỷ lệ byte nén.
Mười trang trả 200 đúng đường dẫn và không tràn ngang.

| Trang                      | CSS encoded KiB | 1440×900 | 390×844 |
| -------------------------- | --------------: | -------: | ------: |
| /                          |           82,71 |   49,26% |  51,07% |
| /works                     |           78,42 |   46,41% |  47,30% |
| /verify/demo-token         |           78,11 |   44,85% |  46,09% |
| /community                 |           79,20 |   44,58% |  45,52% |
| /dashboard (applicant giả) |           77,35 |   44,37% |  44,33% |

- Thử loại 289 quy tắc bắt đầu bằng dashboard- hoặc workspace-screen, có tính
  tiền tố theme. Hai quy tắc dashboard-skeleton được dùng ở trang chủ nên giữ.
  Với 287 quy tắc còn lại, bốn trang công khai không chạm, dashboard dùng 42/54
  quy tắc tương ứng desktop/mobile. Giảm 38.012 ký tự, gzip cùng thuật toán giảm
  5.204 byte trên tệp chung. Chưa tính chi phí chunk riêng cho dashboard.
- Chỉ thay phản hồi CSS trên bản thử ở bốn trang công khai. 8/8 cặp ảnh toàn
  trang khớp SHA-256, giảm chuyển động, chờ font và 1,2 giây. Chưa thay mã ứng
  dụng, chưa kiểm print, dark, dialog, điều hướng client hoặc đạt ngân sách trên
  build tách thực.

## D213 · 29/12/2026 · PERF-001

- Cùng Chrome và standalone D211, trang chủ 1440×900, CPU 4×, loopback, chặn yêu
  cầu ngoài ở page, ngữ cảnh mới. Chỉ bọc register trong lab, thêm 1.200 ms ở
  phương án thử. Đảo thứ tự theo cặp. Mỗi phương án 5 lượt tải đo tới load + 3,7
  giây, 5 lượt riêng bấm khi liên kết Khám phá đề cử trong #gioi-thieu hiện.
  Không có pageerror. Các lượt tải đều đăng ký được worker.
- Trung vị / tối đa, ms. B là tổng phần vượt 50 ms của long task quan sát, không
  phải Lighthouse TBT. Thời gian click đo từ lúc gọi Playwright click đến khi
  lệnh và chờ URL /works đều hoàn tất, có tính thời gian chờ phần tử sẵn sàng.
  Không phải INP.

| Phép đo                         |         Gốc |    Trì hoãn |
| ------------------------------- | ----------: | ----------: |
| B                               |  851 / 1037 |  977 / 1066 |
| Long task lớn nhất qua observer |   689 / 881 |   810 / 874 |
| LCP                             | 1508 / 1756 | 1468 / 1576 |
| Click sớm tới /works            |   873 / 928 |  811 / 1091 |

- Trace đầu không ghép được firstContentfulPaint với luồng chính. Thu riêng ba
  lượt gốc bằng CDP, định danh CrRendererMain qua metadata luồng. RunTask dài
  nhất 868 / 889 / 827 ms, bên trong có Layout 812 / 841 / 779 ms.
  EvaluateScript lớn nhất trong các tác vụ nổi bật lần lượt 157 / 175 / 162 ms.
  Trace và observer lấy ở các lượt và khoảng quan sát khác nhau. Không quy kết
  nhân quả cho service worker hoặc từng component. Chưa đo field p75, hydrate
  riêng hay staging.

## D214 · 29/12/2026 · Hai bản dựng CSS cách ly

Next 16.4.5 Turbopack standalone local, mock loopback, Chrome 159.0.8154.113.
Hai bản thử nhập CSS tài khoản ở layout dashboard và preview, giữ skeleton
chung. Bản dựng đầu vướng TS18047/TS2532 ở media368.spec.ts chỉ có trong lab.
Loại riêng tệp tạm đó ở cả hai lần dựng sau, vẫn kiểm TypeScript ứng dụng. Không
sửa cấu hình repo.

- Tách 241 quy tắc nguyên khối làm nút menu 390 px đổi từ 42×42 thành 44×44, do
  nhóm chung với chuông nằm trước CSS riêng. Kiểm tra mới trong
  frontend/e2e/task-centered-dashboard.spec.ts thất bại đúng 44 so với 42 trên
  bản thử đầu. Đạt trên bản gốc và bản tách từng selector (246 quy tắc), gồm mở
  drawer và trả focus, Playwright mobile-chrome 390×560. ESLint, Prettier tệp và
  tsc --noEmit --incremental false frontend đạt.
- So ảnh PNG toàn trang, giảm chuyển động, tắt SW, chỉ cho loopback, context mới
  mỗi URL, đợi load + 1,3 s và fonts.ready. Bản hai khớp 14/14 cặp theo tiền tố
  SHA-256 48 bit. Bốn URL ở hai viewport, thêm dashboard ép dark và print trên
  dark ở cả hai, drawer và bộ lọc ở 390. Không tràn ngang. Mở chi tiết từ /works
  rồi Back ở 390 đạt cả hai bản. /community ở thử đầu gặp 401 mock categories cả
  hai phía, chưa tính nghiệm thu.
- Tổng encodedBodySize tài nguyên CSS (byte, một cặp mỗi ô, gồm preload đã tải).
  Không dùng làm số liệu thời gian hay kết luận staging.

| URL                |   Gốc | Thử 390×844 | Thử 1440×900 |
| ------------------ | ----: | ----------: | -----------: |
| /                  | 84694 |       79403 |        79403 |
| /dashboard         | 79204 |       79814 |        79814 |
| /works             | 80306 |       80916 |        75015 |
| /verify/demo-token | 79986 |       80596 |        74695 |

Ở /works 390, link preload 5901 byte vắng trong document.styleSheets, trên
dashboard là stylesheet đang áp dụng. Gói chung giảm 5291 byte. Cần xác định
nguồn preload trước khi thay đổi. Chưa đo đầy đủ preview, PWA, chuyển vùng tài
khoản hoặc ma trận staging.

## D215 · 29/12/2026 · Khoanh vùng Layout trang chủ

Chrome local cùng baseline, 1440×900, CPU 4×. Trace ban đầu ghi Layout 842,7 ms
quanh lúc gỡ page-loading và dựng nội dung. Trace chẩn đoán tiếp theo dùng
context riêng, quan sát thêm 2,2 s sau load. Layout dài nhất (ms) theo thứ tự
chạy, không cộng các lần Layout riêng lẻ.

- Đối chứng 531,4. Ẩn main 274,6. Ẩn SVG 508,8. Tắt cân dòng 655,7. Ép Arial
  602,2. Chỉ giữ hero trong các section chính 415,0. Đối chứng cuối 807,7.
- Một lượt mỗi biến thể, độ dao động lớn. Ẩn nội dung chỉ để chẩn đoán. Chưa
  chứng minh giảm B median hoặc giữ thời gian CTA. Không đổi runtime. Tiếp theo
  so cùng mốc thay loader, fonts.ready và click sớm, tránh dùng riêng Layout lớn
  nhất thay B.

## D216 · 29/12/2026 · SEC-006

Image backend D210 theo index dbaa9a99, docker run --pull never --network none
--read-only, python -B. Đặt finder chặn PIL.ImageMath và PIL.\_imagingmath trước
khi import các module ứng dụng. Với mỗi PNG, JPEG và WebP gradient 640×480 tạo
trong RAM, kiểm crop_cover trả JPEG 320×180, normalize_image trả WebP 640×480,
community_image_rendition trả WebP 160×120 và image_dhash dài 16 ký tự. Đọc lại
pixel các ảnh đầu ra. 12/12 đạt, không gọi hai import và không có trong
sys.modules. Không kiểm mọi nhánh xử lý tệp, chưa đủ miễn cảnh báo Pillow. Image
frontend D198 có trước sửa D217, cần dựng và quét lại trên ứng viên.

## D217 · 29/12/2026 · MOB-001 và kiểm bổ sung PERF-003

- Trace D214 trên /works và /verify/demo-token cho thấy phản hồi RSC tải trước
  của /dossiers/new chứa tên gói CSS 5901 byte ở 390, không thấy tải gói này
  ở 1440. Tách thử nghiệm mới khỏi thay đổi CSS. Chỉ tắt tải trước đích này
  trong SiteMobileNavigation.
- Next standalone local 16.4.5, gốc GCAyOP8z_umgh2W3AJyVh, thử
  lI0Xb0tbBg69LOh3-osTZ (99/99, loại tệp lab media368 như D214). Component thử
  tương đương workspace sau định dạng. Chrome 159.0.8154.113, 390×844, API giả
  loopback, không SW, không mô phỏng mạng chậm. Năm cặp context mới mỗi URL, đảo
  thứ tự mỗi cặp. Đo resource hoàn tất sau khi thấy liên kết và đợi thêm 1850
  ms. JS là tổng encodedBodySize URL kết thúc .js. Đo thao tác từ trước click
  đến khi URL đăng nhập và input đầu tiên hiển thị.

| URL                | JS gốc → thử (byte) | Số resource trung vị → thử | Click gốc (ms)      | Click thử (ms)      |
| ------------------ | ------------------: | -------------------------: | ------------------- | ------------------- |
| /works             |     306193 → 215506 |                    46 → 37 | 406,396,404,388,405 | 403,396,431,400,404 |
| /verify/demo-token |     303437 → 212750 |                    50 → 40 | 409,391,398,393,383 | 397,384,392,386,399 |

- 20/20 giữ next=/dossiers/new, không tràn ngang hay pageerror. Số resource
  /dossiers/new trước click từ 2 xuống 0. JS giảm 90687 byte ở cả hai. Trung vị
  click 404 → 403 và 393 → 392 ms, không kết luận nhanh hơn. Max /works tăng 406
  → 431 ms. Cần đo mạng chậm và thời gian vào form thành viên.
- Hai test mobile submission trong frontend/e2e/navigation-redesign.spec.ts thất
  bại trên gốc (2 prefetch mỗi ca), đạt trên thử cho khách và applicant qua
  Enter. Nhóm Chrome mobile mở rộng 6/6 gồm footer, phóng chữ, tìm kiếm, Back và
  reviewer. Vitest layout 65/65, ESLint và Prettier hai tệp, tsc frontend đạt.
  Chưa chạy toàn bộ CI.
  frontend/src/components/layout/site-mobile-navigation.tsx vốn untracked, cần
  đưa vào ứng viên. Không đổi trạng thái AUD-003 hoặc áp dụng bản tách CSS.

## D218 · 31/12/2026 · MOB-001 và PERF-003

Chrome 159, local 390×844, applicant giả, SW tắt, giảm chuyển động, context mới
và thứ tự xen kẽ, 5 cặp mỗi đợt. Từ /verify/demo-token chờ 1850 ms sau khi thấy
liên kết. Áp CPU 4×, RTT 150 ms, xuống 1,6 Mbps, lên 750 Kbps ngay trước click.
Đo đến khi .dossier-create-form hiển thị, không gửi dữ liệu. Đây là mô phỏng
mạng chậm ở bước chuyển trang, không phải cold/warm staging D05.

| Đợt | Bản        | JS trước click (byte) | Thời gian từng lượt (ms) | Median / max (ms) |
| --- | ---------- | --------------------: | ------------------------ | ----------------- |
| 1   | Trước D217 |                303437 | 1059,1126,1077,1109,1133 | 1109 / 1133       |
| 1   | D217       |                246187 | 1247,1747,1780,1738,1763 | 1747 / 1780       |
| 2   | Trước D217 |                303437 | 1250,1193,1178,1152,1134 | 1178 / 1250       |
| 2   | D218       |                303616 | 1230,1177,1256,1178,1180 | 1180 / 1256       |

- Trước D217 và D217 dùng hai build trong D217. Bản mới PWHvPAtckOfC-AzktOGPZ,
  cùng lab và ngoại lệ media368. Trước click D218 có 2 resource gửi hồ sơ như
  đối chứng. JS tăng 179 byte so đối chứng đợt 2. Không thấy tràn hoặc pageerror
  trong 20 lượt. Chưa đo lại tổng byte khách trên D218.
- Kiểm thử helper mới ban đầu trượt 2 ca khách. Sau sửa Vitest layout 68/68,
  Chrome mobile 6/6 gồm khách không tải trước và giữ next, thành viên mở được
  form, reviewer, focus và điều hướng. ESLint, Prettier bốn tệp và tsc frontend
  đạt. Sáu tab trình diễn dùng D217 trên loopback trả 200, dữ liệu giả. Không
  dùng kết quả trình diễn làm bằng chứng D218.

## D219 · 31/12/2026 · SEC-006

- Docker Desktop chưa chạy, sau khởi động BuildKit ngắt EOF ở bước TypeScript
  trong lúc chạy song song. Khởi động lại và dựng riêng thành công. Linux amd64,
  Dockerfile frontend, ngữ cảnh lọc chỉ gồm mã, tài nguyên và tệp cấu hình
  build, không .env. Có cache, không pull chủ động, không push. Next 99/99
  trang, Alpine 3.24.1, 161402902 byte dưới trần 310 MiB.
- Kiểm index c53181ccbabb0fced1dc37d4712902c2d49a9f2171f36ea41f9ae3ff0311ecaf,
  manifest 1d5ce33f2f82e451a47eaa6b86bf6c25e5ab7b01bcac1a3f4db5bb9424022e15,
  config 29135767d25cd1cd154dc0711804480d043933468646d6108ff7de981dec807b và 9
  layer SHA-256, DiffIDs khớp. Trivy 0.68.2 offline DB 29/12/2026, secret và
  vuln exit 0, không có phát hiện trong phạm vi quét. Container không mạng, /,
  /works, /community trả 200, CSP có blob đúng media-src. Không xác nhận backend
  hoặc staging.
- Khi tạo ứng viên cần đưa cả site-mobile-navigation.tsx và
  site-mobile-navigation.test.ts đang untracked vào Git. Còn Pillow backend và
  CI theo SHA sạch.

## D220–221 · 31/12/2026 · DB-001 và API-001

Workspace dba9011a có thay đổi local. PostgreSQL 17.6 tạm chỉ nghe loopback,
Alembic head, ANALYZE sau seed, tự dừng sau mỗi đợt. Lỗi chuỗi xuống dòng ở
script đầu và cấu hình khi import toàn ứng dụng đã được xử lý trong lab. Đo
repository bằng model trực tiếp, API dùng ứng dụng với cấu hình local, HTTPX
ASGI, không mở máy chủ. Seed riêng cho từng đợt. Một kết nối, không cạnh tranh
pool, mỗi ô bỏ một lượt làm nóng rồi đo 100 lần tuần tự. p95 là mẫu thứ 95 sau
sắp tăng. Có pytest chạy cùng máy, không dùng thay cho staging, field p75 hoặc
so trực tiếp với P03.

- API khách, thay dependency session, principal tùy chọn và rate limit public
  trong tiến trình thử, catalog không Redis. Cột lấy kết nối tính cả chi phí
  checkout. SQL là tổng thời gian trước và sau cursor_execute, không bao gồm
  toàn bộ chi phí ORM. API tính từ lúc gọi đến lúc nhận phản hồi trong tiến
  trình, không gồm RTT. Các phân vị tính độc lập, không cộng hoặc trừ giữa cột.
- Mỗi cặp số là median / p95 tính bằng ms. Số SQL từ SQLAlchemy, kiểm cả nội
  dung và số hàng. Không mất mẫu.

| API             | Trang × cỡ | SQL | Lấy kết nối   | Thực thi SQL    | API             |
| --------------- | ---------- | --: | ------------- | --------------- | --------------- |
| community/posts | 1 × 1      |   5 | 0,128 / 0,388 | 5,901 / 9,319   | 23,077 / 35,712 |
| community/posts | 1 × 20     |   5 | 0,087 / 0,150 | 4,767 / 7,335   | 20,322 / 32,377 |
| community/posts | 1 × 50     |   5 | 0,125 / 0,250 | 6,729 / 13,019  | 34,798 / 82,104 |
| public/works    | 1 × 20     |   4 | 0,151 / 0,253 | 14,355 / 18,686 | 26,129 / 33,840 |
| public/works    | 500 × 20   |   4 | 0,105 / 0,290 | 36,073 / 60,612 | 45,086 / 78,051 |
| public/works    | 501 × 20   |   2 | 0,120 / 0,176 | 40,516 / 56,025 | 48,901 / 64,832 |

### DB-001

10000 tác phẩm công khai, 10 ngày công bố lặp lại, một danh mục, newest, dữ liệu
cố định. Đối chiếu 500 trang liên tiếp với thứ tự published_at DESC, id DESC. Đủ
10000 ID duy nhất, đúng thứ tự. EXPLAIN ANALYZE BUFFERS riêng SELECT danh sách,
không gồm COUNT hoặc truy vấn phụ. Mọi mẫu có shared read bằng 0, số hit là số
lượt truy cập, không phải số khối khác nhau.

| Offset | Hàng Limit | Hàng Nested Loop ngay dưới Limit | Shared hit | Repository p95 ms |
| -----: | ---------: | -------------------------------: | ---------: | ----------------: |
|      0 |         20 |                               20 |        228 |            12,272 |
|   9980 |         20 |                            10000 |      10395 |            34,383 |
|  10000 |          0 |                            10000 |      10396 |            30,599 |

Bổ sung test_public_work_listing.py, 5 UUID cố ý chèn lệch thứ tự, cùng thời
điểm công bố, nổi bật và lượt xem, kiểm bốn trang cỡ 2 cho từng PublicWorkSort.
Không suy rộng sang dữ liệu thay đổi giữa các lần đọc.

### API-001

500 bài công khai cùng tác giả, mỗi bài gắn đủ 10 thẻ, không có ảnh. Đo riêng
CommunityService.list_public_posts cỡ 1, 20, 100 được 5 SQL mỗi lần, p95 lần
lượt 13,676 / 16,435 / 92,037 ms. Không thấy số SQL tăng theo item ở mẫu này,
chưa loại trừ chi phí tải quan hệ hoặc chờ pool khi có nhiều người dùng.
test_community_api.py đếm SQL trên engine fixture riêng qua FastAPI, kiểm đủ thẻ
và HTTP 422 ở pageSize=100.

Kết quả chung D220–221. Pytest hai tệp 52/52. Sau khi rút gọn biểu thức phân
trang, kiểm riêng biên trang đạt. Mypy ban đầu báo 6 lỗi tại các đoạn kiểm thử
cũ. Sau chỉnh kiểu fixture, biến trạng thái và dữ liệu phản hồi, 11/11 ca liên
quan đạt lại, 41 không chọn. Hai cảnh báo deprecation của Starlette TestClient
và websockets. Ruff check, format và mypy đạt trên hai tệp. Không đổi code ứng
dụng, schema hoặc chỉ mục.

## D222–223 · 31/12/2026 · Kiểm tra trước commit

Nhánh modernization/thv-2.0, HEAD dba9011a. Từ 255 sửa, 77 mới, 1 xóa đến 256
sửa, 77 mới, 1 xóa. Tệp bị xóa frontend/src/app/offline/page.tsx đã có
offline/route.ts thay thế. Giữ cả migration 0183, workflow QA và 4 ảnh mẫu. Kiểm
vùng staging tạm bằng danh sách đường dẫn literal, không tạo commit hoặc thay
index thật.

- Node 24.18.0, Python 3.12.13. Kiểm định dạng và lint root, frontend, backend
  đạt. Typecheck frontend và mypy app đạt. Sau các sửa kiểm thử, kiểm lại
  Prettier, ESLint, tsc, Ruff và mypy cho phần liên quan.
- Vitest 272 tệp, 1497/1497. npm không chuyển giới hạn worker xuống Vitest, chạy
  với mặc định. Node tests/\*.test.mjs đạt 75, một ca fixture Gitleaks bỏ qua do
  thiếu biến đường dẫn, chạy riêng với binary đã ghim đạt. Hai ca Python kiểm
  dependency ở tests đạt.
- Backend chạy từ bản sao không kèm .env, 393 mô-đun test chia 4 nhóm. Lượt đầu
  một nhóm báo 89 lỗi NoReferencedTableError. Tái hiện bằng nhóm test lịch sử
  trong cùng collection, xác nhận sau sửa. Chạy lại đủ 385 ca của nhóm đó với
  cùng collection chia ba phần 129/128/128, đều đạt. Các nhóm không lỗi giữ kết
  quả gốc. Không cộng trùng các lần chạy lại.
- Chrome local dùng build D218, API giả, dữ liệu tổng hợp. catalog-return và
  public-return lần đầu 65/66. Ca bìa album 680 px DPR 1,5 lỗi EncodingError.
  Trace hai lượt tải cùng WebP 238126 byte. Sau chỉnh kiểm tra đạt 66/66 ở
  desktop và mobile, không retry toàn bài. Không dùng ảnh chụp, trace hoặc log
  thô làm tệp commit.

- Backend sau đối chiếu đạt 1629 ca, 7 ca cần môi trường riêng. Đã chạy riêng đủ
  6/6 ca PostgreSQL tạm 17.6 (quảng cáo, gửi bài, webhook, lời mời nhân sự) và
  1/1 ca Anvil 31337. Tổng 1636 ca đạt, có cảnh báo, không bỏ qua ca cần môi
  trường riêng. Chỉ dùng fixture tổng hợp, đã dừng dịch vụ thử.
- role-route-audit trên Chrome desktop mô phỏng 7 chiều rộng, 2 theme và 16
  đường dẫn (8 applicant, 1 reviewer, 7 super-admin) đạt 3/3. 224 tổ hợp không
  tràn ngang, không pageerror. 64 lượt Axe ở 390 và 1440 không ghi nhận vi phạm
  trong phạm vi bài kiểm thử. Chưa phải toàn bộ E2E, thiết bị vật lý hay QA độc
  lập.
- Gitleaks 8.30.1 kiểm bản sao workspace theo danh sách Git gồm 2650 tệp trước
  khi chạy test, tiếp tục kiểm các tệp cập nhật cuối. Không thay thế quét lịch
  sử, kiểm tra image hoặc CI trên commit. Giữ SEC-006, QA-001 và M13 theo điều
  kiện cũ.

## D224 · 31/12/2026 · SEC-006

- [Delivery d0e8b493](https://github.com/phuongdao03/THV/actions/runs/52900023676)
  lỗi Dependency security audit. Node 24.18.0 và npm 11.16.0 local.
  ws 7.5.14 → 7.5.16 và 8.23.1 → 8.23.4, js-yaml 4.3.2 → 4.3.3.
- Audit frontend trước và sau lần lượt 9 HIGH và 0 HIGH, 0 CRITICAL cả hai.
  Báo cáo sau còn 4 LOW thuộc chuỗi Firebase/gRPC. Kiểm tra bằng
  check-frontend-audit.mjs đạt. Root và contracts không có cảnh báo.
- npm ci tách biệt, thử gửi nhận WebSocket loopback cả ba bản cài và đọc
  ghi YAML tiếng Việt đạt. Vitest 1497/1497 (272 tệp), lint, typecheck,
  build Next.js và Prettier hai tệp npm đạt.
- Không dùng ví thật, không xác nhận giao dịch thật. Chờ CI trên commit sửa,
  quét image và nghiệm thu độc lập. Không chạy workflow phát hành thủ công.
