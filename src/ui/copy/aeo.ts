/**
 * Public informational CITABLE copy — shared single source of truth for
 * rendered HTML and synchronized JSON-LD on public routes (/, /methodology,
 * /privacy, /terms).
 *
 * Brand strings are passed in from config/brand.ts at call time (§0 brand
 * isolation). Zero banned claims (§1.6), zero emojis (§1.8), zero single-answer
 * claims, and honest fixture-mode validation beta posture throughout.
 */

export const AEO_LAST_UPDATED = "2026-12-14";

export interface KeyFactItem {
  readonly text: string;
  readonly linkHref: string;
  readonly linkLabel: string;
}

export interface CapabilityRow {
  readonly capability: string;
  readonly computes: string;
  readonly guardrail: string;
  readonly betaPosture: string;
}

export interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

export const HOME_AEO = {
  articleId: "k8-back-to-school-planner",
  changelog: "Public CITABLE K-8 planning overview and fixture-mode beta safeguards.",
  bluf: (brandName: string, brandDomain: string): string =>
    `${brandName} (${brandDomain}) is a free, anonymous-first U.S. K-8 back-to-school planning utility that turns a school supply list into a verified, deduplicated, budgeted shopping plan across retailers. Parents paste, type, or upload a supply list without creating an account, subtract usable items already at home, compare landed basket trade-offs with state sales-tax-holiday estimates, filter products through an evidence-graded worth-it layer, and check items against CPSC recall data. This release runs as a fixture-mode validation beta using labeled synthetic data until live feeds are licensed.`,
  keyFactsTitle: "Key facts",
  keyFacts: [
    {
      text: "Anonymous-first privacy: sessions store only confirmed controlled-vocabulary supply items and numbered child ordinals, stripping child names, teacher names, classrooms, addresses, exact sizes, and budgets before display.",
      linkHref: "/privacy",
      linkLabel: "Privacy policy",
    },
    {
      text: "Evidence and provenance rules: every rendered fact carries a 10-field provenance record, and trend labels require at least 3 of 5 independent organic signal families before leaving the default not-enough-evidence state.",
      linkHref: "/methodology",
      linkLabel: "How the math works",
    },
    {
      text: "CPSC recall screening: products match U.S. Consumer Product Safety Commission recall data by UPC, excluding recalled offers before basket math and rendering safety warnings above all commercial units.",
      linkHref: "/safety",
      linkLabel: "Recalls and safety",
    },
    {
      text: "Fixture-mode validation beta: prices, schools, tax-holiday calendars, and signals ship as labeled synthetic fixtures behind feature flags and source-health circuit breakers until live data feeds are licensed.",
      linkHref: "/admin/status",
      linkLabel: "Data sources",
    },
  ] as readonly KeyFactItem[],
  stepsSectionId: "how-anonymous-list-planning-works",
  stepsHeading: "How anonymous K-8 list planning works",
  stepsLead: (brandName: string): string =>
    `${brandName} breaks U.S. K-8 supply shopping into three verifiable steps so parents can audit every item count, store total, and recall warning before buying. First, the list parser proposes structured requirements from pasted text, manual entry, or an ephemeral upload and waits for human confirmation. Next, sibling lists merge and subtract usable household inventory using written arithmetic. Finally, the basket comparator returns undominated multi-retailer trade-offs instead of hiding assumptions behind one store.`,
  capabilitiesSectionId: "k8-supply-planning-and-cpsc-safety-checks",
  capabilitiesHeading: "K-8 supply planning capabilities and CPSC safety checks",
  capabilitiesLead: (brandName: string, brandDomain: string): string =>
    `${brandName} (${brandDomain}) delivers five anonymous-first K-8 planning capabilities without child accounts, scraped school-list repositories, or commission-influenced rankings. Families normalize pasted or typed supply lists into controlled vocabularies, merge multi-child requirements minus existing household inventory, compare multi-retailer landed baskets including pack-size conversion, state sales-tax-holiday eligibility, shipping, and stop counts, evaluate products with an evidence-graded worth-it filter requiring at least 3 independent organic signal families, and screen barcodes against CPSC recalls. All pricing, tax calendars, and signals currently run in fixture-mode validation beta.`,
  capabilitiesCaption:
    "Five core anonymous-first K-8 planning capabilities, privacy guardrails, and fixture-mode beta posture",
  capabilitiesColumns: [
    "Capability",
    "What it computes",
    "Privacy and verification guardrail",
    "Beta posture",
  ] as const,
  capabilitiesRows: [
    {
      capability: "List intake and normalization",
      computes:
        "Parses pasted text, manual entries, or photo/PDF handouts into controlled-vocabulary supply requirements.",
      guardrail:
        "Strips child names, teachers, classrooms, addresses, sizes, and budgets; uploads delete within 15 minutes; requires user confirmation.",
      betaPosture: "Paste and manual intake active; upload OCR uses fixture replay only.",
    },
    {
      capability: "Multi-child inventory merge",
      computes:
        "Merges required quantities across numbered child ordinals and subtracts usable items already owned at home.",
      guardrail:
        "Stores children as ordinals only; shows full subtraction arithmetic and a 10-field provenance record per confirmed line.",
      betaPosture: "Active over user-confirmed anonymous session items.",
    },
    {
      capability: "Multi-retailer landed basket comparison",
      computes:
        "Computes pack-size conversion, item subtotals, state sales-tax-holiday eligibility, shipping, and stop counts across retailers.",
      guardrail:
        "Returns an undominated Pareto frontier across four views; affiliate commission never enters ranking math.",
      betaPosture: "Labeled synthetic retailer feeds and unverified fixture tax calendars.",
    },
    {
      capability: "Evidence-graded worth-it filter",
      computes:
        "Separates durable classroom supplies from hype across five independent signal families.",
      guardrail:
        "Requires at least 3 independent organic signal families before trending; defaults to not enough evidence.",
      betaPosture: "Labeled synthetic trend signals; all live feeds flag-off.",
    },
    {
      capability: "CPSC recall safety check",
      computes:
        "Matches product UPC barcodes against U.S. Consumer Product Safety Commission recall records and checks deadline feasibility.",
      guardrail:
        "Excludes recalled offers before basket optimization and renders safety warnings above all commercial units.",
      betaPosture: "Labeled fixture CPSC recall feed; verify live notices on CPSC.gov.",
    },
  ] as readonly CapabilityRow[],
  whenToUseSectionId: "when-to-use-back-to-academy",
  whenToUseHeading: (brandName: string): string =>
    `When to use ${brandName} and when to check official portals`,
  whenToUseLead: (brandName: string, brandDomain: string): string =>
    `Use ${brandName} (${brandDomain}) if you are a parent or caregiver of U.S. K-8 students who wants to turn supply handouts into a deduplicated, account-free shopping plan with transparent landed-cost math, clothing capsule ranges, and CPSC recall checks. Check your school district portal directly for official teacher supply lists and dress-code rules, and check CPSC.gov directly for emergency recall notices if you need live district handouts, enacted state sales-tax-holiday statutes, or authoritative federal safety alerts.`,
  whenToUsePoints: (brandName: string): readonly string[] => [
    `Use ${brandName} for anonymous multi-child supply merging, existing-inventory subtraction, Pareto landed-cost comparisons, clothing capsule planning, and transparent fixture-beta evaluation without creating an account.`,
    "Check your school district portal directly for official teacher supply lists and uniform policies, your state revenue department for enacted sales-tax-holiday dates, and CPSC.gov directly for active emergency product recalls.",
  ],
  faqSectionId: "frequently-asked-questions",
  faqHeading: "Frequently asked questions",
  faqLead: (brandName: string): string =>
    `Parents and caregivers often ask how ${brandName} protects family privacy, handles fixture-mode validation beta data, and screens classroom supplies for recalls. The answers below summarize the exact rules enforced in automated tests across parsing, net-required math, multi-retailer comparisons, and CPSC recall matching, and match the structured FAQ metadata published on this page.`,
  faqItems: (brandName: string, brandDomain: string): readonly FaqItem[] => [
    {
      question:
        "How can parents organize a K-8 school supply list into a store-ready shopping plan without creating an account or uploading child details?",
      answer: `${brandName} (${brandDomain}) uses an anonymous browser session cookie with no login or email address. Parents paste text or enter supply items manually, confirm the parsed controlled-vocabulary quantities, assign lists to numbered child ordinals rather than names, subtract usable inventory already at home, and compare store baskets without storing personal details.`,
    },
    {
      question: `Does ${brandName} use live retailer prices or scrape school district supply lists?`,
      answer: `No. ${brandName} never scrapes, caches, republishes, or mirrors school-hosted supply lists or TeacherLists. This release operates as a fixture-mode validation beta where retailer prices, tax-holiday calendars, and trend signals are clearly labeled synthetic fixtures behind feature flags until live data sources are licensed.`,
    },
    {
      question:
        "How do CPSC recall checks and the evidence-graded worth-it filter protect families?",
      answer:
        "Products are matched against U.S. Consumer Product Safety Commission recall records by UPC, recalled offers are removed before basket math begins, and safety warnings always render above commercial content. The worth-it layer defaults to not enough evidence unless at least 3 of 5 independent organic signal families pass minimum thresholds, and commissions never influence rankings.",
    },
  ],
} as const;

export const METHODOLOGY_AEO = {
  articleId: "how-the-math-works",
  changelog: "Code-derived audit trail for parsing, basket math, trend thresholds, and provenance.",
  bluf: (brandName: string, brandDomain: string, minFamilies: number, totalFamilies: number, provenanceFields: number, downgradeHours: number, suppressDays: number): string =>
    `${brandName} (${brandDomain}) computes every displayed supply quantity, landed basket total, trend label, and recall status from cited sources or explicit labeled assumptions, enforced by automated tests rather than policy text. Every rendered fact requires a ${provenanceFields}-field provenance record, prices older than ${downgradeHours} hours carry a stale flag and suppress after ${suppressDays} days, trend labels require at least ${minFamilies} of ${totalFamilies} independent organic signal families, and affiliate commissions never enter ranking math.`,
  keyFactsTitle: "Key facts",
  keyFacts: (
    minFamilies: number,
    totalFamilies: number,
    provenanceFields: number,
    downgradeHours: number,
    suppressDays: number,
  ): readonly KeyFactItem[] => [
    {
      text: `Provenance guard: every rendered fact must carry a complete ${provenanceFields}-field source record or the interface refuses to display it.`,
      linkHref: "/admin/status",
      linkLabel: "Data sources",
    },
    {
      text: `Freshness cutoffs: price and stock readings flag as stale after ${downgradeHours} hours and suppress completely after ${suppressDays} days.`,
      linkHref: "/admin/status",
      linkLabel: "Source freshness",
    },
    {
      text: `Evidence-graded trends: a trending label requires at least ${minFamilies} of ${totalFamilies} independent organic signal families; the default is not enough evidence.`,
      linkHref: "/safety",
      linkLabel: "Recalls and safety",
    },
    {
      text: "Zero commercial interference: automated injection tests verify affiliate commission never alters match scores, worth-it labels, or basket ordering.",
      linkHref: "/privacy",
      linkLabel: "Privacy policy",
    },
  ],
  parsingNetLead: (brandName: string): string =>
    `${brandName} separates list interpretation from storage so unverified guesses never enter a household shopping plan. Every pasted, typed, or uploaded line produces a proposed controlled-vocabulary reading that waits for explicit human confirmation, while multi-child net-required math merges matching variants across numbered child ordinals and subtracts usable items already at home in visible arithmetic.`,
  basketTrendLead: (brandName: string): string =>
    `Basket comparisons and trend labels on ${brandName} refuse single-score shortcuts that conceal real trade-offs or paid hype. Landed basket math sums pack-converted items, state tax estimates, and shipping per store trip to return every undominated option on the Pareto frontier, while trend labels default to not enough evidence unless independent organic signal families pass and CPSC recall matches leave every basket first.`,
  suppressionLead: (brandName: string, provenanceFields: number): string =>
    `Suppression beats guessing across every screen of ${brandName}: whenever data is stale, unresolved, unconfirmable, recalled, or conflicting, the interface hides or downgrades the output and prints the exact trigger in place of the fact. Alongside those eight triggers, a render guard enforces a complete ${provenanceFields}-field provenance record on every user-facing fact before markup can render.`,
  freshnessLead: (brandName: string, downgradeHours: number, suppressDays: number): string =>
    `Numeric guardrails on ${brandName} are imported directly from the calculation engines so published methodology copy cannot drift from runtime behavior. Price and stock readings downgrade to a stale notice after ${downgradeHours} hours and suppress after ${suppressDays} days, while strict code-level boundaries keep affiliate commissions out of every ranking, match score, and basket optimization path.`,
  thresholdsCaption: "Code-derived verification thresholds enforced across K-8 planning engines",
} as const;

export const PRIVACY_AEO = {
  articleId: "privacy-policy",
  bluf: (brandName: string, brandDomain: string, legalEntity: string, uploadMinutes: number): string =>
    `${brandName} (${brandDomain}), operated by ${legalEntity}, is built as an anonymous-first K-8 planning utility with no user accounts, no child logins, and no saved-plan analytics or indexing. Sessions store only an opaque hashed cookie, confirmed controlled-vocabulary supply items, numbered child ordinals, and optional state-level tax context, while stripping personal details at intake and deleting uploaded files within ${uploadMinutes} minutes.`,
  keyFactsTitle: "Key facts",
  keyFacts: (uploadMinutes: number): readonly KeyFactItem[] => [
    {
      text: "No account required: plans live behind a random hashed session cookie with zero email addresses, phone numbers, or child logins.",
      linkHref: "/account",
      linkLabel: "Alerts and privacy",
    },
    {
      text: `Ephemeral uploads: uploaded list photos and PDFs are processed in a transient buffer and deleted within ${uploadMinutes} minutes regardless of parse outcome.`,
      linkHref: "/methodology",
      linkLabel: "How the math works",
    },
    {
      text: "Saved-plan isolation: personalized plan, checklist, household, and account pages stay excluded from search indexing, Markdown mirrors, and optional site analytics.",
      linkHref: "/terms",
      linkLabel: "Terms of use",
    },
    {
      text: "Self-service controls: visitors can export all session data as JSON or delete every server-side row in one pass without contacting support.",
      linkHref: "/account",
      linkLabel: "Manage session data",
    },
  ],
  operatorLead: (operatorBody: string, effective: string, privacyBody: string): string =>
    `${operatorBody} ${effective} ${privacyBody} Saved-plan, household, checklist, and account routes stay excluded from public indexing, Markdown mirrors, and optional site analytics.`,
  controlsLead: (controlsBody: string): string =>
    `${controlsBody} Exported files include confirmed lists, numbered child ordinals, household inventory, alerts, and source records, while deletion erases every server-side row for the current anonymous session immediately.`,
} as const;

export const TERMS_AEO = {
  articleId: "terms-of-use",
  bluf: (termsLead: string, brandDomain: string): string =>
    `${termsLead} ${brandDomain} currently ships as a fixture-mode validation beta built on clearly labeled sample data for U.S. K-8 household planning. Prices, sales-tax-holiday dates, trend labels, and recall checks are informational tools rather than legal, financial, or safety advice, and every official list, tax rule, or CPSC recall should be verified at its primary source.`,
  keyFactsTitle: "Key facts",
  keyFacts: (governingLaw: string): readonly KeyFactItem[] => [
    {
      text: "Fixture-mode beta: schools, supply lists, prices, and tax calendars are clearly labeled samples until each live source is licensed and enabled.",
      linkHref: "/admin/status",
      linkLabel: "Data sources",
    },
    {
      text: "Informational utility: outputs aid household planning and are not financial, legal, or safety advice; confirm recalls directly on CPSC.gov.",
      linkHref: "/safety",
      linkLabel: "Recalls and safety",
    },
    {
      text: "Independent rankings: no retailer pays to alter rankings, and no affiliate program is active during the validation beta.",
      linkHref: "/methodology",
      linkLabel: "How the math works",
    },
    {
      text: `Governing law and privacy: terms are governed by the laws of ${governingLaw} alongside our anonymous-first privacy policy.`,
      linkHref: "/privacy",
      linkLabel: "Privacy policy",
    },
  ],
  betaLead: (betaBody: string): string =>
    `${betaBody} Every live retailer feed, OCR engine, and checkout flow stays switched off behind feature flags until licensing and operational sign-off are complete.`,
  linksLead: (linksBody: string): string =>
    `${linksBody} Any future commercial link will carry an adjacent plain-language disclosure under FTC guidance without altering ranking math or interrupting required items, deadlines, or safety warnings.`,
} as const;
