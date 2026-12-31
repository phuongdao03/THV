import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import ceramics from "@/components/preview/heritage/ceramics.jpg";
import silk from "@/components/preview/heritage/silk-and-hat.jpg";
import weaving from "@/components/preview/heritage/weaving.jpg";
import { HeritageSymbols } from "./heritage-symbols";
import {
  HomeHeroAccountActions,
  HomeHeroPurposeMessage,
} from "./home-account-experience";
import styles from "./home-discovery.module.css";

// Editorial keywords only. Published works and their status come from FeaturedAssets.
const topics = [
  { title: "Nghề dệt", query: "dệt", image: weaving },
  { title: "Nghệ thuật gốm", query: "gốm", image: ceramics },
  { title: "Áo dài Việt Nam", query: "áo dài", image: silk },
];

export function HomeDiscovery({ preview }: { preview: boolean }) {
  return (
    <section
      id="gioi-thieu"
      className={`registry-hero ${styles.discovery}`}
      aria-labelledby="home-title"
    >
      <div className={styles.content}>
        <h1 id="home-title">Tinh Hoa Việt</h1>
        <form
          action="/works"
          aria-label="Tra cứu đề cử"
          className={styles.search}
          role="search"
        >
          <Search aria-hidden="true" size={20} />
          <label className="sr-only" htmlFor="home-quick-search">
            Tìm theo tên, câu chuyện hoặc lĩnh vực
          </label>
          <input
            id="home-quick-search"
            name="query"
            placeholder="Tìm đề cử, địa danh…"
            type="search"
            maxLength={120}
          />
          <button type="submit" aria-label="Tìm kiếm">
            <ArrowRight aria-hidden="true" />
          </button>
        </form>
        <div className={`registry-hero__actions ${styles.actions}`}>
          <HomeHeroAccountActions preview={preview} />
          <Link href="/works">
            Khám phá đề cử <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>
        <div className={styles.row}>
          <h2>Chủ đề nổi bật</h2>
          <Link href="/works">
            Xem tất cả đề cử <ArrowUpRight aria-hidden="true" size={20} />
          </Link>
        </div>
        <div className={styles.features}>
          {topics.map(({ title, query, image }, index) => (
            <Link
              key={query}
              href={{ pathname: "/works", query: { query } }}
              prefetch={false}
            >
              <div className={styles.cover}>
                <Image
                  src={image}
                  alt=""
                  fill
                  // Above 900px, subtract the grid gutters and the lead borders after page padding.
                  sizes={
                    index === 0
                      ? "(max-width: 680px) 92vw, (max-width: 900px) 46vw, (max-width: 1660px) calc(46.8vw - 42px), 735px"
                      : "(max-width: 680px) 92vw, (max-width: 900px) 23vw, (max-width: 1660px) calc(23.4vw - 20px), 369px"
                  }
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                />
              </div>
              <h3>
                {title} <ArrowUpRight aria-hidden="true" size={22} />
              </h3>
            </Link>
          ))}
        </div>
        <div className={styles.about}>
          <HeritageSymbols />
          <div>
            <h2>Suy tôn trí tuệ. Lưu truyền di sản.</h2>
            <HomeHeroPurposeMessage />
            <p className="registry-hero__copy--desktop">
              Tinh Hoa Việt giới thiệu những giá trị tiêu biểu của con người, tổ
              chức, tri thức, văn hóa và sáng tạo Việt Nam qua hồ sơ có căn cứ.
              Tại đây, công chúng có thể khám phá đề cử, theo dõi trạng thái xác
              lập và đối chiếu thông tin được công bố.
            </p>
            <div className={styles.documents}>
              <Link href="/process" prefetch={false}>
                Xem quy trình <ArrowRight aria-hidden="true" size={16} />
              </Link>
              <Link href="#van-ban-thanh-lap">
                Xem văn bản thành lập{" "}
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </div>
          </div>
        </div>
        <dl className="registry-hero__summary">
          <div>
            <dt>Đề cử</dt>
            <dd>Theo tiêu chí</dd>
          </div>
          <div>
            <dt>Xác lập</dt>
            <dd>Theo quyết định</dd>
          </div>
          <div>
            <dt>Tra cứu</dt>
            <dd>Có thể đối chiếu</dd>
          </div>
        </dl>
        <div className="registry-hero__provenance">
          <span className="registry-hero__provenance-label">
            Thông tin thành lập
          </span>
          <p className="registry-hero__organization">
            Trung tâm Xác lập Tinh Hoa Việt trực thuộc Viện Những Vấn đề Phát
            triển (VIDS), được thành lập theo Quyết định số 55 ngày 02/01/2026.
          </p>
        </div>
      </div>
    </section>
  );
}
