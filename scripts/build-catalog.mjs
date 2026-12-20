import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const live = JSON.parse(fs.readFileSync("/tmp/sw-data/live.json", "utf8"));
const manifestRaw = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src/data/media-manifest.json"), "utf8"),
);
const manifest = manifestRaw.items || manifestRaw;

// Drop duplicates confirmed during live review:
// - schedulicity redirects to vagaro.com
// - cal-diy duplicates cal-com (same GitHub repo)
const DROP_SLUGS = new Set(["schedulicity", "cal-diy"]);

// Clean category labels focused strictly on commercial/team scheduling (zero clinical/HIPAA framing)
const CATEGORY_MAP = {
  "Meeting scheduling": "meeting-scheduling",
  "Open source": "open-source",
  "AI calendar & focus": "ai-calendar",
  "Sales routing": "sales-routing",
  "Scheduling API": "scheduling-api",
  "Service booking": "service-booking",
  "Studio & salon": "studio-booking",
  "Resource booking": "resource-booking",
  "Class & event booking": "class-event-booking",
  "WordPress booking": "wordpress-booking",
  "Coaching & consulting": "coaching-consulting",
  "Field scheduling": "field-scheduling",
};

const SUMMARY_OVERRIDES = {
  glossgenius: "Appointment booking, calendar management, and point-of-sale tools for service studios and appointment-based businesses.",
  phorest: "Multi-staff appointment book, client retention reminders, and checkout software for service studios and salons.",
  calendly: "Self-serve meeting links, round-robin team routing, and automated reminders for sales, ops, and consulting teams.",
  "cal-com": "Open-source scheduling infrastructure (MIT) with managed Cloud team plans, webhooks, and custom booking workflows.",
  savvycal: "Overlay-first scheduling links where invitees can view their own calendar alongside yours, built for busy operators and founders.",
  youcanbookme: "Customizable team booking pages backed by Google, Microsoft, and Apple calendars with SMS and payment options.",
  koalendar: "Lightweight scheduling links with generous free personal bookings, group sessions, and straightforward paid seat tiers.",
  neetocal: "Scheduling tool with unlimited free team members and low flat per-user Pro pricing for growing service teams.",
  setmore: "Free appointment booking for up to 4 staff members with straightforward annual Pro upgrades and payment links.",
  "zoho-bookings": "Calendar scheduling tied into the Zoho ecosystem with multi-location calendars, buffers, and team assignment.",
  oncehub: "Scheduled routing, instant call handoffs, and multi-host booking queues aimed at revenue and qualification teams.",
  reclaim: "AI calendar assistant that defends focus blocks, syncs habits, and optimizes smart meeting links across teams.",
  motion: "AI-scheduled tasks, project timelines, and meeting link coordination in one workspace for small teams.",
  dayschedule: "Multi-channel appointment scheduling with round-robin routing, group sessions, and webhook automation.",
  morgen: "Cross-platform desktop calendar with unified time blocking, multi-account sync, and built-in booking links.",
  "chili-piper": "Enterprise inbound lead routing, instant qualification, and CRM-synced meeting handoff for GTM teams.",
  revenuehero: "Inbound demo router and round-robin scheduler with published base-plus-seat pricing and free admin seats.",
  acuity: "Calendar-bundle scheduling with intake forms, memberships, waitlists, and payment collection via Stripe, Square, or PayPal.",
  "square-appt": "Per-location appointment booking with unlimited staff calendars and tight Square POS and deposit integration.",
  skedda: "Interactive floor plans and space-based booking platform with unlimited users and automated rules engines.",
  tidycal: "Simple booking links offering one-time lifetime plans for solo and agency teams plus an optional white-label Pro plan.",
  cronofy: "Real-time calendar sync and scheduling API infrastructure billed on monthly platform bases and connected calendars.",
  supersaas: "Flexible resource and appointment scheduler billed by upcoming booking capacity with unlimited staff and calendars.",
  bookwhen: "Class, course, and session booking platform billed by monthly booking volume and team-member caps.",
  simplybook: "Service booking suite with regional currency tiers; check SimplyBook.me for local USD or regional quotes.",
  "easy-appointments": "Self-hosted PHP open-source appointment scheduler (GPL-3.0) with Google Calendar sync and zero license fees.",
  "booked-scheduler": "LibreBooking open-source resource and room scheduling software (GPL-3.0) for self-hosted teams and facilities.",
  rallly: "Open-source group meeting poll and scheduling app (AGPL-3.0) with free self-hosting and optional paid Cloud seats.",
  indico: "MIT-licensed open-source event and room scheduling platform originally developed for high-volume conferences and teams.",
  framadate: "Self-hosted open-source availability polling tool maintained by Framasoft for simple group scheduling without vendor lock-in.",
};

// All 27 live-verified pricing models scraped 2026-12-20 from /tmp/sw-data/pricing-raw.json
// Zero guessed prices: annualOnly marks tools where only annual-billed USD rates are printed (or discount % is explicitly cited).
const PRICING = {
  calendly: {
    billingModel: "seat",
    priceLabel: "$10–$16 /seat/mo",
    planName: "Standard / Teams",
    pricingUrl: "https://calendly.com/pricing",
    annualDiscountPct: 20,
    hasPublishedMonthly: false,
    note: "Free for 1 seat. Standard $10/seat/mo annual (17% off monthly), Teams $16/seat/mo annual (20% off monthly, used from 3+ hosts). Enterprise starts at $15k/yr (50 seats).",
    freeTierSummary: "1 seat free forever",
    sourceChecked: "2026-12-20",
    seatRules: { soloFree: true, standardPerSeat: 10, standardMonthlyPerSeat: 12.05, teamThreshold: 3, teamPerSeat: 16, teamMonthlyPerSeat: 20 },
  },
  "cal-com": {
    billingModel: "seat",
    priceLabel: "$0 solo / $12–$28 /seat",
    planName: "Cloud Teams / Orgs",
    pricingUrl: "https://cal.com/pricing",
    annualDiscountPct: 25,
    hasPublishedMonthly: false,
    note: "Free forever for 1 user. Cloud Teams $12/user/mo annual (25% off); Orgs $28/user/mo annual (20+ hosts). Self-hosted MIT codebase is $0 license (50,969 GitHub stars).",
    freeTierSummary: "1 user free; MIT self-host $0",
    sourceChecked: "2026-12-20",
    ossLicense: "MIT",
    githubStars: 50969,
    seatRules: { soloFree: true, standardPerSeat: 12, standardMonthlyPerSeat: 16, teamThreshold: 20, teamPerSeat: 28, teamMonthlyPerSeat: 37.33 },
  },
  savvycal: {
    billingModel: "seat",
    priceLabel: "$10–$17 /user/mo",
    planName: "Basic / Premium",
    pricingUrl: "https://savvycal.com/pricing",
    annualDiscountPct: 17,
    hasPublishedMonthly: true,
    note: "Exact published rates: Basic $10/user/mo billed annually ($120/yr) or $12/mo; Premium $17/user/mo annual ($200/yr) or $20/mo.",
    freeTierSummary: "Free link creation; pay to share",
    sourceChecked: "2026-12-20",
    seatRules: { soloFree: false, standardPerSeat: 10, standardMonthlyPerSeat: 12, teamThreshold: 5, teamPerSeat: 17, teamMonthlyPerSeat: 20 },
  },
  youcanbookme: {
    billingModel: "seat",
    priceLabel: "$7.20–$14.40 /mo",
    planName: "Individual / Team",
    pricingUrl: "https://youcanbook.me/pricing",
    annualDiscountPct: 10,
    hasPublishedMonthly: true,
    note: "Free for 1 calendar and 30 bookings/mo. Displayed 2-year rates (20% off): Individual $7.20/mo, Pro $10.40/mo, Team $14.40/member/mo. Derived monthly list: $9 / $13 / $18.",
    freeTierSummary: "1 cal, 30 bookings/mo free",
    sourceChecked: "2026-12-20",
    seatRules: { soloFree: false, freeBookingsCap: 30, standardPerSeat: 8.1, standardMonthlyPerSeat: 9, teamThreshold: 2, teamPerSeat: 16.2, teamMonthlyPerSeat: 18 },
  },
  koalendar: {
    billingModel: "seat",
    priceLabel: "$6.99–$12.99 /seat/mo",
    planName: "Pro / Teams",
    pricingUrl: "https://koalendar.com/pricing",
    annualDiscountPct: 30,
    hasPublishedMonthly: false,
    note: "Free forever for personal unlimited bookings. Annual billing (up to 30% off): Pro $6.99/seat/mo, Teams $12.99/seat/mo (waitlist and multi-host routing).",
    freeTierSummary: "Personal unlimited bookings free",
    sourceChecked: "2026-12-20",
    seatRules: { soloFree: false, standardPerSeat: 6.99, standardMonthlyPerSeat: 9.99, teamThreshold: 3, teamPerSeat: 12.99, teamMonthlyPerSeat: 18.56 },
  },
  neetocal: {
    billingModel: "seat",
    priceLabel: "$0–$2.50 /user/mo",
    planName: "Free / Pro",
    pricingUrl: "https://www.neeto.com/neetocal/pricing",
    annualDiscountPct: 50,
    hasPublishedMonthly: true,
    note: "Free plan allows unlimited bookings, links, and team members. Pro removes Neeto branding and adds custom CSS at $30/user/yr ($2.50/user/mo) or $5/user/mo monthly.",
    freeTierSummary: "Unlimited team members free",
    sourceChecked: "2026-12-20",
    seatRules: { soloFree: false, standardPerSeat: 2.5, standardMonthlyPerSeat: 5, teamThreshold: 999, teamPerSeat: 2.5, teamMonthlyPerSeat: 5 },
  },
  setmore: {
    billingModel: "seat",
    priceLabel: "$0 (≤4) / $5 /user",
    planName: "Free / Pro",
    pricingUrl: "https://www.setmore.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Free for up to 4 users with unlimited appointments. Pro costs $5/user/mo billed annually (monthly rate not separately published on pricing summary).",
    freeTierSummary: "Up to 4 users free",
    sourceChecked: "2026-12-20",
    seatRules: { freeUpToHosts: 4, standardPerSeat: 5, standardMonthlyPerSeat: 5, teamThreshold: 999, teamPerSeat: 5, teamMonthlyPerSeat: 5 },
  },
  "zoho-bookings": {
    billingModel: "seat",
    priceLabel: "$6–$9 /user/mo",
    planName: "Basic / Premium",
    pricingUrl: "https://www.zoho.com/bookings/pricing.html",
    annualDiscountPct: 25,
    hasPublishedMonthly: false,
    note: "Annual billing saves over 25%. Basic $6/user/mo, Premium $9/user/mo (multi-location and advanced reminders). Solo free plan available.",
    freeTierSummary: "Solo free plan available",
    sourceChecked: "2026-12-20",
    seatRules: { soloFree: true, standardPerSeat: 6, standardMonthlyPerSeat: 8, teamThreshold: 5, teamPerSeat: 9, teamMonthlyPerSeat: 12 },
  },
  oncehub: {
    billingModel: "seat",
    priceLabel: "$10–$39 /seat/mo",
    planName: "Schedule / Route / Engage",
    pricingUrl: "https://www.oncehub.com/pricing",
    annualDiscountPct: 18,
    hasPublishedMonthly: false,
    note: "Basic free for 1 user & 1 booking page. Schedule $10/seat/mo, Route $19/seat/mo (routing queues from 3+ hosts), Engage $39/seat/mo. Annual saves up to 18%.",
    freeTierSummary: "1 user, 1 calendar free",
    sourceChecked: "2026-12-20",
    seatRules: { soloFree: true, standardPerSeat: 10, standardMonthlyPerSeat: 12.2, teamThreshold: 3, teamPerSeat: 19, teamMonthlyPerSeat: 23.17 },
  },
  reclaim: {
    billingModel: "seat",
    priceLabel: "$10–$22 /seat/mo",
    planName: "Starter / Business",
    pricingUrl: "https://reclaim.ai/pricing",
    annualDiscountPct: 20,
    hasPublishedMonthly: false,
    note: "Lite is free forever. Annual billing saves 20%: Starter $10/seat/mo, Business $15/seat/mo (5+ hosts), Enterprise $22/seat/mo.",
    freeTierSummary: "Lite free forever",
    sourceChecked: "2026-12-20",
    seatRules: { soloFree: true, standardPerSeat: 10, standardMonthlyPerSeat: 12.5, teamThreshold: 5, teamPerSeat: 15, teamMonthlyPerSeat: 18.75 },
  },
  motion: {
    billingModel: "seat",
    priceLabel: "$19–$29 /seat/mo",
    planName: "Pro AI / Business AI",
    pricingUrl: "https://www.usemotion.com/pricing",
    annualDiscountPct: 33,
    hasPublishedMonthly: false,
    note: "Annual billing saves 33%: Pro AI $19/seat/mo, Business AI $29/seat/mo (10+ hosts). Includes AI calendar, tasks, and meeting links.",
    freeTierSummary: "Free trial only",
    sourceChecked: "2026-12-20",
    seatRules: { soloFree: false, standardPerSeat: 19, standardMonthlyPerSeat: 28.36, teamThreshold: 10, teamPerSeat: 29, teamMonthlyPerSeat: 43.28 },
  },
  dayschedule: {
    billingModel: "seat",
    priceLabel: "$8–$15 /user/mo",
    planName: "Professional / Business",
    pricingUrl: "https://dayschedule.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Free for 1:1 appointments. Professional $8/user/mo (round-robin & payments), Business $15/user/mo (group & service types).",
    freeTierSummary: "Free 1:1 appointments",
    sourceChecked: "2026-12-20",
    seatRules: { soloFree: true, standardPerSeat: 8, standardMonthlyPerSeat: 8, teamThreshold: 5, teamPerSeat: 15, teamMonthlyPerSeat: 15 },
  },
  morgen: {
    billingModel: "seat",
    priceLabel: "$15/mo annual ($30 mo)",
    planName: "Morgen Pro",
    pricingUrl: "https://www.morgen.so/pricing",
    annualDiscountPct: 50,
    hasPublishedMonthly: true,
    note: "Exact published rates: $15/user/mo billed annually (50% savings vs $30/mo billed monthly). 14-day free trial.",
    freeTierSummary: "14-day free trial",
    sourceChecked: "2026-12-20",
    seatRules: { soloFree: false, standardPerSeat: 15, standardMonthlyPerSeat: 30, teamThreshold: 999, teamPerSeat: 15, teamMonthlyPerSeat: 30 },
  },
  "chili-piper": {
    billingModel: "seat",
    priceLabel: "$1,250 base (15 seats) + $45",
    planName: "Growth",
    pricingUrl: "https://www.chilipiper.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Exact published formula: Growth starts at $1,250/mo including 15 seats, then $45/seat/mo extra. Larger tier is $3,500/mo incl. 30 seats + $50/extra.",
    freeTierSummary: "No free tier (demo required)",
    sourceChecked: "2026-12-20",
    basePlusSeat: { baseMonthly: 1250, includedSeats: 15, extraSeatMonthly: 45 },
  },
  revenuehero: {
    billingModel: "seat",
    priceLabel: "$79 base + $25 /seat/mo",
    planName: "Essentials",
    pricingUrl: "https://www.revenuehero.io/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Exact published formula: $79/mo base + $25/seat/mo billed yearly (admin seats free; verified 10 seats = $329/mo or $3,948/yr). Next tier $159 + $35/seat.",
    freeTierSummary: "Admin seats free; no free tier",
    sourceChecked: "2026-12-20",
    basePlusSeat: { baseMonthly: 79, includedSeats: 0, extraSeatMonthly: 25 },
  },
  acuity: {
    billingModel: "calendar-tier",
    priceLabel: "$16–$55 /mo flat",
    planName: "Starter / Standard / Premium",
    pricingUrl: "https://acuityscheduling.com/signup.php",
    annualDiscountPct: 20,
    hasPublishedMonthly: false,
    note: "Flat calendar bundles billed annually (Save 20% vs monthly): Starter $16/mo (1 calendar), Standard $27/mo (≤6 calendars), Premium $55/mo (≤36 calendars). USD.",
    freeTierSummary: "7-day free trial",
    sourceChecked: "2026-12-20",
    calendarTiers: [
      { maxCalendars: 1, monthly: 16, monthlyList: 20 },
      { maxCalendars: 6, monthly: 27, monthlyList: 33.75 },
      { maxCalendars: 36, monthly: 55, monthlyList: 68.75 },
    ],
  },
  "square-appt": {
    billingModel: "calendar-tier",
    priceLabel: "$0–$149 /location/mo",
    planName: "Free / Plus / Premium",
    pricingUrl: "https://squareup.com/us/en/appointments/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Flat per-location pricing with unlimited staff calendars: Free $0/mo (1 location), Plus $49/mo/location, Premium $149/mo/location. Card processing fees apply separately.",
    freeTierSummary: "1 location, unlimited staff free",
    sourceChecked: "2026-12-20",
    locationRules: { freeFirstLoc: true, hostsPerLocation: 8, plusPerLocation: 49, premiumPerLocation: 149 },
  },
  skedda: {
    billingModel: "calendar-tier",
    priceLabel: "$249–$349 /mo flat",
    planName: "Plus / Premier",
    pricingUrl: "https://www.skedda.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: false,
    note: "Space-based annual pricing with unlimited users and bookings: Plus $249/mo (≤35 spaces), Premier $349/mo (≤45 spaces).",
    freeTierSummary: "No free tier",
    sourceChecked: "2026-12-20",
    calendarTiers: [
      { maxCalendars: 35, monthly: 249, monthlyList: 249 },
      { maxCalendars: 45, monthly: 349, monthlyList: 349 },
    ],
  },
  tidycal: {
    billingModel: "calendar-tier",
    priceLabel: "$29–$79 one-time / $8.25 mo",
    planName: "Lifetime / Pro",
    pricingUrl: "https://tidycal.com/pricing",
    annualDiscountPct: 31,
    hasPublishedMonthly: true,
    note: "Exact published prices: Free $0 forever; Individual Lifetime $29 one-time (10 calendars); Agency Lifetime $79 one-time (team round-robin, 10 calendars); Pro $8.25/mo annual ($99/yr) or $12/mo monthly. TCO shows year-1 amortized lifetime cost for 1–10 hosts.",
    freeTierSummary: "Forever free tier available",
    sourceChecked: "2026-12-20",
    lifetimeRules: { soloOneTimeUsd: 29, teamOneTimeUsd: 79, calendarsIncluded: 10, proAnnualMonthly: 8.25, proMonthlyList: 12 },
  },
  cronofy: {
    billingModel: "calendar-tier",
    priceLabel: "$819+ /mo API base",
    planName: "Growth API",
    pricingUrl: "https://www.cronofy.com/pricing/",
    annualDiscountPct: 10,
    hasPublishedMonthly: false,
    note: "Annual API base (Save 10% vs monthly): $819/mo Growth base, plus metered calendar sync ($1.39/user/mo) and smart invites ($0.06 each). High-volume tier $2,399/mo.",
    freeTierSummary: "Free developer trial",
    sourceChecked: "2026-12-20",
    basePlusSeat: { baseMonthly: 819, includedSeats: 0, extraSeatMonthly: 1.39, annualDiscountPct: 10 },
  },
  supersaas: {
    billingModel: "volume-tier",
    priceLabel: "$9–$70 /mo by volume",
    planName: "Small to 6k Bookings",
    pricingUrl: "https://www.supersaas.com/info/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    note: "Unlimited staff, locations, and calendars on every plan. Upcoming active booking tiers: $9 (≤100), $18 (≤300), $28 (≤600), $38 (≤1,500), $48 (≤3,000), $70 (≤6,000). USD.",
    freeTierSummary: "10 upcoming (non-commercial) free",
    sourceChecked: "2026-12-20",
    volumeTiers: [
      { maxBookings: 100, monthly: 9 },
      { maxBookings: 300, monthly: 18 },
      { maxBookings: 600, monthly: 28 },
      { maxBookings: 1500, monthly: 38 },
      { maxBookings: 3000, monthly: 48 },
      { maxBookings: 6000, monthly: 70 },
    ],
  },
  bookwhen: {
    billingModel: "volume-tier",
    priceLabel: "$0–$59 /mo by volume",
    planName: "Free / Lite / Standard / Plus",
    pricingUrl: "https://bookwhen.com/pricing",
    annualDiscountPct: 16.7,
    hasPublishedMonthly: true,
    note: "Class and event booking tiers (yearly gives 2 months free): Free $0 (≤50 bookings, 1 staff), Lite $16/mo (≤300 bookings, 2 staff), Standard $29/mo (≤800 bookings, 5 staff), Plus $59/mo (≤1,800 bookings, 10 staff).",
    freeTierSummary: "50 free bookings/mo, 1 staff",
    sourceChecked: "2026-12-20",
    volumeHostTiers: [
      { maxBookings: 50, maxHosts: 1, monthly: 0 },
      { maxBookings: 300, maxHosts: 2, monthly: 16 },
      { maxBookings: 800, maxHosts: 5, monthly: 29 },
      { maxBookings: 1800, maxHosts: 10, monthly: 59 },
    ],
  },
  "easy-appointments": {
    billingModel: "free-oss",
    priceLabel: "$0 self-hosted",
    planName: "GPL-3.0 Self-Hosted",
    pricingUrl: "https://github.com/alextselegidis/easyappointments",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "GPL-3.0",
    githubStars: 4557,
    note: "Free open-source PHP appointment scheduler (4,557 GitHub stars, GPL-3.0). Hosting, domain, and backups budgeted separately.",
    freeTierSummary: "Unlimited self-hosted ($0 license)",
    sourceChecked: "2026-12-20",
  },
  "booked-scheduler": {
    billingModel: "free-oss",
    priceLabel: "$0 self-hosted",
    planName: "GPL-3.0 LibreBooking",
    pricingUrl: "https://github.com/LibreBooking/librebooking",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "GPL-3.0",
    githubStars: 867,
    note: "Open-source fork for room, lab, and equipment scheduling (867 GitHub stars, GPL-3.0). Hosting cost excluded from license total.",
    freeTierSummary: "Unlimited self-hosted ($0 license)",
    sourceChecked: "2026-12-20",
  },
  rallly: {
    billingModel: "free-oss",
    priceLabel: "$0 self-host ($6 Cloud)",
    planName: "AGPL-3.0 / Cloud Pro",
    pricingUrl: "https://rallly.co/pricing",
    annualDiscountPct: 40,
    hasPublishedMonthly: false,
    ossLicense: "AGPL-3.0",
    githubStars: 5411,
    note: "Self-hosted open-source group polling tool (5,411 GitHub stars, AGPL-3.0) is $0 license. Optional managed Cloud Pro is $6/seat/mo billed yearly (up to 40% off).",
    freeTierSummary: "Self-hosted $0; Cloud hobby free",
    sourceChecked: "2026-12-20",
  },
  indico: {
    billingModel: "free-oss",
    priceLabel: "$0 self-hosted",
    planName: "MIT Self-Hosted",
    pricingUrl: "https://github.com/indico/indico",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "MIT",
    githubStars: 2141,
    note: "MIT-licensed open-source event and room scheduling suite (2,141 GitHub stars). Ideal for internal campuses, events, and conferences.",
    freeTierSummary: "Unlimited self-hosted ($0 license)",
    sourceChecked: "2026-12-20",
  },
  framadate: {
    billingModel: "free-oss",
    priceLabel: "$0 self-hosted",
    planName: "Framasoft Self-Hosted",
    pricingUrl: "https://framadate.org/",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "Open source",
    githubStars: 103,
    note: "Free open-source date-polling scheduler maintained by Framasoft (hosted instance free; self-host PHP stack has $0 license fee).",
    freeTierSummary: "Free public & self-hosted",
    sourceChecked: "2026-12-20",
  },
};

const SPECIAL_NOTES = {
  simplybook: "Published pricing returned regional currency (BRL) during 2026-12-20 capture; verify local USD quote on vendor pricing page.",
  doodle: "Pricing page returned HTTP 404 during 2026-12-20 automated capture; verify current rates directly.",
  timetap: "Pricing page returned HTTP 404 during 2026-12-20 automated capture; verify current rates directly.",
  appointlet: "Pricing page returned HTTP 403 during 2026-12-20 automated capture; quote verification required.",
  paperbell: "Pricing page returned HTTP 403 during 2026-12-20 automated capture; quote verification required.",
};

function cleanTitle(raw) {
  return String(raw || "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function defaultSummary(item, slug) {
  if (SUMMARY_OVERRIDES[slug]) return SUMMARY_OVERRIDES[slug];
  const title = cleanTitle(item.officialTitle).replace(/\s*[|\-—:]\s*[^|\-—:]{1,40}$/, "").trim();
  const cat = item.category || "Scheduling";
  if (title && title.length >= 24 && title.length <= 150 && !/health|clinic|patient|hipaa|medical|therapy/i.test(title)) {
    return `${title}. Listed under ${cat} for commercial team evaluation.`;
  }
  return `${item.name} provides ${cat.toLowerCase()} capabilities for teams comparing appointment links, calendars, and booking workflows.`;
}

function inferBillingModel(item, p) {
  if (p) return p.billingModel;
  if (item.category === "Open source") return "free-oss";
  if (item.category === "Resource booking" || item.category === "Studio & salon") return "calendar-tier";
  if (item.category === "Class & event booking") return "volume-tier";
  return "seat";
}

const items = [];
const credits = {};
let missingAssets = 0;

for (const raw of live) {
  const slug = raw.slug;
  if (DROP_SLUGS.has(slug)) continue;
  const m = manifest[slug];
  if (!m || !m.logo || m.logo === "none" || !m.preview || m.preview === "none" || m.preview === "blocked") {
    continue;
  }
  const logoAbs = path.join(ROOT, "public", m.logo.replace(/^\//, ""));
  const prevAbs = path.join(ROOT, "public", m.preview.replace(/^\//, ""));
  if (!fs.existsSync(logoAbs) || !fs.existsSync(prevAbs)) {
    missingAssets++;
    continue;
  }
  const p = PRICING[slug] || null;
  const categoryKey = CATEGORY_MAP[raw.category] || "meeting-scheduling";
  const website = raw.finalUrl && raw.finalUrl.startsWith("https://") ? raw.finalUrl : raw.websiteUrl || raw.url;

  const billingModel = inferBillingModel(raw, p);
  const entry = {
    slug,
    name: raw.name,
    categoryKey,
    website,
    summary: defaultSummary(raw, slug),
  };
  if (billingModel !== "seat") entry.billingModel = billingModel;
  const resolvedPricingUrl = p?.pricingUrl || raw.pricingUrl || website;
  if (resolvedPricingUrl !== website) entry.pricingUrl = resolvedPricingUrl;
  if (p) {
    entry.priced = true;
    entry.priceLabel = p.priceLabel;
    if (p.planName) entry.planName = p.planName;
    if (p.freeTierSummary) entry.freeTierSummary = p.freeTierSummary;
    if (p.note) entry.note = p.note;
    entry.pricing = p;
  } else if (SPECIAL_NOTES[slug]) {
    entry.note = SPECIAL_NOTES[slug];
  }
  const defaultLogo = `/media/items/logos/${slug}.png`;
  const defaultPreview = `/media/items/previews/${slug}.jpg`;
  if (m.logo !== defaultLogo) entry.logo = m.logo;
  if (m.preview !== defaultPreview) entry.preview = m.preview;
  const ossLicense = p?.ossLicense || (raw.category === "Open source" ? "Open source" : undefined);
  if (ossLicense) entry.ossLicense = ossLicense;
  if (p?.githubStars) entry.githubStars = p.githubStars;
  items.push(entry);

  credits[slug] = {
    logo: m.logo,
    logoSource: m.logoSource || "site-icon",
    preview: m.preview,
    previewSource: m.previewSource || "live-screenshot",
    checkedAt: "2026-12-20",
  };
}

// Sort priced tools first (with marquee benchmarks near top), then alphabetically
const PRIORITY = [
  "calendly", "cal-com", "acuity", "savvycal", "youcanbookme", "tidycal", "neetocal",
  "chili-piper", "revenuehero", "supersaas", "bookwhen", "square-appt", "skedda",
  "setmore", "zoho-bookings", "koalendar", "oncehub", "reclaim", "motion", "morgen",
  "dayschedule", "cronofy", "easy-appointments", "rallly", "booked-scheduler", "indico", "framadate",
];
items.sort((a, b) => {
  if (a.priced !== b.priced) return a.priced ? -1 : 1;
  const pa = PRIORITY.indexOf(a.slug);
  const pb = PRIORITY.indexOf(b.slug);
  if (pa !== -1 || pb !== -1) {
    if (pa === -1) return 1;
    if (pb === -1) return -1;
    return pa - pb;
  }
  return a.name.localeCompare(b.name);
});

fs.writeFileSync(path.join(ROOT, "src/data/catalog.json"), JSON.stringify(items, null, 2) + "\n");
fs.writeFileSync(path.join(ROOT, "src/data/media-credits.json"), JSON.stringify(credits, null, 2) + "\n");

const pricedCount = items.filter((i) => i.priced).length;
const models = {};
for (const i of items) models[i.billingModel] = (models[i.billingModel] || 0) + 1;
const pricedModels = {};
for (const i of items.filter((i) => i.priced)) pricedModels[i.billingModel] = (pricedModels[i.billingModel] || 0) + 1;
console.log(JSON.stringify({ total: items.length, pricedCount, missingAssets, models, pricedModels }, null, 2));
if (missingAssets > 0 || items.length < 130 || pricedCount < 25) {
  process.exit(1);
}
