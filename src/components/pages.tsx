import { lazy, Suspense, useEffect, useState, type FormEvent } from "react";
import { createWindseedAccountHook } from "../lib/shared-kit/directory-account-client";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n";
import { trackEvent } from "../lib/telemetry";

const PRODUCT_ID = "slot-wigeon-dir";
const FALLBACK_ORIGIN = "https://slotwigeon.windseed.app";
const useAccount = createWindseedAccountHook(PRODUCT_ID, FALLBACK_ORIGIN);

const FeedbackFormLazy = lazy(() => import("./feedback").then((m) => ({ default: m.FeedbackForm })));

export function PricingView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, startCheckout } = useAccount();
  const [msg, setMsg] = useState("");

  useEffect(() => {
    trackEvent("pricing_view");
  }, []);

  // 免前置登录直接发起结账
  async function buyPro() {
    trackEvent("checkout_started", "pro");
    const r = await startCheckout("pro");
    if (!r.ok && r.error) setMsg(r.error);
  }

  const zh = locale === "zh" || locale === "zh-tw";

  return (
    <main className="sw-wrap sw-page">
      <h1>{t.pricingTitle}</h1>
      <p className="sw-lead">{t.pricingLead}</p>
      {/* 未登录用户保留次级 Google 登录入口，便于已购用户恢复权限 */}
      {!account.loggedIn && (
        <div className="sw-notice" style={{ marginBottom: 20, maxWidth: 640, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <span>{zh ? "已有 Pro？使用 Google 登录恢复权限。" : "Already own Pro? Sign in with Google to restore access."}</span>
          <button
            type="button"
            className="sw-btn sw-btn-ghost sw-btn-sm"
            onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/pricing", locale)}`)}
          >
            {t.accountSignIn}
          </button>
        </div>
      )}
      {msg && <p className="sw-notice" style={{ marginBottom: 18 }}>{msg}</p>}

      <div className="sw-pricing-grid">
        <div className="sw-card">
          <h3>{t.freePlanTitle}</h3>
          <div className="sw-price-val" style={{ fontSize: 32 }}>{t.freePlanPrice}</div>
          <p>{t.freePlanDesc}</p>
          <div style={{ marginTop: "auto", paddingTop: 10 }}>
            <a className="sw-btn sw-btn-ghost" href="/api/export/sample">{t.exportSampleCta}</a>
          </div>
        </div>

        <div className="sw-card">
          <h3>{t.proPlanTitle}</h3>
          <div className="sw-price-val" style={{ fontSize: 32 }}>{t.proPlanPrice}</div>
          <p>{t.proPlanDesc}</p>
          <div style={{ marginTop: "auto", paddingTop: 10 }}>
            {account.active ? (
              <a className="sw-btn sw-btn-primary" href="/api/export/workbook">{t.exportFullCta}</a>
            ) : (
              <button type="button" className="sw-btn sw-btn-primary" onClick={buyPro}>
                {t.proPlanCta}
              </button>
            )}
          </div>
        </div>

        <div className="sw-card">
          <h3>{t.featuredPlanTitle}</h3>
          <div className="sw-price-val" style={{ fontSize: 32 }}>{t.featuredPlanPrice}</div>
          <p>{t.featuredPlanDesc}</p>
          <div style={{ marginTop: "auto", paddingTop: 10 }}>
            <a className="sw-btn sw-btn-ghost" href={localizePath("/submit", locale)}>
              {t.featuredPlanCta}
            </a>
          </div>
        </div>
      </div>

      <p className="sw-notice" style={{ marginTop: 28 }}>{t.legalDisclaimer}</p>
    </main>
  );
}

export function ExportView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, startCheckout } = useAccount();
  const [hosts, setHosts] = useState(5);
  const [bookings, setBookings] = useState(500);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [msg, setMsg] = useState("");

  // 导出页免前置登录直接发起结账
  async function unlock() {
    trackEvent("checkout_started", "pro");
    const r = await startCheckout("pro");
    if (!r.ok && r.error) setMsg(r.error);
  }

  return (
    <main className="sw-wrap sw-page">
      <h1>{t.exportTitle}</h1>
      <p className="sw-lead">{t.exportLead}</p>

      <div className="sw-toolbar" style={{ marginBottom: 24 }}>
        <label className="sw-check">
          <span>{t.calcHostsLabel}:</span>
          <select className="sw-select" value={hosts} onChange={(e) => setHosts(Number(e.target.value))}>
            {[1, 3, 5, 10, 15, 20, 30].map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
        </label>
        <label className="sw-check">
          <span>{t.calcBookingsLabel}:</span>
          <select className="sw-select" value={bookings} onChange={(e) => setBookings(Number(e.target.value))}>
            {[100, 300, 500, 1500, 3000, 5000].map((b) => <option key={b} value={b}>{b.toLocaleString("en-US")}</option>)}
          </select>
        </label>
        <label className="sw-check">
          <span>{t.calcCycleLabel}:</span>
          <select className="sw-select" value={cycle} onChange={(e) => setCycle(e.target.value as typeof cycle)}>
            <option value="annual">{t.cycleAnnual}</option>
            <option value="monthly">{t.cycleMonthly}</option>
          </select>
        </label>
      </div>

      <div className="sw-hero-ctas" style={{ marginBottom: 24 }}>
        <a
          className="sw-btn sw-btn-ghost"
          href={`/api/export/sample?hosts=${hosts}&bookings=${bookings}&cycle=${cycle}`}
          onClick={() => trackEvent("sample_download")}
        >
          {t.exportSampleCta}
        </a>
        {account.active ? (
          <a
            className="sw-btn sw-btn-primary"
            href={`/api/export/workbook?hosts=${hosts}&bookings=${bookings}&cycle=${cycle}`}
            onClick={() => trackEvent("export_download")}
          >
            {t.exportFullCta}
          </a>
        ) : (
          <>
            <button type="button" className="sw-btn sw-btn-primary" onClick={unlock}>
              {t.exportUnlockCta}
            </button>
            {!account.loggedIn && (
              <button
                type="button"
                className="sw-btn sw-btn-ghost"
                onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/export", locale)}`)}
              >
                {t.accountSignIn}
              </button>
            )}
          </>
        )}
      </div>

      {msg && <p className="sw-notice" style={{ marginBottom: 20 }}>{msg}</p>}

      <div className="sw-card" style={{ maxWidth: 680 }}>
        <h3>{t.exportSheetListTitle}</h3>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li><strong>Inputs</strong> — Host count, booking volume, billing cycle, and summary formulas.</li>
          <li><strong>Rate Comparison</strong> — Live Excel IF formulas for all 27 verified pricing models.</li>
          <li><strong>Team &amp; Volume Matrix</strong> — Monthly cost comparison across 1, 3, 5, 10, and 20 hosts.</li>
          <li><strong>Full Directory</strong> — All 137 scheduling tools with category, billing type, and verified URLs.</li>
          <li><strong>Routing &amp; Calendar Scorecard</strong> — Weighted procurement sheet for vendor finalists.</li>
        </ul>
      </div>
    </main>
  );
}

export function SubmitView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, startCheckout } = useAccount();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [topic, setTopic] = useState("Meeting scheduling");
  const [summary, setSummary] = useState("");
  const [offer, setOffer] = useState("");
  const [tier, setTier] = useState<"standard" | "badge" | "featured">("standard");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!account.loggedIn) {
      startGoogleSignIn(`${window.location.origin}${localizePath("/submit", locale)}`);
      return;
    }
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, website, topic, summary, offer, tier }),
      });
      const d = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
      if (!res.ok || !d.ok) {
        setMsg(d.error || "Unable to submit right now.");
      } else {
        trackEvent("vendor_submitted", tier);
        if (tier === "featured" && d.id) {
          trackEvent("checkout_started", "featured");
          const co = await startCheckout("featured", d.id);
          if (!co.ok && co.error) setMsg(co.error);
        } else {
          setMsg(t.submitSuccess);
          setName("");
          setWebsite("");
          setSummary("");
          setOffer("");
        }
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="sw-wrap sw-page">
      <h1>{t.submitTitle}</h1>
      <p className="sw-lead">{t.submitLead}</p>

      {!account.loggedIn && (
        <div className="sw-notice" style={{ marginBottom: 20, maxWidth: 640 }}>
          <p style={{ margin: "0 0 10px" }}>{t.submitSignInFirst}</p>
          <button
            type="button"
            className="sw-btn sw-btn-primary sw-btn-sm"
            onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/submit", locale)}`)}
          >
            {t.accountSignIn}
          </button>
        </div>
      )}

      <form className="sw-form" onSubmit={onSubmit}>
        <div className="sw-field">
          <label htmlFor="sw-sub-name">{t.submitNameLabel}</label>
          <input id="sw-sub-name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="sw-field">
          <label htmlFor="sw-sub-url">{t.submitUrlLabel}</label>
          <input id="sw-sub-url" type="url" required placeholder="https://" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>
        <div className="sw-field">
          <label htmlFor="sw-sub-topic">{t.submitTopicLabel}</label>
          <select id="sw-sub-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option>Meeting scheduling</option>
            <option>Sales routing</option>
            <option>Service booking</option>
            <option>Resource booking</option>
            <option>Class &amp; event booking</option>
            <option>Open source</option>
            <option>Scheduling API</option>
          </select>
        </div>
        <div className="sw-field">
          <label htmlFor="sw-sub-sum">{t.submitSummaryLabel}</label>
          <textarea id="sw-sub-sum" required minLength={10} value={summary} onChange={(e) => setSummary(e.target.value)} />
        </div>
        <div className="sw-field">
          <label htmlFor="sw-sub-offer">{t.submitOfferLabel}</label>
          <input id="sw-sub-offer" value={offer} onChange={(e) => setOffer(e.target.value)} />
        </div>
        <div className="sw-field">
          <label htmlFor="sw-sub-tier">{t.submitTierLabel}</label>
          <select id="sw-sub-tier" value={tier} onChange={(e) => setTier(e.target.value as typeof tier)}>
            <option value="standard">{t.tierStandard}</option>
            <option value="badge">{t.tierBadge}</option>
            <option value="featured">{t.tierFeatured}</option>
          </select>
        </div>
        {msg && <div className="sw-notice">{msg}</div>}
        <div>
          <button type="submit" className="sw-btn sw-btn-primary" disabled={busy}>
            {t.submitBtn}
          </button>
        </div>
      </form>
    </main>
  );
}

interface SubRow { id: string; name: string; website: string; tier: string; status: string }
interface PresetRow { id: string; label: string; hosts: number; bookings_per_month: number; billing_cycle: string }

export function AccountView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, signOut } = useAccount();
  const [subs, setSubs] = useState<SubRow[]>([]);
  const [presets, setPresets] = useState<PresetRow[]>([]);

  useEffect(() => {
    if (!account.loggedIn) return;
    fetch("/api/submissions", { credentials: "include" })
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: SubRow[] }>) : null))
      .then((d) => setSubs(d?.items ?? []))
      .catch(() => {});
    fetch("/api/presets", { credentials: "include" })
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: PresetRow[] }>) : null))
      .then((d) => setPresets(d?.items ?? []))
      .catch(() => {});
  }, [account.loggedIn]);

  return (
    <main className="sw-wrap sw-page">
      <h1>{t.accountTitle}</h1>
      <p className="sw-lead">{t.accountLead}</p>

      {!account.loggedIn ? (
        <div className="sw-card" style={{ maxWidth: 520 }}>
          <p>{t.submitSignInFirst}</p>
          <div>
            <button
              type="button"
              className="sw-btn sw-btn-primary"
              onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/account", locale)}`)}
            >
              {t.accountSignIn}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 760 }}>
          <div className="sw-card">
            <p><strong>{account.email}</strong></p>
            <p className="sw-row-tag">{account.active ? t.accountActivePlan : t.accountFreePlan}</p>
            <div className="sw-hero-ctas" style={{ marginTop: 8 }}>
              {account.active ? (
                <a className="sw-btn sw-btn-primary sw-btn-sm" href="/api/export/workbook">{t.exportFullCta}</a>
              ) : (
                <a className="sw-btn sw-btn-primary sw-btn-sm" href={localizePath("/pricing", locale)}>{t.proPlanCta}</a>
              )}
              <button type="button" className="sw-btn sw-btn-ghost sw-btn-sm" onClick={signOut}>{t.accountSignOut}</button>
            </div>
          </div>

          <section className="sw-card">
            <h3>{t.accountPresetsTitle}</h3>
            {presets.length === 0 ? (
              <p>{t.accountEmpty}</p>
            ) : (
              <ul>
                {presets.map((p) => (
                  <li key={p.id}>{p.label} — {p.hosts} {t.hostsUnit} / {p.bookings_per_month} {t.bookingsUnit} ({p.billing_cycle})</li>
                ))}
              </ul>
            )}
          </section>

          <section className="sw-card">
            <h3>{t.accountSubmissionsTitle}</h3>
            {subs.length === 0 ? (
              <p>{t.accountEmpty}</p>
            ) : (
              <ul>
                {subs.map((s) => (
                  <li key={s.id}>{s.name} ({s.tier}) — {s.status}</li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

export function MediaCreditsView({ t }: { t: Messages }) {
  const [rows, setRows] = useState<Array<{ slug: string; logoSource: string; previewSource: string; checkedAt: string }>>([]);

  useEffect(() => {
    import("../data/media-credits.json").then((m) => {
      const obj = m.default as Record<string, { logoSource: string; previewSource: string; checkedAt: string }>;
      setRows(Object.entries(obj).map(([slug, v]) => ({ slug, ...v })));
    });
  }, []);

  return (
    <main className="sw-wrap sw-page">
      <h1>{t.creditsTitle}</h1>
      <p className="sw-lead">{t.creditsLead}</p>
      <div className="sw-table-wrap">
        <table className="sw-table">
          <thead>
            <tr><th>Tool slug</th><th>Logo source</th><th>Preview source</th><th>Checked</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug}>
                <td className="sw-num">{r.slug}</td>
                <td>{r.logoSource}</td>
                <td>{r.previewSource}</td>
                <td className="sw-num">{r.checkedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export function LegalView({ kind, locale, t }: { kind: "privacy" | "terms" | "refund"; locale: SiteLocale; t: Messages }) {
  const title = kind === "privacy" ? t.privacyTitle : kind === "terms" ? t.termsTitle : t.refundTitle;
  return (
    <main className="sw-wrap sw-page">
      <div className="sw-article">
        <h1>{title}</h1>
        <p className="sw-notice">{t.legalDisclaimer}</p>
        {kind === "privacy" && (
          <>
            <p>SlotWigeon uses Windseed Account (Google OAuth) solely when you sign in to purchase a workbook, save custom scenarios, or submit a vendor listing.</p>
            <p>Aggregate page and feature counters exclude automated bot traffic and never sell personal email addresses to third-party vendors.</p>
          </>
        )}
        {kind === "terms" && (
          <>
            <p>All pricing numbers are compiled from public vendor pricing pages for internal budgeting reference. Always verify final contract quotes, taxes, and seat definitions directly with the software vendor.</p>
            <p>SlotWigeon does not provide medical, clinical, HIPAA compliance, legal, or tax advisory services.</p>
          </>
        )}
        {kind === "refund" && (
          <>
            <p>Digital Excel workbook purchases ($12 one-time) and featured listing submissions ($29 one-time) are processed through Dodo Payments.</p>
            <p>If a downloaded workbook fails to open or a billing error occurs, contact us through the feedback form within 14 days for prompt review and refund assistance.</p>
          </>
        )}
        <h2 style={{ marginTop: 24 }}>{t.feedbackTitle}</h2>
        <p>{t.feedbackLead}</p>
        <Suspense fallback={<p>{t.loadingLabel}</p>}>
          <FeedbackFormLazy locale={locale} t={t} />
        </Suspense>
      </div>
    </main>
  );
}

export function FeedbackView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  return (
    <main className="sw-wrap sw-page">
      <h1>{t.feedbackTitle}</h1>
      <p className="sw-lead">{t.feedbackLead}</p>
      <Suspense fallback={<p>{t.loadingLabel}</p>}>
        <FeedbackFormLazy locale={locale} t={t} />
      </Suspense>
    </main>
  );
}
