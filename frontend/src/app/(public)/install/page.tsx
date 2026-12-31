import type { Metadata } from "next";
import { Check, MonitorSmartphone, Share, SquarePlus } from "lucide-react";
import type { ReactNode } from "react";

import { PwaInstallAction } from "@/components/pwa/pwa-install-button";

export const metadata: Metadata = {
  title: "Hướng dẫn cài ứng dụng",
  description:
    "Cài Tinh Hoa Việt trên điện thoại iOS, Android hoặc máy tính từ trình duyệt.",
};

export default function InstallPage() {
  return (
    <div className="install-guide public-theme-surface min-h-[calc(100dvh-5rem)] px-5 py-8 sm:px-6 sm:py-16 lg:px-8">
      <div className="install-guide__content mx-auto max-w-5xl">
        <header className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--theme-accent)]">
            Ứng dụng Tinh Hoa Việt
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[var(--theme-text)] sm:text-6xl">
            Cài đặt trong vài bước
          </h1>
          <p className="mt-3 text-[0.95rem] leading-6 text-[var(--theme-muted)] sm:mt-5 sm:text-lg">
            Cài ứng dụng trên Android hoặc máy tính bằng Chrome hoặc Edge. Trên
            điện thoại iOS, thêm ứng dụng vào Màn hình chính từ Safari.
          </p>
          <div className="mt-5">
            <PwaInstallAction />
          </div>
        </header>

        <section className="mt-7 grid overflow-hidden border-y border-[var(--theme-border)] lg:grid-cols-2">
          <div className="py-6 sm:p-8 lg:p-10">
            <h2 className="text-lg font-semibold text-[var(--theme-text)] sm:text-xl">
              Cài theo trình duyệt của bạn
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--theme-muted)]">
              {[
                "Mở trang bằng Chrome hoặc Edge trên chính thiết bị muốn cài, không dùng chế độ ẩn danh.",
                "Nhấn nút Cài ứng dụng ở đầu trang. Khi trình duyệt hỗ trợ, xác nhận lời mời; nếu chưa có lời mời, làm theo cách cài thủ công bên cạnh.",
                "Trên điện thoại iOS, làm theo các bước trong Safari bên cạnh.",
              ].map((item) => (
                <li className="flex gap-3" key={item}>
                  <Check className="mt-1 size-4 shrink-0 text-[var(--theme-accent)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div
            id="install-device-steps"
            className="scroll-mt-28 border-t border-[var(--theme-border)] bg-[var(--theme-surface-soft)] py-6 sm:p-8 lg:border-l lg:border-t-0 lg:p-10"
          >
            <h2 className="text-lg font-semibold text-[var(--theme-text)] sm:text-xl">
              Hướng dẫn theo thiết bị
            </h2>
            <ol className="mt-6 space-y-6">
              <InstallStep icon={Share} title="Điện thoại iOS">
                Mở trang web trong Safari, chạm Chia sẻ, chọn Thêm vào Màn hình
                chính, bật Mở dưới dạng ứng dụng nếu có, rồi chạm Thêm.
              </InstallStep>
              <InstallStep icon={SquarePlus} title="Điện thoại Android">
                Trong Chrome, chạm ⋮ → Cài đặt và tạo lối tắt → Cài đặt. Tùy
                phiên bản, mục này có thể là Cài đặt ứng dụng hoặc Thêm vào màn
                hình chính.
              </InstallStep>
              <InstallStep icon={MonitorSmartphone} title="Máy tính">
                Trong Chrome, chọn ⋮ → Truyền, lưu và chia sẻ → Cài đặt trang
                dưới dạng ứng dụng. Trong Edge, chọn ⋯ → Công cụ khác → Ứng dụng
                → Cài đặt trang này dưới dạng ứng dụng. Bạn cũng có thể chọn
                biểu tượng cài ở thanh địa chỉ nếu thấy.
              </InstallStep>
            </ol>
            <p className="mt-6 text-sm leading-6 text-[var(--theme-muted)]">
              Sau khi cài, mở biểu tượng Tinh Hoa Việt để kiểm tra. Bạn có thể
              gỡ ứng dụng từ thiết bị khi không còn cần dùng.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

function InstallStep({
  children,
  icon: Icon,
  title,
}: {
  children: ReactNode;
  icon: typeof Share;
  title: string;
}) {
  return (
    <li className="flex gap-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--theme-border)] text-[var(--theme-accent)]">
        <Icon className="size-4" />
      </span>
      <div>
        <h3 className="font-bold text-[var(--theme-text)]">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-[var(--theme-muted)]">
          {children}
        </p>
      </div>
    </li>
  );
}
