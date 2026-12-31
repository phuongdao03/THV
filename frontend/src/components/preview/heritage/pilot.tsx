import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  House,
  Search,
  Users,
  Wallet,
  FolderOpen,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { HistoricalCertificatePresentation } from "@/components/certificates/historical-certificate-presentation";
import {
  CertificateViewer,
  DraftForm,
  Feed,
  ReviewQueue,
  Viewer,
} from "./interactions";
import ceramics from "./ceramics.jpg";
import weaving from "./weaving.jpg";
import silk from "./silk-and-hat.jpg";
import temple from "./temple-gate.jpg";
import s from "./pilot.module.css";

const works = [
  {
    id: "det",
    certificate: "MẪU-DET",
    title: "Sắc chỉ bên khung cửi",
    kind: "Nghề dệt",
    author: "Xưởng dệt",
    place: "Tây Bắc",
    image: weaving,
    alt: "Người thợ dệt vải đỏ trên khung cửi gỗ",
    story:
      "Một tấm vải bắt đầu từ những lượt căng sợi. Trên nền gỗ sẫm, từng đường chỉ đỏ hiện dần theo nhịp đưa thoi. Chỉ cần đổi cách luồn sợi, người thợ đã có thể tạo một nhịp hoa văn khác.",
  },
  {
    id: "gom",
    certificate: "MẪU-GOM",
    title: "Gốm Bát Tràng",
    kind: "Gốm",
    author: "Góc gốm",
    place: "Hà Nội",
    image: ceramics,
    alt: "Bát và bình gốm men nâu dưới ánh đèn",
    story:
      "Nhìn gần miệng bát, có thể thấy lớp men nâu chuyển từ hổ phách sang màu đất sẫm. Góc trưng bày nhỏ này đặt chiếc bát dùng hằng ngày cạnh những chiếc bình cao, để người xem so sánh dáng gốm và cách men đọng trên từng bề mặt.",
  },
  {
    id: "non",
    certificate: "MẪU-NON",
    title: "Nón lá xứ Huế",
    kind: "Trang phục",
    author: "Nếp Việt",
    place: "Huế",
    image: silk,
    alt: "Áo dài thêu hoa bên chiếc nón lá",
    story:
      "Những vòng tre mảnh giữ cho vành nón tròn đều. Trên nền áo dài, những đường khâu nhỏ ở mặt lá gợi nhắc đến đôi bàn tay đã chằm từng mũi chỉ.",
  },
  {
    id: "cong",
    certificate: null,
    title: "Dưới mái ngói xưa",
    kind: "Kiến trúc",
    author: "Ký ức phố",
    place: "Bắc Bộ",
    image: temple,
    alt: "Cổng gỗ với mái ngói cong dưới tán cây",
    story:
      "Từ khoảng sân bước vào, mắt người xem đi theo đường cong của mái ngói, rồi dừng ở những mảng chạm trên xà gỗ. Qua lớp cổng là một khoảng sáng khác, mở ra sân trong.",
  },
];
const menu = [
  ["home", "Trang chủ", House],
  ["works", "Khám phá", Compass],
  ["community", "Cộng đồng", Users],
  ["workspace", "Hồ sơ", FolderOpen],
  ["wallet", "Ví", Wallet],
] as const;
function SearchForm({ value = "" }: { value?: string }) {
  return (
    <form className={s.search} role="search" action="/ui-preview" method="get">
      <input type="hidden" name="pilot" value="works" />
      <Search aria-hidden="true" size={20} />
      <input
        type="search"
        name="q"
        aria-label="Tìm đề cử"
        defaultValue={value}
        placeholder="Tìm đề cử, địa danh…"
        maxLength={90}
      />
      <button aria-label="Tìm kiếm">
        <ArrowRight />
      </button>
    </form>
  );
}
function Collection({ home = false, q = "" }: { home?: boolean; q?: string }) {
  const normalized = (value: string) =>
    value
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replaceAll("đ", "d");
  const list = works.filter((w) =>
    normalized([w.title, w.place, w.kind].join(" ")).includes(
      normalized(q.trim()),
    ),
  );
  return (
    <>
      <div className={s.row}>
        <h2>
          {home ? "Đề cử nổi bật" : q ? "Kết quả tìm kiếm" : "Tất cả đề cử"}
        </h2>
        {home ? (
          <Link prefetch={false} href="?pilot=works">
            Xem tất cả <ArrowUpRight />
          </Link>
        ) : (
          q && <Link href="?pilot=works">Xóa tìm kiếm</Link>
        )}
      </div>
      {!list.length && <p role="status">Không có đề cử phù hợp.</p>}
      <div className={home ? s.feature : s.gallery}>
        {(home ? list.slice(0, 3) : list).map((w, i) => (
          <Link key={w.id} href={"?pilot=detail&id=" + w.id} prefetch={false}>
            <div className={s.cover}>
              <Image
                src={w.image}
                alt={w.alt}
                fill
                sizes={
                  home
                    ? "(max-width: 680px) 92vw, 48vw"
                    : "(max-width: 680px) 92vw, 42vw"
                }
                loading={i === 0 ? "eager" : "lazy"}
              />
            </div>
            <small>
              {w.kind} · {w.place}
            </small>
            <h3>
              {w.title} <ArrowUpRight />
            </h3>
          </Link>
        ))}
      </div>
    </>
  );
}
function Workspace() {
  return (
    <section className={s.narrow}>
      <small>Không gian người đề cử</small>
      <h1>Hồ sơ của tôi</h1>
      <div className={s.lead}>
        <small>Việc tiếp theo · Bản nháp</small>
        <h2>Hoàn thiện hồ sơ đề cử</h2>
        <p>
          Điền tên đề cử và chọn một tệp minh chứng để xem lại trước khi gửi.
        </p>
        <Link className={s.action} href="?pilot=form">
          Mở hồ sơ <ArrowRight />
        </Link>
      </div>
      <h2>Lối tắt</h2>
      {[
        ["review", "Thẩm định", "Chế độ xem mẫu của người thẩm định"],
        ["wallet", "Ví của tôi", "Số dư và lịch sử giao dịch"],
        ["saved", "Bài đã lưu", "Xem lại câu chuyện từ cộng đồng"],
      ].map(([key, label, note]) => (
        <Link className={s.line} key={key} href={"?pilot=" + key}>
          <span>
            <strong>{label}</strong>
            <br />
            {note}
          </span>
          <ArrowUpRight />
        </Link>
      ))}
    </section>
  );
}
function WalletPage() {
  return (
    <section className={s.narrow}>
      <small>Ví · Số liệu minh họa</small>
      <h1>Ví của tôi</h1>
      <div className={s.lead}>
        <span>Số dư khả dụng</span>
        <h2>1.250.000 ₫</h2>
        <p>Chưa bao gồm 200.000 ₫ đang chờ xác nhận.</p>
      </div>
      <h2>Lịch sử giao dịch</h2>
      {[
        ["Nạp tiền", "Chờ xác nhận", "+200.000 ₫", "0 ₫"],
        ["Phí hồ sơ", "Đã thanh toán", "−250.000 ₫", "250.000 ₫"],
        ["Nạp tiền", "Đã ghi nhận", "+1.500.000 ₫", "0 ₫"],
      ].map(([title, status, total, fee], i) => (
        <details key={status}>
          <summary>
            <span>
              {title}
              <small>{status}</small>
            </span>
            <strong>{total}</strong>
          </summary>
          <p>
            Mã giao dịch mẫu THV-00{3 - i} · Phí hồ sơ {fee}
          </p>
          {!i && (
            <p>
              Giao dịch chưa được ghi có. Không nạp lại trong khi chờ đối soát.
            </p>
          )}
        </details>
      ))}
    </section>
  );
}
export function HeritagePilot({
  screen,
  query,
  projectHref,
}: {
  projectHref: string;
  screen: string;
  query: Record<string, string | string[] | undefined>;
}) {
  const selected = works.find((w) => w.id === query.id);
  const item = selected ?? works[1]!;
  const active =
    (
      {
        detail: "works",
        saved: "community",
        profile: "community",
        form: "workspace",
        review: "workspace",
      } as Record<string, string>
    )[screen] ?? screen;
  const q = typeof query.q === "string" ? query.q.slice(0, 90) : "";
  function content() {
    switch (screen) {
      case "works":
        return (
          <>
            <h1>Khám phá</h1>
            <SearchForm value={q} />
            <Collection q={q} />
          </>
        );
      case "detail":
        if (query.id !== undefined && !selected) {
          return (
            <>
              <h1>Không tìm thấy tác phẩm</h1>
              <Link href="?pilot=works">Về Khám phá</Link>
            </>
          );
        }
        return (
          <article className={s.detail}>
            <Viewer image={item.image} alt={item.alt} />
            <div>
              <Link href="?pilot=works">
                <Compass /> Khám phá
              </Link>
              <h1>{item.title}</h1>
              <small>
                {item.kind} · {item.place}
              </small>
              <p>{item.story}</p>
              <Link href={"?pilot=profile&id=" + item.id}>
                Gặp {item.author} <ArrowUpRight />
              </Link>
              <section className={s.certificatePanel} aria-label="Bằng xác lập">
                {item.certificate ? (
                  <>
                    <small>Bằng minh họa · {item.certificate}</small>
                    <CertificateViewer key={item.id}>
                      <HistoricalCertificatePresentation
                        title={item.title}
                        recipient={item.author}
                        number={item.certificate}
                        issuer="Đơn vị minh họa"
                      />
                    </CertificateViewer>
                  </>
                ) : (
                  <p>Chưa có bằng xác lập được công bố.</p>
                )}
                <Link href="/verify" prefetch={false}>
                  Tra cứu bằng xác lập <ArrowUpRight size={18} />
                </Link>
              </section>
            </div>
          </article>
        );
      case "community":
      case "saved":
      case "profile":
        return (
          <Feed
            key={screen + item.id}
            screen={screen}
            items={screen === "profile" ? [item] : works}
          />
        );
      case "workspace":
        return <Workspace />;
      case "wallet":
        return <WalletPage />;
      case "form":
        return <DraftForm />;
      case "review":
        return <ReviewQueue items={works.slice(0, 3)} />;
      default:
        return (
          <>
            <div className={s.hero}>
              <h1>Tinh Hoa Việt</h1>
              <SearchForm />
            </div>
            <Collection home />
            <div className={s.band}>
              <h2>Chuyện từ cộng đồng</h2>
              <Link href="?pilot=community">
                Đọc bài viết <ArrowRight />
              </Link>
            </div>
          </>
        );
    }
  }
  return (
    <div className="public-shell">
      <div className={s.pilot}>
        <div className={s.masthead}>
          <header>
            <Link aria-label="Trang chủ Tinh Hoa Việt" href="?pilot=home">
              <Image
                src="/assets/brand/logo-tinh-hoa-viet.png"
                width={46}
                height={46}
                alt=""
              />
              <span>
                THV <sup>2.0</sup>
              </span>
            </Link>
            <nav aria-label="Điều hướng chính">
              {menu.map(([key, label, Icon]) => (
                <Link
                  key={key}
                  prefetch={false}
                  href={"?pilot=" + key}
                  aria-current={active === key ? "page" : undefined}
                >
                  <Icon aria-hidden="true" />
                  {label}
                </Link>
              ))}
            </nav>
            <ThemeToggle />
          </header>
        </div>
        <main key={screen + q}>{content()}</main>
        <aside className={s.project} aria-label="Chức năng của dự án">
          <Link prefetch={false} href={projectHref}>
            {screen === "works"
              ? "Tra cứu trong danh sách đề cử"
              : screen === "detail"
                ? "Xem danh sách đề cử"
                : "Mở trang hiện hành"}{" "}
            <ArrowUpRight size={18} />
          </Link>
          {screen === "home" && (
            <Link prefetch={false} href="/dossiers/new">
              Gửi hồ sơ đề cử <ArrowRight size={18} />
            </Link>
          )}
        </aside>
        <footer>
          <span>Bản xem thử · Dữ liệu minh họa</span>
          <Link href="/process" prefetch={false}>
            <BookOpen /> Quy trình đề cử
          </Link>
          <Link href="/policies" prefetch={false}>
            Chính sách
          </Link>
        </footer>
      </div>
    </div>
  );
}
