# Sổ bằng chứng

Chỉ lưu kết quả tổng hợp và tham chiếu đã kiểm tra. Số liệu chính nằm trong tài
liệu nguồn dưới đây. Bản ghi đo không đồng nghĩa với nghiệm thu thay đổi.

## Hồ sơ Phase 01 · 2026-12-12

| ID  | Phạm vi và kết quả                                                                                                                               | Nguồn và giới hạn                                                                                                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E01 | So sánh công khai THV và FANOS trên Chrome. Quan sát typography, IA, điều hướng và truyền tải                                                    | [Benchmark](../audit/PRODUCT_BENCHMARK.md). Không suy đoán backend FANOS                                                                                                          |
| E02 | 12 lượt trang chủ, 2 site × 3 viewport × cold/warm. P01 thời gian, P02 byte và CSS                                                               | [Báo cáo hiệu năng](../audit/PERFORMANCE_AUDIT.md). n=1 mỗi điều kiện. Tổng long task vượt 50 ms khác TBT. Tổng dịch chuyển chỉ là proxy CLS                                      |
| E03 | P03 có 8 snapshot THV trên /, /works, /community, /verify tại 390 và 1440 px. Không tràn ngang, axe không báo lỗi theo tag đã chọn trong các mẫu | [Phương pháp và kết quả](../audit/PERFORMANCE_AUDIT.md). Không kết luận WCAG toàn sản phẩm, chưa có field p75                                                                     |
| E04 | [Danh mục URL](../audit/ROUTE_INVENTORY.md) và [ma trận](../quality/ROLE_TEST_MATRIX.md) đối chiếu cùng 110 page                                 | Phân tích tĩnh. Chưa xác nhận quyền API, scope, assignment hoặc phân quyền thực tế                                                                                                |
| E05 | Có ảnh chụp cục bộ trong phiên đo. Không có ảnh đã duyệt để lưu vào Git                                                                          | Chỉ mục cục bộ ngoài Git, nếu còn trên máy đo, tại .tmp/phase01-thv/ với tên host và chiều rộng 390, 768 hoặc 1440. Trạng thái khử thông tin CHƯA XÁC MINH. Không chia sẻ ảnh gốc |
| E06 | [Source và manifest](../engineering/TECHNICAL_ARCHITECTURE.md), [an toàn](../audit/SECURITY_AUDIT.md), [VPS](../audit/VPS_AUDIT.md)              | Source main cộng thay đổi local. Không xác nhận SHA production, khả năng khôi phục hay kết quả security test                                                                      |

## Đối chiếu phát hiện với backlog

Mã đầy đủ tra trong [TASKS](../TASKS.md). Đây là phân công kiểm chứng và xử lý,
không xác nhận lỗi đang tồn tại.

| Bằng chứng | Task                                                 | Nội dung cần đóng                      |
| ---------- | ---------------------------------------------------- | -------------------------------------- |
| U01        | THV2-UI-001                                          | Ưu tiên hành động hero                 |
| U02        | THV2-UI-002                                          | Filter, URL, Back và focus             |
| U03        | THV2-UI-005, THV2-UI-006, THV2-UI-007, THV2-PERF-002 | Feed, chỉnh sửa, tương tác và prefetch |
| U04        | THV2-DS-001, THV2-DS-002, THV2-DS-003, THV2-PERF-003 | Token, variant, mẫu và CSS             |
| U05        | THV2-UI-009, THV2-UI-010, THV2-UI-011                | Phiên, invitation và hồ sơ             |
| U06        | THV2-UI-013, THV2-UI-014, THV2-UI-015                | Draft, tệp bổ sung và chứng nhận       |
| U07        | THV2-UI-016, THV2-UI-017, THV2-UI-018                | Kết quả, rút tiền và lịch sử           |
| U08        | THV2-UI-021, THV2-UI-023, THV2-UI-024, THV2-QA-001   | Hàng đợi, HR và grant                  |
| U09        | THV2-UI-022                                          | Tách bản nguồn khỏi bản công khai      |
| U10        | THV2-UI-008, THV2-MOB-001, THV2-MOB-002              | Chat, inset và PWA                     |
| U11        | THV2-UI-003, THV2-UI-004                             | Tra cứu và nội dung hướng dẫn          |
| U12        | THV2-UI-012, THV2-UI-019, THV2-UI-020                | Workspace, hội viên, affiliate         |
| S1         | THV2-SEC-001                                         | Phiên và CSRF                          |
| S2         | THV2-SEC-001, THV2-QA-001                            | Scope tài nguyên và ma trận grant      |
| S3         | THV2-SEC-005                                         | HTML và sort                           |
| S4         | THV2-MEDIA-001, THV2-SEC-002                         | Quyền media và thu hồi                 |
| S5         | THV2-SEC-003                                         | Idempotency và ledger                  |
| S6         | THV2-SEC-004                                         | Proof và trạng thái revoked            |
| S7         | THV2-SEC-006, THV2-SEC-007                           | Dependency, secret, log và giới hạn    |
| S8         | THV2-INFRA-002, THV2-QA-002                          | Retry, job và restore                  |
| C1         | THV2-SEC-002, THV2-CACHE-001                         | Đổi quyền, generation và lock          |
| P01        | THV2-AUD-003, THV2-PERF-001                          | Lặp lab, trace, field nếu có           |
| P02        | THV2-PERF-003, THV2-MEDIA-002, THV2-MEDIA-003        | CSS, byte ảnh, player và font          |
| P03        | THV2-PERF-002, THV2-API-001, THV2-DB-001             | Request, query, pool và trang sâu      |
| D03        | THV2-AUD-001, THV2-AUD-002                           | Nguồn và runtime                       |
| D05        | THV2-INFRA-001, THV2-INFRA-003                       | Đo hạ tầng và cảnh báo                 |
| D06        | THV2-QA-003                                          | Review tất cả cổng trước phát hành     |

## E07 · Phase 02 · 2026-12-13

Phạm vi kiểm tra tài liệu gồm file, liên kết cục bộ, mã task và dependency, tiêu
chí từng mốc, đối chiếu phát hiện, ma trận URL và trạng thái Git. Kết quả tại
[tiến độ](../PROGRESS.md). Không chạy lại benchmark hoặc kiểm thử nghiệp vụ.

## Bổ sung chứng cứ

Ghi ID, ngày, task, nguồn, SHA, digest nếu biết, thiết bị hoặc fixture giả, điều
kiện, lệnh hoặc phương pháp, expected, actual, verdict, giới hạn và người
review. Khi cần ảnh, dùng dữ liệu giả, loại bỏ định danh, nội dung riêng, token,
địa chỉ và metadata. Kiểm tra thủ công trước khi dẫn tới artifact được phép,
không dùng URL ký hoặc đưa ảnh chụp local vào Git. Nếu chưa có bằng chứng, ghi
NOT_TESTED hoặc BLOCKED cùng đầu vào còn thiếu.

## E08 · 2026-12-13

[Phase 03 · Visual pilot](phase-03.md) lưu đường dẫn mở mẫu, ảnh trước/sau cục
bộ, kết quả Playwright, trợ năng, đo hiệu năng, giới hạn và trạng thái duyệt.
Tệp ảnh và log chỉ có trong workspace, không theo dõi bằng Git.

## E09 · Design System 2.0.0 · 13/12/2026

[Định danh bản được duyệt](design-2.0.0.sha256) đi cùng [D04](../DECISIONS.md)
và [E08](phase-03.md). Từ root, đối chiếu SHA-256 theo nội dung byte của từng
đường dẫn. Ví dụ PowerShell cho tệp nguồn và kiểm thử

```powershell
Get-Content docs/modernization/evidence/design-2.0.0.sha256 | ForEach-Object {
  $expected, $file = $_ -split '  ', 2
  if ($file.StartsWith('frontend/')) {
    if (!(Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing $file" }
    if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $expected) { throw "Changed $file" }
  }
}
```

Các dòng .tmp chỉ có trên máy đã đo. Thiếu ảnh ở clone khác cần ghi nhận và chụp
lại từ mẫu phù hợp. Kiểm tra cả khác biệt xuống dòng nếu hash lệch. Không cập
nhật dấu vết bản duyệt theo mã mới. Khi có thay đổi được duyệt, tạo tập bằng
chứng cho phiên bản mới.

[E10 · Phase 04](phase-04.md) ghi kiểm chứng mẫu, tra cứu công khai, các cổng kỹ
thuật và số đo local.
