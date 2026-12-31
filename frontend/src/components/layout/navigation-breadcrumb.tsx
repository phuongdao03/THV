"use client";

import { IntentLink } from "@/components/ui/intent-link";
import { useAuthUser } from "@/lib/auth/user-context";
import { usePathname } from "next/navigation";

const parents: Record<string, string> = {
  "/works": "Khám phá đề cử",
  "/community": "Cộng đồng",
  "/dossiers": "Hồ sơ của tôi",
  "/reviews": "Thẩm định",
  "/work-allocations": "Công việc",
  "/certificates": "Bằng xác lập",
  "/admin/reviews": "Tiếp nhận hồ sơ",
  "/admin/nomination-records": "Kho hồ sơ đề cử",
  "/admin/work-allocations": "Phân công công việc",
  "/admin/attendance": "Chấm công",
  "/admin/payments": "Quản lý phí hồ sơ",
  "/admin": "Quản trị",
};
const pageLabels: Record<string, string> = {
  new: "Tạo mới",
  edit: "Chỉnh sửa",
  mine: "Bài viết của tôi",
  history: "Lịch sử",
  worksites: "Địa điểm chấm công",
  users: "Tài khoản",
  employees: "Nhân sự",
  departments: "Phòng ban",
  promotions: "Tiếp thị & khuyến mại",
  memberships: "Gói thành viên",
  advertising: "Quảng cáo",
  dashboard: "Tổng quan vận hành",
  hr: "Tổng quan nhân sự",
  content: "Nội dung",
  notifications: "Thông báo",
  audit: "Lịch sử hoạt động",
  reports: "Báo cáo",
  registry: "Ghi nhận hồ sơ",
  leave: "Nghỉ phép",
  overtime: "Tăng ca",
  payroll: "Bảng lương",
  events: "Sự kiện",
  guide: "Hướng dẫn",
};

export function NavigationBreadcrumb() {
  const path = usePathname();
  const user = useAuthUser();
  const parent = Object.keys(parents)
    .filter((href) => path.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
  if (!parent) return null;
  const useWorkspace =
    (parent === "/admin" || parent === "/admin/attendance") &&
    !user?.roles.includes("SUPER_ADMIN");
  const label =
    (path === "/community/chat" ? "Trò chuyện" : undefined) ??
    pageLabels[path.split("/").at(-1) ?? ""] ??
    (parent === "/works"
      ? "Chi tiết đề cử"
      : parent === "/dossiers"
        ? "Chi tiết hồ sơ"
        : parent === "/reviews"
          ? "Hồ sơ thẩm định"
          : "Chi tiết");
  return (
    <nav className="navigation-breadcrumb" aria-label="Đường dẫn">
      <IntentLink href={useWorkspace ? "/workspace" : parent}>
        {useWorkspace ? "Không gian cá nhân" : parents[parent]}
      </IntentLink>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{label}</span>
    </nav>
  );
}
