import type { SiteLocale } from "./i18n-prefix-seo";
import type { Messages } from "./i18n/en";

export const CATEGORY_LABELS: Record<string, { en: string; zh: string }> = {
  "meeting-scheduling": { en: "Meeting scheduling", zh: "会议预约" },
  "open-source": { en: "Open source", zh: "开源自建" },
  "ai-calendar": { en: "AI calendar & focus", zh: "智能日程" },
  "sales-routing": { en: "Sales routing", zh: "线索分配" },
  "scheduling-api": { en: "Scheduling API", zh: "排班接口" },
  "service-booking": { en: "Service booking", zh: "服务预约" },
  "studio-booking": { en: "Studio & salon", zh: "门店排班" },
  "resource-booking": { en: "Resource booking", zh: "场地资源" },
  "class-event-booking": { en: "Class & event booking", zh: "课程活动" },
  "wordpress-booking": { en: "WordPress booking", zh: "建站插件" },
  "coaching-consulting": { en: "Coaching & consulting", zh: "顾问预约" },
  "field-scheduling": { en: "Field scheduling", zh: "外勤调度" },
};

export function getCategoryLabel(categoryKey: string, fallback: string, locale: SiteLocale): string {
  const row = CATEGORY_LABELS[categoryKey];
  if (!row) return fallback;
  return locale === "zh" || locale === "zh-tw" ? row.zh : row.en;
}

export function getBillingModelLabel(model: string, t: Messages): string {
  if (model === "seat") return t.modelSeat;
  if (model === "calendar-tier") return t.modelCalendar;
  if (model === "volume-tier") return t.modelVolume;
  if (model === "free-oss") return t.modelOss;
  return t.modelAll;
}

export function formatMoney(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) return "—";
  if (amount === 0) return "$0";
  if (amount >= 1000) {
    return `$${Math.round(amount).toLocaleString("en-US")}`;
  }
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2).replace(/\.00$/, "")}`;
}

export function formatTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}
