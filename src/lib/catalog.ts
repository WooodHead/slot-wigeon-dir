import rawCatalog from "../data/catalog.json";

export type BillingModel = "seat" | "calendar-tier" | "volume-tier" | "free-oss";
export type BillingCycle = "annual" | "monthly";

export interface SeatRules {
  soloFree?: boolean;
  freeUpToHosts?: number;
  freeBookingsCap?: number;
  standardPerSeat: number;
  standardMonthlyPerSeat: number;
  teamThreshold: number;
  teamPerSeat: number;
  teamMonthlyPerSeat: number;
}

export interface BasePlusSeatRules {
  baseMonthly: number;
  includedSeats: number;
  extraSeatMonthly: number;
  annualDiscountPct?: number;
}

export interface CalendarTier {
  maxCalendars: number;
  monthly: number;
  monthlyList: number;
}

export interface LocationRules {
  freeFirstLoc?: boolean;
  hostsPerLocation: number;
  plusPerLocation: number;
  premiumPerLocation: number;
}

export interface LifetimeRules {
  soloOneTimeUsd: number;
  teamOneTimeUsd: number;
  calendarsIncluded: number;
  proAnnualMonthly: number;
  proMonthlyList: number;
}

export interface VolumeTier {
  maxBookings: number;
  monthly: number;
}

export interface VolumeHostTier {
  maxBookings: number;
  maxHosts: number;
  monthly: number;
}

export interface ToolPricing {
  billingModel: BillingModel;
  priceLabel: string;
  planName: string;
  pricingUrl: string;
  annualDiscountPct: number;
  hasPublishedMonthly: boolean;
  note: string;
  freeTierSummary: string;
  sourceChecked: string;
  ossLicense?: string;
  githubStars?: number;
  seatRules?: SeatRules;
  basePlusSeat?: BasePlusSeatRules;
  calendarTiers?: CalendarTier[];
  locationRules?: LocationRules;
  lifetimeRules?: LifetimeRules;
  volumeTiers?: VolumeTier[];
  volumeHostTiers?: VolumeHostTier[];
}

export interface BookingTool {
  slug: string;
  name: string;
  category: string;
  categoryKey: string;
  website: string;
  pricingUrl: string;
  summary: string;
  billingModel: BillingModel;
  priced: boolean;
  priceLabel: string;
  planName: string;
  freeTierSummary: string;
  note: string;
  sourceChecked: string;
  logo: string;
  preview: string;
  pricing?: ToolPricing;
  ossLicense?: string;
  githubStars?: number;
}

export interface CostEstimate {
  monthlyUsd: number | null;
  annualUsd: number | null;
  tierLabel: string;
  overCap: boolean;
  oneTimeUsd?: number;
  isEstimatedMonthly: boolean;
}

const DEFAULT_CHECKED = "2026-12-20";
const DEFAULT_PRICE_LABEL = "Quote / check vendor";
const CATEGORY_NAMES: Record<string, string> = {
  "meeting-scheduling": "Meeting scheduling",
  "open-source": "Open source",
  "ai-calendar": "AI calendar & focus",
  "sales-routing": "Sales routing",
  "scheduling-api": "Scheduling API",
  "service-booking": "Service booking",
  "studio-booking": "Studio & salon",
  "resource-booking": "Resource booking",
  "class-event-booking": "Class & event booking",
  "wordpress-booking": "WordPress booking",
  "coaching-consulting": "Coaching & consulting",
  "field-scheduling": "Field scheduling",
};

export const items = (rawCatalog as Array<Partial<BookingTool> & Pick<BookingTool, "slug" | "name" | "categoryKey" | "website" | "summary">>).map((raw): BookingTool => ({
  ...raw,
  category: raw.category ?? CATEGORY_NAMES[raw.categoryKey] ?? "Meeting scheduling",
  billingModel: raw.billingModel ?? "seat",
  priced: Boolean(raw.priced && raw.pricing),
  pricingUrl: raw.pricingUrl ?? raw.website,
  priceLabel: raw.priceLabel ?? DEFAULT_PRICE_LABEL,
  planName: raw.planName ?? "",
  freeTierSummary: raw.freeTierSummary ?? "",
  note: raw.note ?? "",
  sourceChecked: raw.sourceChecked ?? DEFAULT_CHECKED,
  logo: raw.logo ?? `/media/items/logos/${raw.slug}.png`,
  preview: raw.preview ?? `/media/items/previews/${raw.slug}.jpg`,
}));
export const pricedItems = items.filter((item) => item.priced && item.pricing);
export const itemBySlug = new Map(items.map((item) => [item.slug, item]));

export function getLogoPath(item: Pick<BookingTool, "logo" | "slug">): string {
  return item.logo || `/media/items/logos/${item.slug}.png`;
}

export function getPreviewPath(item: Pick<BookingTool, "preview" | "slug">): string {
  return item.preview || `/media/items/previews/${item.slug}.jpg`;
}

export function estimateMonthlyCost(
  tool: BookingTool,
  hostsRaw: number,
  bookingsRaw: number,
  cycle: BillingCycle = "annual",
): CostEstimate {
  const hosts = Math.max(1, Math.min(200, Math.round(hostsRaw || 1)));
  const bookings = Math.max(10, Math.min(50000, Math.round(bookingsRaw || 100)));
  const p = tool.pricing;
  if (!p) {
    return { monthlyUsd: null, annualUsd: null, tierLabel: "Quote required", overCap: false, isEstimatedMonthly: false };
  }

  if (p.billingModel === "free-oss") {
    return {
      monthlyUsd: 0,
      annualUsd: 0,
      tierLabel: p.ossLicense ? `${p.ossLicense} self-hosted` : "Open source",
      overCap: false,
      isEstimatedMonthly: false,
    };
  }

  if (p.seatRules) {
    const r = p.seatRules;
    if ((r.soloFree && hosts === 1 && (!r.freeBookingsCap || bookings <= r.freeBookingsCap)) || (r.freeUpToHosts && hosts <= r.freeUpToHosts)) {
      return { monthlyUsd: 0, annualUsd: 0, tierLabel: "Free tier", overCap: false, isEstimatedMonthly: false };
    }
    const useTeam = hosts >= r.teamThreshold;
    const rate = cycle === "annual"
      ? useTeam ? r.teamPerSeat : r.standardPerSeat
      : useTeam ? r.teamMonthlyPerSeat : r.standardMonthlyPerSeat;
    const monthlyUsd = Math.round(rate * hosts * 100) / 100;
    return {
      monthlyUsd,
      annualUsd: Math.round(monthlyUsd * 12 * 100) / 100,
      tierLabel: useTeam ? `Team (${hosts} seats)` : `Standard (${hosts} ${hosts === 1 ? "seat" : "seats"})`,
      overCap: false,
      isEstimatedMonthly: cycle === "monthly" && !p.hasPublishedMonthly,
    };
  }

  if (p.basePlusSeat) {
    const r = p.basePlusSeat;
    const extra = Math.max(0, hosts - r.includedSeats);
    const annualBase = r.baseMonthly + extra * r.extraSeatMonthly;
    const monthlyFactor = cycle === "monthly" && r.annualDiscountPct ? 1 / (1 - r.annualDiscountPct / 100) : 1;
    const monthlyUsd = Math.round(annualBase * monthlyFactor * 100) / 100;
    return {
      monthlyUsd,
      annualUsd: Math.round(monthlyUsd * 12 * 100) / 100,
      tierLabel: r.includedSeats > 0 ? `Base (≤${r.includedSeats}) + ${extra} extra` : `Base + ${hosts} seats`,
      overCap: false,
      isEstimatedMonthly: cycle === "monthly" && !p.hasPublishedMonthly,
    };
  }

  if (p.calendarTiers) {
    const hit = p.calendarTiers.find((t) => hosts <= t.maxCalendars);
    if (!hit) {
      return { monthlyUsd: null, annualUsd: null, tierLabel: `Custom (>${p.calendarTiers[p.calendarTiers.length - 1].maxCalendars} cal)`, overCap: true, isEstimatedMonthly: false };
    }
    const monthlyUsd = cycle === "annual" ? hit.monthly : hit.monthlyList;
    return {
      monthlyUsd,
      annualUsd: Math.round(monthlyUsd * 12 * 100) / 100,
      tierLabel: `Up to ${hit.maxCalendars} calendars`,
      overCap: false,
      isEstimatedMonthly: cycle === "monthly" && !p.hasPublishedMonthly,
    };
  }

  if (p.locationRules) {
    const r = p.locationRules;
    const locations = Math.max(1, Math.ceil(hosts / r.hostsPerLocation));
    if (r.freeFirstLoc && locations === 1 && hosts <= 1) {
      return { monthlyUsd: 0, annualUsd: 0, tierLabel: "Free (1 location)", overCap: false, isEstimatedMonthly: false };
    }
    const monthlyUsd = locations * r.plusPerLocation;
    return {
      monthlyUsd,
      annualUsd: Math.round(monthlyUsd * 12 * 100) / 100,
      tierLabel: `Plus (${locations} ${locations === 1 ? "location" : "locations"})`,
      overCap: false,
      isEstimatedMonthly: false,
    };
  }

  if (p.lifetimeRules) {
    const r = p.lifetimeRules;
    if (hosts <= r.calendarsIncluded) {
      const oneTime = hosts <= 1 ? r.soloOneTimeUsd : r.teamOneTimeUsd;
      const monthlyUsd = Math.round((oneTime / 12) * 100) / 100;
      return {
        monthlyUsd,
        annualUsd: oneTime,
        oneTimeUsd: oneTime,
        tierLabel: hosts <= 1 ? "Individual Lifetime (yr 1)" : "Agency Lifetime (yr 1)",
        overCap: false,
        isEstimatedMonthly: false,
      };
    }
    const monthlyUsd = cycle === "annual" ? r.proAnnualMonthly : r.proMonthlyList;
    return {
      monthlyUsd,
      annualUsd: Math.round(monthlyUsd * 12 * 100) / 100,
      tierLabel: "Pro recurring (>10 cal)",
      overCap: false,
      isEstimatedMonthly: false,
    };
  }

  if (p.volumeTiers) {
    const hit = p.volumeTiers.find((t) => bookings <= t.maxBookings);
    if (!hit) {
      return { monthlyUsd: null, annualUsd: null, tierLabel: `Custom (>${p.volumeTiers[p.volumeTiers.length - 1].maxBookings.toLocaleString()} bookings)`, overCap: true, isEstimatedMonthly: false };
    }
    return {
      monthlyUsd: hit.monthly,
      annualUsd: hit.monthly * 12,
      tierLabel: `Up to ${hit.maxBookings.toLocaleString()} upcoming`,
      overCap: false,
      isEstimatedMonthly: false,
    };
  }

  if (p.volumeHostTiers) {
    const hit = p.volumeHostTiers.find((t) => bookings <= t.maxBookings && hosts <= t.maxHosts);
    if (!hit) {
      return { monthlyUsd: null, annualUsd: null, tierLabel: "Enterprise / custom", overCap: true, isEstimatedMonthly: false };
    }
    const factor = cycle === "annual" ? 10 / 12 : 1;
    const monthlyUsd = Math.round(hit.monthly * factor * 100) / 100;
    return {
      monthlyUsd,
      annualUsd: Math.round(monthlyUsd * 12 * 100) / 100,
      tierLabel: hit.monthly === 0 ? "Free (≤50/mo, 1 staff)" : `Up to ${hit.maxBookings}/mo, ${hit.maxHosts} staff`,
      overCap: false,
      isEstimatedMonthly: false,
    };
  }

  return { monthlyUsd: null, annualUsd: null, tierLabel: "Check vendor", overCap: false, isEstimatedMonthly: false };
}

export function getBenchmarkStats(hosts: number, bookings: number, cycle: BillingCycle) {
  const paidCommercial = pricedItems
    .filter((i) => i.billingModel !== "free-oss")
    .map((i) => ({ item: i, est: estimateMonthlyCost(i, hosts, bookings, cycle) }))
    .filter((x) => x.est.monthlyUsd !== null && x.est.monthlyUsd > 0)
    .sort((a, b) => (a.est.monthlyUsd ?? 0) - (b.est.monthlyUsd ?? 0));

  const lowest = paidCommercial[0] ?? null;
  const median =
    paidCommercial.length > 0
      ? paidCommercial[Math.floor(paidCommercial.length / 2)].est.monthlyUsd
      : null;

  return {
    lowestTool: lowest?.item ?? null,
    lowestCost: lowest?.est.monthlyUsd ?? null,
    medianCost: median,
    pricedActiveCount: paidCommercial.length,
  };
}
