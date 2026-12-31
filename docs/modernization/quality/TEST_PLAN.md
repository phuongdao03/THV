# Chiến lược kiểm thử

Kế thừa [test plan gốc](../../TEST_PLAN.md) và
[multi-role QA](../../handoffs/multi-role-qa.md). Chỉ dùng fixture giả và
staging được phép. Không dùng tài khoản, key, giao dịch thật. Không chạy load
trên production hoặc FANOS.

| Lớp       | Cách thực hiện                                                                                                                                     | Điều kiện                                                                                       |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Static    | npm run format:check, npm run lint, npm run typecheck, npm --prefix frontend run build                                                             | Pin đúng, worktree riêng. Kiểm Markdown riêng cho docs                                          |
| Unit      | npm run test:root, npm run test:frontend, npm run test:backend hoặc npm test                                                                       | Vitest cho component và state, pytest cho domain và integration. Chạy test mục tiêu trước suite |
| API/DB    | pytest với Postgres và Redis disposable, migration head trên DB mới, so OpenAPI và role catalog                                                    | Seed A/B, commit/rollback, duplicate, conflict, queue retry, cache C1, so ledger và digest      |
| E2E       | npm run test:e2e. production-ux-role-matrix.spec.ts chạy desktop-chrome với mock-auth-server và đổi viewport, mobile-chrome bị skip trong spec này | Serial trong từng mock, cô lập fixture. Lặp với API thật staging trước ký quyền                 |
| Contracts | Từ contracts chạy forge fmt --check, forge build, forge test. Từ root npm run gate:document-proof theo môi trường cho phép                         | Local fixture, không broadcast. Chặn lệch ABI, digest và chain                                  |
| Platform  | npm run local:smoke khi stack disposable sẵn sàng. CI migration, rollback và restore drill                                                         | Không khởi động stack thật từ .env chưa xác minh                                                |

## Ma trận và dữ liệu

1. Chọn mọi URL ở [inventory](../audit/ROUTE_INVENTORY.md), thay tham số bằng
   fixture hợp lệ, thiếu, archived, revoked và của B. Kiểm direct, link, refresh
   và Back. Ghi verdict theo [ma trận](ROLE_TEST_MATRIX.md). Có 6 persona trong
   spec kể cả guest. Thêm grant staff/HR/council theo assignment thực.
2. Với shell và luồng chính chạy 320, 360, 390, 768, 1024, 1280, 1440, hai
   theme, landscape, touch, zoom 200%, keyboard only. Thử Safari/iOS, Android,
   Chrome desktop, PWA standalone hai tab và offline. Đo focus trap, IME, screen
   reader, reduced motion và overflow. Không dùng Chrome giả lập thay bằng chứng
   máy thật.
3. Fixture có dữ liệu dài, rỗng, permission denied, loading chậm, lỗi mạng,
   pending, disabled và success. Kiểm submit nhanh, đổi phiên, refresh giữa job.
   Đo [lab](../engineering/PERFORMANCE_BUDGET.md) tách mock và production build.
4. Record mẫu gồm task, SHA, route, persona/grant, fixture ID giả, thiết bị,
   theme, cache, expected, actual, verdict, artifact, reviewer và thời gian.
   Không lưu cookie, PII, URL ký hay ảnh thật trong Git. Lỗi flaky giữ kết quả
   đầu và nguyên nhân, không thay bằng lần rerun xanh.

## M03 · Tranh chấp khi đăng cùng một bản nháp

Dùng PostgreSQL 17.6 thử nghiệm riêng trên loopback với citext. Đặt
COMMUNITY_TEST_DATABASE_URL chỉ trong tiến trình kiểm thử, dùng driver
postgresql+asyncpg. Từ gốc repo chạy
`python -m pytest -q backend/app/tests/test_community_submit_concurrency.py`.
Nếu thiếu URL, ca PostgreSQL bị bỏ qua. SQLite chỉ là đối chứng tuần tự.

Xác nhận cả hai kết nối cùng đợi khóa trước khi thả. Kỳ vọng một lần đăng, một
xung đột, một bản ghi nhật ký và một sự kiện đăng. Kiểm schema tạm đã được xóa,
bảng public giữ nguyên. Có thể kiểm thêm trên DB trống, cần quyền cài citext
trong schema tạm nếu chưa có. Không dùng DB chia sẻ. Xem [D71](../DECISIONS.md).

## M12 · SEC-003 · Webhook nạp ví và thu phí hồ sơ

Tạo PostgreSQL thử nghiệm riêng trên loopback. Dùng URL postgresql+asyncpg không
có query, đặt WALLET_TEST_DATABASE_URL riêng trong tiến trình kiểm thử. Không
dùng DB dùng chung. Từ gốc repo chạy
`python -m pytest -q backend/app/tests/test_wallet_webhook_concurrency.py`.
Thiếu URL thì ba ca bị bỏ qua. Cần quyền tạo schema và citext nếu chưa có. Lặp ở
cụm trống và sau khi nâng DB tạm tới Alembic head. Kiểm schema tạm được dọn sau
mỗi lần. Bảng thử được tạo từ ORM trong schema riêng, kể cả khi public đã có
migration.

- Dùng cổng giả với chữ ký fixture. Tiến trình điều phối chỉ thả khóa khi
  PostgreSQL xác nhận hai kết nối cùng bị chặn. Mỗi worker mở kết nối riêng,
  cùng nhận một mã sự kiện. Cả hai phải hoàn tất và callback phát lại không tạo
  hiệu ứng mới.
- Nạp ví phải từ chối sai chữ ký, sai tiền và không ghi khi hết hạn chờ khóa.
  Sau xử lý thành công, chỉ một lần tăng số dư, một journal cân, một thông báo
  và một sự kiện thanh toán ngoài checkout.details.
- Thu phí hồ sơ phải trả cùng đơn PAID, giữ một sự kiện đã xử lý và trạng thái
  hồ sơ PAID. Kiểm cả đơn đã nhận mã nhà cung cấp và đơn bị mất phản hồi tạo
  giao dịch. Tổng số lần gọi hàm xếp hàng cấp bằng là một, kể cả sau phát lại.
  Bất kỳ lỗi toàn vẹn nào đều làm ca kiểm thất bại. Xem [D89](../DECISIONS.md).

Kiểm trực tiếp bảng Alembic theo D90 là bước bổ sung. Dùng cụm tạm đã nâng head
và không có người dùng. Tạo ba bản sao riêng trước khi nạp fixture. Trên mỗi bản
sao dùng engine cho schema public, gọi \_check_topup hoặc \_check_dossier với
reserved lần lượt False và True. Không gọi create_all, không chạy trên DB dùng
chung. Hủy cụm tạm sau thử.

## Kiểm tra phiên bản trong bản standalone

Từ gốc repo, dùng `npm run check:installed` cho ba thư mục phát triển. Để kiểm
bản đóng gói, chạy `npm run check:installed -- --standalone <thư-mục>` với thư
mục chứa server.js và node_modules của bản frontend, ví dụ
`frontend/.next/standalone`. Dùng lockfile cùng nguồn build. Chạy
`npm run test:root` để kiểm các tình huống sai lệch bằng dữ liệu giả.

Cả hai chế độ đối chiếu nguyên văn khai báo dependencies, devDependencies,
optionalDependencies và peerDependencies với mục gốc trong lock của từng thư mục
được kiểm. Thêm, xóa, chuyển nhóm hoặc đổi chuỗi đều cần xem xét kể cả khi phiên
bản đã cài khớp. Không ghi giá trị khai báo vào log. Đây là kiểm tra đồng bộ
khai báo, chưa đánh giá tương thích semver. Xem [D63](../DECISIONS.md).

Lệnh thứ hai kiểm các thư mục gói vật lý, không theo symlink của gói. Đọc cả mã
thoát và số gói khớp. Mã khác 0 cần điều tra theo đường dẫn trước khi dùng kết
quả. Ghi build ID, môi trường và digest kèm bằng chứng. Không suy ra tính đầy đủ
của mọi phụ thuộc, nội dung mã, bí mật hoặc trạng thái phát hành từ phiên bản
khớp. Xem [D61](../DECISIONS.md).

Đối chiếu thêm Sharp theo [D134](../DECISIONS.md) bằng
`npm run check:installed -- --standalone <thư-mục> --sharp-target linuxmusl-x64`
cho Alpine x64 hoặc thay bằng `win32-x64` cho Windows x64. Dùng đúng nền tảng
của ứng viên và frontend/node_modules sạch từ cùng build, cùng lock. Lệnh đọc
gói vật lý cấp đầu, so tên, phiên bản và từng byte của addon .node cùng DLL
libvips hoặc thư viện .so tương ứng. [D135](../DECISIONS.md) còn kiểm export
./sharp.node trỏ tới ./index.cjs và so nội dung tệp nạp của gói nền tảng Sharp
0.35.5. Khi đổi phiên bản phải rà lại đường dẫn này. Nếu thiếu đối chứng hoặc
tệp sai, giữ mã lỗi và kiểm lại bước đóng gói. Kiểm riêng việc giải mã và đổi cỡ
ảnh trong môi trường cô lập, không dùng cache ảnh cũ hay PATH bổ sung. Không lấy
tệp từ nền tảng khác để vá gói phát hành.

### M12 · Phạm vi quét image

[D72](../DECISIONS.md) yêu cầu kiểm log BuildKit khi đã có cache. Bước apk
upgrade của runtime backend và runner frontend phải chạy thật, không hiện
CACHED. Kiểm kích thước, /health, /ready trên stack đầy đủ và cả hai lượt Trivy.
So ID cùng nguồn Docker, phân biệt index và config khi dùng archive. Ghi thời
gian CI, không suy diễn từ thời gian Docker Desktop.

Kiểm từng image Docker local trước push. Lượt secret không truyền bộ lọc
severity, bỏ stdout chứa JSON, giữ mã lỗi. Lượt vuln giữ HIGH,CRITICAL và lọc
qua công cụ D69. Kiểm lỗi công cụ và phát hiện bí mật ở từng image đều ngăn push
cả hai. Đo thời gian từng lượt trên runner thật. Trường scan trong artifact D69
chỉ mô tả bộ lọc lỗ hổng. Xác nhận riêng kết quả lượt secret trong run cùng SHA.
Xem [D70](../DECISIONS.md).

### M12 · Bằng chứng nhận dạng image trong Delivery

Chạy `node --test tests/image-report.test.mjs tests/deployment-config.test.mjs`.
Trong lần push được phép, kiểm artifact image-identities theo SHA và số lần
chạy. Chỉ nhận published-backend.json và published-frontend.json. So commit với
SHA của run, image với repository và digest do registry trả về, config với ID
của image đã quét, scan với bộ lọc HIGH,CRITICAL. PR không đẩy image hoặc tải
artifact này lên. Nếu đối chiếu sau push lỗi, kiểm tra trạng thái registry vì
image có thể đã được đẩy. Không tự chạy lại push.

Đối chiếu ngoại tuyến theo [D138](../DECISIONS.md). Dùng thư mục đã giải nén của
đúng lần chạy, chỉ chứa hai tệp published. Lấy SHA từ run và hai tham chiếu
repository@sha256 cùng manifest đơn nguyên byte từ nguồn độc lập với thư mục
này. Không lấy các giá trị kỳ vọng từ chính báo cáo.

```sh
node infrastructure/scripts/check-image-report.mjs --pair "$RUN_SHA" "$ARTIFACT_DIR" "$BACKEND_REF" "$BACKEND_MANIFEST" "$FRONTEND_REF" "$FRONTEND_MANIFEST"
```

Mã 0 chỉ xác nhận hai bản ghi phù hợp với đầu vào. Kiểm nguồn artifact, kiến
trúc, trạng thái workflow, lượt quét bí mật và báo cáo Trivy riêng.

Binding config-only ghi nhận phép so ID sau bước quét theo tag. Vẫn cần bằng
chứng riêng theo digest, kiểm tra bí mật và rà soát cảnh báo. JSON Trivy thô
không được lưu trong artifact. Xem [D69](../DECISIONS.md).

### M12 · Đối chiếu báo cáo image ngoại tuyến

Dùng riêng từng image FE và BE. Lấy tham chiếu repository@sha256 từ bằng chứng
phát hành độc lập, manifest đơn linux/amd64 nguyên byte và báo cáo JSON Trivy
đầy đủ từ CI tin cậy. Giữ tệp thô ngoài Git, không đưa nội dung phát hiện vào
log. Từ gốc repo chạy trong Bash với các biến trỏ đến dữ liệu trên.

```sh
node infrastructure/scripts/check-image-report.mjs "$IMAGE_REF" "$MANIFEST_FILE" "$REPORT_FILE"
node --test tests/image-report.test.mjs
```

- Với kiểm tra từng image hoặc --pair, config và mỗi layer phải có size nguyên
  dương an toàn và digest. Layer phải là tar OCI hoặc Docker được hỗ trợ. Kiểm
  tra cấu trúc không xác nhận byte thực tế của từng blob.
- Từ chối manifest sai hash, index nhiều kiến trúc, cấu hình sai, thiếu nhóm
  os-pkgs hoặc lang-pkgs, phát hiện HIGH, CRITICAL hay secret được báo cáo.
- Mã 0 với binding config-only chỉ khớp ImageID và cấu hình. Chưa đủ để xác nhận
  bản phát hành. Với digest, báo cáo cũng nêu tham chiếu đúng digest.
  reportedForReview đếm LOW, MEDIUM và UNKNOWN còn phải phân loại.
- Xác minh riêng SHA, nguồn gốc báo cáo, phiên bản công cụ và cơ sở dữ liệu,
  phạm vi quét, bộ lọc, kết quả quét bí mật và quyết định từng cảnh báo. Không
  suy ra đã quét đủ từ JSON. [D68](../DECISIONS.md).

### M12 · Phụ thuộc bắc cầu backend

Từ gốc repo, dùng Python trong venv cô lập đã cài backend với nhóm dev. Chạy
`python -I -m pytest -q -s tests/test_backend_dependencies.py` riêng vì test này
nằm ngoài backend/app/tests. Test dùng packaging có sẵn qua pytest. Kiểm phiên
bản Python, yêu cầu trực tiếp và bắc cầu theo nền tảng hiện hành, gồm các extra
được yêu cầu. Báo số gói duy nhất khi chỉ xét runtime và khi tính cả dev. Không
suy ra kết quả image Linux từ Windows. Xem [D67](../DECISIONS.md).

### M12 · Wheel backend

Dùng Python 3.12.13 và Hatchling 1.27.0 trong venv build riêng. Sao chép
backend/pyproject.toml, README.md của backend và app từ danh sách Git gồm cả
thay đổi local hợp lệ vào thư mục sạch, bỏ app/tests như .dockerignore. Tại đó
chạy `python -I -m hatchling build -t wheel`. Từ gốc checkout cùng nguồn, chạy
hai lệnh sau với đường dẫn tới wheel vừa tạo.

```sh
python -I infrastructure/scripts/check-backend-wheel.py <wheel>
python -I tests/check_backend_wheel.py <wheel>
```

Hai lệnh QA export_qa_api_inventory và smoke_qa_sessions phải còn ở
backend/app/scripts trong checkout và vắng mặt trong wheel. Từ backend chạy
`python -m app.scripts.export_qa_api_inventory` như CI. So CSV với kết quả chạy
cùng tệp nguồn từ thư mục giải nén wheel riêng, bảo đảm Python nạp app từ gói.
Chỉ chạy smoke phiên trên Compose dùng riêng theo
[hướng dẫn QA](../../handoffs/multi-role-qa.md). Xem [D66](../DECISIONS.md).

Thay `<wheel>` bằng đường dẫn thực. Cả hai phải trả 0. Kiểm tra theo đúng định
dạng Hatchling và nhóm dev hiện tại. Chỉ dùng bản build nội bộ, giữ nguyên line
ending của nguồn. Khi đối chiếu CI, dùng checkout sạch của chính SHA đó, lưu
SHA-256 wheel riêng với digest image. Xem [D65](../DECISIONS.md).

### M12 · Bản cài npm sạch

Trong thư mục tạm mới, giữ cấu trúc gốc, frontend và contracts. Chỉ sao chép
package.json, package-lock.json từng nơi và .npmrc của dự án đã kiểm tra. Chạy
`npm ci --ignore-scripts --no-audit --no-fund` từng nơi. So hash sáu tệp JSON
với nguồn, rồi từ gốc tạm chạy Node với đường dẫn tuyệt đối đến
infrastructure/scripts/check-installed-versions.mjs trong repo. Kiểm mã thoát và
số gói từng thư mục. Tên gói phải khớp tên trong lock nếu có bí danh hoặc tên
khai báo thông thường. Giữ riêng kết quả workspace và container. Xem
[D64](../DECISIONS.md).

### M12 · Kiểm tra mẫu giả Gitleaks

Đặt GITLEAKS_BIN trỏ tới binary Gitleaks 8.30.1 đã đối chiếu checksum, chạy
`npm run test:root` tại gốc repo. Nếu thiếu biến, test binary bị bỏ qua và không
đủ chứng minh scanner hoạt động. Test tạo bốn thư mục tạm riêng và chỉ quét dữ
liệu giả. Kỳ vọng dữ liệu sạch trả 0, hai mẫu trả 42 đúng ID quy tắc, thiếu cấu
hình trả 1 và không in nguyên giá trị giả. Đối chiếu riêng với CI theo digest
trước release. Xem [D62](../DECISIONS.md).

### M12 · Thu hồi khi ghi cache

Chạy `npm run test:backend -- -k public_lists_recheck`. Với PostgreSQL và Redis
riêng, kiểm lại theo [D93](../evidence/phase-04.md). Tạo hai tác phẩm công khai.
Dùng hai sự kiện để giữ EVAL sau lượt đọc danh sách hoặc nổi bật, commit HIDDEN
hoặc PRIVATE ở session khác rồi cho ghi tiếp. Cả phản hồi đó và lần đọc kế tiếp
chỉ còn đối chứng. Kiểm tổng, trạng thái HTTP và số lệnh SQL. Mô phỏng timeout
trên instance tạm riêng. Không tạm dừng Redis dùng chung.

### M12 · Thu hồi trên trang chi tiết

Chạy `npm run test:backend -- -k public_work_detail`. Dùng tác phẩm chính, một
thẻ thay đổi trạng thái và một thẻ đối chứng. Làm ấm cache hoặc giữ thao tác
đọc/ghi khi giao dịch khác commit. Kiểm API ở lần đầu và lần kế tiếp, cả 404,
UNLISTED theo link, chuyển hướng và danh sách thẻ liên quan. Kiểm HTML, DOM và
robots riêng với mã HTTP API. Xem [D95](../evidence/phase-04.md).

### Tìm kiếm sau thu hồi · D97

Chạy
[kiểm thử cache tìm kiếm](../../../backend/app/tests/test_search_cache_visibility.py).
Làm ấm cache hoặc thay đổi trạng thái trong lúc ghi cache bằng phiên DB khác,
không tăng generation trong kịch bản. Lần lượt chuyển PRIVATE, UNLISTED và
HIDDEN cho kết quả hoặc nguồn. Kiểm cả phản hồi đầu và lượt sau, phân trang vẫn
có con trỏ hợp lệ, thẻ đối chứng còn hiện, gợi ý tag mất tác phẩm công khai cuối
phải biến mất. Nguồn bị ẩn trả danh sách liên quan trống. Trên staging kiểm thêm
timeout, lịch sử và PWA theo C1. [E10](../evidence/phase-04.md).

### Chia sẻ và media · D98–D99

Khi phát mã, chờ ghi nhận lượt quét hoặc tải bìa, dùng phiên khác chuyển tác
phẩm sang ẩn hoặc riêng tư. Kiểm cả QR mới, chuyển hướng từ token đã thu hồi,
ảnh chia sẻ và ảnh dự phòng. Với media kiểm thêm xóa tệp, gỡ quan hệ, thu hồi
đồng ý công khai, Range và header poster. Dùng đối chứng công khai. UNLISTED vẫn
xem trực tiếp theo quyền cũ, không cấp QR công khai. Kiểm
[E10](../evidence/phase-04.md) trước khi diễn tập trên staging cùng digest.

### D101 và D102 · Xác minh khi bằng thay đổi

- [API](../../../backend/app/tests/test_public_verification.py) — Với token, số
  bằng và mã giao dịch, thu hồi trong khi đọc cache, chờ gateway và ghi cache.
  Kiểm ngay phản hồi đầu và audit. Không ghép proof khác phiên bản. Kiểm thêm
  [hai phiên DB](../../../backend/app/tests/test_public_dossier_verification.py).
- [Giao diện](../../../frontend/src/components/public/verification-panel.test.tsx)
  — Khi mất mạng, ẩn tab hoặc lưu trang, không hiện kết quả và lịch sử cũ. Thu
  hồi bằng, tiếp tục phiên, trả chậm phản hồi cũ và kiểm kết quả mới. Kiểm cả
  lỗi và thử lại.
- Chrome — Phân biệt Back tải lại và pageshow có persisted thật. Thử hai tab,
  tải lại ngoại tuyến qua service worker rồi kết nối lại. Kiểm riêng PWA đã cài
  trên thiết bị và C1 trên staging đúng digest khi đủ phê duyệt.
  [Phạm vi đã chạy](../evidence/phase-04.md).

### D103 · Phân biệt Back và BFCache của trình duyệt

- [Playwright](../../../frontend/e2e/public-return.spec.ts) — Trong frontend,
  chạy `node e2e/run-e2e.mjs public-return.spec.ts` với Chrome. Dev kiểm offline
  ở thư viện, xác minh và Back. Để kiểm đủ năm ca mỗi kích thước, dùng bản
  standalone nối mock-auth-server trên loopback, đặt E2E_EXTERNAL_SERVERS=1,
  E2E_APPLICATION_PORT và E2E_MOCK_PORT đúng cổng lab.
- Chỉ ca BFCache đổi header HTML giả. Bắt buộc sự kiện pageshow có isTrusted và
  persisted. Không có bằng, lịch sử hoặc thẻ cũ ngay trong sự kiện và lúc đợi
  API. Sau phản hồi, bằng cùng lịch sử phải báo thu hồi, thư viện trống và mỗi
  phần đọc một lần.
- D104 — Với Chrome tạm dùng connectOverCDP và noDefaults=true, đợi hai phần thư
  viện có thẻ. Chuyển sang tab thứ hai, thay fixture trả danh sách rỗng, quay
  lại ngay. Xác nhận visibilitychange thật cả hai chiều. Đối chiếu với
  [E10](../evidence/phase-04.md) trước khi tính nghiệm thu C1.

### D105 · PostgreSQL cho hồi quy đồng thời

- Chạy riêng
  [tranh chỗ quảng cáo](../../../backend/app/tests/test_advertising_postgres_concurrency.py)
  trên DB trống. Kiểm không tạo bảng trong public. Chỉ một yêu cầu giữ được vị
  trí cuối, yêu cầu còn lại báo xung đột.
- Chạy trên PostgreSQL tạm đã migration, có tài khoản quản trị giả dành cho
  fixture lời mời. Đặt riêng ADVERTISING_TEST_DATABASE_URL,
  COMMUNITY_TEST_DATABASE_URL, STAFF_INVITATION_POSTGRES_TEST_URL và
  WALLET_TEST_DATABASE_URL về cụm thử. Kiểm 1 ca quảng cáo, 1 gửi bài, 1 lời mời
  và 3 webhook, đối chiếu [E10](../evidence/phase-04.md). Anvil là bài tích hợp
  riêng.

### D106 · Gateway và Anvil

[Ca tích hợp](../../../backend/app/tests/test_blockchain_gateway.py) dùng nút
Anvil tạm trên 127.0.0.1 cổng 8545, chain 31337, block ban đầu bằng 0. Nếu cổng
đã dùng, không kết nối nút lạ. Đối chiếu artifact và ABI với
[hướng dẫn hợp đồng](../../../contracts/README.md). Tạo registry bằng tài khoản
thử đầu tiên, cấp vai trò phát hành cho chính tài khoản đó. Chỉ khi địa chỉ khớp
manifest local và runtime bytecode khớp artifact mới bật
BLOCKCHAIN_INTEGRATION=1 cho riêng pytest
`app/tests/test_blockchain_gateway.py::test_gateway_reads_certificate_from_anvil`
từ backend. Dừng nút sau lượt chạy. [E10](../evidence/phase-04.md).

### D107 và D108 · Hai tab và trang chi tiết

- [PWA](../../../frontend/e2e/pwa-install.spec.ts) — Mở thư viện và trang xác
  minh trong cùng context. Dùng URL khác cho cùng script để kích hoạt cập nhật.
  Đợi cả hai controller ở trạng thái activated. Kiểm không tải lại tài liệu, dọn
  cache cũ của ứng dụng, giữ cache khác. Mất mạng, tải lại, kiểm HTML, DOM, dữ
  liệu bị ẩn và kết nối lại. Kiểm riêng với cache HTTP lạnh và ấm.
- [Chi tiết](../../../frontend/src/components/public/public-work-detail.tsx) —
  Dùng Chrome như D104. Trả 404 sau khi chuyển tab. Trong lúc giữ phản hồi, khi
  ngoại tuyến và sau 404 phải không hiện tác phẩm cũ. Đối chiếu số GET, lượt xem
  và trạng thái thử lại. Chạy
  [public-return](../../../frontend/e2e/public-return.spec.ts) trên standalone.
  Kiểm tiêu đề tab, DOM, BFCache và offline khi giữ 404. Với báo cáo chưa gửi,
  kiểm ẩn khi mất mạng, khôi phục đúng ID và bỏ khi có 404.
- Khi kiểm nâng build, dùng một origin loopback, cài worker v2 từ D104 rồi
  chuyển origin sang bản mới và yêu cầu cập nhật. Kiểm hai tab, bản nháp, cache
  v3, xóa cache HTTP trên hồ sơ thử rồi ngắt mạng. Tải lại trang xác minh và
  dùng liên kết về trang chủ sau khi có mạng. [E10](../evidence/phase-04.md).

## Đối chiếu giao diện theo vai trò

Từ thư mục gốc chạy
`npm --prefix frontend run test:e2e -- production-ux-role-matrix.spec.ts --project=desktop-chrome --workers=1`.
Xác nhận các cổng thử trống hoặc đặt E2E_STRICT_APPLICATION_SERVER=1 để tránh
dùng nhầm máy chủ. Mặc định Playwright khởi động Next dev Webpack. Khi dùng
E2E_EXTERNAL_SERVERS=1, ghi rõ bản dựng, API giả và digest nếu dùng image. Không
đưa cookie, trace hoặc nội dung tài khoản vào Git.

Ghi số tài nguyên từ navigation-timing theo từng vai trò và bản dựng. Không trộn
kết quả dev với Webpack tối ưu hoặc Turbopack. Kiểm cả kết quả soft assertion,
Axe tại 390 và 1440 px, điều hướng tới /data-manager và lỗi trang. Resize trên
Chrome desktop chưa bao phủ thiết bị thật, PWA hoặc quyền API. Xem
[D122](../evidence/phase-04.md).

## M04 · UI-009 · Tách môi trường kiểm thử đăng nhập

Chạy cả hai nhóm trên desktop-chrome và mobile-chrome với API giả local. Từ
frontend, dùng
`node e2e/run-e2e.mjs account-setup.spec.ts public-session-foundation.spec.ts --workers=1`
để chạy đủ trên Next dev Webpack do Playwright quản lý. Nếu dùng bản standalone
với máy chủ ngoài, tách như sau và ghi kết quả riêng từng nhóm.

- Standalone và mock đã khởi động, E2E_EXTERNAL_SERVERS=1 và đúng cổng local.
  Kiểm cổng API đã đóng gói trong rewrite khi build trước khi chạy. Thêm
  `--grep-invert "@firebase-shim"` vào lệnh trên.
- Next dev Webpack với AUTH_E2E_SHIM=true và cấu hình Firebase giả theo
  playwright.config.ts. Dùng
  `node e2e/run-e2e.mjs account-setup.spec.ts --grep "@firebase-shim" --workers=1`.
  Hook chuẩn bị tải trước ba route để biên dịch. Thời hạn tương tác vẫn là 90
  giây.

Thiếu nhóm thứ hai thì chưa kiểm được đăng nhập Google giả lập. Không dùng kết
quả dev để nghiệm thu hiệu năng. Với lỗi lưu 503, kiểm thông báo, giữ username,
thử lại không nhập lại mật khẩu, đúng hai POST và giữ đích sau reload.

## M03 · UI-006 · D145 · Mất phản hồi khi tạo nháp

Chạy từ gốc repo

`python -m pytest -q backend/app/tests/test_community_api.py backend/app/tests/test_community_submit_concurrency.py`.
Chỉ đặt COMMUNITY_TEST_DATABASE_URL cho PostgreSQL tạm trên loopback với
asyncpg. Thiếu biến này, ca song song bị bỏ qua. Kiểm trước và sau khi nâng
Alembic bằng dữ liệu giả, không dùng DB chia sẻ. Xác nhận hai cột nullable và
chỉ mục unique của 0183 biến mất khi hạ về 0182 và xuất hiện lại sau upgrade.

- Cùng tác giả và khóa UUID, hai kết nối thực sự chờ khóa, một ID, một bản ghi.
  Khi cùng đăng một nháp chỉ có một lần xuất bản và một sự kiện.
- Thay payload hoặc phát lại sau PATCH trả 409. Tác giả khác dùng cùng mã vẫn
  nhận ID riêng. Thiếu mã giữ cách tạo cũ. Mã sai định dạng trả 422.
- Playwright community-post-editor.spec.ts với mock local. Mất phản hồi lần đầu,
  thử lại cùng khóa. Khi 409 giữ phần đang nhập và liên kết xem nháp. Nếu lần
  đầu chưa ghi và lần sau thành công, PATCH theo ID, không kèm khóa. Cập nhật
  worker ở tab khác trong lúc tự lưu không làm mất nội dung mới.
- Khóa chỉ ở bộ nhớ phiên soạn hiện tại. Tải lại hoặc mở tab khác không dùng
  chung khóa. Không ghi khóa, fingerprint, nội dung bài hoặc token vào evidence.

### D146 · Kiểm mất phản hồi sau khi DB đã ghi

Ca thường trực trong community-post-editor.spec.ts dùng mock. Khi chạy tích hợp
với DB tạm đã nâng đến 0183, tạo tác giả giả và chuyên mục hợp lệ. Với mỗi chiều
rộng 390, 768 và 1440 px, mở context mới cho từng nhánh. Chuyển method, path,
JSON và Idempotency-Key của ghi nháp tới FastAPI TestClient dùng session DB tạm.
Chỉ ngắt kết nối đầu sau 201.

1. Giữ nội dung, bấm lưu. Kiểm 201 trả cùng ID, sửa thêm và đợi tự lưu. PATCH
   đúng ID trả 200, DB có phần bổ sung.
2. Sửa trước khi bấm lưu lại. Kiểm 409, nội dung mới còn ở trình soạn và DB giữ
   nội dung đầu. Không hiển thị thành công hoặc tự đăng.
3. Sau mỗi lượt, dùng session độc lập kiểm số bài của tác giả chỉ tăng một, đúng
   ID, trạng thái DRAFT và khóa. Chỉ lưu kết quả tổng hợp. Kết thúc trình duyệt
   và hủy cụm DB tạm. Không coi mock là kiểm tích hợp.

## D147–149 · Kiểm tra liên luồng trong lab

- Dùng bản Webpack riêng trên loopback, API giả và hồ sơ Chrome tạm. Để kiểm bản
  cài, chờ service worker sẵn sàng ở trang chủ. Dùng CDP phiên trang với
  PWA.install, PWA.changeAppUserSettings đặt displayMode standalone và
  PWA.launch đến đăng nhập. Chỉ tính nếu matchMedia xác nhận standalone. Kiểm
  chuyển đăng ký và quay về giữ next, ngắt phản hồi POST nháp đầu, so khóa và
  nội dung hai lần thử, tải lại /works khi offline rồi nối mạng. Gỡ bản thử
  trong finally. Chưa thay thế IME và safe area trên điện thoại.
- [Guide](../../../frontend/e2e/guide-theme.spec.ts) và
  [thanh toán](../../../frontend/e2e/payment-lifecycle.spec.ts) chạy tuần tự
  bằng Playwright desktop-chrome và mobile-chrome. Thử bài có thật và thiếu với
  chữ 200%, kiểm duy nhất một h1 và đường về theo scope. Kiểm cả return và
  cancel mang status PAID khi API còn pending, reload và callback đến sau. Tách
  ca @firebase-shim sang dev với AUTH_E2E_SHIM, không bật trong build phát hành.
- [Liên kết CMS](../../../backend/app/tests/test_cms_sanitizer.py) kiểm văn bản
  lồng, host sai, URL hợp lệ và tính ổn định qua hai lần xử lý. Đo xen kẽ cùng
  dữ liệu, đảo thứ tự cũ/mới sau mỗi cặp. Với webhook dùng callback đã xác nhận,
  kiểm số lần gọi xếp hàng giữ nguyên. Tách phép đo tuần tự khỏi bài thử khóa
  đồng thời PostgreSQL.

## D151–153 · Hướng dẫn và tài chính

- [Header](../../../frontend/e2e/guide-theme.spec.ts) dùng ba persona mock ở
  200%. Mở thông báo bằng Enter, đóng và kiểm focus, đổi giao diện, kiểm tên và
  vị trí nút cài.
- [Đơn và ví](../../../frontend/e2e/payment-lifecycle.spec.ts) dùng
  desktop-chrome và mobile-chrome với mock tách biệt. Chỉ so mã yêu cầu trong bộ
  nhớ. Chặn POST trước khi rời trình duyệt, đối chiếu lần thử lại và số tiền
  đổi. Kiểm riêng bank bị gỡ và bấm lặp trong
  [Vitest](../../../frontend/src/components/wallet/wallet-withdrawal-workspace.test.tsx).
  Kiểm 11 bút toán, trang cuối, hoàn phí, focus và rỗng.
- Đo hai GET bằng providerOrderId và ID trên cùng đơn mock tạo qua
  PaymentService, trước và sau một webhook. Đảo thứ tự phiên bản, loại 5 cặp
  khởi động, đo 100 cặp mỗi trạng thái và endpoint, xác nhận ID, status và số
  lần gọi enqueue.
- [Gia hạn](../../../frontend/e2e/membership-wallet.spec.ts) chọn ưu đãi, bỏ
  chọn và chọn lại. Trì hoãn rồi từ chối báo giá, không cho thanh toán bằng số
  tiền cũ. Bỏ ưu đãi để nhận báo giá khác.
  [Vitest](../../../frontend/src/components/membership/membership-workspace.test.tsx)
  kiểm số tiền sau thử lại. Không gửi giao dịch thật.

## D154 · M06

- [Rút tiền](../../../backend/app/tests/test_wallet_withdrawal_service.py) đóng
  phản hồi sau khi ghi, đọc bằng phiên khác rồi thử lại cùng mã. Đối chiếu khoản
  giữ và số lệnh chi.
- [Voucher](../../../backend/app/tests/test_promotion_checkout.py) thay hạn dùng
  giữa báo giá và mua, kiểm lỗi và không có bút toán. Kiểm ví bằng 11 dòng có
  REVERSAL và nạp chờ riêng. [Phương pháp và số mẫu](../evidence/phase-04.md).

## D155 · UI-020

- [Kiểm lịch sử hoa hồng](../../../frontend/e2e/affiliate-history.spec.ts) ngay
  trước và đúng 0 giờ đầu tháng theo giờ Việt Nam, lọc kết hợp và đối chiếu số
  tiền, trạng thái, số lượt tải.
  [Kiểm rỗng](../../../frontend/src/components/affiliate/affiliate-workspace.test.tsx)
  khi chưa phát sinh và khi bộ lọc không khớp.

## D156–157 · Media và manifest

- [Tải tệp](../../../backend/app/tests/test_media_service.py) đổi trạng thái
  bằng phiên khác trong lúc kho tệp trả dữ liệu. Kiểm tệp riêng, avatar, ảnh bài
  đăng và bìa.
  [Ảnh công khai](../../../backend/app/tests/test_public_media_delivery.py) kiểm
  thêm hai trạng thái scan. Tách URL nội bộ và URL nhà cung cấp đã phát hành.
- [CLI](../../../tests/image-report.test.mjs) kiểm digest trùng với kích thước
  giống và khác, tính lại digest manifest trước khi kiểm.

## D158 · UI-024

- [Điểm vào](../../../frontend/src/lib/auth/role-workspaces.test.ts) thử từng
  quyền đơn, ghép thêm community.moderate và đổi sang SUPER_ADMIN. Đối chiếu
  [menu](../../../frontend/src/components/layout/dashboard-navigation.test.tsx)
  và [đường dẫn](../../../frontend/src/components/layout/shells.test.tsx).
- Chrome desktop và mobile kiểm /workspace, /admin/attendance và menu phụ. Nhập
  trực tiếp URL ở phiên mới, kiểm thông báo từ chối và đích cuối sau redirect.
  Không dùng HTTP 200 để suy ra quyền. So với catalog của DB tạm và phân biệt
  quyền xuất hiện trong mã với grant đã cấp.

## D159–160 · HR và bản nháp

- [Dịch vụ nhân sự](../../../backend/app/tests/test_hr_service.py) dùng USER và
  MODERATOR có quyền đơn.
  [Trang quản trị](../../../frontend/src/components/auth/admin-route-access.test.tsx)
  kiểm SUPER_ADMIN, USER có và không có grant, MODERATOR. Kiểm mất vai trò trong
  lúc
  [làm mới phiên](../../../frontend/src/components/auth/dashboard-auth-guard.test.tsx).
- [Chrome](../../../frontend/e2e/attendance-role-preview.spec.ts) nhập URL trực
  tiếp, kiểm không phát truy vấn quản trị, kiểm liên kết cha, quay về workspace
  rồi vào chấm công cá nhân. Kiểm riêng bảng lương, danh sách nhân sự, phòng
  ban, nghỉ phép, tăng ca và chấm công trên fixture từng quyền.
- [Trình soạn thảo](../../../frontend/e2e/community-post-editor.spec.ts) bỏ phản
  hồi tạo nháp, bắt đầu rồi hủy ghép chữ tiếng Việt. Kiểm không có lần ghi chen
  giữa, thử lại đúng mã và nội dung.

## D161–163 · Cặp image, điều hướng và hồ sơ

- [Image report](../../../tests/image-report.test.mjs) kiểm hai manifest tự khớp
  nhưng khai kích thước khác cho blob chung.
- [Hoàn tất hồ sơ](../../../frontend/e2e/account-setup.spec.ts) giữ POST, nhấn
  Enter lần nữa, xác nhận trang đích chưa hiện, trả kết quả rồi đếm yêu cầu và
  lần chuyển trang.
- [Tài khoản](../../../frontend/e2e/account.spec.ts) kiểm tệp sai, hủy, lưu tên
  và ảnh, reload, thay persona. Xác nhận dữ liệu phiên trước biến mất. Dùng mock
  riêng từng ca.

## D164–167 · M04, M05, M07

- [Dashboard](../../../frontend/e2e/task-centered-dashboard.spec.ts) kiểm vai
  trò kết hợp tại SSR, mở CTA thẩm định và xác nhận thứ tự hồ sơ trễ, còn hạn và
  không hạn. [Lịch sử bằng](../../../frontend/e2e/certificate-versions.spec.ts)
  kiểm riêng đường dẫn từng phiên bản, thu hồi và 403.
- [Lời mời và đặt lại mật khẩu](../../../frontend/e2e/staff-invitation.spec.ts)
  kiểm lối quay lại sạch mã. Vitest kiểm lỗi Firebase, lỗi lời mời và email
  không tồn tại.
- [Khôi phục chuẩn bị](../../../frontend/e2e/dossier-preparation-recovery.spec.ts)
  quay lại từ danh sách, reload, offline, xung đột.
  [Tạo hồ sơ](../../../frontend/e2e/dossier-creation.spec.ts) reload bước cuối,
  đối chiếu số POST.
- [Thẩm định](../../../frontend/e2e/reviewer.spec.ts) mở rồi reload sau đổi
  trạng thái. Xác nhận đóng form và không ghi thêm khi bị từ chối.

## D168–169 · Bổ sung kiểm tra trước nghiệm thu

- [Dịch vụ thẩm định](../../../backend/app/tests/test_review_scoring.py) kiểm
  reviewer khác, mất vai trò và hủy sau khi lưu. Đọc lại từ phiên độc lập để xác
  nhận không ghi nhận hoàn thành khi bị hủy.
- [Trình duyệt](../../../frontend/e2e/reviewer.spec.ts) giữ phản hồi sau xác
  nhận rồi trả 403, 404 hoặc 409. Chỉ một lần gửi, không báo thành công.
  [Quản trị](../../../frontend/src/components/admin/review-lifecycle-panel.test.tsx)
  kiểm lý do từ chối, xác nhận không xung đột, không mở thu phí hay gửi quyết
  định thứ hai.
- Kiểm tra standalone phục vụ đúng /sw.js trước khi chạy luồng thu hồi. Phân
  biệt BFCache mô phỏng điều kiện tài liệu với staging C1.
  [E10](../evidence/phase-04.md).

### M12 · Xác minh byte của hai image đã xuất

Khi có bản sao chỉ đọc từ nguồn tin cậy, giữ nguyên manifest và các blob nén của
cả hai image. Trỏ BLOBS_SHA256 tới thư mục blobs/sha256 chung, tên tệp là 64 chữ
số hex. Dùng cùng đầu vào độc lập như --pair.

```sh
node infrastructure/scripts/check-image-report.mjs --pair-blobs "$BLOBS_SHA256" "$RUN_SHA" "$ARTIFACT_DIR" "$BACKEND_REF" "$BACKEND_MANIFEST" "$FRONTEND_REF" "$FRONTEND_MANIFEST"
```

Mã 0 kèm verifiedBlobs đếm digest duy nhất của config và layer được tham chiếu.
Nếu thiếu hoặc sai byte, cách ly bản xuất và lấy lại từ nguồn đã xác nhận. Không
dùng kết quả --pair để thay cho bước kiểm byte bị lỗi. Phép kiểm không giải nén,
không xác minh nguồn gốc hay nâng binding của lần quét. Không dùng thư mục đang
ghi.

## D175–177 · Kiểm hồi quy trước phát hành

- Kiểm frontend/.dockerignore qua
  [test cấu trúc](../../../tests/repository-structure.test.mjs). Kiểm nguồn
  input, digest của từng blob và Trivy trên cùng archive. Đối chiếu riêng tên
  gói, phiên bản và mã cảnh báo, không cộng trùng CVE thành hai lỗi.
- Dùng PostgreSQL tạm có migration head cho các ca đồng thời. Tách Anvil trống
  theo D106. Không trỏ biến opt-in tới DB hoặc mạng đang vận hành.
- [Đăng nhập](../../../frontend/e2e/login.spec.ts) kiểm khách nhận 401 và phiên
  thử đọc được thống kê hồ sơ, danh sách voucher. Luồng đăng nhập Firebase giả
  cần server dev với shim. Báo riêng kết quả build standalone, Webpack và thử
  nghiệm Turbopack. Không gộp các lượt chạy lại.

Khi kiểm bản standalone với mock cùng cổng đã gắn ở bước build, chạy
[login](../../../frontend/e2e/login.spec.ts) và
[vouchers](../../../frontend/e2e/vouchers.spec.ts) với bộ lọc
`via username|workspace reads|username login|dashboard rotates`. Không dùng bộ
lọc này để thay bộ dev đầy đủ. Kiểm cả hai theme, hai viewport, hộp thoại sau
reload và không lưu access token trong localStorage.

Ca đăng xuất cần xác nhận đồng thời trang chủ, không còn cookie cns\_ và GET
/api/v1/auth/me trả 401 trong cùng browser context. Ghi riêng mã HTTP và trạng
thái điều hướng nếu một trong hai chưa đạt.

Theo D180, xem hai bước song song trong báo cáo Playwright của
[kiểm tra đăng nhập](../../../frontend/e2e/auth-navigation.ts). POST đúng đường
dẫn cần trả 200 hoặc 204 khi đăng xuất. Kiểm riêng URL đích và chỉ một POST nhận
voucher kể cả sau reload. Không cộng thời gian hai bước hoặc dùng chúng làm độ
trễ máy chủ. Khi so với lượt dùng `--trace=off`, ghi rõ bundler, tải trước,
viewport và số ca bỏ qua.

Theo D181, khi kiểm
[cập nhật lúc tự lưu](../../../frontend/e2e/community-post-editor.spec.ts), xác
nhận tab soạn bài đã được /sw.js kiểm soát trước khi mở thư viện. Đổi worker
trong lúc POST còn chờ. Hai tab phải giữ timeOrigin, bản sửa phải vào đúng nháp
bằng PATCH và cache chỉ giữ trang offline. Mở đồng thời trong lần cài đầu là ca
khác.

D182 trong [PWA](../../../frontend/e2e/pwa-install.spec.ts) giữ phản hồi /works
trong khi cài worker ở tab khác. Điều hướng tiếp theo khi ngoại tuyến phải nhận
shell từ worker. Kiểm lại thư viện, controller hai tab và cache khi có mạng.
Trong [soạn bài](../../../frontend/e2e/community-post-editor.spec.ts), sau cập
nhật và tự lưu, thay danh tính fixture. Hai trường phải trống, tài khoản sau
dùng khóa tạo mới và PATCH vào ID mới.

D184 kiểm
[phiên công khai](../../../frontend/e2e/public-session-foundation.spec.ts) sau
cập nhật worker và đăng xuất ở hai tab. Khi offline, thử cả reload thư viện và
điều hướng tới hồ sơ. Sau khi nối mạng, hồ sơ dẫn tới đăng nhập, giữ đích hợp lệ
và GET me trả 401.

D185 lưu kết quả tạm của Playwright ngoài thư mục ứng dụng ở
`tests/test-results/frontend/<mode>/<project>`. Khi chẩn đoán lỗi dev, đối chiếu
trigger webpack-invalidated trong trace Next với thời điểm ghi tệp. Không đưa
trace thô vào Git. Kiểm workflow QA và Delivery thu đúng đường dẫn mới cùng báo
cáo HTML.

D186 dùng [test_core](../../../backend/app/tests/test_core.py) để so mã của
header, JSON và bản ghi ứng dụng khi 429, 500, 503. Kiểm mã trạng thái trong log
và loại dữ liệu giả ở đường dẫn, cookie, truy vấn và nội dung ngoại lệ. Không
ghi trace thô. Đối chiếu riêng hai mẫu Nginx và cấu hình hiệu lực khi INFRA-001
có export. Kiểm cả header, thông tin thử lại và mã yêu cầu ở từng lớp.

## D188–192 · Kiểm tra trước nghiệm thu

- Community trên desktop và mobile, mở tác giả trang 3 khi ảnh lỗi rồi Back.
  Kiểm bộ lọc và vị trí. Theo dõi khi PUT chậm, trả 503, thử lại, tải lại, bỏ
  theo dõi và tải lại lần nữa.
- Xuất bản từ nguồn lịch sử và hồ sơ hiện hành. Đối chiếu nguồn, hồ sơ và bằng
  qua truy vấn mới. Kiểm lịch sử yêu cầu bổ sung qua ba lượt thao tác.
- Tệp bị từ chối lúc xác nhận hoặc sau thời gian chờ không được gắn. Thay tệp
  đạt kiểm tra rồi nộp. Khi mạng bị ngắt chỉ thử lại tệp lỗi. Chạy riêng
  test_media_inspection.py để phát hiện phụ thuộc thứ tự đăng ký bảng.
- Tách thời gian POST khỏi tải workspace lạnh. Với bản sao PostgreSQL đã dừng,
  đối chiếu phiên bản, số hàng, checksum và cân đối sau phục hồi. Vẫn phải chạy
  kịch bản staging theo checklist. [Kết quả](../evidence/phase-04.md).

## D193 · Tương tác cộng đồng

- Mở danh sách lưu trống, sang bảng tin, bấm khi PUT đang chờ, trả 503 rồi thử
  lại. Back ngay, kiểm bài xuất hiện, tải lại, trả 503 cho DELETE, thử lại, tải
  lại và đối chiếu bảng tin.
- Với bình luận và trả lời, lần đầu mất kết nối, thử lại cùng mã, nhập nội dung
  mới và nhấn Enter khi đang gửi. Phản hồi thành công chỉ tăng bộ đếm một lần và
  giữ nháp mới. [E10](../evidence/phase-04.md).

## D194 · Bảng tin khách

- So hai build standalone cùng fixture 20 bài không ảnh và cùng viewport. Sau
  khi hiện bài đầu chờ 1,5 giây, cuộn tới các chỉ số 4, 9, 14, 19, 0, dừng 400
  ms mỗi lần. Đếm tài nguyên có tham số \_rsc và cộng transferSize trước click.
  Đo từ sự kiện click tiêu đề đầu tới URL đích, Back, kiểm thẻ đầu và lặp trong
  cùng ngữ cảnh. Tách LCP quan sát trước cuộn với thời gian chuyển URL. Kiểm
  thêm 3 trang có ảnh hỏng qua community-profile.spec.ts.
  [E10](../evidence/phase-04.md).

## D195–196 · Vòng đời PDF và phát media

- Chạy certificate-pdf-viewer.test.tsx khi đổi bằng, đóng trong lúc đọc byte và
  khi chờ mở tài liệu. Không tạo worker sau đóng, hủy tác vụ đang chạy, không
  lấy trang đầu từ kết quả đến muộn. Trong certificate-versions.spec.ts giữ
  fetch PDF chờ, về danh sách bằng liên kết nội bộ, yêu cầu một lần hủy và không
  khởi động lại. Kiểm riêng PDF thật của fixture, zoom, lịch sử và trạng thái
  thu hồi.
- Trên build standalone đối chiếu chunk PDF.js và HLS.js theo nội dung build với
  các request tại /works, /certificates và chi tiết. Trước phát không yêu cầu
  video, manifest hay audio. Trả 404 manifest, kiểm currentTime của video dự
  phòng rồi audio tăng, chuyển về video và kiểm audio đã tháo. Chạy riêng nhánh
  HLS gốc và mô phỏng không có HLS gốc. Cần kiểm thêm manifest hợp lệ, thiết bị
  và staging. [E10](../evidence/phase-04.md).

## D197 · HLS qua MediaSource và CSP

- Kiểm exact media-src tại frontend/src/security-headers.test.ts và
  tests/deployment-config.test.mjs. Không chỉ thị khác được cấp blob:. Kiểm cả
  hai mẫu bằng nginx -t và yêu cầu HTTPS với upstream giả, không mở cổng host.
- Buộc nhánh không có HLS gốc, cấp playlist VOD fMP4 hợp lệ từ clip canvas không
  tiếng, chặn nguồn dự phòng. Kiểm currentTime tăng, có đoạn m4s, không gọi clip
  dự phòng. Đổi sang audio rồi quay lại. Lặp với manifest 404 và nguồn dự phòng
  khả dụng. Kiểm riêng header trên bản build không can thiệp phản hồi HTML.
  [E10](../evidence/phase-04.md).

## D198–199 · Image và proxy

- Đối chiếu digest BuildKit, config và layer lưu từ Docker. Quét secret riêng
  với lỗ hổng. Kiểm phiên bản trong runtime, ngân sách kích thước và liveness
  không mạng. Lặp CI đúng SHA sạch và đối chiếu digest trước release.
- Kiểm cả hai mẫu Nginx bằng upstream giả. Vượt burst trên verify rồi chờ 1,1
  giây. Giữ 503 ứng dụng, giữ Retry-After của 429 ứng dụng, kiểm 429 proxy có mã
  khớp access log. So stdout/stderr với dấu hiệu giả của path, query, cookie và
  referrer. Không tạo tải trên VPS. [E10](../evidence/phase-04.md).

## D200 · Khôi phục logic

Khôi phục dump định dạng custom vào DB riêng với giao dịch đơn. So revision, số
bảng, checksum, số sự kiện và cân đối sổ cái qua model ở cả hai image. Sau đổi
image frontend kiểm /login, /works, /community và khả năng phát HLS, kể cả khi
HTTP 200. [E10](../evidence/phase-04.md).

## D201–202 · Phục hồi và mô phỏng gián đoạn

- QA-002 dùng dữ liệu tổng hợp. Đối chiếu ví, hồ sơ, phiên bản, bằng và giao
  dịch trước và sau restore qua image mới → cũ → mới. Tra theo số bằng, token và
  giao dịch. Chỉ trên bản sao dùng một lần, thay metadata phiên bản bằng bằng
  đối tượng rỗng và yêu cầu cả ba trả MISMATCH.
- QA-001 chạy `node --test tests/operational-readiness-regression.test.mjs` và
  `node infrastructure/scripts/run-operational-readiness-regressions.mjs --output <thư-mục-mới>`.
  Kiểm SHA-256 báo cáo với manifest. Đối chứng bỏ qua một ca phải thoát 1 ngay
  cả khi pytest trả 0. [Kết quả](../evidence/phase-04.md).

## D204 · Log Nginx

Chạy `node infrastructure/scripts/validate-edge-log.mjs` với stdin chỉ gồm các
dòng access log thv_edge tổng hợp. Kiểm mã thoát 0 và tổng rows, proxy429,
other429, serverErrors. Lỗi phải thoát 1, không in bản ghi. Kiểm riêng error log
khi upstream dừng. Không chuyển log VPS vào kho.

Hai mẫu dùng 5 r/s burst 10 ở /api/v1/verify/, 20 r/s burst 40 ở /api/ và xác
minh media, 20 r/s burst 20 ở /r/. Các nhánh sau dùng chung zone API theo IP.
Mẫu container có location riêng cho webhook thanh toán, cần phân biệt với mẫu
host khi đối chiếu cấu hình hiệu lực.

## D206–208 · Giám sát và hàng đợi

- Theo [runbook](../../runbooks/incident-response.md), thử 5xx đúng 2%, vượt
  ngưỡng, hai múi giờ, đầu và cuối cửa sổ, dữ liệu sai và khoảng trống. Kiểm API
  riêng.
- Redis cô lập, worker hai tiến trình, không chạy beat. Giả lập bước tạo bằng,
  thử chờ khi worker dừng, gửi trùng ID, lỗi một lần và lỗi liên tục. Đối chiếu
  riêng bằng, phiên bản, bản nháp riêng tư và audit sau retry với
  test_certificate_issuance.py.
- Kiểm đường dẫn runbook, người trực và tín hiệu hai hàng đợi. Khi được phép,
  đối chiếu thông báo thực với mô hình mở, đóng, mất mẫu và tái diễn.
  [E10](../evidence/phase-04.md).

## D209 · Chuyển hướng trước và sau khi gỡ

- Chạy test_public_media_delivery và test_public_media_service. Giữ 307 khi ổn
  định. Thử thay nguồn, loại tài nguyên, chiều rộng, chất lượng, URL hoặc trạng
  thái poster, mốc khung hình, thời lượng và poster lưu sẵn. Lượt cũ phải bị từ
  chối. Gọi mới dùng cấu hình vừa lưu.
- Thử hai phiên DB với Range. Kiểm riêng
  [URL ngoài ứng dụng](../engineering/MEDIA_STRATEGY.md) khi có kho staging và
  quyền truy cập.

## D211 · Tài liệu bổ sung

- dossier.spec.ts chạy desktop-chrome và mobile-chrome với mock-auth-server. Sau
  khi nhận ít nhất 16 KiB và ít hơn kích thước tệp mẫu, ngắt socket nhận. Kiểm
  chưa complete, chưa gắn tệp và chưa nộp. Thử lại dùng cùng sessionId. Kiểm số
  byte multipart lần thành công.
- Mất phản hồi complete sau khi máy chủ nhận. Khi thử lại, giữ QUARANTINED đến
  khi xác nhận thông báo và chưa gắn tệp. Chuyển ACTIVE, kiểm đúng một lần tải
  thành công, một lần complete, gắn và nộp. Phiên bản 2 còn khi tải lại.
- Pytest test_dossier_submission và test_dossier_evidence. Thay trạng thái tệp
  bằng phiên DB thứ hai sau gắn. Khi cách ly hoặc từ chối, không tạo bản mới,
  vẫn yêu cầu bổ sung. [E10](../evidence/phase-04.md).
