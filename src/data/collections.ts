import catalogRaw from "./catalog.json";

export interface ComparePair {
  slug: string;
  a: string;
  b: string;
  titleEn: string;
  titleZh: string;
  angleEn: string;
  angleZh: string;
}

export interface BudgetScenario {
  slug: string;
  titleEn: string;
  titleZh: string;
  hosts: number;
  bookingsPerMonth: number;
  cycle: "annual" | "monthly";
  focusSlugs: string[];
  summaryEn: string;
  summaryZh: string;
}

export interface GuideMeta {
  slug: string;
  titleEn: string;
  titleZh: string;
  summaryEn: string;
  summaryZh: string;
  published: string;
  readMinutes: number;
}

export const comparePairs: ComparePair[] = [
  { slug: "calendly-vs-cal-com", a: "calendly", b: "cal-com", titleEn: "Calendly vs Cal.com", titleZh: "Calendly 对比 Cal.com", angleEn: "Closed SaaS seat plans vs MIT open-source self-hosting", angleZh: "闭源按席位订阅与开源自建方案对比" },
  { slug: "acuity-vs-calendly", a: "acuity", b: "calendly", titleEn: "Acuity Scheduling vs Calendly", titleZh: "Acuity 对比 Calendly", angleEn: "Flat calendar bundles vs per-host seat scaling", angleZh: "固定日历套餐与按人头收费对比" },
  { slug: "savvycal-vs-calendly", a: "savvycal", b: "calendly", titleEn: "SavvyCal vs Calendly", titleZh: "SavvyCal 对比 Calendly", angleEn: "Calendar-overlay links vs team routing plans", angleZh: "日程叠层体验与团队分配方案对比" },
  { slug: "chili-piper-vs-calendly", a: "chili-piper", b: "calendly", titleEn: "Chili Piper vs Calendly", titleZh: "Chili Piper 对比 Calendly", angleEn: "Enterprise inbound lead router vs seat-based scheduling", angleZh: "企业线索分配套件与常规席位对比" },
  { slug: "revenuehero-vs-chili-piper", a: "revenuehero", b: "chili-piper", titleEn: "RevenueHero vs Chili Piper", titleZh: "RevenueHero 对比 Chili Piper", angleEn: "Base plus seat GTM pricing vs 15-seat bundled minimum", angleZh: "基础费加席位与 15 席打包起步价对比" },
  { slug: "supersaas-vs-bookwhen", a: "supersaas", b: "bookwhen", titleEn: "SuperSaaS vs Bookwhen", titleZh: "SuperSaaS 对比 Bookwhen", angleEn: "Unlimited staff active-booking caps vs monthly volume + staff limits", angleZh: "不限员工的预约量档位与课程人数上限对比" },
  { slug: "calendly-vs-tidycal", a: "calendly", b: "tidycal", titleEn: "Calendly vs TidyCal", titleZh: "Calendly 对比 TidyCal", angleEn: "Annual seat subscription vs one-time lifetime plans", angleZh: "年度订阅席位与一次买断方案对比" },
  { slug: "neetocal-vs-calendly", a: "neetocal", b: "calendly", titleEn: "NeetoCal vs Calendly", titleZh: "NeetoCal 对比 Calendly", angleEn: "Unlimited free team members vs paid seat expansion", angleZh: "不限免费团队成员与付费扩席对比" },
  { slug: "youcanbookme-vs-calendly", a: "youcanbookme", b: "calendly", titleEn: "YouCanBookMe vs Calendly", titleZh: "YouCanBookMe 对比 Calendly", angleEn: "2-year discounted booking pages vs standard team seats", angleZh: "两年期折扣与标准团队席位对比" },
  { slug: "koalendar-vs-calendly", a: "koalendar", b: "calendly", titleEn: "Koalendar vs Calendly", titleZh: "Koalendar 对比 Calendly", angleEn: "Lower per-seat pro pricing vs enterprise ecosystem", angleZh: "低价个人与团队席位对比" },
  { slug: "setmore-vs-acuity", a: "setmore", b: "acuity", titleEn: "Setmore vs Acuity Scheduling", titleZh: "Setmore 对比 Acuity", angleEn: "4 free staff seats vs flat multi-calendar tiers", angleZh: "4 人免费版与多日历固定月费对比" },
  { slug: "zoho-bookings-vs-setmore", a: "zoho-bookings", b: "setmore", titleEn: "Zoho Bookings vs Setmore", titleZh: "Zoho Bookings 对比 Setmore", angleEn: "CRM-connected multi-location seats vs low-cost studio roster", angleZh: "CRM 联动席位与轻量门店排班对比" },
  { slug: "oncehub-vs-calendly", a: "oncehub", b: "calendly", titleEn: "OnceHub vs Calendly", titleZh: "OnceHub 对比 Calendly", angleEn: "Routing and qualification queues vs general meeting links", angleZh: "线索分流队列与通用预约链接对比" },
  { slug: "oncehub-vs-revenuehero", a: "oncehub", b: "revenuehero", titleEn: "OnceHub vs RevenueHero", titleZh: "OnceHub 对比 RevenueHero", angleEn: "Per-seat qualification vs platform base + seat formula", angleZh: "按席位资格筛选与基础平台费对比" },
  { slug: "reclaim-vs-motion", a: "reclaim", b: "motion", titleEn: "Reclaim.ai vs Motion", titleZh: "Reclaim.ai 对比 Motion", angleEn: "Focus-time defense vs all-in-one AI task calendar", angleZh: "专注时段保护与任务日历一体化对比" },
  { slug: "morgen-vs-reclaim", a: "morgen", b: "reclaim", titleEn: "Morgen vs Reclaim.ai", titleZh: "Morgen 对比 Reclaim.ai", angleEn: "Desktop unified calendar vs automated team scheduling rules", angleZh: "跨平台桌面日历与自动排班规则对比" },
  { slug: "square-appt-vs-acuity", a: "square-appt", b: "acuity", titleEn: "Square Appointments vs Acuity", titleZh: "Square Appointments 对比 Acuity", angleEn: "Per-location POS scheduling vs calendar-bundle subscriptions", angleZh: "按门店收费与按日历套餐收费对比" },
  { slug: "skedda-vs-supersaas", a: "skedda", b: "supersaas", titleEn: "Skedda vs SuperSaaS", titleZh: "Skedda 对比 SuperSaaS", angleEn: "Interactive floor plans (35 spaces) vs booking-volume pricing", angleZh: "空间平面图年费与预约量阶梯价对比" },
  { slug: "cal-com-vs-savvycal", a: "cal-com", b: "savvycal", titleEn: "Cal.com vs SavvyCal", titleZh: "Cal.com 对比 SavvyCal", angleEn: "Extensible open-source workflows vs polished invitee overlays", angleZh: "可扩展开源流程与日程叠层体验对比" },
  { slug: "cal-com-vs-easy-appointments", a: "cal-com", b: "easy-appointments", titleEn: "Cal.com vs Easy!Appointments", titleZh: "Cal.com 对比 Easy!Appointments", angleEn: "Modern Node/MIT ecosystem vs classic PHP/GPL-3.0 self-host", angleZh: "现代 MIT 生态与传统 PHP 开源部署对比" },
  { slug: "rallly-vs-framadate", a: "rallly", b: "framadate", titleEn: "Rallly vs Framadate", titleZh: "Rallly 对比 Framadate", angleEn: "AGPL group polling with Cloud Pro vs lightweight Framasoft host", angleZh: "支持云端付费版的群组投票与轻量自建对比" },
  { slug: "booked-scheduler-vs-indico", a: "booked-scheduler", b: "indico", titleEn: "LibreBooking vs Indico", titleZh: "LibreBooking 对比 Indico", angleEn: "Equipment & room checkout vs conference & event rooms", angleZh: "设备与会议室预约与大型会议调度对比" },
  { slug: "dayschedule-vs-koalendar", a: "dayschedule", b: "koalendar", titleEn: "DaySchedule vs Koalendar", titleZh: "DaySchedule 对比 Koalendar", angleEn: "Round-robin webhooks vs minimalist personal & team links", angleZh: "轮询接口集成与极简预约链接对比" },
  { slug: "dayschedule-vs-calendly", a: "dayschedule", b: "calendly", titleEn: "DaySchedule vs Calendly", titleZh: "DaySchedule 对比 Calendly", angleEn: "Budget round-robin seats vs market-leader integrations", angleZh: "高性价比轮询席位与主流生态对比" },
  { slug: "tidycal-vs-youcanbookme", a: "tidycal", b: "youcanbookme", titleEn: "TidyCal vs YouCanBookMe", titleZh: "TidyCal 对比 YouCanBookMe", angleEn: "One-time lifetime fee vs recurring multi-year plans", angleZh: "一次买断与多年期循环收费对比" },
  { slug: "neetocal-vs-setmore", a: "neetocal", b: "setmore", titleEn: "NeetoCal vs Setmore", titleZh: "NeetoCal 对比 Setmore", angleEn: "Unlimited free team vs 4-user free service booking cap", angleZh: "不限人数免费版与 4 人免费版对比" },
  { slug: "cronofy-vs-cal-com", a: "cronofy", b: "cal-com", titleEn: "Cronofy vs Cal.com", titleZh: "Cronofy 对比 Cal.com", angleEn: "Managed sync API base vs open-source embeddable infrastructure", angleZh: "托管同步接口与开源嵌入方案对比" },
  { slug: "bookwhen-vs-acuity", a: "bookwhen", b: "acuity", titleEn: "Bookwhen vs Acuity Scheduling", titleZh: "Bookwhen 对比 Acuity", angleEn: "Session volume caps vs flat multi-calendar pricing", angleZh: "按月预约量上限与多日历固定包对比" },
];

export const budgetScenarios: BudgetScenario[] = [
  { slug: "acuity-6-cal-vs-calendly-6-seats", titleEn: "6-host team: Acuity vs Calendly", titleZh: "6 位成员：Acuity 对比 Calendly", hosts: 6, bookingsPerMonth: 500, cycle: "annual", focusSlugs: ["acuity", "calendly", "cal-com"], summaryEn: "At 6 calendars, Acuity Standard stays flat at $27/mo while Calendly Teams hits $96/mo annual.", summaryZh: "6 个日历规模下，Acuity 标准档维持每月 27 美元，Calendly 团队版升至每月 96 美元。" },
  { slug: "solo-consultant-100-bookings", titleEn: "Solo consultant (100 bookings/mo)", titleZh: "单人顾问（月 100 笔预约）", hosts: 1, bookingsPerMonth: 100, cycle: "annual", focusSlugs: ["calendly", "cal-com", "savvycal"], summaryEn: "Compare $0 solo tiers against paid overlay links and lifetime deals.", summaryZh: "对比免费个人版、日程叠层与一次买断方案的年化成本。" },
  { slug: "boutique-studio-3-hosts", titleEn: "3-host service studio (300 bookings/mo)", titleZh: "3 人服务工作室（月 300 笔预约）", hosts: 3, bookingsPerMonth: 300, cycle: "annual", focusSlugs: ["setmore", "acuity", "supersaas"], summaryEn: "Setmore remains free up to 4 staff while SuperSaaS covers 300 active bookings at $18/mo.", summaryZh: "Setmore 支持 4 人内免费，SuperSaaS 300 笔容量仅需每月 18 美元。" },
  { slug: "sales-pod-5-reps", titleEn: "5-rep inbound sales pod", titleZh: "5 人销售团队线索分配", hosts: 5, bookingsPerMonth: 600, cycle: "annual", focusSlugs: ["calendly", "revenuehero", "oncehub"], summaryEn: "See where dedicated inbound routers justify base-plus-seat budgets.", summaryZh: "测算销售线索分流工具在 5 人规模下的基础费与席位开销。" },
  { slug: "agency-10-hosts-1500-bookings", titleEn: "10-host agency (1,500 bookings/mo)", titleZh: "10 人代理团队（月 1,500 笔预约）", hosts: 10, bookingsPerMonth: 1500, cycle: "annual", focusSlugs: ["calendly", "acuity", "revenuehero"], summaryEn: "Compare flat 36-calendar bundles ($55) vs 10-seat SaaS plans ($160–$329).", summaryZh: "对比多日历打包档位与 10 席位订阅方案的月度差额。" },
  { slug: "revops-15-reps-chili-piper-cliff", titleEn: "15-rep GTM team vs Chili Piper base", titleZh: "15 人增长团队与 Chili Piper 起步包", hosts: 15, bookingsPerMonth: 1500, cycle: "annual", focusSlugs: ["chili-piper", "revenuehero", "calendly"], summaryEn: "Evaluate Chili Piper's included 15-seat $1,250/mo Growth floor against alternatives.", summaryZh: "评估 Chili Piper 含 15 席的 1,250 美元月费与同类替代方案。" },
  { slug: "ops-20-hosts-monthly-billing", titleEn: "20-host operations team (monthly cycle)", titleZh: "20 人运营团队（月付周期）", hosts: 20, bookingsPerMonth: 3000, cycle: "monthly", focusSlugs: ["cal-com", "calendly", "acuity"], summaryEn: "Monthly billing amplifies seat jumps once Cal.com Orgs or Calendly Teams thresholds trigger.", summaryZh: "月付模式下 20 人团队的席位升档差额会进一步放大。" },
  { slug: "high-volume-5000-bookings-5-staff", titleEn: "High volume: 5,000 bookings, 5 staff", titleZh: "高频预约：5 人处理 5,000 笔/月", hosts: 5, bookingsPerMonth: 5000, cycle: "annual", focusSlugs: ["supersaas", "acuity", "calendly"], summaryEn: "Compare active-booking caps against unlimited-booking seat models at 5,000/mo.", summaryZh: "对比高预约量场景下的容量封顶计费与不限预约量席位制。" },
  { slug: "free-tier-team-4-hosts", titleEn: "Zero-budget 4-person team", titleZh: "零预算 4 人协作团队", hosts: 4, bookingsPerMonth: 200, cycle: "annual", focusSlugs: ["setmore", "neetocal", "easy-appointments"], summaryEn: "Test which commercial tools stay $0 at 4 hosts before requiring upgrades.", summaryZh: "筛选 4 人团队仍可零授权费使用的商业与开源工具。" },
  { slug: "multi-location-square-12-hosts", titleEn: "Multi-location team (12 hosts)", titleZh: "多门店团队（12 名排班成员）", hosts: 12, bookingsPerMonth: 1200, cycle: "annual", focusSlugs: ["square-appt", "acuity", "zoho-bookings"], summaryEn: "Location-based fees scale smoothly compared to strict seat multipliers.", summaryZh: "对比按门店计费与按成员计费在 12 人规模下的表现。" },
  { slug: "space-booking-25-rooms", titleEn: "25 meeting rooms & coworking spaces", titleZh: "25 间共享会议室与工位预约", hosts: 25, bookingsPerMonth: 2500, cycle: "annual", focusSlugs: ["skedda", "supersaas", "booked-scheduler"], summaryEn: "Compare interactive floor-plan annual plans against self-hosted LibreBooking.", summaryZh: "对比含平面图的年费系统与自建开源资源预约软件。" },
  { slug: "ai-focus-team-8-hosts", titleEn: "8-person AI calendar & focus team", titleZh: "8 人智能日程与专注时段团队", hosts: 8, bookingsPerMonth: 400, cycle: "annual", focusSlugs: ["reclaim", "motion", "morgen"], summaryEn: "Budget AI calendar assistants alongside traditional meeting links.", summaryZh: "测算 8 人团队采购智能日程工具的年度预算区间。" },
  { slug: "workshop-provider-800-bookings", titleEn: "Workshop operator (800 bookings, 5 staff)", titleZh: "课程培训机构（5 人 / 800 笔预约）", hosts: 5, bookingsPerMonth: 800, cycle: "annual", focusSlugs: ["bookwhen", "supersaas", "acuity"], summaryEn: "Check Bookwhen Standard's 800-booking, 5-staff limit against flat alternatives.", summaryZh: "核验 Bookwhen 标准档上限与不限预约量工具的成本。" },
  { slug: "lean-startup-2-founders", titleEn: "2-founder seed startup", titleZh: "2 人初创团队", hosts: 2, bookingsPerMonth: 150, cycle: "annual", focusSlugs: ["savvycal", "tidycal", "cal-com"], summaryEn: "Keep early burn low with lifetime deals or 2-seat founder plans.", summaryZh: "对比买断版、开源版与双席位轻订阅方案。" },
  { slug: "saas-embed-api-20-calendars", titleEn: "SaaS product syncing 20 user calendars", titleZh: "SaaS 嵌入同步 20 个用户日历", hosts: 20, bookingsPerMonth: 2000, cycle: "annual", focusSlugs: ["cronofy", "cal-com", "dayschedule"], summaryEn: "Compare dedicated sync API base fees with open-source self-hosted stacks.", summaryZh: "对比托管日历接口基础费与开源自建嵌入方案。" },
  { slug: "consulting-practice-12-hosts", titleEn: "12-consultant advisory practice", titleZh: "12 人咨询顾问团队", hosts: 12, bookingsPerMonth: 600, cycle: "annual", focusSlugs: ["savvycal", "koalendar", "calendly"], summaryEn: "Model client-facing overlay quality versus seat cost across 12 consultants.", summaryZh: "权衡 12 人咨询团队的预约体验与年付席位总额。" },
  { slug: "monthly-vs-annual-10-hosts", titleEn: "10-host annual vs monthly gap", titleZh: "10 人团队年付与月付价差", hosts: 10, bookingsPerMonth: 500, cycle: "monthly", focusSlugs: ["morgen", "neetocal", "calendly"], summaryEn: "Inspect 17%–50% list-price increases when teams avoid annual lock-in.", summaryZh: "测算放弃年付锁定后产生的 17%–50% 月付溢价。" },
  { slug: "self-hosted-oss-30-hosts", titleEn: "30-host self-hosted OSS team", titleZh: "30 人开源自建团队", hosts: 30, bookingsPerMonth: 3000, cycle: "annual", focusSlugs: ["easy-appointments", "booked-scheduler", "indico"], summaryEn: "Evaluate $0 license software before adding internal server and maintenance time.", summaryZh: "先测算零授权费节省额度，再对照内部运维开销。" },
  { slug: "low-cost-team-6-hosts", titleEn: "Cost-sensitive 6-host office", titleZh: "预算敏感型 6 人办公团队", hosts: 6, bookingsPerMonth: 350, cycle: "annual", focusSlugs: ["neetocal", "setmore", "zoho-bookings"], summaryEn: "Keep 6 commercial scheduling seats under $40/mo total.", summaryZh: "筛选 6 人团队月费控制在 40 美元以内的商业方案。" },
  { slug: "group-polling-20-organizers", titleEn: "20 organizers running group polls", titleZh: "20 位组织者群组时间投票", hosts: 20, bookingsPerMonth: 400, cycle: "annual", focusSlugs: ["rallly", "framadate", "calendly"], summaryEn: "Compare self-hosted group polling tools against full scheduling seats.", summaryZh: "对比群组投票自建方案与全员购买商业席位的差额。" },
  { slug: "growth-sdr-25-reps", titleEn: "25-rep outbound & inbound SDR floor", titleZh: "25 人 SDR 销售团队", hosts: 25, bookingsPerMonth: 3500, cycle: "annual", focusSlugs: ["chili-piper", "revenuehero", "oncehub"], summaryEn: "Measure per-extra-seat surcharges above Chili Piper's 15-seat base.", summaryZh: "测算超过 15 席起步包后额外席位的年度费用。" },
  { slug: "regional-studio-8-staff", titleEn: "8-staff appointment studio", titleZh: "8 人门店预约排班", hosts: 8, bookingsPerMonth: 900, cycle: "annual", focusSlugs: ["acuity", "square-appt", "dayschedule"], summaryEn: "Check 6-calendar to 36-calendar tier step-ups when staff grows past 6.", summaryZh: "观察人员从 6 人增至 8 人时的日历档位跳升。" },
  { slug: "training-school-1800-bookings", titleEn: "Training school (1,800 bookings, 10 staff)", titleZh: "培训机构（10 人 / 1,800 笔预约）", hosts: 10, bookingsPerMonth: 1800, cycle: "annual", focusSlugs: ["bookwhen", "supersaas", "acuity"], summaryEn: "Compare Bookwhen Plus ceiling against unlimited-booking calendar bundles.", summaryZh: "对比 Bookwhen 进阶档封顶与不限预约量方案。" },
  { slug: "annual-renewal-audit-15-hosts", titleEn: "15-host annual renewal audit", titleZh: "15 人团队年度续费核查", hosts: 15, bookingsPerMonth: 1000, cycle: "annual", focusSlugs: ["calendly", "cal-com", "zoho-bookings"], summaryEn: "Benchmark existing SaaS renewal quotes against current 2026 published lists.", summaryZh: "以 2026 年公开费率为基准核查既有续费报价。" },
];

export const guides: GuideMeta[] = [
  {
    slug: "scheduling-pricing-models-2026",
    titleEn: "Appointment Scheduling Pricing Models Explained (2026)",
    titleZh: "2026 年预约排班软件四种定价模式拆解",
    summaryEn: "A complete breakdown of per-seat, per-calendar, booking-volume, and open-source scheduling costs using 27 live-verified models.",
    summaryZh: "结合 27 套实价核验模型，系统拆解按席位、按日历、按预约量与开源自建的费用结构。",
    published: "2026-12-20",
    readMinutes: 9,
  },
  {
    slug: "per-seat-vs-per-calendar-pricing",
    titleEn: "Per-Seat vs Per-Calendar Pricing: Finding Your Break-Even Headcount",
    titleZh: "按席位与按日历计费：团队规模盈亏平衡测算",
    summaryEn: "Calculate the exact host count where flat calendar bundles (Acuity, Square, Skedda) beat seat-based schedulers (Calendly, Cal.com, SavvyCal).",
    summaryZh: "精准测算固定日历包在多少成员规模下优于按席位收费产品。",
    published: "2026-12-20",
    readMinutes: 8,
  },
  {
    slug: "service-booking-volume-tiers-guide",
    titleEn: "Booking-Volume Tiers & Hidden Over-Cap Cliffs",
    titleZh: "按预约量阶梯收费与上限跳档避坑指南",
    summaryEn: "How upcoming-booking limits (SuperSaaS) and monthly caps (Bookwhen) behave under seasonal spikes versus flat unlimited-booking tools.",
    summaryZh: "解析活跃预约上限与月度总量封顶在业务旺季时的真实费用波动。",
    published: "2026-12-20",
    readMinutes: 8,
  },
  {
    slug: "scheduling-migration-calendar-rfp",
    titleEn: "Scheduling Software Migration & RFP Checklist for Ops Teams",
    titleZh: "排班软件选型招标与日历迁移核对清单",
    summaryEn: "Practical checklist covering O365/Google sync, round-robin fairness, webhook exports, annual lock-ins, and internal budget sign-off.",
    summaryZh: "涵盖日历同步、轮询规则、数据导出、年付条款与内部预算审核的实用核对表。",
    published: "2026-12-20",
    readMinutes: 9,
  },
];

const toolPaths = (catalogRaw as Array<{ slug: string }>).map((i) => `/tools/${i.slug}`);

export const publicPaths: string[] = [
  "/",
  "/compare",
  "/budget",
  "/guides",
  "/pricing",
  "/export",
  "/submit",
  "/account",
  "/privacy",
  "/terms",
  "/refund",
  "/media-credits",
  ...toolPaths,
  ...comparePairs.map((p) => `/compare/${p.slug}`),
  ...budgetScenarios.map((s) => `/budget/${s.slug}`),
  ...guides.map((g) => `/guides/${g.slug}`),
];
