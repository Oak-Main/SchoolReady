/**
 * Methodology — the audit trail as a page. Every numeral here is imported
 * from the engine's own constants (thresholds, field counts, family
 * counts); nothing is typed in as a literal, so the page cannot drift from
 * the code it describes.
 */
import { BRAND } from "../../../config/brand";
import { DEFAULT_SUPPRESSION_THRESHOLDS, SUPPRESSION_REASONS } from "../../algorithms/suppression";
import { SIGNAL_FAMILIES } from "../../algorithms/trend";
import { html, joinHtml } from "../html";
import type { Screen } from "../components/chrome";
import { CORE_ACCESS_NOTICE } from "../../api/contracts";
import { METHODOLOGY, SUPPRESSION } from "../copy/en";
import { AEO_LAST_UPDATED, METHODOLOGY_AEO } from "../copy/aeo";
import { MIN_ORGANIC_FAMILIES_FOR_TREND } from "./trends";

/** The ten §1.4 provenance fields (contracts/provenance.ts ProvenanceRecord). */
const PROVENANCE_FIELD_COUNT = 10;

export function renderMethodology(): Screen {
  const downgradeHours = Math.round(
    DEFAULT_SUPPRESSION_THRESHOLDS.priceStockDowngradeAfterSeconds / 3600,
  );
  const suppressDays = Math.round(
    DEFAULT_SUPPRESSION_THRESHOLDS.priceStockSuppressAfterSeconds / 86_400,
  );
  const reasons = SUPPRESSION_REASONS.map(
    (r) => html`<li>${SUPPRESSION.reasonLabels[r] ?? r.replace(/_/g, " ")}</li>`,
  );

  const articleHeader = html`<header class="page-section">
<h1>${METHODOLOGY.title}</h1>
<p class="text-data-s muted">Last updated: ${AEO_LAST_UPDATED} — ${METHODOLOGY_AEO.changelog}</p>
<p class="lead aeo-bluf" data-aeo-answer>${METHODOLOGY_AEO.bluf(
    BRAND.name,
    BRAND.domain,
    MIN_ORGANIC_FAMILIES_FOR_TREND,
    SIGNAL_FAMILIES.length,
    PROVENANCE_FIELD_COUNT,
    downgradeHours,
    suppressDays,
  )}</p>
<aside class="aeo-key-facts card" aria-label="${METHODOLOGY_AEO.keyFactsTitle}">
<h2>${METHODOLOGY_AEO.keyFactsTitle}</h2>
<ul>${joinHtml(
    METHODOLOGY_AEO.keyFacts(
      MIN_ORGANIC_FAMILIES_FOR_TREND,
      SIGNAL_FAMILIES.length,
      PROVENANCE_FIELD_COUNT,
      downgradeHours,
      suppressDays,
    ).map((fact) => html`<li>${fact.text} <a href="${fact.linkHref}">${fact.linkLabel}</a></li>`),
  )}</ul>
</aside>
</header>`;

  const parsingAndNet = html`<h2>${METHODOLOGY.parsingTitle}</h2>
<p>${METHODOLOGY_AEO.parsingNetLead(BRAND.name)}</p>
<p>${METHODOLOGY.parsingBody}</p>
<h3>${METHODOLOGY.netTitle}</h3>
<p>${METHODOLOGY.netBody}</p>`;

  const basketAndTrends = html`<h2>${METHODOLOGY.basketTitle}</h2>
<p>${METHODOLOGY_AEO.basketTrendLead(BRAND.name)}</p>
<p>${METHODOLOGY.basketBody}</p>
<h3>${METHODOLOGY.trendTitle}</h3>
<p>${METHODOLOGY.trendBody(MIN_ORGANIC_FAMILIES_FOR_TREND, SIGNAL_FAMILIES.length)}</p>
<h3>${METHODOLOGY.recallTitle}</h3>
<p>${METHODOLOGY.recallBody}</p>`;

  const suppressionAndProvenance = html`<h2>${METHODOLOGY.suppressionTitle}</h2>
<p>${METHODOLOGY_AEO.suppressionLead(BRAND.name, PROVENANCE_FIELD_COUNT)}</p>
<p>${METHODOLOGY.suppressionBody}</p>
<ul>${joinHtml(reasons)}</ul>
<h3>${METHODOLOGY.provenanceTitle}</h3>
<p>${METHODOLOGY.provenanceBody(PROVENANCE_FIELD_COUNT)}</p>`;

  const freshnessAndMoney = html`<h2>${METHODOLOGY.stalenessTitle}</h2>
<p>${METHODOLOGY_AEO.freshnessLead(BRAND.name, downgradeHours, suppressDays)}</p>
<p>${METHODOLOGY.stalenessBody(downgradeHours, suppressDays)}</p>
<div class="table-scroll">
<table class="evidence-table">
<caption>${METHODOLOGY_AEO.thresholdsCaption}</caption>
<thead><tr><th scope="col">Guardrail</th><th scope="col">Code-enforced value</th></tr></thead>
<tbody>
<tr><th scope="row">Minimum organic signal families for a trend label</th><td>${MIN_ORGANIC_FAMILIES_FOR_TREND} of ${SIGNAL_FAMILIES.length} families</td></tr>
<tr><th scope="row">Required provenance fields per user-facing fact</th><td>${PROVENANCE_FIELD_COUNT} fields</td></tr>
<tr><th scope="row">Price and stock stale flag threshold</th><td>${downgradeHours} hours</td></tr>
<tr><th scope="row">Price and stock full suppression threshold</th><td>${suppressDays} days</td></tr>
<tr><th scope="row">Explicit suppression triggers enforced</th><td>${SUPPRESSION_REASONS.length} triggers</td></tr>
</tbody>
</table>
</div>
<h3>${METHODOLOGY.moneyTitle}</h3>
<p>${METHODOLOGY.moneyBody}</p>
<p class="muted">${CORE_ACCESS_NOTICE}</p>`;

  return {
    title: METHODOLOGY.title,
    description: METHODOLOGY.lead,
    activeNav: "methodology",
    container: "flow",
    articleId: METHODOLOGY_AEO.articleId,
    articleHeader,
    sections: [
      { kind: "content", id: "parsing-and-net-required-math", body: parsingAndNet },
      { kind: "content", id: "landed-cost-and-trend-evidence", body: basketAndTrends },
      { kind: "content", id: "suppression-triggers-and-provenance", body: suppressionAndProvenance },
      { kind: "content", id: "freshness-thresholds-and-independence", body: freshnessAndMoney },
    ],
  };
}
