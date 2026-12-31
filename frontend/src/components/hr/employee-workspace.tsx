"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  UserRoundPlus,
  X,
} from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";

import {
  adminUsersApi,
  ApiError,
  employeeInvitationsApi,
  hrDepartmentApi,
  hrEmployeeApi,
} from "@/lib/api/client";
import type { Employee, EmploymentStatus } from "@/lib/api/types";
import { useAuthUser } from "@/lib/auth/user-context";
import { HrReportDownload } from "@/components/hr/hr-report-download";
import { formatVndInput, parseVndInput } from "@/lib/format-vnd-input";

const fieldClass =
  "min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-950 outline-none transition focus:border-primary-600 focus:ring-2 focus:ring-primary-100";

const statusLabels: Record<EmploymentStatus, string> = {
  ACTIVE: "Đang làm việc",
  INACTIVE: "Tạm ngưng",
  ON_LEAVE: "Đang nghỉ phép",
  TERMINATED: "Đã nghỉ việc",
};

function salary(value: string | null) {
  if (!value) return "Chưa thiết lập";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function affectedByEmployeeMove(
  key: readonly unknown[],
  departments: Set<string>,
) {
  const [domain, resource] = key;
  if (domain !== "hr") return false;
  switch (resource) {
    case "departments":
    case "dashboard-summary":
      return true;
    case "department-overview":
    case "department-employees":
      return departments.has(String(key[2]));
    case "employees":
    case "admin-leave-requests":
    case "admin-overtime-requests":
    case "admin-attendance": {
      // Attendance places the page number before search and department.
      const filter = resource === "admin-attendance" ? key[4] : key[3];
      return !filter || departments.has(String(filter));
    }
    default:
      return false;
  }
}

export function EmployeeWorkspace({
  embedded = false,
  initialAccountSearch = "",
  initialActiveOnly = false,
  initialSearch = "",
  linkedAccount,
  onClearLinkedAccount,
}: {
  embedded?: boolean;
  initialAccountSearch?: string;
  initialActiveOnly?: boolean;
  initialSearch?: string;
  linkedAccount?: { id: string; email: string } | null;
  onClearLinkedAccount?: () => void;
} = {}) {
  const queryClient = useQueryClient();
  const authUser = useAuthUser();
  const [employeeCreated, setEmployeeCreated] = useState(false);
  const [searchDraft, setSearchDraft] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch);
  const [departmentId, setDepartmentId] = useState("");
  const [employmentStatus, setEmploymentStatus] = useState<
    EmploymentStatus | ""
  >(initialActiveOnly ? "ACTIVE" : "");
  const [creating, setCreating] = useState(
    Boolean(linkedAccount || initialAccountSearch),
  );
  const [accountSearch, setAccountSearch] = useState(
    linkedAccount?.email ?? initialAccountSearch,
  );
  const [accountQuery, setAccountQuery] = useState(
    linkedAccount?.email ?? initialAccountSearch,
  );
  const [selectedUserId, setSelectedUserId] = useState(linkedAccount?.id ?? "");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitedEmail, setInvitedEmail] = useState("");
  const [editing, setEditing] = useState<Employee | null>(null);
  const [editForm, setEditForm] = useState({
    userId: "",
    email: "",
    departmentId: "",
    position: "",
    employmentStatus: "ACTIVE" as EmploymentStatus,
    contractType: "",
    baseSalary: "",
  });
  const [form, setForm] = useState({
    email: linkedAccount?.email ?? initialAccountSearch,
    departmentId: "",
    position: "",
    joinDate: "",
    contractType: "FULL_TIME",
    baseSalary: "",
  });

  function closeCreateForm() {
    setCreating(false);
    setSelectedUserId("");
    setAccountSearch("");
    setAccountQuery("");
    setForm({
      email: "",
      departmentId: "",
      position: "",
      joinDate: "",
      contractType: "FULL_TIME",
      baseSalary: "",
    });
    onClearLinkedAccount?.();
  }

  const departments = useQuery({
    queryKey: ["hr", "departments", "options"],
    queryFn: () => hrDepartmentApi.list({ pageSize: 100 }),
  });
  const employees = useQuery({
    queryKey: ["hr", "employees", search, departmentId, employmentStatus],
    queryFn: () =>
      hrEmployeeApi.list({
        search: search || undefined,
        departmentId: departmentId || undefined,
        employmentStatus: employmentStatus || undefined,
        pageSize: 100,
      }),
  });
  const accounts = useQuery({
    queryKey: ["hr", "available-user-accounts", accountQuery],
    queryFn: () =>
      adminUsersApi.list({
        search: accountQuery,
        status: "ACTIVE",
        verified: true,
        pageSize: 100,
      }),
    enabled: creating || Boolean(editing && !editing.userId),
  });
  const createEmployee = useMutation({
    mutationFn: () =>
      hrEmployeeApi.create({
        ...form,
        userId: selectedUserId || null,
        contractType: form.contractType || null,
        baseSalary: parseVndInput(form.baseSalary) || null,
      }),
    onSuccess: () => {
      closeCreateForm();
      setEmployeeCreated(true);
      void queryClient.invalidateQueries({ queryKey: ["hr", "employees"] });
      void queryClient.invalidateQueries({
        queryKey: ["hr", "dashboard-summary"],
      });
    },
  });
  const inviteEmployee = useMutation({
    mutationFn: () => employeeInvitationsApi.create(inviteEmail.trim()),
    onSuccess: () => {
      setInvitedEmail(inviteEmail.trim());
      setInviteEmail("");
    },
  });
  const updateEmployee = useMutation({
    mutationFn: (previous: Employee) => {
      return hrEmployeeApi.update(previous.id, {
        ...(previous.userId
          ? {}
          : { userId: editForm.userId || null, email: editForm.email }),
        departmentId: editForm.departmentId,
        position: editForm.position.trim(),
        employmentStatus: editForm.employmentStatus,
        contractType: editForm.contractType || null,
        baseSalary: parseVndInput(editForm.baseSalary) || null,
      });
    },
    onSuccess: (saved, previous) => {
      setEditing(null);
      if (
        saved.departmentId !== previous.departmentId ||
        saved.employmentStatus !== previous.employmentStatus
      ) {
        const scope = new Set([previous.departmentId, saved.departmentId]);
        const predicate = ({ queryKey }: { queryKey: readonly unknown[] }) =>
          affectedByEmployeeMove(queryKey, scope);
        // Reopening a department must not show its previous roster while fetching.
        queryClient.removeQueries({ predicate, type: "inactive" });
        void queryClient.invalidateQueries({ predicate, type: "active" });
        return;
      }
      void queryClient.invalidateQueries({ queryKey: ["hr", "employees"] });
    },
  });
  const rows = employees.data?.data ?? [];

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    setSearch(searchDraft.trim());
  }

  function beginEdit(employee: Employee) {
    setEditing(employee);
    setEditForm({
      userId: employee.userId || "",
      email: employee.email,
      departmentId: employee.departmentId,
      position: employee.position,
      employmentStatus: employee.employmentStatus,
      contractType: employee.contractType ?? "",
      baseSalary: formatVndInput(employee.baseSalary?.split(".")[0] ?? ""),
    });
  }

  return (
    <section
      className="mx-auto max-w-7xl space-y-6 pb-12"
      aria-labelledby="employees-title"
    >
      <header
        className={
          embedded
            ? "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            : "relative overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-950 px-6 py-7 text-white sm:px-8"
        }
      >
        {!embedded ? (
          <div className="absolute inset-y-0 right-0 w-2/5 bg-[radial-gradient(circle_at_center,rgba(34,197,94,0.2),transparent_68%)]" />
        ) : null}
        <div
          className={
            embedded
              ? "flex flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
              : "relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
          }
        >
          <div>
            <p
              className={`flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] ${embedded ? "text-emerald-800" : "text-emerald-300"}`}
            >
              <BriefcaseBusiness className="size-4" aria-hidden="true" /> Hồ sơ
              nội bộ
            </p>
            {embedded ? (
              <h2
                id="employees-title"
                className="mt-2 text-xl font-bold tracking-tight text-neutral-950"
              >
                Hồ sơ nhân viên
              </h2>
            ) : (
              <h1
                id="employees-title"
                className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Đội ngũ nhân sự
              </h1>
            )}
            <p
              className={`mt-2 max-w-2xl text-sm leading-6 ${embedded ? "text-neutral-600" : "text-neutral-300"}`}
            >
              Một nguồn dữ liệu rõ ràng cho cơ cấu, vị trí, trạng thái làm việc
              và thông tin hợp đồng.
            </p>
          </div>
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 text-sm font-bold text-neutral-950 transition hover:bg-emerald-300 active:scale-[0.98]"
            onClick={() => setCreating(true)}
            type="button"
          >
            <Plus className="size-4" /> Thêm nhân viên
          </button>
        </div>
      </header>

      {employeeCreated && !creating ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-2">
          <p
            className="text-sm font-semibold text-[var(--theme-text)]"
            role="status"
          >
            Đã tạo hồ sơ nhân viên.
          </p>
          {authUser?.roles.includes("SUPER_ADMIN") ? (
            <Link
              className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-[var(--theme-accent)] underline-offset-4 hover:underline"
              href="/admin/attendance/worksites"
            >
              Phân công điểm chấm công
            </Link>
          ) : null}
        </div>
      ) : null}

      <form
        className="grid gap-3 rounded-2xl border border-neutral-200 bg-white p-4 md:grid-cols-[1fr_14rem_12rem_auto]"
        onSubmit={submitSearch}
      >
        <label className="text-sm font-bold text-neutral-800">
          Tìm kiếm
          <span className="relative mt-2 block">
            <Search className="absolute left-3 top-3.5 size-4 text-neutral-400" />
            <input
              className={`${fieldClass} pl-10`}
              onChange={(event) => setSearchDraft(event.target.value)}
              placeholder="Tên, email hoặc mã nhân viên"
              value={searchDraft}
            />
          </span>
        </label>
        <label className="text-sm font-bold text-neutral-800">
          Phòng ban
          <select
            className={`${fieldClass} mt-2`}
            onChange={(event) => setDepartmentId(event.target.value)}
            value={departmentId}
          >
            <option value="">Tất cả phòng ban</option>
            {departments.data?.data.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-bold text-neutral-800">
          Trạng thái
          <select
            className={`${fieldClass} mt-2`}
            onChange={(event) =>
              setEmploymentStatus(event.target.value as EmploymentStatus | "")
            }
            value={employmentStatus}
          >
            <option value="">Tất cả</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          className="min-h-11 self-end rounded-xl bg-neutral-950 px-5 text-sm font-bold text-white transition hover:bg-neutral-800"
          type="submit"
        >
          Áp dụng
        </button>
      </form>

      <HrReportDownload
        download={() =>
          hrEmployeeApi.exportXlsx({
            search: search || undefined,
            departmentId: departmentId || undefined,
            employmentStatus: employmentStatus || undefined,
          })
        }
        errorMessage="Không thể tải báo cáo nhân viên."
        filename="hr-employees.xlsx"
      />

      {creating ? (
        <div className="space-y-4">
          <form
            className="grid gap-3 rounded-2xl border border-emerald-200 bg-white p-5 sm:grid-cols-[1fr_auto] sm:items-end"
            onSubmit={(event) => {
              event.preventDefault();
              inviteEmployee.mutate();
            }}
          >
            <label className="text-sm font-bold text-neutral-800">
              Mời nhân viên qua Gmail
              <input
                className={`${fieldClass} mt-2`}
                onChange={(event) => setInviteEmail(event.target.value)}
                placeholder="ten.nhan.vien@gmail.com"
                required
                type="email"
                value={inviteEmail}
              />
            </label>
            <button
              className="min-h-11 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white disabled:opacity-50"
              disabled={inviteEmployee.isPending}
              type="submit"
            >
              {inviteEmployee.isPending ? "Đang gửi…" : "Gửi lời mời"}
            </button>
            <p className="text-xs leading-5 text-neutral-600 sm:col-span-2">
              Người nhận xác minh Gmail rồi tự điền họ tên, số điện thoại trong
              mục Tài khoản. Quản trị viên chọn tài khoản bên dưới để thiết lập
              công việc.
            </p>
            {invitedEmail ? (
              <p
                className="text-sm font-semibold text-emerald-800 sm:col-span-2"
                role="status"
              >
                Đã tạo lời mời cho {invitedEmail}. Email sẽ được gửi qua hệ
                thống thông báo.
              </p>
            ) : null}
            {inviteEmployee.error ? (
              <p className="text-sm text-red-700 sm:col-span-2" role="alert">
                {inviteEmployee.error instanceof ApiError
                  ? inviteEmployee.error.message
                  : "Không thể gửi lời mời. Vui lòng thử lại."}
              </p>
            ) : null}
          </form>
          <form
            className="hr-employee-form grid gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 md:grid-cols-2 xl:grid-cols-3"
            onSubmit={(event) => {
              event.preventDefault();
              createEmployee.mutate();
            }}
          >
            {linkedAccount ? (
              <p className="rounded-xl border border-emerald-200 bg-white p-3 text-sm text-emerald-900 md:col-span-2 xl:col-span-3">
                Đang thiết lập công việc cho{" "}
                <strong>{linkedAccount.email}</strong>. Chọn phòng ban, vị trí
                và ngày vào làm để tài khoản này xuất hiện trong phân công chấm
                công.
              </p>
            ) : null}
            {initialAccountSearch && !linkedAccount ? (
              <p className="rounded-xl border border-amber-200 bg-white p-3 text-sm text-amber-950 md:col-span-2 xl:col-span-3">
                Đang tìm tài khoản <strong>{initialAccountSearch}</strong> để
                dùng chấm công. Chọn tài khoản trong ô “Liên kết tài khoản”
                trước khi tạo hồ sơ.
              </p>
            ) : null}
            <div className="rounded-xl border border-current/15 p-4 md:col-span-2 xl:col-span-3">
              <label className="text-sm font-bold text-neutral-800">
                Tìm tài khoản đã đăng ký
                <input
                  className={`${fieldClass} mt-2`}
                  disabled={Boolean(linkedAccount)}
                  onChange={(event) => setAccountSearch(event.target.value)}
                  placeholder="Tên hoặc email người dùng"
                  value={accountSearch}
                />
              </label>
              <button
                className="mt-2 min-h-10 rounded-lg border border-neutral-300 px-4 text-sm font-semibold"
                disabled={
                  Boolean(linkedAccount) || accountSearch.trim().length < 2
                }
                onClick={() => {
                  setSelectedUserId("");
                  setAccountQuery(accountSearch.trim());
                }}
                type="button"
              >
                Tìm tài khoản
              </button>
              {accounts.isPending ? (
                <p className="mt-2 text-xs text-neutral-600" role="status">
                  Đang tìm tài khoản…
                </p>
              ) : null}
              {accounts.isError ? (
                <p className="mt-2 text-xs text-red-600" role="alert">
                  Không tải được danh sách tài khoản. Vui lòng tìm lại.
                </p>
              ) : null}
              <label className="mt-3 block text-sm font-bold text-neutral-800">
                Liên kết tài khoản
                <select
                  className={`${fieldClass} mt-2`}
                  disabled={Boolean(linkedAccount)}
                  onChange={(event) => {
                    const user = accounts.data?.data.find(
                      (item) => item.id === event.target.value,
                    );
                    setSelectedUserId(event.target.value);
                    if (user)
                      setForm((current) => ({
                        ...current,
                        email: user.email,
                      }));
                  }}
                  value={selectedUserId}
                >
                  <option value="">
                    Chọn tài khoản đã đăng ký hoặc nhập email bên dưới
                  </option>
                  {linkedAccount &&
                  !(accounts.data?.data ?? []).some(
                    (user) => user.id === linkedAccount.id,
                  ) ? (
                    <option value={linkedAccount.id}>
                      {linkedAccount.email}
                    </option>
                  ) : null}
                  {accounts.data?.data
                    .filter(
                      (user) =>
                        user.isEmailVerified &&
                        !rows.some((employee) => employee.userId === user.id),
                    )
                    .map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.fullName || user.email} · {user.email}
                      </option>
                    ))}
                </select>
              </label>
              <p className="mt-2 text-xs text-neutral-600">
                Danh sách gồm tài khoản đang hoạt động, đã xác minh, kể cả người
                kiểm duyệt. Nếu không thấy tài khoản, tìm theo email. Tạo hồ sơ
                bằng email không tự gửi lời mời.
              </p>
              {accounts.data &&
              accounts.data.data.length === 0 &&
              !linkedAccount ? (
                <p className="mt-2 text-sm text-neutral-700" role="status">
                  Chưa tìm thấy tài khoản phù hợp. Kiểm tra trạng thái xác minh
                  hoặc mời nhân viên qua Gmail.
                </p>
              ) : null}
            </div>
            <div className="flex items-start justify-between md:col-span-2 xl:col-span-3">
              <div>
                <h2 className="text-lg font-bold text-neutral-950">
                  Thiết lập công việc
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Mã nhân viên được tạo tự động. Người được mời tự cập nhật họ
                  tên và số điện thoại trong mục Tài khoản; quản trị viên chỉ
                  nhập thông tin công việc.
                </p>
              </div>
              <button
                aria-label="Đóng biểu mẫu"
                className="rounded-lg p-2 text-neutral-600 hover:bg-white"
                onClick={closeCreateForm}
                type="button"
              >
                <X className="size-5" />
              </button>
            </div>
            <label className="text-sm font-bold text-neutral-800">
              Email tài khoản
              <input
                className={`${fieldClass} mt-2`}
                readOnly
                required
                type="email"
                value={form.email}
              />
            </label>
            <label className="text-sm font-bold text-neutral-800">
              Phòng ban
              <select
                className={`${fieldClass} mt-2`}
                onChange={(e) => updateField("departmentId", e.target.value)}
                required
                value={form.departmentId}
              >
                <option value="">Chọn phòng ban</option>
                {departments.data?.data.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-bold text-neutral-800">
              Vị trí
              <input
                className={`${fieldClass} mt-2`}
                onChange={(e) => updateField("position", e.target.value)}
                required
                value={form.position}
              />
            </label>
            <label className="text-sm font-bold text-neutral-800">
              Ngày vào làm
              <input
                className={`${fieldClass} mt-2`}
                onChange={(e) => updateField("joinDate", e.target.value)}
                required
                type="date"
                value={form.joinDate}
              />
            </label>
            <label className="text-sm font-bold text-neutral-800">
              Loại hợp đồng
              <select
                className={`${fieldClass} mt-2`}
                onChange={(e) => updateField("contractType", e.target.value)}
                value={form.contractType}
              >
                <option value="FULL_TIME">Toàn thời gian</option>
                <option value="PART_TIME">Bán thời gian</option>
                <option value="PROBATION">Thử việc</option>
                <option value="CONTRACTOR">Cộng tác</option>
              </select>
            </label>
            <label className="text-sm font-bold text-neutral-800">
              Lương cơ bản
              <input
                className={`${fieldClass} mt-2`}
                inputMode="numeric"
                onChange={(e) =>
                  updateField("baseSalary", formatVndInput(e.target.value))
                }
                placeholder="7.000.000"
                type="text"
                value={form.baseSalary}
              />
            </label>
            {createEmployee.error ? (
              <p className="text-sm font-semibold text-red-700 md:col-span-2 xl:col-span-3">
                {createEmployee.error instanceof ApiError
                  ? createEmployee.error.message
                  : "Không thể tạo nhân viên."}
              </p>
            ) : null}
            <div className="flex justify-end md:col-span-2 xl:col-span-3">
              <button
                className="min-h-11 rounded-xl bg-neutral-950 px-6 text-sm font-bold text-white disabled:opacity-50"
                disabled={createEmployee.isPending || !selectedUserId}
                type="submit"
              >
                {createEmployee.isPending ? "Đang lưu..." : "Tạo hồ sơ"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {editing ? (
        <form
          className="hr-employee-form grid gap-4 rounded-2xl border border-neutral-300 bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] md:grid-cols-2 xl:grid-cols-3"
          onSubmit={(event) => {
            event.preventDefault();
            const statusChanged =
              editing.employmentStatus !== editForm.employmentStatus;
            if (
              !statusChanged ||
              window.confirm(
                "Xác nhận thay đổi trạng thái làm việc của nhân viên?",
              )
            )
              updateEmployee.mutate(editing);
          }}
        >
          {!editing.userId ? (
            <div className="rounded-xl border border-current/15 p-4 md:col-span-2 xl:col-span-3">
              <label className="text-sm font-bold text-neutral-800">
                Tìm tài khoản USER để liên kết
                <input
                  className={`${fieldClass} mt-2`}
                  onChange={(event) => setAccountSearch(event.target.value)}
                  placeholder="Tên hoặc email"
                  value={accountSearch}
                />
              </label>
              <button
                className="mt-2 min-h-10 rounded-lg border border-neutral-300 px-4 text-sm font-semibold"
                disabled={accountSearch.trim().length < 2}
                onClick={() => {
                  setEditForm((current) => ({
                    ...current,
                    userId: "",
                    email: editing.email,
                  }));
                  setAccountQuery(accountSearch.trim());
                }}
                type="button"
              >
                Tìm tài khoản
              </button>
              {accounts.isError ? (
                <p className="mt-2 text-xs text-red-600" role="alert">
                  Không tải được danh sách tài khoản. Vui lòng tìm lại.
                </p>
              ) : null}
              <label className="mt-3 block text-sm font-bold text-neutral-800">
                Tài khoản
                <select
                  className={`${fieldClass} mt-2`}
                  onChange={(event) => {
                    const user = accounts.data?.data.find(
                      (item) => item.id === event.target.value,
                    );
                    setEditForm((current) => ({
                      ...current,
                      userId: event.target.value,
                      email: user?.email || editing.email,
                    }));
                  }}
                  value={editForm.userId}
                >
                  <option value="">Chưa liên kết</option>
                  {accounts.data?.data
                    .filter(
                      (user) =>
                        user.isEmailVerified &&
                        !rows.some((employee) => employee.userId === user.id),
                    )
                    .map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.fullName || user.email} · {user.email}
                      </option>
                    ))}
                </select>
              </label>
              <p className="mt-2 text-xs text-neutral-600">
                Địa chỉ email trong hồ sơ sẽ khớp với tài khoản đã xác minh. Sau
                khi lưu, không thể liên kết hồ sơ với tài khoản khác.
              </p>
            </div>
          ) : null}
          <div className="flex items-start justify-between md:col-span-2 xl:col-span-3">
            <div>
              <h2 className="text-lg font-bold text-neutral-950">
                Cập nhật {editing.fullName}
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                {editing.employeeCode} · Các thay đổi quan trọng được ghi vào
                lịch sử thao tác.
              </p>
            </div>
            <button
              aria-label="Đóng biểu mẫu chỉnh sửa"
              className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100"
              onClick={() => setEditing(null)}
              type="button"
            >
              <X className="size-5" />
            </button>
          </div>
          <label className="text-sm font-bold text-neutral-800">
            Phòng ban
            <select
              className={`${fieldClass} mt-2`}
              onChange={(e) =>
                setEditForm((current) => ({
                  ...current,
                  departmentId: e.target.value,
                }))
              }
              required
              value={editForm.departmentId}
            >
              {departments.data?.data.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-bold text-neutral-800">
            Vị trí
            <input
              className={`${fieldClass} mt-2`}
              onChange={(e) =>
                setEditForm((current) => ({
                  ...current,
                  position: e.target.value,
                }))
              }
              required
              value={editForm.position}
            />
          </label>
          <label className="text-sm font-bold text-neutral-800">
            Trạng thái
            <select
              className={`${fieldClass} mt-2`}
              onChange={(e) =>
                setEditForm((current) => ({
                  ...current,
                  employmentStatus: e.target.value as EmploymentStatus,
                }))
              }
              value={editForm.employmentStatus}
            >
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-bold text-neutral-800">
            Loại hợp đồng
            <select
              className={`${fieldClass} mt-2`}
              onChange={(e) =>
                setEditForm((current) => ({
                  ...current,
                  contractType: e.target.value,
                }))
              }
              value={editForm.contractType}
            >
              <option value="">Chưa xác định</option>
              <option value="FULL_TIME">Toàn thời gian</option>
              <option value="PART_TIME">Bán thời gian</option>
              <option value="PROBATION">Thử việc</option>
              <option value="CONTRACTOR">Cộng tác</option>
            </select>
          </label>
          <label className="text-sm font-bold text-neutral-800">
            Lương cơ bản
            <input
              className={`${fieldClass} mt-2`}
              inputMode="numeric"
              onChange={(e) =>
                setEditForm((current) => ({
                  ...current,
                  baseSalary: formatVndInput(e.target.value),
                }))
              }
              placeholder="7.000.000"
              type="text"
              value={editForm.baseSalary}
            />
          </label>
          {updateEmployee.error ? (
            <p className="self-end text-sm font-semibold text-red-700">
              {updateEmployee.error instanceof ApiError
                ? updateEmployee.error.message
                : "Không thể cập nhật nhân viên."}
            </p>
          ) : null}
          <div className="flex justify-end md:col-span-2 xl:col-span-3">
            <button
              className="min-h-11 rounded-xl bg-neutral-950 px-6 text-sm font-bold text-white disabled:opacity-50"
              disabled={updateEmployee.isPending}
              type="submit"
            >
              {updateEmployee.isPending ? "Đang cập nhật..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      ) : null}

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="workspace-record-table min-w-[980px] w-full text-left">
          <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              <th className="px-5 py-3">Nhân viên</th>
              <th className="px-5 py-3">Phòng ban</th>
              <th className="px-5 py-3">Vị trí</th>
              <th className="px-5 py-3">Trạng thái</th>
              <th className="px-5 py-3 text-right">Lương cơ bản</th>
              <th aria-label="Thao tác" className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {employees.isPending ? (
              <tr>
                <td className="p-5" colSpan={6}>
                  <div className="h-14 animate-pulse rounded-xl bg-neutral-100" />
                </td>
              </tr>
            ) : null}
            {employees.isError ? (
              <tr>
                <td className="p-8 text-center" colSpan={6}>
                  <p className="font-bold">
                    Không tải được danh sách nhân viên
                  </p>
                  <button
                    className="mt-3 text-sm font-bold text-primary-700"
                    onClick={() => void employees.refetch()}
                    type="button"
                  >
                    Thử lại
                  </button>
                </td>
              </tr>
            ) : null}
            {!employees.isPending && !employees.isError && rows.length === 0 ? (
              <tr>
                <td className="p-10 text-center" colSpan={6}>
                  <UserRoundPlus className="mx-auto size-9 text-neutral-400" />
                  <p className="mt-3 font-bold text-neutral-950">
                    Chưa có nhân viên phù hợp
                  </p>
                  <p className="mt-1 text-sm text-neutral-600">
                    Tài khoản đã đăng ký chỉ xuất hiện ở đây sau khi được liên
                    kết với hồ sơ nhân sự.
                  </p>
                  <button
                    className="mt-4 min-h-11 rounded-xl border border-primary-600 px-4 text-sm font-semibold text-primary-700 hover:bg-primary-50"
                    onClick={() => setCreating(true)}
                    type="button"
                  >
                    Chọn tài khoản để thêm nhân viên
                  </button>
                </td>
              </tr>
            ) : null}
            {rows.map((employee) => (
              <tr className="border-t border-neutral-100" key={employee.id}>
                <td data-label="Nhân viên" className="px-5 py-4">
                  <p className="font-bold text-neutral-950">
                    {employee.fullName}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    {employee.employeeCode} · {employee.email}
                  </p>
                </td>
                <td
                  data-label="Phòng ban"
                  className="px-5 py-4 text-sm text-neutral-700"
                >
                  {employee.departmentName}
                </td>
                <td
                  data-label="Vị trí"
                  className="px-5 py-4 text-sm text-neutral-700"
                >
                  {employee.position}
                </td>
                <td data-label="Trạng thái" className="px-5 py-4">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                    {statusLabels[employee.employmentStatus]}
                  </span>
                </td>
                <td
                  data-label="Lương cơ bản"
                  className="px-5 py-4 text-right font-mono text-sm font-bold text-neutral-800"
                >
                  {salary(employee.baseSalary)}
                </td>
                <td data-label="Thao tác" className="px-5 py-4">
                  <button
                    className="min-h-9 rounded-lg border border-neutral-300 px-3 text-xs font-bold text-neutral-800 hover:bg-neutral-50"
                    onClick={() => beginEdit(employee)}
                    type="button"
                  >
                    Chỉnh sửa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
