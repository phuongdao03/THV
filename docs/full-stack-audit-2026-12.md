# Kiểm toán THV ngày 03/12/2026

## Tóm tắt

Kiểm toán dựa trên checkout cục bộ `cb31526c`. Remote cục bộ vẫn dùng tên
`phuongdao03/TMI_blockchain_project`. GitHub xác nhận workflow Delivery của
`phuongdao03/THV` chạy đúng commit này. Revision production chưa được xác minh.
Kiểm tra production giới hạn ở các yêu cầu HEAD và một lượt tải trang chủ công
khai.

Đợt này giảm 935.743 byte ảnh PNG nguồn, thêm `noindex, nofollow` cho nhóm trang
dashboard, và chuyển dữ liệu tạm của các cổng kiểm thử ra khỏi thư mục gốc và
thư mục tài liệu. Chưa đủ bằng chứng để ký duyệt production. Chi tiết kiểm thử
E2E và các số liệu vận hành còn thiếu được ghi bên dưới.

## Kết quả kiểm tra bổ sung

Lượt desktop đầy đủ đã chạy 152 ca. Có 142 ca qua, 9 ca bỏ qua theo cấu hình
suite và 1 ca lỗi vì nút Next dev che điều hướng trong server khởi động bên
ngoài Playwright. Ca đó qua khi chạy riêng với chế độ CI trên cả Chrome desktop
và mobile.

- **Foundry và document-proof.** Foundry 1.7.1 với Solidity 0.8.30 qua 38 bài,
  gồm fuzz và invariant. Sau khi khởi động Docker Desktop, document-proof gate
  qua cả 9 nhóm với API giả lập local và container Foundry theo cấu hình repo.
- **E2E tập trung.** Bốn ca desktop cho Google onboarding, trang tài khoản và
  trang quản trị người dùng đều qua khi chạy với mock server riêng. Ca public
  preview cũng qua.
- **Fixture E2E.** Các ca thanh toán, lỗi nghiệp vụ và lời mời dùng
  `E2E_MOCK_PORT` thay cho địa chỉ gắn cứng. Hai ca OAuth và hồ sơ cộng đồng làm
  nóng route đích trước khi kiểm tra điều hướng trên Next dev. Ca CMS đóng
  preview trước khi mở link trong phiên khách riêng. Giữ các assertion đăng
  nhập, phân quyền và trạng thái public. Lượt hồi quy desktop qua 13 ca trước
  khi ổn định thêm CMS. Sau thay đổi cuối, 10 ca OAuth, CMS và hồ sơ cộng đồng
  qua trên Chrome desktop và mobile. TypeScript và ESLint qua với một cảnh báo
  biến không dùng từ mock server có sẵn.
- **Điều hướng E2E.** Server do Playwright khởi động dùng chế độ CI của Next để
  nút dev không che link Trang chủ ở cuối màn hình nhỏ. Ca tái hiện đã qua trên
  Chrome desktop và mobile với cùng chế độ.
- **Lượt mobile đầy đủ.** Chưa đạt. Các lượt diện rộng đã gặp timeout khi điều
  hướng và cảnh báo preload CSS do Next dev phát ra. Lượt cuối chạy trên bản sao
  riêng vẫn tái hiện timeout onboarding. Đã dừng lượt song song để dành tài
  nguyên cho lượt desktop.
- **Dung lượng truyền ảnh.** Với Sharp và WebP chất lượng 75, các biến thể tại
  64, 96, 128, 256, 384 và 640 px của cả hai ảnh khớp từng byte trước và sau.
  Mức giảm 25,07% thuộc tệp PNG nguồn. Mẫu HEAD production độc lập trả HTTP 200,
  TTFB 1.002 ms và `Cache-Control: private, no-cache, no-store`. Đây là một quan
  sát tại thời điểm kiểm tra. Một lượt Chrome desktop ẩn danh ở 1038 × 743 px
  trả HTTP 200 qua HTTP/2, TTFB 838 ms, LCP 1.576 ms và CLS 0,0787. Phần tử LCP
  là logo trong hero, qua đường dẫn ảnh tối ưu của Next. Chưa có p95, Core Web
  Vitals p75 từ người dùng thật hoặc cặp số đo trước/sau.
- **Header bảo mật.** HEAD production vẫn trả hai giá trị giống nhau cho HSTS,
  X-Content-Type-Options và Referrer-Policy. Trong mô hình Nginx 1.29.4 cục bộ,
  `proxy_hide_header` cho ba field ở lớp proxy giao diện đưa mỗi field từ hai
  xuống một. Giá trị CSP và Cache-Control của fixture giữ nguyên. Cần đối chiếu
  cấu hình thực tế trên staging và duyệt bản sửa trước khi đổi production.
  [Tài liệu Nginx](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_hide_header)
- **Vị trí staging.** Tệp cấu hình mẫu dùng `staging.example.com`. Delivery của
  commit đang kiểm toán bỏ qua job deploy staging. Chưa tìm thấy URL và phiên
  kiểm thử đã cấp quyền để xác nhận các luồng cần tài khoản thật.
  [GitHub Delivery](https://github.com/phuongdao03/THV/actions/runs/47010985977)

## Kiến trúc và phạm vi

| Lớp            | Kiểm tra từ checkout                                                                                                                                                                                                                                |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend       | Next.js 16.4.3 App Router, React 19.2.8, TypeScript 5.9.3, Tailwind CSS 4.3.3, TanStack Query 5.101.4. Lockfile ghi Firebase 12.17.1, Wagmi 2.15.0, Viem 2.38.5, PDF.js 6.4.299, Leaflet 1.9.4 và HLS.js 1.6.13.                                    |
| Backend        | FastAPI 0.139.2, SQLAlchemy 2.0.51, asyncpg 0.31.0, Celery 5.6.3, Redis client 8.0.1. `app/main.py` đăng ký router. Router xác thực đầu vào và gọi domain service. Domain service sở hữu transaction.                                               |
| Dữ liệu và job | Compose local dùng PostgreSQL 17.6 và Redis 8.4.0. Cấu hình phát hành dùng image Redis 8.4.0 và kết nối PostgreSQL ngoài Compose. Celery dùng Redis làm broker và result backend. Kiểm tra retry và job bền vững cần đối chiếu theo từng nghiệp vụ. |
| Blockchain     | Solidity 0.8.30 theo `foundry.toml` và Foundry 1.7.1 theo Compose. `THVProofRegistry.sol` giữ lớp bằng chứng. Tài liệu và PII thuộc lớp lưu trữ ứng dụng.                                                                                           |
| Phát hành      | Dockerfile nhiều stage, Nginx, Delivery, Contract Release và Rollback workflows. Cấu hình production thực tế cần đối chiếu với manifest và revision đã phát hành.                                                                                   |

Checkout có 110 tệp page, 9 layout, 3 loading boundary và chưa có tệp
`error.tsx` hoặc `global-error.tsx` trong App Router. Cần kiểm tra phục hồi sau
lỗi render trước khi quyết định thêm boundary. Luồng kiểm tra gồm public shell,
nhóm auth và dashboard, router public và private, cache danh mục, middleware bảo
mật, API media và thanh toán, cấu hình worker, contract và delivery workflow.
Bằng chứng kiểm tra quyền, upload, review, thanh toán và blockchain cần được
hoàn tất trên staging với dữ liệu giả lập.

## So sánh hiệu năng

| Chỉ số                                                                   |                Trước |                  Sau | Cải thiện | Trạng thái |
| ------------------------------------------------------------------------ | -------------------: | -------------------: | --------: | ---------- |
| PNG logo nguồn                                                           |          2.053.826 B |          1.217.946 B |    40,70% | Xác nhận   |
| PNG wordmark nguồn                                                       |          1.679.183 B |          1.579.320 B |     5,95% | Xác nhận   |
| Tổng hai PNG                                                             |          3.733.009 B |          2.797.266 B |    25,07% | Xác nhận   |
| Lighthouse, LCP, INP, CLS, TTFB, JavaScript trên dây                     |  Chưa đo cặp so sánh |  Chưa đo cặp so sánh |         — | Not Tested |
| API p95, cache hit rate, PostgreSQL query plans, CPU/RAM và độ trễ queue | Chưa có mẫu vận hành | Chưa có mẫu vận hành |         — | Not Tested |

Đo kích thước tệp trước và sau trong cùng checkout. So sánh byte pixel đã giải
mã bằng Sharp và từng chunk PNG ngoài IDAT. Cả hai ảnh khớp tuyệt đối. Next
Image có thể trả biến thể đã resize hoặc đổi định dạng nên số byte trên bảng là
kích thước tệp nguồn. Chrome hiển thị logo và trang chủ không tràn ngang ở 320,
375, 390, 768, 1024, 1440 và 1920 px trong bản build local. Chrome DevTools
không ghi nhận lỗi console ở 1038 px. Edge tải trang chủ và logo ở 390 px, không
tràn ngang. Firefox và WebKit thiếu executable Playwright trên máy này.

Một mẫu lab sau thay đổi trên Chrome ở 390 px, với API local không khả dụng, ghi
LCP 1.176 ms, CLS 0,040 và TTFB 53 ms. Axe không báo vi phạm với bộ tag đã chọn.
Lần nhấn Tab đầu có chỉ báo focus. Mẫu trang chủ này chưa đủ để so hiệu năng
trước/sau hoặc kết luận tuân thủ. Safari/iOS, field p75, cold/warm cache và mạng
chậm vẫn cần kiểm tra. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## Phát hiện và khắc phục

Checklist tham chiếu [OWASP Top 10](https://owasp.org/projects/top-ten),
[API Security Top 10](https://owasp.org/projects/api-security-project) và
[ASVS 5.0](https://asvs.owasp.org/). Kết quả dưới đây giới hạn ở các đường dẫn
và môi trường đã kiểm tra.

| ID      | Mức | Trạng thái                                      | Bằng chứng, nguyên nhân và xử lý                                                                                                                                                                                                                                                                                                                                |
| ------- | --- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SEC-01  | P2  | Confirmed · Pending Approval                    | Một HEAD trang chủ trả HTTP 200 và lặp HSTS, X-Content-Type-Options, Referrer-Policy. Next và template Nginx đều khai báo các header này. Chưa xác minh cấu hình proxy đang hoạt động. Đối chiếu active header trên staging, chọn tầng sở hữu từng header, rồi chạy lại Google auth, PDF cùng origin, wallet và geolocation trước khi xin duyệt đổi production. |
| SEC-02  | P1  | Not Tested                                      | Chưa xác minh MFA và session lifecycle qua identity provider thật, ma trận quyền liên tài khoản, webhook và đối soát thanh toán, hoặc tính nhất quán on-chain/off-chain trên staging. Các kiểm soát source và test chọn lọc chưa đủ để khép hạng mục này.                                                                                                       |
| SEC-03  | P1  | Mitigated ở baseline · Not Tested cho candidate | CI của commit gốc qua dependency audit, Gitleaks và kiểm tra image. Auto-review chặn npm audit tại máy này vì danh mục dependency có thể tiết lộ metadata dự án tới npm Registry. Cần bằng chứng CI của candidate khi được phép phát hành.                                                                                                                      |
| REL-01  | P1  | Confirmed · Fixed                               | Gate kiểm chứng tài liệu tạo SQLite tạm dưới repo. Khi chạy đồng thời, bài kiểm tra vệ sinh repo thất bại vì thư mục xuất hiện ở root. Gate dùng thư mục tạm hệ điều hành và giữ vòng đời dọn dẹp hiện có.                                                                                                                                                      |
| REL-02  | P1  | Confirmed · Fixed                               | Năm spec E2E ghi screenshot hoặc JSON vào tài liệu theo đường dẫn cố định. Chuyển sang `testInfo.outputPath`, bỏ ảnh trùng trong applicant spec và tạo vùng kết quả riêng theo profile và browser.                                                                                                                                                              |
| REL-03  | P2  | Potential                                       | Cấu hình Redis dùng chung với Celery, public cache và các consumer khác. Compose cấu hình AOF. Chưa có số liệu bộ nhớ, eviction, backlog hay phục hồi AOF để đánh giá tác động. Đo trên staging trước khi thay policy để tránh mất job.                                                                                                                         |
| SEO-01  | P2  | Confirmed · Fixed                               | `/account` trả 200 với phiên E2E nhưng thiếu robots metadata. Layout dashboard kế thừa chỉ thị `noindex, nofollow` cho các route nội bộ. Kiểm thử E2E account có assertion metadata.                                                                                                                                                                            |
| PERF-01 | P3  | Fixed                                           | PNG nguồn có dữ liệu ảnh nén lớn. Nén lại lossless giữ URL, định dạng, kích thước và metadata. Bằng chứng tệp và Chrome ở bảng hiệu năng.                                                                                                                                                                                                                       |

Các phát hiện nhạy cảm nếu được xác nhận cần đi qua kênh GitHub Security
Advisory riêng theo [SECURITY.md](../SECURITY.md).

Các tệp triển khai gồm layout dashboard và `account.spec.ts` cho metadata,
`playwright.config.ts` cùng các spec applicant, dossier promotion, public
verification, role audit và screenshot corrections cho đầu ra E2E, script
`run-document-proof-production-gate.mjs` cho dữ liệu tạm, và hai PNG trong
`frontend/public/assets/brand/`. Thay đổi đầu ra Playwright có thể ảnh hưởng các
quy trình từng lấy file trực tiếp từ thư mục bằng chứng lịch sử.

## Chính sách cache quan sát được

| Dữ liệu                          | Lớp, key và phạm vi                                                                                             | TTL, invalidation và fallback                                                                                                                        |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bundle và ảnh                    | Browser, Nginx và Next Image. URL bundle có content hash. PNG thương hiệu giữ đường dẫn hiện tại.               | Build mới phát hành bundle theo hash. Đo biến thể ảnh và chính sách proxy thực tế trước khi thay TTL.                                                |
| HTML trang chủ                   | Next và browser.                                                                                                | HEAD production trả `private, no-cache, no-store, max-age=0, must-revalidate`. Chưa đo CDN HIT/MISS.                                                 |
| Sitemap public                   | Cache HTTP trung gian theo URL XML. API đọc bằng `no-store`.                                                    | `s-maxage=300`, `stale-while-revalidate=60` trong `xmlResponse`.                                                                                     |
| Danh mục public                  | Redis cache-aside. Namespace `public:v1:g{generation}`, phân theo bộ lọc công khai, slug hoặc taxonomy.         | 60 giây mặc định. Sự kiện liên quan tăng generation. Lua kiểm tra generation trước khi ghi. Redis lỗi thì đọc nguồn dữ liệu qua service.             |
| Hồ sơ, thông báo, phiên          | TanStack Query trong các workspace theo key và scope của từng hook.                                             | Các ví dụ hồ sơ và dashboard dùng stale time 20–30 giây. Logout gọi `queryClient.clear()`. Cần kiểm thử đổi tài khoản và thu hồi quyền trên staging. |
| Tài liệu riêng, số dư, giao dịch | Kiểm soát tại API và policy theo tài nguyên. Các endpoint đã kiểm tra dùng `no-store` hoặc `private, no-store`. | Wallet frontend dùng stale time 0 trong các workspace chính. Không mở rộng shared cache cho dữ liệu này.                                             |

## Vận hành và quan sát

Middleware API ghi request ID, mẫu route và thời gian xử lý. Cache danh mục ghi
hit, miss, lỗi và thời gian xử lý trong telemetry. Endpoint vận hành nội bộ có
số tuổi của job cũ nhất. Alert policy có ngưỡng backlog Celery và durable job.
Kiểm tra cấu hình và kịch bản lỗi giả lập đã qua. Các số liệu trên production và
khả năng phục hồi backup cần lấy từ giám sát và diễn tập được cấp quyền.
[Chính sách cảnh báo](../infrastructure/monitoring/alert-policies.yaml)
[Runbook backup và phục hồi](runbooks/backup-and-restore.md)

## Phát hành và rollback

Nhóm thay đổi không yêu cầu thêm biến môi trường hoặc migration. Cần hoàn thành
quality gates, xác nhận image SHA và bản sao lưu, và thực hiện smoke staging
theo [runbook triển khai](runbooks/deployment-and-rollback.md). Sau một lần phát
hành được duyệt, kiểm tra lại logo, metadata route nội bộ, luồng public, login
và xác thực chứng nhận. Nếu tệp ảnh bị giữ trong lớp tối ưu ảnh, kiểm tra phiên
bản cache theo quy trình của hệ thống đang vận hành. Rollback bằng image SHA
trước đó theo runbook.

### Kế hoạch cần duyệt cho header production

Đối chiếu header từ Next, API và từng proxy đang hoạt động trên staging. Dùng
diff cấu hình riêng để thống nhất tầng sở hữu HSTS và giữ các policy theo route.
Kiểm tra header lặp, mở PDF cùng origin, Google login, wallet và quyền
geolocation trước khi xét duyệt. Nếu smoke thất bại, khôi phục cấu hình proxy
trước đó qua quy trình trong runbook và xác minh lại header trực tiếp.

## Kết quả kiểm tra

`gate:document-proof` qua 8/9 nhóm với app và API giả lập local, gồm migrations
trên fixture, media, phân quyền, xác thực E2E và kiểm tra registry phía backend.
Nhóm Foundry thất bại khi kết nối Docker Engine. Kiểm tra chỉ đọc ngoài sandbox
xác nhận engine chưa khả dụng. Bản ghi JSON và SHA-256 khớp nhau.

Toàn bộ 389 tệp kiểm thử backend chạy qua sáu tiến trình pytest với thư mục tạm
riêng. Kết quả **1.476 bài qua, 3 bài bỏ qua, 0 lỗi**. Openpyxl 3.1.5 được bổ
sung vào thư mục runtime cục bộ để hoàn tất thu thập test.

Lượt Delivery của commit gốc qua frontend, backend, E2E, dependency audit,
secret scan, kiểm tra image, contract và document-proof gate. Job deploy staging
và production bị bỏ qua ở lượt đó. Bảng sau ghi kiểm tra cục bộ. Máy Windows
dùng Node 24.18.0, npm 11.16.0 và Python 3.12.8. Image backend dùng Python
3.12.13.
[GitHub Delivery cho cb31526c](https://github.com/phuongdao03/THV/actions/runs/47010985977)

| Lệnh hoặc ca kiểm tra                                                         | Kết quả                                                                                                                                                                                                                                              |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run format:check`, `npm run lint`                                        | PASS. ESLint còn một cảnh báo biến không dùng trong mock server E2E.                                                                                                                                                                                 |
| `node --test tests/*.test.mjs`                                                | PASS 55 bài. Kiểm tra vệ sinh repo cũng qua trong lúc gate dùng thư mục tạm hệ điều hành.                                                                                                                                                            |
| Vitest với `--maxWorkers=4`                                                   | PASS 1.267 bài. Nhóm brand mark, shell và trang chủ có 38 bài qua khi chạy riêng.                                                                                                                                                                    |
| `npm run typecheck`, `npm --prefix frontend run build`                        | PASS. TypeScript và mypy qua. Next.js build prerender 99 trang.                                                                                                                                                                                      |
| Pytest chọn lọc cho cache public, phân quyền, durable job và parser nhập liệu | PASS 32 bài.                                                                                                                                                                                                                                         |
| `npm test` với concurrency mặc định                                           | FAIL. Baseline frontend qua 1.267 bài. Backend ban đầu thiếu openpyxl. Sau khi cung cấp openpyxl 3.1.5 ở thư mục runtime local, một lượt chạy song song có 6 lỗi frontend ở membership, notification và review.                                      |
| `npm run test:e2e`                                                            | FAIL và dừng lượt đầy đủ sau các lỗi Google onboarding và timeout trên admin. Lượt desktop chọn lọc qua 5/6. Ca account qua assertion metadata mới rồi lỗi ở tab tổ chức. Screenshot public verification xuất hiện trong thư mục kết quả Playwright. |
| Foundry, Gitleaks, Trivy, khởi động Compose                                   | Not Tested. Docker Engine không chạy và máy không có `forge` độc lập.                                                                                                                                                                                |
| `npm audit --omit=dev`                                                        | Bị auto-review từ chối vì gửi danh mục dependency tới npm Registry.                                                                                                                                                                                  |

Trong lượt gate đầu tiên, spec cũ ghi đè
`docs/ux-evidence-2026-10-27/share-recovery-desktop-chrome.png`, một ảnh có thay
đổi từ trước. Không tìm thấy bản sao của phiên bản chưa commit trước lần ghi đè.
Các lần chạy sau ghi vào thư mục kết quả riêng.

## Thứ tự công việc còn lại

- **P0** — Chưa xác nhận phát hiện P0 trong phạm vi quan sát. Hoàn thành các
  cổng phê duyệt trước khi tuyên bố sẵn sàng production.
- **P1** — Chạy lại E2E với môi trường ổn định. Xác minh MFA, quyền liên tài
  khoản, media, thanh toán, worker và contract trên staging. Thu bằng chứng
  Gitleaks, advisory scan và image scan từ CI được cấp quyền.
- **P2** — Thu Core Web Vitals p75, API p95, cold/warm traces, Redis hit/miss và
  số liệu Neon. Dùng query plan đọc an toàn để quyết định index hoặc pool
  tuning. Đối chiếu header của proxy với ứng dụng trước khi xin duyệt thay đổi
  production.
- **P3** — Dùng route bundle analyzer cho Firebase, wallet, PDF, bản đồ, video.
  Xác minh cảnh báo LCP logo và họa tiết trên trang chứng nhận bằng trace rồi đo
  biến thể ảnh trên dây trước khi đổi định dạng hoặc preload.
