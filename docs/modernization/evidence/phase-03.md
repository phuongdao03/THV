# E08 · Design System 2.0.0 · APPROVED

13/12/2026 · modernization/thv-2.0 · HEAD
dba9011ae2c26cb147f25e7df9208209336b85b8 cộng working tree chưa commit. Không
xác nhận SHA production. [Phạm vi và quyết định](../DECISIONS.md) ·
[Thiết kế](../design/DESIGN_SYSTEM.md) · [Backlog](../TASKS.md).

## Bản duyệt D04 · 13/12/2026

Đối chiếu [E09](design-2.0.0.sha256) và [quyết định D04](../DECISIONS.md). Bản
hiện hành là D11 sau bổ sung bằng, đổi tên Hồ sơ và chỉnh font. Các kết quả phía
dưới được ghi theo từng lần kiểm tra. Chưa tái đo performance trên bản duyệt.
Chưa nghiệm thu chức năng thật chỉ bằng test dữ liệu mẫu.

## Mở local

Từ root với dependency đã chuẩn bị, khởi chạy Next development ở loopback. Nếu
máy chủ đánh giá vẫn đang chạy, dùng
[mở pilot](http://127.0.0.1:3276/ui-preview?pilot=home) trực tiếp. Khi cần khởi
động lại, dùng cổng trống và thay số cổng trong URL. Dùng môi trường development
sạch và không dùng thông tin production.

```powershell
$env:CI = "true"
$env:API_BASE_URL = "http://127.0.0.1:4273"
$env:APP_BASE_URL = "http://127.0.0.1:3276"
$env:NEXT_PUBLIC_RELEASE_MODE = "full"
npm --prefix frontend run dev -- --webpack --hostname 127.0.0.1 --port 3276
```

## D11 · Bản hiện hành

### Chữ tiếng Việt · THV2-DS-002

Chrome trên Windows dùng Newsreader cho tiêu đề trang chủ và tác phẩm, Segoe UI
Variable Text cho đoạn văn, menu, hồ sơ và số dư theo kiểm tra font đã render.
E2E 8/8 trên desktop và mobile mô phỏng. 10 màn hình × 11 độ rộng 320–1920 × 2
theme không tràn ngang hay chồng menu. Ảnh local tại
`.tmp/thv03/font-{home,detail,workspace,form,wallet}-{390,1440}.png`. Chưa xác
nhận font trên iOS, Android thật và zoom trình duyệt 200%.

### Bổ sung bằng xác lập và Hồ sơ

- [Gốm Bát Tràng](http://127.0.0.1:3276/ui-preview?pilot=detail&id=gom) có nút
  Xem bằng xác lập. Dùng HistoricalCertificatePresentation với mã mẫu, không
  phát hành, chia sẻ hoặc gửi mã mẫu để xác thực. Tra cứu riêng tại /verify.
  [Cổng gỗ](http://127.0.0.1:3276/ui-preview?pilot=detail&id=cong) chưa công bố
  bằng.
- [Hồ sơ của tôi](http://127.0.0.1:3276/ui-preview?pilot=workspace) giữ URL, đổi
  tên menu và liên kết trở về từ biểu mẫu, thẩm định.
- Vitest 32/32 gồm preview, public-work-detail và digital-certificate. Chrome
  E2E 6/6 trên desktop và mobile, gồm mở đúng bằng, Escape, trả focus, trường
  hợp chưa công bố và mở bản nháp rồi quay lại. ESLint phạm vi sửa và typecheck
  đạt. Ảnh local `.tmp/thv03/{work,certificate,dossiers}-{390,1440}.png`. Dialog
  không tràn ngang ở hai độ rộng. Không kiểm thử xác thực bằng thật trong đợt
  này.

### Đối chiếu giao diện trước khi bổ sung bằng

Để thử chức năng gốc, mở terminal khác tại frontend, chạy
`$env:E2E_MOCK_PORT = "4273"` rồi `node e2e/mock-auth-server.mjs`. Dùng phiên
thử nghiệm. Không kết nối API production. CI chỉ dùng trong terminal local để ẩn
huy hiệu Next.js che thanh điều hướng mobile.

[10 màn hình](../../../frontend/src/app/ui-preview/page.tsx) hiển thị pilot
riêng trong development. Thử tìm gom, mở Gốm Bát Tràng, phóng ảnh và nhấn
Escape. Ví, hồ sơ và hàng đợi dùng dữ liệu minh họa. Liên kết cuối trang mở chức
năng gốc. Không gửi bản nháp hoặc thay đổi quyền. Không áp dụng CSS thử nghiệm
lên /.

- Vitest 13/13, [Chrome E2E](../../../frontend/e2e/heritage-pilot.spec.ts) 4/4.
  Đối chiếu ba token sáng/tối với trang chủ, thử tìm kiếm, viewer và kiểm tra
  khách mở ví thật được đưa đến đăng nhập. ESLint phạm vi sửa và typecheck đạt.
- 10 màn hình × 11 độ rộng 320–1920 × 2 theme không phát hiện tràn ngang hay
  chồng menu. Axe color-contrast không báo lỗi trang chủ trong bốn ảnh local
  `.tmp/thv03/heritage-{390,1440}-{light,dark}.png`.
- Chưa chạy lại build production, benchmark, toàn bộ vai trò hay thiết bị thật.
  Không dùng số liệu các phiên bản bên dưới để duyệt hiệu năng D11.

## D10 · Lịch sử bản chuyển hướng về trang gốc

- Vitest 13/13, [Chrome E2E](../../../frontend/e2e/heritage-pilot.spec.ts) 4/4
  trên desktop và mobile. Kiểm tra hai theme, liên kết header, tìm kiếm tiếng
  Việt và chuyển hướng khách mở ví. TypeScript và ESLint phạm vi sửa đạt.
- 8 ảnh local trong
  `.tmp/thv03/current-{home,works}-{390,1440}-{light,dark}.png`. Không tràn
  ngang. Chưa kiểm tra giao dịch, ghi hồ sơ, toàn bộ vai trò hoặc đo lại hiệu
  năng. Bố cục D10 đã được thay thế theo D11. Các mục bên dưới chỉ lưu kết quả
  D09.

## D09 · Lịch sử mẫu đầu tiên trước khi đổi màu

## Ảnh đối chứng

Thư mục cục bộ từ root là `.tmp/thv03/`, được Git bỏ qua. Giữ ảnh local theo
AGENTS.md, không đưa dữ liệu nhạy cảm vào Git. Không chia sẻ trace hoặc ảnh gốc
chưa rà soát. A là ứng dụng trước thay đổi với mock, B là giao diện pilot.
Snapshot không dùng cùng nội dung, không phải pixel diff.

- `before/` và `ready/` chứa mỗi bên 44 PNG. Tên tệp theo mẫu
  `home-390-light.png`. Trang chủ ở 360, 390, 430, 768, 1024, 1280, 1440, 1920.
  Các màn hình works, detail, community, workspace, form, wallet, review ở 390
  và 1440. Cả hai theme, HTTP 200, không ghi nhận overflow ngang hoặc ảnh bị lỗi
  trong 88 mẫu.
- Bảng ảnh cạnh nhau tại `home-compare.jpg`, `home-small-compare.jpg`,
  `home-large-compare.jpg`, `works-compare.jpg`, `detail-compare.jpg`,
  `community-compare.jpg`, `workspace-compare.jpg`, `form-compare.jpg`,
  `wallet-compare.jpg` và `review-compare.jpg`. Cột theo thứ tự sáng A/B rồi tối
  A/B.
- `validated/` có ảnh profile 390/1440, dialog, lỗi tệp với tên đề cử dài và
  forced colors 320 cho hai theme. Không có baseline cùng tác giả cho profile.
  Ảnh forced colors là kiểm tra bổ sung, không chứng minh toàn bộ chế độ tương
  phản cao.
- Quan sát thủ công cho thấy ảnh đầu và tìm kiếm thay phần giới thiệu dài ở
  hero, khu vực việc cần làm thay dải số liệu, số dư tách dòng chờ. Đã rút gọn
  placeholder ở 320, tăng độ rõ nút disabled và bỏ liên kết tác giả tự trỏ.
  Trình duyệt có thể dùng tiếng Anh cho nút chọn tệp native.

## Đo hiệu năng trước và sau

Chrome headless, Playwright, cùng bản Next 16.4.3 development Webpack, loopback,
cấm HTTPS ngoài, không throttle. A là /, B là /ui-preview?pilot=home. Cold tạo
context mới, warm mở lại cùng URL. Đọc PerformanceObserver đến 3,2 giây sau
DOMContentLoaded. Click từ header tới đổi URL Khám phá sau hover. Mỗi ô n=1. Dữ
liệu gốc `.tmp/thv03/probe.jsonl`. Đo trước chỉnh chữ gợi ý, disabled và nhãn
profile cuối cùng. Không thay cho production build cùng chức năng.

| px   | Trang | LCP cold/warm ms | JS cold B | Ảnh cold B | Tổng shift cold | Phần vượt 50ms của long task cold/warm ms | Click warm ms |
| ---- | ----- | ---------------- | --------- | ---------- | --------------- | ----------------------------------------- | ------------- |
| 390  | A     | 14852 / 868      | 4512778   | 151812     | 0,02563         | 1487 / 710                                | 5751          |
| 390  | B     | 1168 / 400       | 4045744   | 27840      | 0               | 1152 / 739                                | 311           |
| 1440 | A     | 1884 / 1196      | 4512778   | 151812     | 0,00017         | 1414 / 599                                | 538           |
| 1440 | B     | 1484 / 532       | 4045744   | 68378      | 0,00451         | 778 / 791                                 | 272           |

A 390 cold bị chi phối bởi lần biên dịch đầu (TTFB 11744 ms). Click 5751 ms cũng
trùng lúc compile /works. B đã qua compile. Có tác vụ kiểm tra khác dùng cùng
máy. JS là transferSize của tài nguyên có .js trong URL, gồm development
runtime. Ảnh theo initiator img. Không cộng thành bundle production. Shift là
tổng không tính sự kiện có nhập gần đây, không phải CLS theo cửa sổ. Không báo
TBT, INP hoặc p75 từ các số này.

B tải ít byte hơn trong mẫu, nhưng chi phí long task warm tăng 29 ms ở 390 và
192 ms ở 1440. Shift desktop cao hơn. Chưa xác định nguyên nhân. THV2-AUD-003 và
THV2-PERF-001 phải lặp cùng điều kiện trên staging với tải tương đương, đo đến
khi nội dung dùng được và tách hydration trước khi duyệt hiệu năng. Không kết
luận đạt [budget](../engineering/PERFORMANCE_BUDGET.md) hay nhanh hơn
production.

### Đo lại sau khi loại chi phí compile đầu

Làm nóng route /, /works và hai route tương ứng trong preview trước khi đo.
Chrome 158, ba cặp cold/warm mỗi trang và viewport, đổi thứ tự A/B ở vòng thứ
hai, 24 quan sát trong `.tmp/thv03/pairs.jsonl`. Mỗi cặp có context riêng. Dùng
trung vị theo từng cột. A có mock API và B dùng dữ liệu cục bộ. Đang chạy pytest
trên cùng máy. Không so sánh tuyệt đối với Phase 01.

| px   | Mẫu | LCP cold/warm ms | TTFB cold/warm ms | JS cold B | Ảnh cold B | Tổng shift cold | Long task vượt 50 ms cold/warm | Click warm ms |
| ---- | --- | ---------------- | ----------------- | --------- | ---------- | --------------- | ------------------------------ | ------------- |
| 390  | A   | 804 / 496        | 120 / 103         | 4512444   | 151812     | 0               | 203 / 134                      | 972           |
| 390  | B   | 200 / 156        | 81 / 78           | 4045821   | 27840      | 0               | 160 / 128                      | 92            |
| 1440 | A   | 556 / 512        | 103 / 104         | 4512444   | 151812     | 0,00017         | 263 / 132                      | 313           |
| 1440 | B   | 244 / 160        | 79 / 84           | 4045821   | 68378      | 0,00451         | 212 / 155                      | 92            |

Trong phép đo lặp, mobile không còn tăng long task warm. Desktop vẫn tăng 23 ms
và tổng dịch chuyển tăng khoảng 0,00434. Thời gian click chỉ tới khi đổi URL,
không phải INP hay thời gian đến nội dung cuối. Mẫu vẫn nhỏ hơn luồng thật. Giữ
yêu cầu trace khi gắn dữ liệu tương đương, chưa phê duyệt bất kỳ regression nào.

## Kiểm tra và phần còn thiếu

- [Playwright](../../../frontend/e2e/heritage-pilot.spec.ts) đạt 3 kịch bản trên
  desktop và 3 trên mobile Chrome. Có thử bàn phím, dialog, query/Back, empty,
  tệp lỗi, lưu nháp, bookmark, profile, lọc và chi tiết ví. Kiểm tra bổ sung gồm
  Tab, hover, scroll, chuỗi dài và hai theme. Progress đọc tệp là trạng thái
  thật, chưa đo thời lượng với tệp lớn.
- Axe ở 390px, 9 màn hình × 2 theme, tag wcag2a, wcag2aa, wcag21aa, wcag22aa.
  Không ghi nhận violation, pageerror hay overflow trong 18 snapshot. Giới hạn ở
  trạng thái đã mở, không thay thế kiểm tra WCAG thủ công.
- Chưa thử iOS/Android thật, IME, trình đọc màn hình, đổi phiên, PWA nhiều tab,
  API nghiệp vụ, mạng di động hoặc triển khai. Không thay đổi quy trình xác
  thực, quyền, thanh toán, proof hoặc hợp đồng dữ liệu.

## Biên development và kiểm tra bổ sung

- Chuyển import vào nhánh development tại
  [page](../../../frontend/src/app/ui-preview/page.tsx). Bản build Webpack đầu
  cho thấy có asset pilot trong artifact dù trang bị chặn. Sau điều chỉnh, build
  lại tại frontend gốc, không thấy 4 tên ảnh trong static/media hoặc chuỗi
  fixture và key lưu bài trong static/chunks. Kiểm tra server standalone trên
  loopback cho HTML chứa NEXT_HTTP_ERROR_FALLBACK 404 và noindex, không có tiêu
  đề tác phẩm mẫu. Phản hồi stream HTTP 200, không coi đó là status HTTP 404.
  Không truy cập production.
- 198 tổ hợp gồm 9 màn hình × 2 theme × 11 độ rộng 320, 360, 390, 430, 768, 900,
  901, 1024, 1280, 1440, 1920. Đổi theme bằng control thật. Không có overflow
  ngang trang, tràn nav, header chồng nav hay heading tràn ngang theo phép đo
  hình học. Kết quả trong `.tmp/thv03/viewport.jsonl`.
- Tương phản tính theo luminance sRGB cho foreground/canvas light và dark lần
  lượt đạt 10,14 và 15,62 cho text, 5,42 và 10,41 cho muted, 4,76 và 8,56 cho
  brand, 5,64 và 13,88 cho focus. On-accent/ accent đạt 6,02 và 7,44. Đây là
  phép tính theo token, không đại diện mọi nền.
- Bộ test gốc có 10 test root và 1.277 test frontend qua khi chạy giới hạn 3
  worker sau một lượt timeout. Thêm
  [3 test biên preview](../../../frontend/src/app/ui-preview/page.test.tsx) chạy
  riêng sau đổi guard. Format, lint, typecheck và production build Webpack qua.
  Lượt E2E và ảnh dùng bản cô lập trước khi đổi cách viết guard tương đương ở
  development.
- Trạng thái backend xem [tiến độ](../PROGRESS.md). Không thêm dependency. Lệnh
  backend cần bổ sung thư mục có sẵn backend/.venv/thv-regression vào PYTHONPATH
  vì Python mặc định thiếu openpyxl.
