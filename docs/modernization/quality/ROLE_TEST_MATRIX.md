# Ma trận vai trò × trang

Nguồn backend/app/modules/auth/roles.py và
frontend/src/{lib/auth/role-workspaces.ts,components/auth/role-gate.tsx,app/(dashboard)/layout.tsx}.
Năm mã hệ thống, guest là trạng thái. Moderator dùng cho persona reviewer trong
E2E. Không gán mặc định ADMIN, HR, staff hay thành viên hội đồng thành mã role.
Đối chiếu grant hiệu lực, assignment, quan hệ tổ chức và chủ sở hữu qua API
trước khi kết luận.

A = có tên trong RoleGate, P = phải thử với và không có một permission ở cột
cuối, D = ngoài gate nếu chỉ giữ một role, L = cần login theo layout hoặc
redirect trong page, S = cần session nhưng chưa thấy gate tĩnh, ? = kiểm tra
đường dẫn công khai, redirect hoặc guard bên trong. A/D/P mô tả UI tĩnh, không
chứng minh quyền server. Với nhiều role kiểm tra cả hợp quyền và ưu tiên
workspace của DATA_MANAGER. Các ô là kế hoạch kiểm tra. Xem
[E10](../evidence/phase-04.md) cho các ca đã thử. Theo [D25](../DECISIONS.md),
USER và MODERATOR chỉ có hr.attendance.read bị HrService từ chối khi đọc chấm
công quản trị. Chưa xác nhận quyền thực tế trên staging.

| URL                                       | Guest | VIEWER | USER | MODERATOR | DATA_MANAGER | SUPER_ADMIN | Permission thay thế                  |
| ----------------------------------------- | ----- | ------ | ---- | --------- | ------------ | ----------- | ------------------------------------ |
| `/`                                       | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/account`                                | L     | S      | S    | S         | S            | S           | —                                    |
| `/activity`                               | L     | S      | S    | S         | S            | S           | —                                    |
| `/admin`                                  | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/advertising`                      | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/affiliate`                        | L     | S      | S    | S         | S            | S           | —                                    |
| `/admin/attendance`                       | L     | P      | P    | P         | P            | A           | hr.attendance.read                   |
| `/admin/attendance/worksites`             | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/audit`                            | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/certificate-updates`              | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/certificates`                     | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/certificates/corrections`         | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/certificates/corrections/[id]`    | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/community`                        | L     | P      | P    | P         | P            | A           | community.moderate, community.manage |
| `/admin/content`                          | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/dashboard`                        | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/departments`                      | L     | P      | P    | P         | P            | A           | hr.departments.manage                |
| `/admin/employees`                        | L     | P      | P    | P         | P            | A           | hr.employees.read                    |
| `/admin/events`                           | L     | P      | P    | P         | P            | A           | memberships.manage                   |
| `/admin/guide`                            | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/guide/articles`                   | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/historical-nominations`           | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/hr`                               | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/leave`                            | L     | P      | P    | P         | P            | A           | hr.leave.read                        |
| `/admin/memberships`                      | L     | S      | S    | S         | S            | S           | —                                    |
| `/admin/nomination-records`               | L     | D      | D    | D         | A            | A           | —                                    |
| `/admin/nomination-records/[source]/[id]` | L     | D      | D    | D         | A            | A           | —                                    |
| `/admin/notifications`                    | L     | S      | S    | S         | S            | S           | —                                    |
| `/admin/overtime`                         | L     | P      | P    | P         | P            | A           | hr.overtime.read                     |
| `/admin/payments`                         | L     | S      | S    | S         | S            | S           | —                                    |
| `/admin/payments/history`                 | L     | S      | S    | S         | S            | S           | —                                    |
| `/admin/payroll`                          | L     | P      | P    | P         | P            | A           | hr.payroll.read                      |
| `/admin/promotions/[[...section]]`        | L     | S      | S    | S         | S            | S           | —                                    |
| `/admin/publications/[id]`                | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/registry`                         | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/reports`                          | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/reviews`                          | L     | P      | P    | P         | P            | A           | review.assign                        |
| `/admin/reviews/[dossierId]`              | L     | P      | P    | P         | P            | A           | review.assign                        |
| `/admin/search`                           | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/similarity`                       | L     | D      | D    | D         | D            | A           | —                                    |
| `/admin/staff`                            | L     | S      | S    | S         | S            | S           | —                                    |
| `/admin/tasks`                            | L     | P      | P    | P         | P            | A           | work.tasks.read                      |
| `/admin/users`                            | L     | S      | S    | S         | S            | S           | —                                    |
| `/admin/withdrawals`                      | L     | S      | S    | S         | S            | S           | —                                    |
| `/admin/work-allocations`                 | L     | D      | D    | D         | D            | A           | —                                    |
| `/advertising`                            | L     | D      | A    | D         | D            | A           | —                                    |
| `/affiliate`                              | L     | S      | S    | S         | S            | S           | —                                    |
| `/attendance`                             | L     | P      | A    | A         | P            | A           | hr.attendance.self                   |
| `/auth/action`                            | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/blockchain`                             | L     | S      | S    | S         | S            | S           | —                                    |
| `/certificates`                           | L     | D      | A    | D         | D            | D           | —                                    |
| `/certificates/[id]`                      | L     | D      | A    | D         | D            | D           | —                                    |
| `/coming-soon/[feature]`                  | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/community`                              | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/community/chat`                         | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/community/members/[username]`           | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/community/mine`                         | L     | S      | S    | S         | S            | S           | —                                    |
| `/community/new`                          | L     | S      | S    | S         | S            | S           | —                                    |
| `/community/posts/[slug]`                 | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/community/saved`                        | L     | S      | S    | S         | S            | S           | —                                    |
| `/complete-profile`                       | L     | S      | S    | S         | S            | S           | —                                    |
| `/cong-dong`                              | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/cong-dong/hoi-vien`                     | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/dashboard`                              | L     | S      | S    | S         | S            | S           | —                                    |
| `/data-manager`                           | L     | D      | D    | D         | A            | D           | —                                    |
| `/data-manager/content`                   | L     | D      | D    | D         | A            | D           | —                                    |
| `/data-manager/records/[recordId]`        | L     | D      | D    | D         | A            | D           | —                                    |
| `/dossiers`                               | L     | D      | A    | D         | D            | D           | —                                    |
| `/dossiers/[id]`                          | L     | D      | A    | D         | D            | D           | —                                    |
| `/dossiers/new`                           | L     | D      | A    | D         | D            | D           | —                                    |
| `/employee-invitation`                    | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/events`                                 | L     | S      | S    | S         | S            | S           | —                                    |
| `/forgot-password`                        | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/guide`                                  | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/guide/[slug]`                           | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/help`                                   | L     | S      | S    | S         | S            | S           | —                                    |
| `/help/[slug]`                            | L     | S      | S    | S         | S            | S           | —                                    |
| `/install`                                | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/leave`                                  | L     | P      | A    | A         | P            | A           | hr.leave.self                        |
| `/login`                                  | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/membership`                             | L     | S      | S    | S         | S            | S           | —                                    |
| `/notifications`                          | L     | S      | S    | S         | S            | S           | —                                    |
| `/offline`                                | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/overtime`                               | L     | P      | A    | A         | P            | A           | hr.overtime.self                     |
| `/payments/[orderId]`                     | L     | S      | S    | S         | S            | S           | —                                    |
| `/payments/cancel`                        | L     | S      | S    | S         | S            | S           | —                                    |
| `/payments/return`                        | L     | S      | S    | S         | S            | S           | —                                    |
| `/policies`                               | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/preview-tabs`                           | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/process`                                | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/register`                               | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/reset-password`                         | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/reviews`                                | L     | D      | D    | A         | D            | A           | —                                    |
| `/reviews/[assignmentId]`                 | L     | D      | D    | A         | D            | A           | —                                    |
| `/reviews/similarity`                     | L     | D      | D    | A         | D            | A           | —                                    |
| `/search`                                 | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/staff-invitation`                       | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/tasks`                                  | L     | S      | S    | S         | S            | S           | —                                    |
| `/u/[username]`                           | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/ui-preview`                             | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/verify`                                 | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/verify-email`                           | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/verify/[token]`                         | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/vouchers`                               | L     | S      | S    | S         | S            | S           | —                                    |
| `/vouchers/[id]`                          | L     | S      | S    | S         | S            | S           | —                                    |
| `/wallet`                                 | L     | S      | S    | S         | S            | S           | —                                    |
| `/work-allocations`                       | L     | D      | D    | A         | D            | D           | —                                    |
| `/works`                                  | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/works/[slug]`                           | ?     | ?      | ?    | ?         | ?            | ?           | —                                    |
| `/workspace`                              | L     | S      | S    | S         | S            | S           | —                                    |

## Ca thử theo quan hệ

- Guest → login → quay về URL nội bộ. VIEWER thiếu profile → complete-profile.
  USER A thấy hồ sơ của mình, B không đọc được tệp của A. Session hết hạn giữa
  upload phải giữ draft an toàn.
- MODERATOR có phân công, hết phân công, xung đột lợi ích và hội đồng đã chốt
  phải có kết quả khác nhau theo policy. SUPER_ADMIN thử riêng quyền giao việc
  và xét duyệt.
- DATA_MANAGER sửa bản trình bày, giữ nguyên nguồn, không tự phát hành. HR tách
  quyền tự xem công, quản lý đơn, đọc payroll. Staff đổi phòng ban, mất quyền
  giữa phiên. Kiểm tra lại API và back/forward.
- Dùng fixture local. Với mỗi ô lưu role, grant, trạng thái tài nguyên, URL sau
  điều hướng, mã API, tác động DB và test ID. Catalog thực phải lấy từ export
  sau migration trong delivery.yml. Không đưa cookie vào chứng cứ.
