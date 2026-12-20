import { useEffect, useState } from "react";
import { budgetScenarios, comparePairs, guides } from "../data/collections";
import {
  estimateMonthlyCost,
  getLogoPath,
  getPreviewPath,
  itemBySlug,
  pricedItems,
  type BillingCycle,
  type BookingTool,
} from "../lib/catalog";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n";
import { formatMoney, getBillingModelLabel, getCategoryLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

interface GuideDoc {
  title: string;
  summary: string;
  published: string;
  readMinutes: number;
  sections: Array<{ heading: string; paragraphs: string[]; bullets?: string[] }>;
  tables: Array<{ title: string; headers: string[]; rows: string[][] }>;
  faqs: Array<{ question: string; answer: string }>;
  sources: Array<{ label: string; url: string }>;
}

const guideLoaders: Record<string, () => Promise<GuideDoc>> = {
  "scheduling-pricing-models-2026:en": () => import("../data/guides/scheduling-pricing-models-2026.en.json").then((m) => m.default as GuideDoc),
  "scheduling-pricing-models-2026:zh": () => import("../data/guides/scheduling-pricing-models-2026.zh.json").then((m) => m.default as GuideDoc),
  "per-seat-vs-per-calendar-pricing:en": () => import("../data/guides/per-seat-vs-per-calendar-pricing.en.json").then((m) => m.default as GuideDoc),
  "per-seat-vs-per-calendar-pricing:zh": () => import("../data/guides/per-seat-vs-per-calendar-pricing.zh.json").then((m) => m.default as GuideDoc),
  "service-booking-volume-tiers-guide:en": () => import("../data/guides/service-booking-volume-tiers-guide.en.json").then((m) => m.default as GuideDoc),
  "service-booking-volume-tiers-guide:zh": () => import("../data/guides/service-booking-volume-tiers-guide.zh.json").then((m) => m.default as GuideDoc),
  "scheduling-migration-calendar-rfp:en": () => import("../data/guides/scheduling-migration-calendar-rfp.en.json").then((m) => m.default as GuideDoc),
  "scheduling-migration-calendar-rfp:zh": () => import("../data/guides/scheduling-migration-calendar-rfp.zh.json").then((m) => m.default as GuideDoc),
};

export function ToolDetailView({ slug, locale, t }: { slug: string; locale: SiteLocale; t: Messages }) {
  const tool = itemBySlug.get(slug);
  if (!tool) return null;
  const related = comparePairs.filter((p) => p.a === slug || p.b === slug).slice(0, 6);
  const hostSteps = [1, 3, 5, 10, 15, 20];
  const isZh = locale === "zh" || locale === "zh-tw";

  return (
    <main className="sw-wrap sw-page">
      <p style={{ margin: "0 0 18px" }}>
        <a href={localizePath("/", locale)}>← {t.toolBack}</a>
      </p>

      <div className="sw-tool-hero">
        <div>
          <div className="sw-row-id" style={{ marginBottom: 14 }}>
            <img className="sw-logo" src={getLogoPath(tool)} alt={`${tool.name} logo`} width={48} height={48} style={{ width: 48, height: 48 }} />
            <div>
              <h1>{tool.name}</h1>
              <div className="sw-row-meta">
                <span>{getCategoryLabel(tool.categoryKey, tool.category, locale)}</span>
                <span>{getBillingModelLabel(tool.billingModel, t)}</span>
                <span>{t.verifiedDate}</span>
              </div>
            </div>
          </div>

          <p className="sw-lead">{tool.summary}</p>
          <div className="sw-hero-ctas">
            <a className="sw-btn sw-btn-primary" href={tool.website} target="_blank" rel="noopener noreferrer">
              {t.visitSite}
            </a>
            <a className="sw-btn sw-btn-ghost" href={tool.pricingUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("price_opened", tool.slug)}>
              {t.viewPricing}
            </a>
            <a className="sw-btn sw-btn-ghost" href={localizePath("/submit", locale)}>
              {t.claimHeading}
            </a>
          </div>

          <div className="sw-card" style={{ marginTop: 22 }}>
            <h3>{t.toolPricingNote}</h3>
            <p><strong className="sw-num">{tool.priceLabel}</strong>{tool.planName ? ` · ${tool.planName}` : ""}</p>
            <p>{tool.note || t.legalDisclaimer}</p>
            {tool.freeTierSummary && <p>{t.freeTierPrefix} {tool.freeTierSummary}</p>}
          </div>
        </div>

        <img className="sw-tool-preview" src={getPreviewPath(tool)} alt={`${tool.name} live preview`} />
      </div>

      {tool.priced && tool.pricing && (
        <section style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: 24, marginBottom: 14 }}>{t.toolMatrixTitle}</h2>
          <div className="sw-table-wrap">
            <table className="sw-table">
              <thead>
                <tr>
                  <th>{t.calcHostsLabel}</th>
                  <th>{t.cycleAnnual} ({t.perMonth})</th>
                  <th>{t.cycleMonthly} ({t.perMonth})</th>
                  <th>Tier</th>
                </tr>
              </thead>
              <tbody>
                {hostSteps.map((h) => {
                  const ea = estimateMonthlyCost(tool, h, 500, "annual");
                  const em = estimateMonthlyCost(tool, h, 500, "monthly");
                  return (
                    <tr key={h}>
                      <td className="sw-num">{h} {h === 1 && t.hostsUnit === "hosts" ? "host" : t.hostsUnit}</td>
                      <td className="sw-num">{ea.oneTimeUsd ? `$${ea.oneTimeUsd} (${t.oneTimeLabel})` : formatMoney(ea.monthlyUsd)}</td>
                      <td className="sw-num">{em.oneTimeUsd ? `$${em.oneTimeUsd} (${t.oneTimeLabel})` : formatMoney(em.monthlyUsd)}</td>
                      <td>{ea.tierLabel}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 24, marginBottom: 14 }}>{t.toolRelatedPairs}</h2>
          <div className="sw-pair-grid">
            {related.map((p) => (
              <a key={p.slug} className="sw-card" href={localizePath(`/compare/${p.slug}`, locale)}>
                <h3>{isZh ? p.titleZh : p.titleEn}</h3>
                <p>{isZh ? p.angleZh : p.angleEn}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      <p className="sw-notice">{t.legalDisclaimer}</p>
    </main>
  );
}

export function CompareView({ pairSlug, locale, t }: { pairSlug?: string; locale: SiteLocale; t: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  const [hosts, setHosts] = useState(5);
  const [bookings, setBookings] = useState(500);
  const [cycle, setCycle] = useState<BillingCycle>("annual");

  const pair = pairSlug ? comparePairs.find((p) => p.slug === pairSlug) : undefined;
  const queryTools = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("tools") : null;
  const activeSlugs = pair
    ? [pair.a, pair.b]
    : queryTools
      ? queryTools.split(",").filter((s) => itemBySlug.has(s)).slice(0, 3)
      : ["calendly", "cal-com", "acuity"];
  const activeTools = activeSlugs.map((s) => itemBySlug.get(s)!).filter(Boolean) as BookingTool[];

  return (
    <main className="sw-wrap sw-page">
      <h1>{pair ? (isZh ? pair.titleZh : pair.titleEn) : t.compareTitle}</h1>
      <p className="sw-lead">{pair ? (isZh ? pair.angleZh : pair.angleEn) : t.compareLead}</p>

      <div className="sw-toolbar" style={{ marginBottom: 20 }}>
        <label className="sw-check">
          <span>{t.calcHostsLabel}:</span>
          <select className="sw-select" value={hosts} onChange={(e) => setHosts(Number(e.target.value))}>
            {[1, 3, 5, 10, 15, 20].map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
        </label>
        <label className="sw-check">
          <span>{t.calcBookingsLabel}:</span>
          <select className="sw-select" value={bookings} onChange={(e) => setBookings(Number(e.target.value))}>
            {[100, 300, 500, 1500, 5000].map((b) => <option key={b} value={b}>{b.toLocaleString("en-US")}</option>)}
          </select>
        </label>
        <label className="sw-check">
          <span>{t.calcCycleLabel}:</span>
          <select className="sw-select" value={cycle} onChange={(e) => setCycle(e.target.value as BillingCycle)}>
            <option value="annual">{t.cycleAnnual}</option>
            <option value="monthly">{t.cycleMonthly}</option>
          </select>
        </label>
      </div>

      {activeTools.length > 0 ? (
        <div className="sw-table-wrap" style={{ marginBottom: 40 }}>
          <table className="sw-table">
            <thead>
              <tr>
                <th>Field</th>
                {activeTools.map((tool) => (
                  <th key={tool.slug}>
                    <a href={localizePath(`/tools/${tool.slug}`, locale)}>{tool.name}</a>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Billing model</td>
                {activeTools.map((tool) => <td key={tool.slug}>{getBillingModelLabel(tool.billingModel, t)}</td>)}
              </tr>
              <tr>
                <td>Published rate</td>
                {activeTools.map((tool) => <td key={tool.slug} className="sw-num">{tool.priceLabel}</td>)}
              </tr>
              <tr>
                <td>Est. cost ({hosts} {t.hostsUnit})</td>
                {activeTools.map((tool) => {
                  const est = estimateMonthlyCost(tool, hosts, bookings, cycle);
                  return (
                    <td key={tool.slug} className="sw-num" style={{ fontWeight: 700 }}>
                      {est.oneTimeUsd ? `$${est.oneTimeUsd} (${t.oneTimeLabel})` : est.monthlyUsd !== null ? `${formatMoney(est.monthlyUsd)}${t.perMonth}` : t.quoteLabel}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td>Annualized</td>
                {activeTools.map((tool) => {
                  const est = estimateMonthlyCost(tool, hosts, bookings, cycle);
                  return <td key={tool.slug} className="sw-num">{est.annualUsd !== null ? formatMoney(est.annualUsd) : "—"}</td>;
                })}
              </tr>
              <tr>
                <td>Free tier</td>
                {activeTools.map((tool) => <td key={tool.slug}>{tool.freeTierSummary || "—"}</td>)}
              </tr>
              <tr>
                <td>Notes</td>
                {activeTools.map((tool) => <td key={tool.slug}>{tool.note || tool.summary}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="sw-notice">{t.compareEmptyHint}</p>
      )}

      <h2 style={{ fontSize: 26, marginBottom: 16 }}>{t.comparePairsTitle}</h2>
      <div className="sw-pair-grid">
        {comparePairs.map((p) => (
          <a key={p.slug} className="sw-card" href={localizePath(`/compare/${p.slug}`, locale)}>
            <h3>{isZh ? p.titleZh : p.titleEn}</h3>
            <p>{isZh ? p.angleZh : p.angleEn}</p>
          </a>
        ))}
      </div>
    </main>
  );
}

export function BudgetView({ scenarioSlug, locale, t }: { scenarioSlug?: string; locale: SiteLocale; t: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  const sc = scenarioSlug ? budgetScenarios.find((s) => s.slug === scenarioSlug) : undefined;
  const hosts = sc?.hosts ?? 5;
  const bookings = sc?.bookingsPerMonth ?? 500;
  const cycle = sc?.cycle ?? "annual";
  const [saveMsg, setSaveMsg] = useState("");

  const ranked = pricedItems
    .map((item) => ({ item, est: estimateMonthlyCost(item, hosts, bookings, cycle) }))
    .filter((x) => !sc || sc.focusSlugs.includes(x.item.slug) || x.est.monthlyUsd !== null)
    .sort((a, b) => (a.est.monthlyUsd ?? 999999) - (b.est.monthlyUsd ?? 999999));

  async function saveScenario() {
    setSaveMsg("");
    const res = await fetch("/api/presets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: sc ? sc.titleEn : `${hosts} hosts / ${bookings} bookings`,
        hosts,
        bookingsPerMonth: bookings,
        billingCycle: cycle,
        slugs: (sc?.focusSlugs ?? ["calendly", "cal-com", "acuity"]).slice(0, 3),
      }),
    });
    if (res.ok) {
      setSaveMsg(t.budgetSavedOk);
      trackEvent("budget_saved", sc?.slug ?? "custom");
    } else {
      setSaveMsg(t.budgetUnlockHint);
    }
  }

  return (
    <main className="sw-wrap sw-page">
      <h1>{sc ? (isZh ? sc.titleZh : sc.titleEn) : t.budgetTitle}</h1>
      <p className="sw-lead">{sc ? (isZh ? sc.summaryZh : sc.summaryEn) : t.budgetLead}</p>

      <div className="sw-hero-ctas" style={{ marginBottom: 24 }}>
        <a className="sw-btn sw-btn-primary" href={`/api/export/sample?hosts=${hosts}&bookings=${bookings}&cycle=${cycle}`}>
          {t.exportSampleCta}
        </a>
        <button type="button" className="sw-btn sw-btn-ghost" onClick={saveScenario}>
          {t.budgetSaveBtn}
        </button>
      </div>
      {saveMsg && <p className="sw-notice" style={{ marginBottom: 20 }}>{saveMsg}</p>}

      {sc && (
        <div className="sw-table-wrap" style={{ marginBottom: 40 }}>
          <table className="sw-table">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Model</th>
                <th>Monthly ({hosts} {t.hostsUnit}, {bookings} {t.bookingsUnit})</th>
                <th>Annual</th>
                <th>Tier</th>
              </tr>
            </thead>
            <tbody>
              {ranked.slice(0, 12).map(({ item, est }) => (
                <tr key={item.slug}>
                  <td><a href={localizePath(`/tools/${item.slug}`, locale)}>{item.name}</a></td>
                  <td>{getBillingModelLabel(item.billingModel, t)}</td>
                  <td className="sw-num">{est.oneTimeUsd ? `$${est.oneTimeUsd} (${t.oneTimeLabel})` : formatMoney(est.monthlyUsd)}</td>
                  <td className="sw-num">{est.annualUsd !== null ? formatMoney(est.annualUsd) : "—"}</td>
                  <td>{est.tierLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="sw-pair-grid">
        {budgetScenarios.map((s) => (
          <a key={s.slug} className="sw-card" href={localizePath(`/budget/${s.slug}`, locale)}>
            <span className="sw-row-tag">{s.hosts} {t.hostsUnit} · {s.bookingsPerMonth.toLocaleString("en-US")} {t.bookingsUnit}</span>
            <h3>{isZh ? s.titleZh : s.titleEn}</h3>
            <p>{isZh ? s.summaryZh : s.summaryEn}</p>
          </a>
        ))}
      </div>
    </main>
  );
}

export function GuidesView({ guideSlug, locale, t }: { guideSlug?: string; locale: SiteLocale; t: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  const [doc, setDoc] = useState<GuideDoc | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!guideSlug) return;
    const langKey = isZh ? "zh" : "en";
    const loader = guideLoaders[`${guideSlug}:${langKey}`] || guideLoaders[`${guideSlug}:en`];
    if (!loader) {
      setMissing(true);
      return;
    }
    loader()
      .then((d) => {
        setDoc(d);
        setMissing(false);
      })
      .catch(() => setMissing(true));
  }, [guideSlug, isZh]);

  if (!guideSlug) {
    return (
      <main className="sw-wrap sw-page">
        <h1>{t.guidesTitle}</h1>
        <p className="sw-lead">{t.guidesLead}</p>
        <div className="sw-guide-grid">
          {guides.map((g) => (
            <a key={g.slug} className="sw-card" href={localizePath(`/guides/${g.slug}`, locale)}>
              <span className="sw-row-tag">{g.published} · {g.readMinutes} min</span>
              <h3>{isZh ? g.titleZh : g.titleEn}</h3>
              <p>{isZh ? g.summaryZh : g.summaryEn}</p>
            </a>
          ))}
        </div>
      </main>
    );
  }

  if (missing) {
    return (
      <main className="sw-wrap sw-page">
        <h1>{t.notFoundTitle}</h1>
        <a className="sw-btn sw-btn-primary" href={localizePath("/guides", locale)}>{t.guideBack}</a>
      </main>
    );
  }

  if (!doc) {
    return (
      <main className="sw-wrap sw-page">
        <p className="sw-lead">{t.loadingLabel}</p>
      </main>
    );
  }

  return (
    <main className="sw-wrap sw-page">
      <p style={{ margin: "0 0 18px" }}>
        <a href={localizePath("/guides", locale)}>← {t.guideBack}</a>
      </p>
      <article className="sw-article">
        <span className="sw-row-tag">{doc.published} · {doc.readMinutes} min</span>
        <h1>{doc.title}</h1>
        <p className="sw-lead">{doc.summary}</p>
        <p className="sw-notice">{t.guideDisclaimer}</p>

        {doc.sections.map((sec) => (
          <section key={sec.heading}>
            <h2>{sec.heading}</h2>
            {sec.paragraphs.map((p, i) => <p key={i} style={{ marginTop: 10 }}>{p}</p>)}
            {sec.bullets && (
              <ul style={{ marginTop: 10 }}>
                {sec.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            )}
          </section>
        ))}

        {doc.tables.map((tbl) => (
          <section key={tbl.title}>
            <h2 style={{ marginBottom: 10 }}>{tbl.title}</h2>
            <div className="sw-table-wrap">
              <table className="sw-table">
                <thead>
                  <tr>{tbl.headers.map((h) => <th key={h}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {tbl.rows.map((r, ri) => (
                    <tr key={ri}>{r.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}

        <section>
          <h2>{t.guideFaqTitle}</h2>
          {doc.faqs.map((faq) => (
            <div key={faq.question} style={{ marginTop: 14 }}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{faq.question}</h3>
              <p>{faq.answer}</p>
            </div>
          ))}
        </section>

        <section>
          <h2>{t.guideSourcesTitle}</h2>
          <ul>
            {doc.sources.map((src) => (
              <li key={src.url}>
                <a href={src.url} target="_blank" rel="noopener noreferrer">{src.label}</a>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </main>
  );
}
