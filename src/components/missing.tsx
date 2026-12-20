import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { getCachedMessages } from "../lib/i18n";

export function MissingPage({ locale = "en" }: { locale?: SiteLocale }) {
  const t = getCachedMessages(locale);
  return (
    <main className="sw-wrap sw-page">
      <h1>{t.notFoundTitle}</h1>
      <p className="sw-lead">{t.notFoundDesc}</p>
      <a className="sw-btn sw-btn-primary" href={localizePath("/", locale)}>
        {t.notFoundBack}
      </a>
    </main>
  );
}
