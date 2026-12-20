import { estimateMonthlyCost, items, pricedItems, type BillingCycle } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

export interface WorkbookOptions {
  sampleOnly: boolean;
  hosts: number;
  bookingsPerMonth: number;
  billingCycle: BillingCycle;
}

const SAMPLE_SLUGS = [
  "calendly", "cal-com", "acuity", "savvycal", "youcanbookme",
  "tidycal", "neetocal", "supersaas", "bookwhen", "easy-appointments",
];

function c(v: string | number, s = 0): Cell {
  return { v, s };
}

function f(formula: string, s = 2): Cell {
  return { f: formula, s };
}

export function buildBookingWorkbook(opts: WorkbookOptions): Uint8Array {
  const hosts = Math.max(1, Math.min(200, Math.round(opts.hosts || 5)));
  const bookings = Math.max(10, Math.min(50000, Math.round(opts.bookingsPerMonth || 500)));
  const cycle: BillingCycle = opts.billingCycle === "monthly" ? "monthly" : "annual";

  const selectedPriced = opts.sampleOnly
    ? pricedItems.filter((i) => SAMPLE_SLUGS.includes(i.slug)).slice(0, 10)
    : pricedItems;

  const inputsSheet: Sheet = {
    name: "Inputs",
    widths: [34, 20, 44],
    rows: [
      [c("SlotWigeon Procurement Model", 1), c("Value", 1), c("Notes", 1)],
      [c("Active hosts / calendars"), c(hosts), c("Adjust between 1 and 200 to recalculate sheets")],
      [c("Monthly booking volume"), c(bookings), c("Used by volume-capped schedulers (SuperSaaS, Bookwhen)")],
      [c("Billing cycle (annual=1, monthly=0)"), c(cycle === "annual" ? 1 : 0), c("1 applies published annual billing rate")],
      [c("Verified pricing checked date"), c("2026-12-20"), c("Public vendor pricing pages only")],
      [c("Included rows"), c(selectedPriced.length), c(opts.sampleOnly ? "Sample (10 verified tools)" : `Full workbook (${items.length} tools)`)],
      [c("Median commercial monthly (USD)"), f("MEDIAN('Rate Comparison'!E2:E" + (selectedPriced.length + 1) + ")", 3), c("Live formula over priced models")],
      [c("Lowest annual spend (USD)"), f("MIN('Rate Comparison'!F2:F" + (selectedPriced.length + 1) + ")", 3), c("Includes $0 self-hosted licenses")],
      [c("Notice"), c("Budgeting only"), c("Not medical, HIPAA, legal, or tax advisory advice")],
    ],
  };

  // Sheet 2: Rate Comparison with live Excel IF formulas referencing Inputs!$B$2, $B$3, $B$4
  const rateRows: Cell[][] = [
    [
      c("Vendor", 1),
      c("Billing Model", 1),
      c("Verified Plan", 1),
      c("Free Tier", 1),
      c("Est. Monthly (USD)", 1),
      c("Est. Annual (USD)", 1),
      c("Cost / 100 Bookings", 1),
      c("Tier Rule / Notes", 1),
      c("Official Pricing URL", 1),
    ],
  ];

  selectedPriced.forEach((tool, idx) => {
    const r = idx + 2;
    const p = tool.pricing!;
    let monthlyFormula: string;

    if (p.billingModel === "free-oss") {
      monthlyFormula = "0";
    } else if (p.seatRules) {
      const sr = p.seatRules;
      const freeGuard = sr.freeUpToHosts
        ? `Inputs!$B$2<=${sr.freeUpToHosts},0,`
        : sr.soloFree && !sr.freeBookingsCap
          ? `Inputs!$B$2<=1,0,`
          : sr.soloFree && sr.freeBookingsCap
            ? `AND(Inputs!$B$2<=1,Inputs!$B$3<=${sr.freeBookingsCap}),0,`
            : "";
      const stdA = sr.standardPerSeat;
      const stdM = sr.standardMonthlyPerSeat;
      const tmA = sr.teamPerSeat;
      const tmM = sr.teamMonthlyPerSeat;
      const paidExpr = `IF(Inputs!$B$2>=${sr.teamThreshold},IF(Inputs!$B$4=1,${tmA},${tmM})*Inputs!$B$2,IF(Inputs!$B$4=1,${stdA},${stdM})*Inputs!$B$2)`;
      monthlyFormula = freeGuard ? `IF(${freeGuard}${paidExpr})` : paidExpr;
    } else if (p.basePlusSeat) {
      const bp = p.basePlusSeat;
      const disc = bp.annualDiscountPct ? 1 / (1 - bp.annualDiscountPct / 100) : 1;
      const baseExpr = `(${bp.baseMonthly}+MAX(0,Inputs!$B$2-${bp.includedSeats})*${bp.extraSeatMonthly})`;
      monthlyFormula = bp.annualDiscountPct ? `IF(Inputs!$B$4=1,${baseExpr},ROUND(${baseExpr}*${disc.toFixed(4)},2))` : baseExpr;
    } else if (p.calendarTiers) {
      let expr = String(p.calendarTiers[p.calendarTiers.length - 1].monthlyList);
      for (let i = p.calendarTiers.length - 1; i >= 0; i--) {
        const tier = p.calendarTiers[i];
        expr = `IF(Inputs!$B$2<=${tier.maxCalendars},IF(Inputs!$B$4=1,${tier.monthly},${tier.monthlyList}),${expr})`;
      }
      monthlyFormula = expr;
    } else if (p.locationRules) {
      const lr = p.locationRules;
      monthlyFormula = lr.freeFirstLoc
        ? `IF(Inputs!$B$2<=1,0,MAX(1,ROUNDUP(Inputs!$B$2/${lr.hostsPerLocation},0))*${lr.plusPerLocation})`
        : `MAX(1,ROUNDUP(Inputs!$B$2/${lr.hostsPerLocation},0))*${lr.plusPerLocation}`;
    } else if (p.lifetimeRules) {
      const lt = p.lifetimeRules;
      monthlyFormula = `IF(Inputs!$B$2<=1,ROUND(${lt.soloOneTimeUsd}/12,2),IF(Inputs!$B$2<=${lt.calendarsIncluded},ROUND(${lt.teamOneTimeUsd}/12,2),IF(Inputs!$B$4=1,${lt.proAnnualMonthly},${lt.proMonthlyList})))`;
    } else if (p.volumeTiers) {
      let expr = String(p.volumeTiers[p.volumeTiers.length - 1].monthly);
      for (let i = p.volumeTiers.length - 1; i >= 0; i--) {
        expr = `IF(Inputs!$B$3<=${p.volumeTiers[i].maxBookings},${p.volumeTiers[i].monthly},${expr})`;
      }
      monthlyFormula = expr;
    } else if (p.volumeHostTiers) {
      let expr = String(p.volumeHostTiers[p.volumeHostTiers.length - 1].monthly);
      for (let i = p.volumeHostTiers.length - 1; i >= 0; i--) {
        const vt = p.volumeHostTiers[i];
        const base = vt.monthly;
        expr = `IF(AND(Inputs!$B$3<=${vt.maxBookings},Inputs!$B$2<=${vt.maxHosts}),IF(Inputs!$B$4=1,ROUND(${base}*10/12,2),${base}),${expr})`;
      }
      monthlyFormula = expr;
    } else {
      monthlyFormula = "0";
    }

    rateRows.push([
      c(tool.name),
      c(tool.billingModel),
      c(tool.planName),
      c(tool.freeTierSummary),
      f(monthlyFormula, 2),
      f(`ROUND(E${r}*12,2)`, 2),
      f(`IF(Inputs!$B$3>0,ROUND(E${r}/(Inputs!$B$3/100),2),0)`, 2),
      c(tool.priceLabel),
      c(tool.pricingUrl),
    ]);
  });

  const rateSheet: Sheet = {
    name: "Rate Comparison",
    widths: [20, 14, 22, 24, 18, 18, 18, 28, 36],
    rows: rateRows,
  };

  // Sheet 3: Team & Volume Matrix (fixed scenarios comparing annual cost across 1, 3, 5, 10, 20 hosts)
  const matrixHosts = [1, 3, 5, 10, 20];
  const matrixRows: Cell[][] = [
    [
      c("Vendor", 1),
      c("Model", 1),
      ...matrixHosts.map((h) => c(`${h} ${h === 1 ? "Host" : "Hosts"} /mo`, 1)),
      c("20 vs 1 Multiplier", 1),
    ],
  ];
  selectedPriced.forEach((tool, idx) => {
    const r = idx + 2;
    const vals = matrixHosts.map((h) => {
      const est = estimateMonthlyCost(tool, h, bookings, cycle);
      return est.monthlyUsd !== null ? c(est.monthlyUsd, 2) : c("Custom");
    });
    matrixRows.push([
      c(tool.name),
      c(tool.billingModel),
      ...vals,
      f(`IF(AND(ISNUMBER(C${r}),C${r}>0,ISNUMBER(G${r})),ROUND(G${r}/C${r},1),0)`, 2),
    ]);
  });

  const matrixSheet: Sheet = {
    name: "Team & Volume Matrix",
    widths: [20, 14, 14, 14, 14, 14, 14, 18],
    rows: matrixRows,
  };

  // Sheet 4: Full Directory
  const dirItems = opts.sampleOnly ? selectedPriced : items;
  const dirRows: Cell[][] = [
    [c("Name", 1), c("Category", 1), c("Billing Model", 1), c("Price Summary", 1), c("Checked", 1), c("Website", 1)],
    ...dirItems.map((it) => [
      c(it.name),
      c(it.category),
      c(it.billingModel),
      c(it.priceLabel),
      c(it.sourceChecked),
      c(it.website),
    ]),
  ];
  const dirSheet: Sheet = {
    name: "Full Directory",
    widths: [22, 20, 14, 24, 14, 38],
    rows: dirRows,
  };

  // Sheet 5: Routing & Calendar Scorecard
  const scoreRows: Cell[][] = [
    [c("Evaluation Criterion", 1), c("Weight", 1), c("Candidate A (0-5)", 1), c("Candidate B (0-5)", 1), c("Weighted A", 1), c("Weighted B", 1)],
    [c("Year-1 total license cost"), c(0.25), c(0), c(0), f("B2*C2", 2), f("B2*D2", 2)],
    [c("Round-robin & routing rules"), c(0.20), c(0), c(0), f("B3*C3", 2), f("B3*D3", 2)],
    [c("Calendar sync reliability (Google/O365)"), c(0.15), c(0), c(0), f("B4*C4", 2), f("B4*D4", 2)],
    [c("CRM & webhook automation"), c(0.15), c(0), c(0), f("B5*C5", 2), f("B5*D5", 2)],
    [c("No-show reminders & payment capture"), c(0.10), c(0), c(0), f("B6*C6", 2), f("B6*D6", 2)],
    [c("Admin permissions & SSO/SAML"), c(0.10), c(0), c(0), f("B7*C7", 2), f("B7*D7", 2)],
    [c("Data export & self-hosting control"), c(0.05), c(0), c(0), f("B8*C8", 2), f("B8*D8", 2)],
    [c("Total weighted score", 4), f("SUM(B2:B8)", 4), c(""), c(""), f("SUM(E2:E8)", 3), f("SUM(F2:F8)", 3)],
  ];
  const scoreSheet: Sheet = {
    name: "Routing & Calendar Scorecard",
    widths: [36, 12, 18, 18, 14, 14],
    rows: scoreRows,
  };

  return buildXlsxBytes([inputsSheet, rateSheet, matrixSheet, dirSheet, scoreSheet]);
}
