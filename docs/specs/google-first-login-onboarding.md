# Spec: Hoàn tất tài khoản sau đăng nhập Google

**Trạng thái:** Đã được người dùng duyệt; phần triển khai đã hoàn tất, E2E trên trình duyệt còn chờ môi trường chạy được Next.js.

## Mục tiêu

Người dùng phổ thông đăng nhập/đăng ký bằng Google lần đầu cần chọn username và
tạo mật khẩu đăng nhập Tinh Hoa Việt trước khi dùng trang chủ. Mật khẩu này là
mật khẩu của Tinh Hoa Việt, không thay đổi hay thay thế mật khẩu Google.

**Giả định đề xuất:** đây là bước một lần cho tài khoản còn thiếu thông tin;
tài khoản đã hoàn tất được vào thẳng trang trước đó hoặc `/workspace`. Tài khoản
nhân viên, điều hành và lời mời nội bộ không đi qua bước dành cho người dùng phổ
thông. Nếu thiếu riêng username hoặc mật khẩu thì chỉ hỏi phần còn thiếu.

## Kết quả triển khai

- Tài khoản Google phổ thông chưa có username hoặc mật khẩu ứng dụng được đưa
  tới `/complete-profile`; email đã xác minh chỉ hiển thị dạng chỉ đọc.
- Username và mật khẩu Tinh Hoa Việt được lưu qua `POST /api/v1/auth/onboarding`;
  mật khẩu được Argon2 hash trong cùng transaction với việc claim username.
- `/auth/me` và Firebase exchange trả `accountSetup`; backend chặn API ứng dụng
  cho tới khi hoàn tất. Nhân viên và tài khoản nội bộ được loại trừ.
- Tài khoản `PUBLIC_USER` chưa có role cũng không thể bỏ qua bước setup; các role
  nội bộ hoặc role ngoài nhóm công khai vẫn được loại trừ.
- Không thêm migration hoặc schema mới. Các component/unit/API kiểm thử liên
  quan đã chạy đạt; E2E trình duyệt chưa chạy được do Next.js không lấy được
  lockfile trên Windows (`EPERM`). Xem [handoff](../handoffs/google-first-login-onboarding.md).

## Hiện trạng đã xác nhận

- `GoogleOAuthButton.finishSignIn` gọi `/auth/firebase/exchange`, lưu phiên rồi
  chuyển thẳng đến `next` hoặc `/workspace`.
- `OAuthService` tạo tài khoản Google mới với `password_hash=None`; username
  chưa được chọn ở bước đăng nhập.
- Username hiện được chỉnh riêng trong `/account`; form chỉ lưu username.
- Đăng nhập bằng username xác minh mật khẩu qua `User.password_hash` và Argon2.
  Chưa có endpoint đăng nhập nào để người dùng Google khởi tạo mật khẩu này.
- `LoginForm` thử Firebase email/mật khẩu trước, sau đó dùng backend làm fallback.
  Có thể giữ Google làm phương thức đăng nhập và dùng mật khẩu Tinh Hoa Việt cho
  username/email fallback.

## Thiết kế đã duyệt và triển khai

### Trạng thái và API

- Backend tính trạng thái hoàn tất từ username đã được claim và mật khẩu backend
  đã được đặt; username placeholder dạng `member-…` được xem là chưa hoàn tất.
- Thêm object trạng thái vào phản hồi `/auth/me` và `/auth/firebase/exchange`:
  `accountSetup: { required, usernameRequired, passwordRequired }`.
- Thêm `POST /api/v1/auth/onboarding`, có CSRF và phiên đã xác thực. Request gồm
  `username` và/hoặc `password` theo trạng thái còn thiếu; response trả người
  dùng cùng trạng thái đã hoàn tất. Dùng `SecretStr`, giới hạn mật khẩu 12–128
  ký tự, chuẩn hóa/kiểm tra username tại backend và trả lỗi trùng username bằng
  `409`.
- Một transaction khóa tài khoản, claim username bằng quy tắc hiện có và lưu
  Argon2 hash. Không ghi mật khẩu rõ vào database, log, cookie hay browser storage.
  Retry sau mất mạng không tạo username trùng hoặc đổi mật khẩu đã hoàn tất.
- Giới hạn tần suất endpoint theo user/IP; tính hash sau khi qua xác thực/CSRF và
  kiểm tra lại trạng thái dưới khóa để tránh ghi đè mật khẩu đã được đặt.
- Chỉ cho tài khoản phổ thông đã xác minh email hoàn tất bước này. Tài khoản nội
  bộ không bị đưa vào flow này.
- Backend từ chối thao tác ứng dụng khi `accountSetup.required=true`, ngoại trừ
  đọc trạng thái, hoàn tất onboarding và đăng xuất. Không chỉ dựa vào redirect
  phía trình duyệt.

### Trải nghiệm người dùng

1. Google xác thực thành công; hệ thống tạo phiên như hiện nay.
2. Nếu `accountSetup.required`, chuyển đến `/complete-profile` và giữ `next`
   sau khi lọc bằng `safeLocalDestination`.
3. Màn hình gọn, cùng auth shell: email Google đã xác minh ở chế độ chỉ đọc;
   username có trạng thái kiểm tra khả dụng; mật khẩu và xác nhận mật khẩu chỉ
   hiện nếu backend báo còn thiếu. Copy nói rõ mật khẩu dùng cho Tinh Hoa Việt.
4. Không có nút bỏ qua. Có thể đăng xuất; khi tải lại trang, người dùng vẫn ở
   bước hoàn tất.
5. Lưu thành công thì làm mới `/auth/me` và chuyển đến `next` hợp lệ hoặc
   `/workspace`. Đăng nhập Google lần sau không hiện lại nếu đã hoàn tất.

## Hợp đồng giao diện TypeScript

```ts
interface AccountSetupStatus {
  required: boolean;
  usernameRequired: boolean;
  passwordRequired: boolean;
}

interface CompleteAccountSetupInput {
  username?: string;
  password?: string;
}
```

Giữ các response hiện có tương thích bằng cách bổ sung trạng thái dạng additive.
Chỉ backend quyết định còn thiếu trường nào; UI validation không thay thế kiểm
tra authorization hoặc uniqueness ở backend.

## Stack, cấu trúc và quy ước

- Frontend: Next.js App Router, React, TypeScript, React Hook Form, Zod,
  TanStack Query; auth UI ở `frontend/src/components/auth/`, endpoint client ở
  `frontend/src/lib/api/`.
- Backend: FastAPI, Pydantic, SQLAlchemy; HTTP contract ở
  `backend/app/api/v1/auth.py`, business rules ở `backend/app/modules/auth/`,
  username ở `backend/app/modules/community/`.
- Tuân thủ route-handler/service boundary, response envelope hiện có, CSRF,
  `safeLocalDestination`, thiết kế auth shell và kiểm tra tương phản/focus hiện có.
- Ưu tiên dùng trạng thái từ các trường hiện có; nếu phát hiện không thể suy ra
  trạng thái an toàn thì dừng và đề xuất migration riêng trước khi thực hiện.

## Kiểm thử và xác nhận

- Frontend: `npm --prefix frontend run test -- src/components/auth/google-oauth-button.test.tsx src/components/auth/dashboard-auth-guard.test.tsx`.
- Backend: từ `backend/`, chạy `python -m pytest app/tests/test_oauth_service.py app/tests/test_auth_session_api.py app/tests/test_community_api.py`.
- Kiểm tra kiểu frontend `npm --prefix frontend run typecheck`; kiểm tra backend
  `python -m mypy app` từ `backend/`.
- E2E: `npm --prefix frontend run test:e2e` với fixture Google OAuth mô phỏng;
  kiểm tra Google mới → setup → trang chủ, đã hoàn tất → bỏ qua setup, username
  bị chiếm → ở lại form, refresh/back → không vượt gate, `next` ngoài miền nội
  bộ bị loại bỏ, và nhân viên → không bị đưa vào setup phổ thông.
- Xem thủ công ở mobile và desktop; kiểm tra bàn phím, thông báo lỗi và trạng
  thái đang lưu.

## Tiến độ task

### Task 1 — Trạng thái onboarding và hợp đồng — Hoàn tất

- **Chấp nhận:** backend phân biệt tài khoản phổ thông hoàn tất/chưa hoàn tất;
  `/auth/me` và exchange trả trạng thái nhất quán; nhân viên luôn được loại trừ.
- **Xác minh:** unit/API tests cho tài khoản mới Google, tài khoản đủ username,
  tài khoản thiếu từng trường và vai trò nội bộ.
- **Kết quả:** trạng thái trả từ `/auth/me`, Firebase exchange và username/email login;
  vai trò nội bộ không bị yêu cầu onboarding.

### Task 2 — Hoàn tất username + mật khẩu nguyên tử — Hoàn tất

- **Chấp nhận:** endpoint yêu cầu CSRF, chỉ cho tài khoản đủ điều kiện, kiểm tra
  username/password, ghi claim và Argon2 hash trong transaction; lỗi không để lại
  trạng thái hoàn tất một nửa.
- **Xác minh đã chạy:** backend tests cho cập nhật nguyên tử, username trùng,
  role-less public account, vai trò nội bộ và route CSRF sai/đúng; Ruff và mypy
  đạt. Retry sau mất mạng chưa được kiểm thử E2E.
- **Phụ thuộc:** Task 1.

### Task 3 — Màn hình hoàn tất và định tuyến — Hoàn tất, chờ E2E trình duyệt

- **Chấp nhận:** Google OAuth điều hướng tới form khi cần; form chỉ hiện trường
  thiếu; lưu xong trở về đích an toàn; tài khoản đủ thông tin vào thẳng workspace.
- **Xác minh đã chạy:** component tests và TypeScript đạt. E2E mobile/desktop chưa
  chạy được vì Next.js báo lỗi quyền truy cập khi tạo/giữ lockfile; kiểm tra giao
  diện thực tế vẫn còn chờ.
- **Phụ thuộc:** Tasks 1–2.

### Task 4 — Chặn bỏ qua và bàn giao — Hoàn tất, chờ E2E

- **Chấp nhận:** route guard frontend và API backend chặn tính năng ứng dụng cho
  tài khoản chưa hoàn tất, nhưng vẫn cho đọc trạng thái, hoàn tất và đăng xuất;
  cập nhật hướng dẫn mật khẩu ở trang tài khoản.
- **Xác minh đã chạy:** backend gate, frontend route guard, component tests, lint,
  typecheck trực tiếp và handoff. E2E cho luồng thành công/lỗi/tải lại/vai trò
  nội bộ còn chờ môi trường chạy được Next.js.
- **Phụ thuộc:** Tasks 1–3.

## Rủi ro và giới hạn

| Rủi ro | Giảm thiểu |
|---|---|
| Chỉ redirect frontend có thể bị bỏ qua | Thêm kiểm tra hoàn tất ở backend cho API ứng dụng |
| Ghi username xong nhưng hash mật khẩu lỗi | Một transaction và test rollback |
| Nhầm mật khẩu ứng dụng với mật khẩu Gmail | Ghi rõ trong nhãn và nội dung trợ giúp; không hỏi mật khẩu Google |
| Tài khoản nhân viên bị chặn nhầm | Phân loại bằng vai trò/account type ở backend và có test hồi quy |
| Username placeholder hiện tại khác định dạng giả định | Dùng quy tắc placeholder đang có, xác minh trong service trước khi code |

## Ranh giới và câu hỏi mở

- Không thay OAuth provider, route login hiện tại, quy tắc role, mật khẩu Gmail,
  CORS hay schema database trong kế hoạch này.
- Thay đổi auth/authorization đã được người dùng duyệt theo phạm vi: tài khoản
  phổ thông chưa hoàn tất mới thấy form; nhân viên/điều hành được loại trừ.
- E2E chưa thể xác nhận trong phiên làm việc này do lỗi lockfile của Next.js trên
  Windows; cần chạy lại khi thư mục build không bị khóa và có thể tạo lockfile.
