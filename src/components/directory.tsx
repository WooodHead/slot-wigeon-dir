import { useEffect, useMemo, useState } from "react";
import {
  estimateMonthlyCost,
  getBenchmarkStats,
  getLogoPath,
  getPreviewPath,
  itemBySlug,
  items,
  type BillingCycle,
  type BillingModel,
} from "../lib/catalog";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n";
import { formatMoney, formatTemplate, getBillingModelLabel, getCategoryLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

interface DiscoveredRepo {
  slug: string;
  name: string;
  website: string;
  topic: string;
  stars: number;
  sourceUpdatedAt: string;
}

const HOST_PRESETS = [1, 3, 5, 10, 20];
const BOOKING_PRESETS = [100, 500, 1500, 5000];

const GUIDE_CARDS = [
  {
    slug: "scheduling-pricing-models-2026",
    titleEn: "Appointment Scheduling Pricing Models Explained (2026)",
    titleZh: "2026 年预约排班软件四种定价模式拆解",
    summaryEn: "Breakdown of per-seat, per-calendar, booking-volume, and open-source scheduling costs using 27 live-verified models.",
    summaryZh: "结合 27 套实价核验模型，拆解按席位、按日历、按预约量与开源自建费用结构。",
  },
  {
    slug: "per-seat-vs-per-calendar-pricing",
    titleEn: "Per-Seat vs Per-Calendar Pricing: Break-Even Headcount",
    titleZh: "按席位与按日历计费：团队规模盈亏平衡测算",
    summaryEn: "Find the exact host count where flat calendar bundles outperform per-seat scheduling subscriptions.",
    summaryZh: "测算固定日历包在多少成员规模下优于按席位订阅方案。",
  },
  {
    slug: "service-booking-volume-tiers-guide",
    titleEn: "Booking-Volume Tiers & Seasonal Cap Cliffs",
    titleZh: "按预约量阶梯收费与旺季上限跳档指南",
    summaryEn: "How active-booking limits and monthly caps behave during peak booking months.",
    summaryZh: "解析活跃预约上限与月度总量封顶在业务旺季时的真实费用变化。",
  },
  {
    slug: "scheduling-migration-calendar-rfp",
    titleEn: "Scheduling Software Migration & RFP Checklist",
    titleZh: "排班软件选型招标与日历迁移核对清单",
    summaryEn: "Check calendar sync, round-robin rules, webhooks, annual lock-ins, and internal sign-off.",
    summaryZh: "核对日历同步、轮询规则、数据导出、年付条款与内部预算要点。",
  },
];

export function DirectoryHome({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const [hosts, setHosts] = useState(5);
  const [bookings, setBookings] = useState(500);
  const [cycle, setCycle] = useState<BillingCycle>("annual");
  const [model, setModel] = useState<"all" | BillingModel>("all");
  const [query, setQuery] = useState("");
  const [pricedOnly, setPricedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"benchmark" | "cost" | "name">("benchmark");
  const [selected, setSelected] = useState<string[]>([]);
  const [discovered, setDiscovered] = useState<DiscoveredRepo[]>([]);

  useEffect(() => {
    trackEvent("directory_visit");
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: DiscoveredRepo[] }>) : null))
      .then((d) => {
        if (d?.items) setDiscovered(d.items.slice(0, 6));
      })
      .catch(() => {});
  }, []);

  const stats = useMemo(() => getBenchmarkStats(hosts, bookings, cycle), [hosts, bookings, cycle]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (model !== "all" && item.billingModel !== model) return false;
      if (pricedOnly && !item.priced) return false;
      if (q) {
        const hay = `${item.name} ${item.category} ${item.summary} ${item.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "cost") {
      return [...list].sort((a, b) => {
        const ea = estimateMonthlyCost(a, hosts, bookings, cycle).monthlyUsd;
        const eb = estimateMonthlyCost(b, hosts, bookings, cycle).monthlyUsd;
        if (ea === null && eb === null) return a.name.localeCompare(b.name);
        if (ea === null) return 1;
        if (eb === null) return -1;
        return ea - eb;
      });
    }
    return list;
  }, [model, pricedOnly, query, sortBy, hosts, bookings, cycle]);

  function toggleCompare(slug: string) {
    setSelected((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) return prev;
      trackEvent("compare_added", slug);
      return [...prev, slug];
    });
  }

  function openCompare() {
    if (selected.length < 2) return;
    trackEvent("compare_opened", selected.join(","));
    const href = localizePath(`/compare?tools=${encodeURIComponent(selected.join(","))}`, locale);
    window.location.href = href;
  }

  const compareHref =
    selected.length >= 2
      ? localizePath(`/compare?tools=${encodeURIComponent(selected.join(","))}`, locale)
      : localizePath("/compare", locale);
  const sampleHref = `/api/export/sample?hosts=${hosts}&bookings=${bookings}&cycle=${cycle}`;
  const isZh = locale === "zh" || locale === "zh-tw";

  return (
    <main>
      <section className="sw-hero">
        <div className="sw-wrap sw-hero-grid">
          <div>
            <span className="sw-eyebrow">{t.heroEyebrow}</span>
            <h1>{t.heroTitle}</h1>
            <p className="sw-hero-lead">{t.heroLead}</p>
            <div className="sw-hero-ctas">
              <a
                className="sw-btn sw-btn-primary"
                href={sampleHref}
                onClick={() => trackEvent("sample_download")}
              >
                {t.heroPrimaryCta}
              </a>
              <a className="sw-btn sw-btn-ghost" href={compareHref}>
                {t.heroSecondaryCta}
              </a>
            </div>
            <p className="sw-hero-note">{t.heroFootnote}</p>
          </div>

          <aside className="sw-calc" aria-label={t.calcTitle}>
            <div>
              <h2>{t.calcTitle}</h2>
              <p className="sw-calc-sub">{t.calcSubtitle}</p>
            </div>

            <div className="sw-calc-group">
              <span className="sw-calc-label">{t.calcHostsLabel}</span>
              <div className="sw-pill-row">
                {HOST_PRESETS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    className="sw-pill"
                    data-active={hosts === h}
                    onClick={() => {
                      setHosts(h);
                      trackEvent("budget_changed", `hosts-${h}`);
                    }}
                  >
                    {h} {h === 1 && t.hostsUnit === "hosts" ? "host" : t.hostsUnit}
                  </button>
                ))}
              </div>
            </div>

            <div className="sw-calc-group">
              <span className="sw-calc-label">{t.calcBookingsLabel}</span>
              <div className="sw-pill-row">
                {BOOKING_PRESETS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    className="sw-pill"
                    data-active={bookings === b}
                    onClick={() => {
                      setBookings(b);
                      trackEvent("budget_changed", `bookings-${b}`);
                    }}
                  >
                    {b >= 1000 ? `${(b / 1000).toFixed(b % 1000 === 0 ? 0 : 1)}k` : b}
                  </button>
                ))}
              </div>
            </div>

            <div className="sw-calc-group">
              <span className="sw-calc-label">{t.calcCycleLabel}</span>
              <div className="sw-pill-row">
                {(["annual", "monthly"] as BillingCycle[]).map((cy) => (
                  <button
                    key={cy}
                    type="button"
                    className="sw-pill"
                    data-active={cycle === cy}
                    onClick={() => {
                      setCycle(cy);
                      trackEvent("budget_changed", cy);
                    }}
                  >
                    {cy === "annual" ? t.cycleAnnual : t.cycleMonthly}
                  </button>
                ))}
              </div>
            </div>

            <div className="sw-calc-readout">
              <div>
                <span className="sw-calc-metric-label">{t.calcLowestLabel}</span>
                <span className="sw-calc-metric-val">
                  {stats.lowestCost !== null ? `${formatMoney(stats.lowestCost)}${t.perMonth}` : "—"}
                </span>
                <span className="sw-calc-metric-sub">{stats.lowestTool?.name ?? "—"}</span>
              </div>
              <div>
                <span className="sw-calc-metric-label">{t.calcMedianLabel}</span>
                <span className="sw-calc-metric-val">
                  {stats.medianCost !== null ? `${formatMoney(stats.medianCost)}${t.perMonth}` : "—"}
                </span>
                <span className="sw-calc-metric-sub">
                  {hosts} {t.hostsUnit} · {bookings.toLocaleString("en-US")} {t.bookingsUnit}
                </span>
              </div>
            </div>
            <p className="sw-calc-note">{t.calcSpreadNote}</p>
          </aside>
        </div>
      </section>

      <section className="sw-wrap sw-controls" id="directory">
        <div className="sw-tabs" role="tablist" aria-label={t.navDirectory}>
          {(
            [
              ["all", t.modelAll],
              ["seat", t.modelSeat],
              ["calendar-tier", t.modelCalendar],
              ["volume-tier", t.modelVolume],
              ["free-oss", t.modelOss],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={model === key}
              className="sw-tab"
              data-active={model === key}
              onClick={() => setModel(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="sw-toolbar">
          <input
            type="search"
            className="sw-search"
            value={query}
            placeholder={t.searchPlaceholder}
            onChange={(e) => {
              setQuery(e.target.value);
              if (e.target.value.length === 3) trackEvent("search_used", e.target.value.slice(0, 24));
            }}
            aria-label={t.searchPlaceholder}
          />
          <select
            className="sw-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label={t.sortBenchmark}
          >
            <option value="benchmark">{t.sortBenchmark}</option>
            <option value="cost">{t.sortCostAsc}</option>
            <option value="name">{t.sortNameAsc}</option>
          </select>
          <label className="sw-check">
            <input type="checkbox" checked={pricedOnly} onChange={(e) => setPricedOnly(e.target.checked)} />
            <span>{t.pricedOnly}</span>
          </label>
        </div>

        <p className="sw-count">
          {formatTemplate(t.showingCount, { shown: filtered.length, total: items.length })} · {t.verifiedDate}
        </p>
      </section>

      <section className="sw-wrap">
        {filtered.length === 0 ? (
          <div className="sw-card">
            <p>{t.noResults}</p>
            <div>
              <button
                type="button"
                className="sw-btn sw-btn-ghost sw-btn-sm"
                onClick={() => {
                  setQuery("");
                  setModel("all");
                  setPricedOnly(false);
                }}
              >
                {t.resetFilters}
              </button>
            </div>
          </div>
        ) : (
          <div className="sw-grid">
            {filtered.map((item) => {
              const est = estimateMonthlyCost(item, hosts, bookings, cycle);
              const isSelected = selected.includes(item.slug);
              const toolHref = localizePath(`/tools/${item.slug}`, locale);
              return (
                <article key={item.slug} className="sw-row">
                  <div className="sw-row-head">
                    <div className="sw-row-id">
                      <img
                        className="sw-logo"
                        src={getLogoPath(item)}
                        alt={`${item.name} logo`}
                        width={38}
                        height={38}
                        loading="lazy"
                      />
                      <div className="sw-row-titles">
                        <a className="sw-row-name" href={toolHref} onClick={() => trackEvent("tool_opened", item.slug)}>
                          {item.name}
                        </a>
                        <div className="sw-row-meta">
                          <span>{getCategoryLabel(item.categoryKey, item.category, locale)}</span>
                          <span>{getBillingModelLabel(item.billingModel, t)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="sw-row-price">
                      <span className="sw-price-val">
                        {est.oneTimeUsd
                          ? `$${est.oneTimeUsd}`
                          : est.monthlyUsd !== null
                            ? formatMoney(est.monthlyUsd)
                            : t.quoteLabel}
                      </span>
                      <span className="sw-price-sub">
                        {est.oneTimeUsd
                          ? t.oneTimeLabel
                          : est.monthlyUsd !== null
                            ? `${t.perMonth} · ${hosts} ${hosts === 1 && t.hostsUnit === "hosts" ? "host" : t.hostsUnit}`
                            : est.overCap
                              ? est.tierLabel
                              : item.priceLabel}
                      </span>
                    </div>
                  </div>

                  <div className="sw-row-body">
                    <p className="sw-row-summary">{item.summary}</p>
                    <a href={toolHref} aria-label={item.name} onClick={() => trackEvent("tool_opened", item.slug)}>
                      <img
                        className="sw-thumb"
                        src={getPreviewPath(item)}
                        alt={`${item.name} website preview`}
                        width={128}
                        height={80}
                        loading="lazy"
                      />
                    </a>
                  </div>

                  <div className="sw-row-foot">
                    <span className="sw-row-tag">
                      {item.billingModel === "free-oss"
                        ? item.ossLicense || t.ossBadge
                        : item.freeTierSummary
                          ? `${t.freeTierPrefix} ${item.freeTierSummary}`
                          : item.priceLabel}
                    </span>
                    <div className="sw-row-actions">
                      <button
                        type="button"
                        className={`sw-btn sw-btn-sm ${isSelected ? "sw-btn-primary" : "sw-btn-ghost"}`}
                        aria-pressed={isSelected}
                        onClick={() => toggleCompare(item.slug)}
                      >
                        {isSelected ? t.compared : t.compare}
                      </button>
                      <a className="sw-btn sw-btn-ghost sw-btn-sm" href={toolHref}>
                        {t.viewDetails}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="sw-band">
        <div className="sw-wrap">
          <div className="sw-section-head">
            <div>
              <h2>{t.ossRadarTitle}</h2>
              <p>{t.ossRadarLead}</p>
            </div>
            <a className="sw-btn sw-btn-ghost sw-btn-sm" href={localizePath("/budget", locale)}>
              {t.navBudget}
            </a>
          </div>
          {discovered.length === 0 ? (
            <p className="sw-lead">{t.ossRadarEmpty}</p>
          ) : (
            <div className="sw-oss-list">
              {discovered.map((repo) => (
                <div key={repo.slug} className="sw-card-flat">
                  <div className="sw-row-meta">
                    <span className="sw-num">{repo.stars.toLocaleString("en-US")} {t.ossStars}</span>
                    <span>{repo.topic}</span>
                  </div>
                  <h3 style={{ fontSize: 17 }}>
                    <a href={repo.website} target="_blank" rel="noopener noreferrer">
                      {repo.name}
                    </a>
                  </h3>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="sw-band-plain">
        <div className="sw-wrap">
          <div className="sw-section-head">
            <div>
              <h2>{t.guidesBandTitle}</h2>
              <p>{t.guidesBandLead}</p>
            </div>
            <a className="sw-btn sw-btn-ghost sw-btn-sm" href={localizePath("/guides", locale)}>
              {t.guideBack}
            </a>
          </div>
          <div className="sw-guide-grid">
            {GUIDE_CARDS.map((g) => (
              <div key={g.slug} className="sw-card">
                <h3>{isZh ? g.titleZh : g.titleEn}</h3>
                <p>{isZh ? g.summaryZh : g.summaryEn}</p>
                <div style={{ marginTop: "auto", paddingTop: 6 }}>
                  <a className="sw-btn sw-btn-ghost sw-btn-sm" href={localizePath(`/guides/${g.slug}`, locale)}>
                    {t.readGuide}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {selected.length > 0 && (
        <div className="sw-compare-bar" role="region" aria-label={t.navCompare}>
          <span className="sw-compare-names">
            {selected.map((s) => itemBySlug.get(s)?.name ?? s).join(" · ")}
          </span>
          <button type="button" className="sw-compare-clear" onClick={() => setSelected([])}>
            {t.clearSelection}
          </button>
          <button
            type="button"
            className="sw-btn sw-btn-primary sw-btn-sm"
            disabled={selected.length < 2}
            onClick={openCompare}
          >
            {`${t.compare} (${selected.length})`}
          </button>
        </div>
      )}
    </main>
  );
}
