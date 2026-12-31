# M13 · Phiếu quyết định phát hành

Trạng thái hiện tại NO-GO cho phát hành. Đây là checklist tương lai, không cấp
quyền deploy.

## Trước thay đổi

- [ ] Owner xác nhận repository, SHA sạch, digest FE/BE, contract manifest,
      migration head, scope và người duyệt.
- [ ] Phê duyệt D04/D06, không còn P0, kiểm diff lock, config và secrets. Xác
      nhận không đổi public URL, VPS hoặc quyền ngoài phạm vi.
- [ ] [A1–A7](ACCEPTANCE_CRITERIA.md) đủ bằng chứng, CI đúng SHA, kiểm cả
      workflow chưa track. Có reviewer độc lập với người triển khai.
- [ ] Chạy [test matrix](ROLE_TEST_MATRIX.md), browser, API, DB, proof, budget
      và restore trên staging. Báo rõ NOT_TESTED. Dừng nếu cổng bắt buộc thiếu.
- [ ] Xác nhận image cũ tương thích, backup, RTO/RPO, chủ trì rollback, đường
      liên hệ và cửa sổ quan sát. Diễn tập theo
      [runbook](../../runbooks/deployment-and-rollback.md).

- [ ] Ops kiểm D199 ở staging. Xác nhận parser JSON thv_edge, quyền và rotation
      access.log, mức error log, mã đối chiếu và Retry-After. Không bật
      info/debug khi chưa có biện pháp lọc. Kiểm proxy và ứng dụng độc lập, gồm
      lỗi upstream. [Bằng chứng local](../evidence/phase-04.md).
- [ ] Khi chọn image rollback, đối chiếu CSP Next và Nginx với D197. Thử HLS.js
      và nguồn dự phòng ngoài kiểm tra HTTP 200 vì frontend D176 thiếu hỗ trợ
      blob: cho media.

## Chỉ sau khi có lệnh phát hành riêng

- [ ] So digest chạy thực, readiness, public read-only smoke, trạng thái worker,
      scheduler, queue, pool, upstream latency, 5xx và cache. Ghi T+5, T+15 và
      T+60 phút, so baseline cùng khung giờ.
- [ ] Dừng ngay nếu sai quyền, sai ledger, proof hoặc mất dữ liệu. Nếu
      5xx/latency vượt ngưỡng đã duyệt, kích hoạt quy trình rollback. Không tự
      downgrade schema, xóa queue, phát lại giao dịch hay ghi đè lịch sử.
- [ ] Xác nhận phục hồi, đối soát giao dịch chờ, kiểm thu hồi cache và client
      PWA cũ. Lưu release ID, quyết định, owner, artifact đã lọc, incident và
      lịch xem lại field p75.
