/**
 * All user-facing copy for the UI (single locale for the beta).
 *
 * Voice rules (direction.md §10, binding): plain, active, specific; second
 * person; sentence case everywhere including buttons and headings; numbers
 * over adjectives; no exclamation points in UI chrome; no urgency theatrics;
 * buttons say what happens; errors say what went wrong and how to fix it;
 * empty states invite action; suppression states explain the refusal.
 *
 * No numeral in this file is invented: every number rendered to users is
 * interpolated from engine output, envelope data, or an imported constant.
 * This directory sits under the banned-claims + no-emoji lint roots.
 */

const plural = (n: number, one: string, many: string): string => (n === 1 ? one : many);

/**
 * [P12-4] Single source for the lowest-cost frontier view's label: the
 * checklist's store grouping cites the SAME view name the basket page
 * shows, so the two surfaces can never drift apart.
 */
const VIEW_LOWEST_COST = "Lowest cost";

export const COMMON = {
  skipToContent: "Skip to main content",
  fixtureNotice:
    "Validation beta: every price, list, and signal on this page comes from labeled synthetic fixture data, not live feeds.",
  /** [A11y — Phase 11] Landmark name for the fixture ribbon (axe "region"). */
  fixtureNoticeLabel: "Data source notice",
  navHome: "Home",
  navIntake: "Add a list",
  navPlan: "Shopping plan",
  navChecklist: "Checklist",
  navBasket: "Compare baskets",
  navCapsule: "Clothing capsule",
  navTrends: "Worth-it radar",
  navSafety: "Recalls and safety",
  navBudget: "Budget",
  navDeals: "Tax holidays",
  navHousehold: "Household",
  navAccount: "Alerts and privacy",
  navMethodology: "How the math works",
  navPrivacy: "Privacy policy",
  navTerms: "Terms of use",
  navStatus: "Data sources",
  footerLicenses: "Type and icon licenses",
  offline: "You are offline. Your checklist keeps working; prices and lists will refresh when the connection returns.",
  backOnline: "Connection restored. Data on this page may be out of date until you reload.",
  loading: "Loading",
  retry: "Try again",
  print: "Print this checklist",
} as const;

/**
 * Optional public-page analytics consent copy. The provider never loads
 * before an explicit opt-in, and saved-plan pages remain ineligible even
 * after consent (config/analytics.ts + src/ui/components/chrome.ts).
 */
export const ANALYTICS = {
  preferences: "Analytics choices",
  regionLabel: "Optional site analytics",
  title: "Choose optional site analytics",
  body:
    "Analytics is off unless you allow it. If allowed, Google Analytics receives the public page path without its query string, the page title, a referrer without its query string, general device and browser details, and basic interactions. It never runs on pages tied to a saved plan. Advertising signals and personalization stay off.",
  allow: "Allow site analytics",
  decline: "Keep analytics off",
  pendingStatus: "No analytics choice has been saved.",
  allowedStatus: "Site analytics is allowed on eligible public pages.",
  deniedStatus: "Site analytics is off.",
  privacySignalStatus:
    "Your browser sends a privacy signal, so site analytics remains off.",
  privacyLink: "Read the privacy policy",
} as const;

export const ERRORS = {
  rateLimited: (retryAfterSeconds: number | null): string =>
    retryAfterSeconds === null
      ? "You sent requests faster than this beta allows. Wait a moment, then try again."
      : `You sent requests faster than this beta allows. Wait ${retryAfterSeconds} ${plural(retryAfterSeconds, "second", "seconds")}, then try again.`,
  generic:
    "Something went wrong on our side and nothing was saved. Reload the page to try again; if it keeps failing, the data sources page shows what is degraded.",
  validation:
    "Some fields could not be accepted. Check the highlighted entries against the allowed choices and submit again.",
  uploadUnavailable:
    "This upload expired before parsing finished. Uploads are held for a few minutes only, then deleted. Upload the photo again.",
  uploadUnreadable:
    "We could not read this file in the beta. Live photo parsing is off until its data source is licensed, so paste the list text or type the items in instead.",
  provenanceSuppressed:
    "We suppressed this response instead of showing a fact we could not source. Try again; if it persists, check the data sources page.",
  notFound: "There is no page at this address. Use the navigation to get back to your plan.",
  basketTooLarge:
    "This plan has too many item and store combinations to compare at once. Split the list across two runs, or remove optional items, then compare again.",
} as const;

export const SUPPRESSION = {
  heading: "Held back, and why",
  missingProvenance:
    "Not shown: this fact arrived without a complete source record, so we will not display it.",
  unresolvedProvenance:
    "Not shown: this fact cites a source record we could not resolve, so we will not display it.",
  incompleteRecord:
    "Not shown: this fact's source record is missing required fields, so we will not display it.",
  expired:
    "Not shown: this fact's source data has expired. We show nothing rather than a stale value; it returns once the source refreshes.",
  retracted:
    "Not shown: the source retracted this fact. It will not return unless the source republishes it.",
  underReview:
    "Not shown: this fact is under review at its source. It returns when the review resolves.",
  totalsHeldBackNote: (count: number): string =>
    count === 1
      ? "1 required line was held back above and is not counted in these totals; the note on that line explains why."
      : `${count} required lines were held back above and are not counted in these totals; the notes on those lines explain why.`,
  reasonLabels: {
    stale_or_unverified_list: "This list is stale or not yet confirmed, so its items render as unverified.",
    unresolved_product_variant:
      "This product's exact variant is not confirmed, so we are not counting it toward your total yet.",
    price_stock_stale: "This price or stock reading is older than our threshold, so it is hidden or flagged.",
    single_signal_family_trend:
      "Not enough independent evidence to call this trending, so no trend label is shown.",
    unconfirmable_school_policy:
      "We cannot confirm this school policy from an official source, so the policy filter is off.",
    recalled_or_under_review: "This product matches a recall or is under safety review, so it is excluded.",
    affiliate_neutral_conflict:
      "A retailer-fed value conflicts with a neutral source, so we show neither until they agree.",
    deadline_unmeetable: "This option cannot meet your deadline with confidence, so it is flagged.",
  } as Record<string, string>,
} as const;

export const BADGES = {
  required: "Required",
  useful: "Useful",
  optional: "Optional",
  trending: (passing: number, total: number): string => `Trending (${passing} of ${total} signal families)`,
  cooling: "Cooling",
  insufficientEvidence: "Not enough evidence",
  sponsored: "Sponsored",
  recalled: "Recalled",
  outOfStock: "Out of stock",
  schoolRestricted: "Restricted by school policy",
  schoolRestrictedShort: "School-restricted",
  stale: (lastCheckedDate: string): string => `Prices last checked ${lastCheckedDate} — rechecking`,
  paidCampaign: "Driven by paid promotion",
  locallyPopular: "Popular in one region",
} as const;

export const PROVENANCE = {
  observed: "observed",
  retrieved: "retrieved",
  confidence: "confidence",
  limitations: "Limitations",
  correctionCorrected: "Corrected by the source",
  moreSources: (n: number): string => `and ${n} more ${plural(n, "source", "sources")}`,
} as const;

export const HOME = {
  title: "Turn the supply list into a finished errand",
  lead:
    "For parents of K-8 kids: paste the school supply list and get back a checked, de-duplicated shopping plan across stores — with every number's math shown and every price's source dated.",
  heroCta: "Parse this list",
  heroInputLabel: "Paste your school's supply list",
  heroAlt: "Or type items in one by one, or upload a photo of the handout.",
  stepParseTitle: "You confirm what we read",
  stepParse:
    "The parser proposes a structured reading of every line and you approve it. Nothing is saved until you confirm.",
  stepMergeTitle: "We subtract what you own",
  stepMerge:
    "Lists from every child merge into one plan, minus what is already at home. The subtraction is shown, not summarized.",
  stepCompareTitle: "You choose among honest baskets",
  stepCompare:
    "Store comparisons include pack sizes, tax, shipping, and stop count — and return a set of trade-offs, never a single answer we picked for you.",
  safetyTitle: "Recalls: check CPSC directly",
  safety:
    "This beta does not check products for recalls yet. Search the official notices at CPSC.gov before you buy or reuse a product.",
  methodologyLink: "Read how every number is computed",
} as const;

export const INTAKE = {
  title: "Add a supply list",
  lead: "Paste the list, type items in, or upload a photo or PDF of the handout. You review everything before it is saved.",
  formSteps: [
    "Paste raw lines from a teacher handout, type single items, or upload a photo or PDF.",
    "Personal names, teachers, and room numbers are stripped before anything is shown back to you.",
    "Review and confirm every proposed product, unit, and quantity before saving to your session.",
  ] as const,
  tabPaste: "Paste text",
  tabManual: "Type items",
  tabUpload: "Upload a photo or PDF",
  pasteLabel: "Supply list text",
  pasteSubmit: "Parse this list",
  manualLegend: "One item",
  manualProduct: "Product",
  manualQuantity: "Quantity",
  manualUnit: "Unit",
  manualColor: "Color (if the list names one)",
  manualRuling: "Ruling (paper and notebooks)",
  manualOptionality: "Is it required?",
  manualSubmit: "Add this item and review",
  uploadLabel: "Photo or PDF of the list",
  uploadSubmit: "Upload and parse",
  uploadPrivacy:
    "Uploads are parsed in memory, held for minutes at most, then deleted. Names, teachers, and room numbers are stripped before anything is shown back to you.",
  reviewTitle: "Confirm what we read",
  reviewLead:
    "Check each line and fix anything we got wrong. Ticked items are saved. Anything not ticked is named above the save button, so nothing leaves your list without you seeing it.",
  reviewOriginal: "The list said",
  reviewProposed: "We read that as",
  reviewConfidence: "confidence",
  reviewInclude: "Keep this item",
  /** Why a line needs a look, keyed by the parser's ambiguity flags. */
  reviewReasons: {
    ambiguous_product: "The list could mean more than one product. Choose one, then tick the box.",
    conflicting_quantities: "The list gives two different quantities. Check the number, then tick the box.",
    low_ocr_confidence: "This part of the photo was hard to read. Check it, then tick the box.",
    multi_color_split_needed: "The list names more than one color. We save the item without a color.",
    multiple_brands: "The list names more than one brand. We save the first one.",
    multiple_products: "The list names two products on one line. We save only the one chosen below, so add the other one separately.",
    underspecified_variant_size: "Another line gives a size for this product and this one does not. We save it without a size.",
    unparsed_detail: "We did not understand every word of this line. We save only what is shown here.",
  } as Record<string, string>,
  extrasTitle: "Lines we could not match to a product",
  extrasLead:
    "Tick any line you want on your checklist. These lines stay in this browser only and are never saved on our server, so they will not appear on another device.",
  extrasInclude: (text: string): string => `Keep "${text}" on my checklist`,
  extrasNoScript:
    "Keeping these lines needs JavaScript, which is off in this browser. Write them down, or add them with the item form.",
  leftOutTitle: "Not ticked, so left out:",
  leftOutNone: "Every line is included.",
  reviewCandidates: "Which product did the list mean?",
  reviewExclude: "Leave this line out",
  reviewRedaction: (count: number): string =>
    `${count} personal ${plural(count, "detail was", "details were")} removed before display and will never be stored.`,
  reviewChild: "Whose list is this?",
  reviewChildOption: (ordinal: number): string => `Child ${ordinal}`,
  reviewNewChild: (ordinal: number): string => `Add child ${ordinal}`,
  /**
   * Placeholder shown once a household already has at least one child. Without
   * it the browser preselects the first option, so a second child's list
   * silently merges into Child 1 and the per-child receipt contradicts itself.
   */
  reviewChildChoose: "Choose a child",
  reviewGrade: "Grade",
  reviewGradeNone: "Not set",
  reviewYear: "School year",
  reviewState: "State (for tax estimates, optional)",
  reviewStateNone: "Not set",
  /** Shown until the script can count; never a number that could be wrong. */
  confirmSubmit: "Save the ticked items",
  confirmSubmitOne: "Save 1 item",
  /** {count} is filled in by public/assets/list-extras.js as boxes change. */
  confirmSubmitMany: "Save {count} items",
  confirmSubmitNone: "Tick at least one item to save",
  emptyParse:
    "Nothing parseable came out of that input. Paste the list text itself (not a link), or type the first item in.",
} as const;

/** Lines kept only in this browser (public/assets/list-extras.js). */
export const DEVICE_ITEMS = {
  title: "Also on your list",
  note: "Kept in this browser only. Clearing your browser data removes these lines.",
  remove: "Remove",
  child: "Child {n}",
  pointerOne: "1 more item from your list is kept in this browser. It is on your checklist.",
  pointerMany: "{count} more items from your list are kept in this browser. They are on your checklist.",
  pointerCta: "See them on the checklist",
} as const;

export const HOUSEHOLD = {
  title: "Your household",
  lead:
    "Children are numbered, never named. Mark what is already at home and we subtract it from every child's list.",
  membersTitle: "Children",
  membersEmpty: "No lists yet, so no children yet. Save a supply list and its child appears here.",
  memberLabel: (ordinal: number): string => `Child ${ordinal}`,
  stateTitle: "State",
  stateLead: "Used only to estimate sales tax and tax-holiday timing. Leave it unset and we skip tax math.",
  stateCurrent: (state: string): string => `State on file: ${state}`,
  stateUnset:
    "No state on file. Set it when you save a list, or per comparison on the basket page — never required.",
  inventoryTitle: "Already at home",
  inventoryEmpty:
    "Nothing marked as owned. Walk through what is already at home and we subtract it from every child's list.",
  inventoryProduct: "Product",
  inventoryQuantity: "How many",
  inventoryCondition: "Condition",
  conditionNew: "New",
  conditionUsable: "Usable",
  conditionWornOut: "Worn out (will not count)",
  inventoryAdd: "Mark as already owned",
  inventoryListed: (count: number): string =>
    `${count} ${plural(count, "item", "items")} marked as already at home`,
} as const;

export const PLAN = {
  title: "Merged shopping plan",
  lead: "Every child's list, merged and de-duplicated, minus what you already own. Tap any number to see the receipt behind it.",
  empty:
    "No lists yet. Paste your school's supply list, snap a photo of it, or type the first item.",
  emptyCta: "Add the first list",
  requiredLine: "Required",
  ownedLine: "Already at home",
  reserveLine: "Reserved for later in the year",
  toBuyLine: "To buy",
  toBuyWholeLine: "To buy (whole units)",
  perChild: (ordinal: number): string => `Child ${ordinal}`,
  wholePlanTitle: "Whole plan",
  planRequired: (memberCount: number): string =>
    memberCount === 1 ? "Required (one child)" : `Required (${memberCount} children)`,
  mixedShareability: "Members disagreed on sharing this; we summed conservatively.",
  goChecklist: "Open the in-store checklist",
  goBasket: "Compare baskets across stores",
  listFindingsTitle: "List status",
} as const;

export const CHECKLIST = {
  title: "In-store checklist",
  lead: "Big targets, works offline, and crossing an item off is the point.",
  empty: "The checklist is empty because no plan exists yet. Save a supply list first.",
  emptyCta: "Add a list to build the checklist",
  storeMode: "Switch to aisle mode (bigger targets)",
  fullMode: "Switch to full view",
  progress: (done: number, total: number): string => `${done} of ${total} crossed off`,
  /** Client-enhancement template; app.js substitutes engine-counted values. */
  progressTemplate: "{done} of {total} crossed off",
  itemToBuy: (units: number): string => `Buy ${units}`,
  offlineReady: "Saved for offline use. Losing signal in the aisle will not lose this list.",
  generatedAt: (date: string): string => `Checklist generated ${date}`,
  /** [P12-4] Store-grouped checklist (§6 J1) — basis label and states. */
  storeTrip: (retailer: string): string => `${retailer} trip`,
  groupedBy: `Grouped by store using the "${VIEW_LOWEST_COST}" basket view — one of four views on the comparison page, not the only way to shop this plan.`,
  noStoreHeading: "No store trip",
  noStoreNote:
    "Optional items and lines your inventory already covers stay outside the basket math, so no store is assigned to them.",
  ungrouped:
    "Not grouped by store: there is no basket comparison result for this plan right now, and the comparison page shows why. Items appear in list order instead.",
} as const;

export const BASKET = {
  title: "Compare baskets across stores",
  lead:
    "Landed cost means items plus tax plus shipping, counted per store trip. There are four honest ways to slice it — we never collapse them into one answer.",
  emptyNoPlan: "Nothing to compare yet. Save a supply list and the stores line up here.",
  emptyNothingToBuy: "Nothing left to buy: your inventory already covers every required item on the plan.",
  /** Short action label. These are button text, not a sentence. */
  emptyAddListCta: "Add a supply list",
  infeasible:
    "No store combination covers every required item right now. The gaps are listed below; fix what you can or check back after prices refresh.",
  viewLowestCost: VIEW_LOWEST_COST,
  viewFewestStops: "Fewest stops",
  viewFastest: "Fastest",
  viewHighestConfidence: "Highest confidence",
  viewExplainer:
    "Each view is the frontier option that wins on that one axis. Every option shown is undominated: nothing beats it on cost, stops, speed, and confidence at once.",
  frontierTitle: (n: number): string => `${n} undominated ${plural(n, "option", "options")}`,
  landedCost: "Landed cost",
  itemsSubtotal: "Items",
  tax: "Tax",
  shipping: "Shipping",
  stops: (n: number): string => `${n} ${plural(n, "stop", "stops")}`,
  deliveryDays: (n: number): string => `up to ${n} ${plural(n, "day", "days")} to deliver`,
  deliveryUnknown: "delivery time unknown",
  costIncomplete: "Shipping unknown for part of this option, so the landed cost is incomplete.",
  lowConfidence: (n: number): string => `${n} low-confidence ${plural(n, "price", "prices")}`,
  taxCaveatsTitle: "Tax caveats",
  assumptionsTitle: "Labeled assumptions in this math",
  excludedTitle: "Why some offers are not shown",
  unfulfillableTitle: "Items no store can cover",
  coveredTitle: (n: number): string =>
    `${n} required ${plural(n, "line is", "lines are")} already covered by inventory`,
  optionalExcludedTitle: (n: number): string =>
    `${n} optional ${plural(n, "line", "lines")} left out of the default basket on purpose`,
  deadlineLabel: (days: number): string => `Needed in ${days} ${plural(days, "day", "days")}`,
  deadlineForm: "Days until you need everything",
  deadlineApply: "Recheck deadlines",
  stateForm: "State for tax math",
  perRetailer: (retailer: string): string => `${retailer} trip`,
} as const;

export const CAPSULE = {
  title: "Clothing capsule",
  lead:
    "How many tops, bottoms, and layers actually cover a school week for your wash cadence. Results are ranges, because the inputs are ranges.",
  formLegend: "Your inputs",
  category: "Garment",
  categoryTops: "Tops",
  categoryBottoms: "Bottoms",
  categoryOuter: "Outer layer",
  categorySocks: "Socks",
  climate: "Climate",
  climateHot: "Hot",
  climateTemperate: "Temperate",
  climateCold: "Cold",
  washDays: "Days between washes",
  reserveDays: "Buffer days (spills, missed laundry)",
  usableExisting: "Usable pieces already owned",
  uniformRequired: "School requires a uniform",
  submit: "Compute the capsule range",
  priceLegend: "Price and timing (optional)",
  priceLegendHint:
    "Add a price and wear days to get cost per wear. Add the days until it is needed and a delivery estimate to get a buy-now-or-wait check.",
  price: "Price per piece, in dollars",
  seasonWearDays: "School days this season the piece gets worn",
  daysUntilNeeded: "Days until the clothes are needed",
  deliveryDays: "Typical delivery time for your store, in days",
  upc: "UPC from the product listing",
  upcHint:
    "With a UPC we compare the price against its observed history. Without one, no comparison is made and the check says so.",
  rangeUnits: (min: number, max: number): string =>
    min === max ? `${min} to ${min}` : `${min} to ${max}`,
  rewears: (min: number, max: number): string =>
    `assumes ${min} to ${max} wears per piece between washes`,
  dressCodeOff:
    "We cannot confirm this school's dress code from an official source, so the capsule filter is off. You can apply the district's published policy manually.",
  costPerWearTitle: "Cost per wear",
  costPerWearPriceRow: "Price per piece",
  costPerWearWearsRow: "Projected wears per piece",
  /** Formatted money strings arrive pre-computed (moneyCents at call site). */
  costPerWearValue: (min: string, max: string): string =>
    min === max ? `${min} per wear` : `${min} to ${max} per wear`,
  costPerWearBasisTitle: "Wears basis",
  timingTitle: "Buy now or wait?",
  timingBuyNow: "Buy now",
  timingWait: "Waiting is reasonable",
  timingInsufficient: "Not enough price history to compare",
  empty: "Enter a wash cadence and at least one garment category to compute a range.",
} as const;

export const TRENDS = {
  title: "Worth-it radar",
  lead: (min: number): string =>
    `Separates popular from worth buying. A trend label needs at least ${min} independent signal families with organic evidence; anything less says so plainly.`,
  empty:
    "No plan items to evaluate yet. Save a supply list and each item's evidence shows up here.",
  emptyCta: "Add a list to see evidence",
  cardEvidence: "Evidence by signal family",
  familyPasses: "passes",
  familyFails: "does not pass",
  confidence: "Evidence confidence",
  reasonsTitle: "How this label was decided",
  insufficientBody: (passing: number, needed: number): string =>
    `Not enough evidence to call this trending. It has organic signal in ${passing} ${plural(passing, "family", "families")}; we need at least ${needed} independent ones.`,
  detailLink: "Full evidence and provenance",
} as const;

export const ITEM = {
  titleSuffix: "evidence and safety",
  trendTitle: "Trend evidence",
  recallTitle: "Recall status",
  recallNoUpc:
    "This site does not check products for recalls yet. Search the official CPSC notices by product or brand name.",
  recallCheckLink: "Search recalls on CPSC.gov",
  disclosureTitle: "How we make money on this page",
  disclosureNone:
    "Nothing on this page is paid placement. No affiliate relationship exists in this beta; if links ever pay us, they will be labeled Sponsored right here, and commissions will still never touch rankings.",
  unknownProduct: "This product type is not in the beta catalog. The worth-it radar lists the ones that are.",
} as const;

export const SAFETY = {
  title: "Recalls and safety",
  /**
   * Shown while the CPSC source is not live. Sample recalls must never
   * answer a real product question, so there is no form and no result here.
   */
  offLead:
    "This site does not check products for recalls yet. The official U.S. notices are at the Consumer Product Safety Commission (CPSC).",
  offTitle: "Check a product with CPSC",
  offBody:
    "Search by product or brand name as well as by model, because some recall notices list no barcode. If a product you own is recalled, stop using it and follow the remedy in the notice.",
  offCta: "Search recalls on CPSC.gov",
  officialUrl: "https://www.cpsc.gov/Recalls",
  lead:
    "CPSC recall matches for school products. Safety warnings always render above everything else on every page, and no payment or setting can hide them.",
  checkLegend: "Check a product's UPC",
  checkLabel: "UPC from the product's barcode",
  /** [A11y — Phase 11] Format hint (WCAG 3.3.2/3.3.3): the digit range
   *  interpolates from the same constants as the input's pattern. */
  checkHint: (minDigits: number, maxDigits: number): string =>
    `Type the ${minDigits} to ${maxDigits} digits printed under the barcode, without spaces or dashes.`,
  checkSubmit: "Check this UPC against recalls",
  matches: (n: number): string => `${n} recall ${plural(n, "match", "matches")} for this UPC`,
  noMatch:
    "No recall match for this UPC in the current CPSC data. That is a check against known recalls, not a safety endorsement.",
  listTitle: "Recalls affecting school products",
  listEmpty: "No recalls in the current data set. The source and its retrieval date are shown below.",
  hazard: "Hazard",
  remedy: "Remedy",
  credit: "Recall data: U.S. Consumer Product Safety Commission (public domain), retrieved as dated.",
  alertCta: "Get an in-app alert if a recall lands on your plan",
} as const;

export const BUDGET = {
  title: "Budget",
  lead:
    "Required spend only — optional items never inflate the plan total. Ranges come from the basket frontier, not from one store we picked.",
  empty: "No plan, no budget yet. Save a supply list and the ledger appears here.",
  emptyCta: "Start with a list",
  requiredSpendTitle: "Required items to buy",
  perChildTitle: "Units by child",
  frontierTitle: "What the plan costs across honest options",
  frontierRange: (n: number): string =>
    `Across ${n} undominated basket ${plural(n, "option", "options")}:`,
  rangeLabel: "Landed-cost range",
  costIncompleteMark: "* shipping unknown for part of this option",
  noBasket: "No priced basket yet. Prices attach once you run the store comparison.",
  goBasket: "Run the store comparison",
  optionalNote: (n: number): string =>
    `${n} optional ${plural(n, "line is", "lines are")} tracked but never added to required spend.`,
} as const;

export const DEALS = {
  title: "Sales-tax holidays",
  lead:
    "State tax-holiday windows can remove sales tax from school supplies. Calendars here are fixture data and unverified; verify with your state's revenue department before counting on a date.",
  noState:
    "No state on file, so no calendar applies. Set your state on the household page and tax math turns on.",
  setState: "Set your state",
  empty:
    "No verified tax-holiday window for your state in the current data. When a verified window exists, it appears here with its source and dates.",
  caveatsTitle: "Caveats that apply to every date below",
  windowApplied: "Applied to your basket math as a caveated estimate — never as a promise.",
  basketLink: "See the effect in your basket comparison",
} as const;

export const METHODOLOGY = {
  title: "How the math works",
  lead:
    "Every number this product shows is computed from a cited source or labeled as an assumption. This page is the audit trail.",
  parsingTitle: "Parsing: propose, never guess",
  parsingBody:
    "List parsing proposes a structured reading and routes every ambiguity to you. Nothing persists until you confirm it, and unresolved lines stay out of the math.",
  netTitle: "Net-required math",
  netBody:
    "Requirements merge across children by product and variant; usable inventory subtracts; what remains is what you buy. The subtraction renders as written arithmetic so you can check it.",
  basketTitle: "Landed cost and the frontier",
  basketBody:
    "A basket's cost is items plus tax plus shipping per store trip. We return every undominated option across cost, stops, delivery time, and confidence. Collapsing that into one winner would mean hiding a trade-off, so we refuse.",
  trendTitle: "Trend evidence",
  trendBody: (minFamilies: number, totalFamilies: number): string =>
    `A trend label requires at least ${minFamilies} of ${totalFamilies} independent signal families to pass minimum evidence thresholds with organic (not paid) signal. Below that, the honest label is "not enough evidence" — and that is the default.`,
  suppressionTitle: "When we refuse to show a number",
  suppressionBody:
    "Suppression beats guessing. These triggers hide or downgrade output, each with its reason shown in place of the fact:",
  provenanceTitle: "Provenance on every fact",
  provenanceBody: (fieldCount: number): string =>
    `Every rendered fact carries a ${fieldCount}-field source record: source, source type, observation date, retrieval time, geography, transform version, freshness, confidence, limitations, and correction status. A fact without one does not render — the interface refuses.`,
  stalenessTitle: "Freshness thresholds",
  stalenessBody: (downgradeHours: number, suppressDays: number): string =>
    `Prices and stock older than ${downgradeHours} hours render only with a stale flag; older than ${suppressDays} days they do not render at all.`,
  moneyTitle: "How money works here",
  moneyBody:
    "Commissions never touch match scores, worth-it labels, or basket math — that separation is enforced by automated tests, not policy. Nothing commercial ever sits between you and a required item, a safety warning, or a deadline.",
  recallTitle: "Recall checking",
  recallBody:
    "Recall checking is switched off. This beta is not connected to CPSC data, so no plan, basket, or product page here has been checked for recalls. Use CPSC.gov. The recall trigger in the list below starts working only when real data is connected.",
} as const;

export const ACCOUNT = {
  title: "Alerts, privacy, and your data",
  lead: "There is no account and none is ever required. Your plan lives behind an anonymous cookie.",
  alertsTitle: "In-app alerts",
  alertsLead:
    "Alerts surface here when you return — there is no email or phone number to give us, on purpose.",
  alertKind: "Alert me about",
  alertRecall: "A recall matching my plan",
  alertPrice: "A price change on a plan item",
  alertDeadline: "A shopping deadline at risk",
  alertCorrection: "A correction to a saved list",
  alertSubmit: "Add this alert",
  alertsEmpty: "No alerts set. Add one and it shows up here on your next visit.",
  alertsListed: (n: number): string => `${n} active ${plural(n, "alert", "alerts")}`,
  privacyTitle: "What we know about you",
  privacyBody:
    "An anonymous cookie links this browser to its plan. Child names, teacher names, classrooms, addresses, exact sizes, and budgets are stripped at the door and never stored, logged, or sent to anyone.",
  exportTitle: "Take your plan with you",
  exportBody:
    "Two exports, no questions asked: the printable checklist for paper, and a machine-readable file of everything this session stores — lists, children as numbers, inventory, alerts, and any Season Pass record, each with its source record. Lines kept only in this browser are on the checklist but not in the file.",
  exportCta: "Open the printable checklist",
  exportJsonCta: "Download everything as a JSON file",
  deleteTitle: "Delete everything",
  deleteBody:
    "The button below removes every row this session ever created — lists, requirements, children (ordinals only; that is all we ever had), inventory, alerts, any Season Pass record, and their source records — in a single pass. It also clears list lines kept in this browser. Nothing identifies you, so nothing can be re-linked or recovered afterward.",
  deleteSubmit: "Delete all of this session's data",
  deleteNote:
    "Clearing this site's cookies alone also detaches this browser from its plan; the button additionally erases the server-side rows.",
  passTitle: "Season Pass",
  passActive: "Season Pass active: extras are ad-free. Core data was identical before you paid.",
  passNone: "No Season Pass. Nothing on the core plan is behind it.",
} as const;

/**
 * FINAL COPY — reviewed by compliance-officer (Phase 10). Standard applied:
 * FTC Endorsement Guides (16 CFR Part 255) + the FTC's online-disclosure
 * guidance — a material connection must be disclosed clearly and
 * conspicuously, in plain language, placed WITH the link it qualifies.
 * Adjacency is structural (Phase 9: renderMonetizedLink emits anchor +
 * disclosure atomically; footnote-only placement is test-failing), so these
 * strings complete the disclosure, they do not carry it alone. Any change to
 * this block — and the FIRST live affiliate link or live checkout — requires
 * a fresh compliance-officer review recorded in a handoff.
 * Voice §10 applies; no urgency theatrics, no scarcity, no countdowns (§5).
 */
export const MONETIZATION = {
  /** Rendered ADJACENT to every monetized link by renderMonetizedLink — never footnote-only. */
  affiliateDisclosure:
    "Paid link: this site earns a commission from the retailer if you buy through it. That never changes the price you see, how options are ordered, or what gets recommended.",
  /** Accessible name prefix for monetized anchors ("<retailer> (paid link)"). */
  affiliateLinkSuffix: "(paid link)",
  passExplainer:
    "The Season Pass is a one-time purchase that removes sponsored units from editorial extras. It never changes your plan, prices, comparisons, safety warnings, or deadlines — those are identical for everyone, pass or no pass.",
  passCheckoutTitle: "Season Pass checkout",
  passCheckoutUnavailable:
    "Checkout is switched off in this validation beta: no payment can be taken and no card form exists. This entry point activates when payments launch.",
  passActiveThrough: (date: string): string => `Active through ${date}.`,
  passAdFree: "Sponsored units are off for you, including on editorial pages.",
} as const;

/**
 * Privacy policy — Phase 10 (compliance-officer). The whole policy, in plain
 * language, rendered on the alerts-and-privacy page. Claims here are backed
 * by code and tests, not aspiration: the citations live in
 * docs/compliance/coppa-posture.md and the Phase 10 handoff.
 */
export const PRIVACY = {
  title: "Privacy policy",
  lead:
    "The whole policy, in plain words. There is no account here, so most of the usual policy does not apply — this is everything.",
  collectTitle: "What this session stores",
  collectItems: [
    "A random cookie so this browser can find its own plan. The server keeps only a hash of it, linked to nothing about you.",
    "The supply-list items you confirmed, saved as structured fields from fixed vocabularies — never the pasted text or the photo itself.",
    "Children as numbers — child 1, child 2 — with an optional grade. There is no name field anywhere to fill in.",
    "List lines we could not match to a product, only if you tick them, kept in this browser and never saved on our server.",
    "What you marked as already owned, your alert choices, an optional US state for tax math, and a Season Pass record if one exists.",
    "Your optional analytics choice is stored in this browser. If you allow analytics, first-party measurement cookies expire after 90 days and do not renew automatically.",
  ],
  neverTitle: "What is never collected, stored, or shared",
  neverItems: [
    "Child names and teacher names",
    "Classroom and room numbers",
    "Home or school addresses — geography stops at the state, and only if you set it",
    "Exact clothing or shoe sizes",
    "Household budgets and income",
    "Gift recipients",
    "Email addresses and phone numbers — alerts are in-app only, so there is no field to type one into",
  ],
  retentionTitle: "How long things are kept",
  retentionUpload: (minutes: number): string =>
    `Uploaded photos and PDFs are parsed and then deleted within ${minutes} minutes, whether parsing succeeded or not. Names, teachers, and room numbers are stripped before anything renders back to you.`,
  retentionSession:
    "Everything else is kept only so your plan is there when you come back. Nothing expires it automatically in this beta; the delete control below removes all of it whenever you choose.",
  thirdPartiesTitle: "Third parties",
  thirdPartiesBody:
    "Nothing you enter in a plan is sold, shared, or sent to a third party. If you explicitly allow optional analytics, Google Analytics receives sanitized usage from eligible public pages only: query strings are removed, saved-plan pages are excluded, and advertising signals and personalization are disabled. Separately, Cloudflare, which hosts this site, counts page views and measures load speed with Cloudflare Web Analytics. It runs on every page, including plan pages, without cookies, and it is not covered by the analytics choice. Server logs remain restricted to an allowlist of opaque ids and counts, so free text cannot end up in a log even by mistake.",
  childrenTitle: "Children",
  childrenBody:
    "This is a tool for parents and caregivers. There are no child accounts, no login of any kind, no data collected from or about an identifiable child, and no targeted advertising — to anyone, of any age.",
  rightsTitle: "Your controls",
  rightsBody:
    "Use Analytics choices in the footer to allow or refuse optional analytics at any time. Export everything this session stores as a machine-readable file, or delete it all in one pass — both are below, and neither requires contacting anyone.",
} as const;

/**
 * Legal pages (legal kit v2, 2026-11-13). The operator's name, address, email
 * and governing law come from config/brand.ts and are passed in, so no legal
 * string is typed here.
 */
export const LEGAL_PAGES = {
  privacyTitle: "Privacy policy",
  privacyLead:
    "Who runs this site, and everything it stores, never stores, and shares. The same policy appears on the Alerts and privacy page.",
  operatorTitle: "Who runs this site",
  operatorBody: (site: string, entity: string, address: string, email: string): string =>
    `${site} is operated by ${entity}, ${address}. For any privacy question or request, email ${email}.`,
  effective: (date: string): string => `Effective ${date}.`,
  termsTitle: "Terms of use",
  termsLead: (site: string, entity: string): string =>
    `These terms govern your use of ${site}, operated by ${entity}. By using the site you agree to them.`,
  betaTitle: "A beta built on sample data",
  betaBody:
    "This site is a validation beta. Its schools, supply lists and product data are fixtures — clearly labeled samples, not live listings — until each live source is licensed and switched on. Every fact still shows its source and date.",
  infoTitle: "Information, not advice",
  infoBody:
    "Plans, prices, tax estimates, and trend labels are information to help you decide. They are not financial, legal or safety advice. This site does not check products for recalls. Check prices with the retailer, tax-holiday dates with your state, and recalls on CPSC.gov before you act.",
  useTitle: "Using the site",
  useBody:
    "Use the site for your own household's planning. Do not upload anything you do not have the right to share, and do not try to break, overload or scrape the service.",
  linksTitle: "Other sites",
  linksBody:
    "Links take you to retailers and other websites, whose own terms and privacy policies apply. No retailer pays to change a ranking here, and no affiliate program is active today.",
  warrantyTitle: "No warranty",
  warrantyBody: (entity: string): string =>
    `The site is provided as is, without warranties of any kind. To the extent the law allows, ${entity} is not liable for losses arising from your use of the site or of information on it.`,
  lawTitle: "Governing law and contact",
  lawBody: (law: string, entity: string, address: string, email: string): string =>
    `These terms are governed by the laws of ${law}. Questions: ${entity}, ${address}, ${email}.`,
  controlsTitle: "Export or delete your data",
  controlsBody:
    "Both controls work without contacting anyone. The export downloads everything this session stores as a machine-readable file. The delete control, on the Alerts and privacy page, removes all of it in one pass.",
  controlsExportCta: "Download everything as a JSON file",
  controlsDeleteCta: "Go to delete everything",
  changesTitle: "Changes",
  changesBody: "When these terms or the privacy policy change, the effective date at the top of the page changes with them.",
} as const;

/**
 * Standing disclaimers — Phase 10 (compliance-officer). Plain-language
 * limits for the four fact categories users act on; each restates what the
 * provenance chrome already shows per fact (§1.4) and what suppression
 * already enforces (§1.5).
 */
export const DISCLAIMERS = {
  title: "Plain-language disclaimers",
  lead:
    "Every number on this site carries its source and date. These are the standing limits to hold us to.",
  pricesTitle: "Prices and stock",
  prices:
    "Prices and stock can be out of date the moment after they are read. Every price shows when its source was checked; stale readings are flagged or hidden rather than passed off as current.",
  taxTitle: "Tax math",
  tax:
    "Sales tax and tax-holiday effects are estimates from published rates and calendars, always shown with their assumptions. Verify holiday dates with your state's revenue department before counting on them.",
  trendsTitle: "Trend labels",
  trends:
    "Trend labels are evidence summaries, not endorsements. When the evidence is thin, the label says so — 'not enough evidence' is the default, not a failure.",
  recallsTitle: "Recall checks",
  recalls:
    "This site does not check products for recalls yet. Nothing shown here means a product is free of recalls. Search the official notices on CPSC.gov.",
} as const;

export const STATUS = {
  title: "Data sources",
  lead:
    "Live health of every data source this beta reads, including what is stale, what is degraded, and what is deliberately switched off.",
  sourceCol: "Source",
  freshnessCol: "Freshness",
  circuitCol: "Circuit",
  modeCol: "Mode",
  fresh: "Fresh",
  staleAged: (hours: number): string => `Stale (${hours} ${plural(hours, "hour", "hours")} old)`,
  ageUnknown: "Age unknown",
  circuitClosed: "Closed (healthy)",
  circuitOpen: "Open (failing, cooling down)",
  circuitHalfOpen: "Half-open (probing)",
  live: "Live",
  fixture: "Fixture data (live feed off)",
  degradedCache: "Serving from cache fallback",
  degradedUnavailable: "Unavailable",
  none: "No source-fed responses observed for this page load.",
} as const;
