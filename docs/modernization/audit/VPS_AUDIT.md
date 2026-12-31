# VPS · kiểm tra cấu hình lưu trong Git

Không SSH, không đọc .env, không chạy dịch vụ. Production SHA, tài nguyên và
topology thực tế BLOCKED. DNS hoặc HTTP 200 không chứng minh SHA.
[Runbook](../../runbooks/deployment-and-rollback.md).

| Lớp       | Quan sát                                                                                                                                                                                                                       | Cần xác minh                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Edge      | infrastructure/nginx/production.conf.template:6–65 keepalive upstream 32/16, 8443 ssl http2, TLS 1.2/1.3, gzip. decu.tinhhoaviet.org.vn.conf.example:19–41 host 443. P01 cold h2 gzip                                          | Xác định cấu hình host/container đang chọn, hạn chứng thư, kết nối tái dùng và cache header asset hash. HTTP/3 chưa xác định             |
| Giới hạn  | Template zone 20r/s API, 5r/s verify, burst theo location                                                                                                                                                                      | Đọc 429 và false positives mạng chia sẻ ở staging, không tăng quota tự động                                                              |
| Stack     | infrastructure/compose.production.yaml dùng image theo tag, healthcheck frontend/backend/worker/scheduler/redis/nginx/clamav, log 10m ×3 trong anchor, worker concurrency 2, Redis AOF                                         | Chưa thấy mem_limit/cpus trực tiếp. Xác nhận cgroup, log driver thực, queue age, restart count và AOF restore                            |
| Dịch vụ   | infrastructure/README.md nêu NeonDB, Cloudinary, Polygon RPC bên ngoài. compose.yaml local có Postgres 17.6, Redis 8.4, Mailpit, emulator, Anvil                                                                               | Đo RTT từng phụ thuộc, tách provider wait khỏi CPU request. Không giả định co-location                                                   |
| Build, CI | frontend/package.json next build. .github/workflows/delivery.yml có secret-scan, quality, public-security, migration, operational-readiness, proof gate, images, staging, production. contract-release.yml, rollback.yml riêng | qa.yml và phần sửa delivery trong working tree chưa chứng minh đang chạy trên remote. So digest với release manifest                     |
| Phục hồi  | infrastructure/monitoring, tests/backup-monitoring.test.mjs và runbook rollback                                                                                                                                                | Yêu cầu bằng chứng restore vào môi trường cô lập, thời điểm backup thành công, RTO/RPO đã duyệt, khả năng lùi image với schema hiện hành |

P1 lấy telemetry đã ẩn định danh trong 24h gồm peak và off-peak, CPU
steal/throttle, RSS/swap, disk free/IO wait, network retransmit, upstream
connect/header/response, 5xx, pool wait, Redis memory/eviction/latency, tuổi
task lớn nhất, backlog và restart. Liên kết theo thời gian và release ID. P2 chỉ
thêm dashboard khi chứng minh khoảng trống. Giữ VPS, không chuyển hosting, không
Cloudflare. Thay đổi cấu hình cần diff, kiểm thử staging, duyệt và rollback
riêng.
