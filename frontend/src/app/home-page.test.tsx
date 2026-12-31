import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import HomePage from "@/app/(public)/page";
import { AuthUserProvider } from "@/lib/auth/user-context";

vi.mock("@/components/public/featured-assets", () => ({
  FeaturedAssets: () => <div>Tài sản tiêu biểu</div>,
}));

describe("HomePage", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("keeps account entry links available in preview mode", () => {
    vi.stubEnv("NEXT_PUBLIC_RELEASE_MODE", "preview");
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /^Tinh Hoa Việt$/i,
      }),
    ).toBeDefined();
    const hero = document.querySelector(".registry-hero");
    expect(hero?.querySelector('a[href="/register"]')?.textContent).toContain(
      "Đăng ký",
    );
    expect(hero?.querySelector('a[href="/login"]')?.textContent).toContain(
      "Đăng nhập",
    );
    expect(hero?.querySelector('a[href="/works"]')?.textContent).toContain(
      "Khám phá đề cử",
    );
    expect(hero?.querySelector('form[action="/works"]')).not.toBeNull();
    expect(
      hero?.querySelector(".registry-hero__copy--desktop")?.textContent,
    ).toContain("đối chiếu thông tin được công bố");
    const missionLead = document.querySelector(".mission-section__lead");
    const missionSeal = missionLead?.nextElementSibling;
    expect(missionSeal?.classList.contains("mission-section__seal")).toBe(true);
    expect(missionSeal?.querySelector("img")).not.toBeNull();
    expect(
      missionSeal?.nextElementSibling?.classList.contains(
        "mission-section__invitation",
      ),
    ).toBe(true);
    expect(hero?.querySelectorAll(".registry-heritage img")).toHaveLength(1);
    expect(
      hero?.querySelector(".registry-heritage__logo")?.getAttribute("src"),
    ).toContain("logo-tinh-hoa-viet.png");
    expect(
      screen.getByRole("img", {
        name: "Biểu trưng Trung tâm Xác lập Tinh Hoa Việt",
      }),
    ).toBeDefined();
    expect(screen.queryByText(/Phiên bản V1|sau V1/)).toBeNull();
    expect(screen.queryByText("THV–VN–2026–0812")).toBeNull();
    expect(screen.queryByText("Khởi tạo hồ sơ")).toBeNull();
  });

  it("uses a single catalog search and genuine subject links without pilot records", () => {
    render(<HomePage />);
    const hero = document.getElementById("gioi-thieu")!;
    const forms = hero.querySelectorAll("form");
    expect(forms).toHaveLength(1);
    expect(forms.item(0).getAttribute("action")).toBe("/works");
    expect(
      forms.item(0).querySelector('input[type="search"][name="query"]'),
    ).not.toBeNull();
    const topics = [
      ...hero.querySelectorAll<HTMLAnchorElement>('a[href^="/works?"]'),
    ];
    expect(
      topics.map((a) => new URL(a.href).searchParams.get("query")),
    ).toEqual(["dệt", "gốm", "áo dài"]);
    expect(topics.every((a) => a.querySelector("img"))).toBe(true);
    expect(hero.querySelector('[href*="pilot="]')).toBeNull();
    expect(hero.textContent).toContain("Suy tôn trí tuệ. Lưu truyền di sản.");
  });

  it("presents the premium evidence registry and primary public actions", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /^Tinh Hoa Việt$/i,
      }),
    ).toBeDefined();
    const hero = document.querySelector(".registry-hero");
    expect(
      hero?.querySelector('a[href="/dossiers/new"]')?.textContent,
    ).toContain("Gửi hồ sơ đề cử");
    expect(hero?.querySelector('a[href="/process"]')?.textContent).toContain(
      "Xem quy trình",
    );
    expect(
      screen
        .getByRole("link", { name: "Xem văn bản thành lập" })
        .getAttribute("href"),
    ).toBe("#van-ban-thanh-lap");
    expect(
      screen.getByRole("search", { name: "Tìm kiếm đề cử" }),
    ).toBeDefined();
    expect(
      document.querySelector(".registry-hero [role='search']"),
    ).not.toBeNull();
    expect(
      document.querySelector(".home-featured [role='search']"),
    ).not.toBeNull();
    expect(
      screen.queryByText(/Bình chọn và cổng gửi đề cử sẽ được mở/i),
    ).toBeNull();
    expect(
      screen.getByText(
        "Khám phá đề cử có căn cứ, theo dõi hành trình xác lập giá trị Việt.",
      ),
    ).toBeDefined();
  });

  it("shows workspace actions instead of registration links for signed-in users", () => {
    render(
      <AuthUserProvider
        user={{
          id: "signed-in-user",
          email: "member@example.com",
          roles: ["USER"],
          accountType: "INDIVIDUAL_APPLICANT",
        }}
      >
        <HomePage />
      </AuthUserProvider>,
    );

    const hero = document.querySelector(".registry-hero");
    expect(hero?.querySelector('a[href="/register"]')).toBeNull();
    expect(hero?.querySelector('a[href="/login"]')).toBeNull();
    expect(hero?.querySelector('a[href="/workspace"]')?.textContent).toContain(
      "Không gian cá nhân",
    );
    expect(screen.queryByRole("link", { name: "Tạo tài khoản" })).toBeNull();
    expect(
      screen.getByText(
        "Khám phá đề cử có căn cứ, theo dõi hành trình xác lập giá trị Việt.",
      ),
    ).toBeDefined();
  });

  it("explains the public journey with three concrete verification steps", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Xem giá trị Việt theo ba bước rõ ràng.",
      }),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { level: 3, name: "Khám phá đề cử" }),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Đọc câu chuyện & hồ sơ",
      }),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Kiểm chứng thông tin",
      }),
    ).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: /Tra cứu bằng xác lập/i })
        .getAttribute("href"),
    ).toBe("/verify");
    expect(
      document.querySelectorAll(".journey-workflow__icon-frame"),
    ).toHaveLength(3);
  });

  it("puts establishment evidence and gallery immediately after the hero", () => {
    render(<HomePage />);
    const sections = [...document.querySelectorAll(".public-home > section")];
    const position = (className: string) =>
      sections.findIndex((section) => section.classList.contains(className));

    for (const className of [
      "mission-section",
      "institution-section",
      "home-journey",
      "home-audiences",
      "home-featured",
    ]) {
      expect(position(className)).toBeGreaterThan(0);
    }

    expect(sections[0]?.classList.contains("registry-hero")).toBe(true);
    expect(sections[1]?.id).toBe("van-ban-thanh-lap");
    expect(sections[2]?.id).toBe("thu-vien-anh");
    expect(position("mission-section")).toBeGreaterThan(2);
    expect(position("institution-section")).toBeLessThan(
      position("home-journey"),
    );
    expect(position("home-featured")).toBeLessThan(position("home-journey"));
  });

  it("publishes establishment evidence and the 2026 event dossier", () => {
    render(<HomePage />);

    expect(
      document.querySelector(".registry-hero__provenance")?.textContent,
    ).toContain("Quyết định số 55 ngày 02/01/2026");
    expect(
      screen.getByRole("heading", { name: /Trung tâm Xác lập Tinh Hoa Việt/ }),
    ).toBeDefined();
    expect(screen.getByText("Quyết định số 55")).toBeDefined();
    expect(screen.getByText("02/01/2026")).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: "Mở PDF bằng trình duyệt" })
        .getAttribute("href"),
    ).toBe("/assets/institution/decision.pdf");
    expect(
      screen
        .getByRole("link", { name: "Tải bản PDF để lưu hoặc chia sẻ" })
        .getAttribute("href"),
    ).toBe("/assets/institution/proposal-2026.pdf");
    expect(document.querySelector(".proposal-inline")).toBeDefined();
    expect(screen.queryByText("Đang chuẩn bị trình đọc tài liệu…")).toBeNull();
  });
});
