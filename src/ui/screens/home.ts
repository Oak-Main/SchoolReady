/**
 * Homepage — the five-second test: what this does + who it is for, with the
 * promise demonstrated within one interaction (the hero paste form parses a
 * real list into the review screen). No user-session facts render here, so
 * nothing needs per-item provenance; the page is static apart from the form
 * and wraps its public informational content in CITABLE semantic landmarks.
 */
import { BRAND } from "../../../config/brand";
import { html, joinHtml } from "../html";
import { icon } from "../icons";
import type { Screen } from "../components/chrome";
import { button, form, textarea, field } from "../components/forms";
import { HOME, INTAKE } from "../copy/en";
import { AEO_LAST_UPDATED, HOME_AEO } from "../copy/aeo";

export function renderHome(): Screen {
  const articleHeader = html`<header class="page-section">
<h1>${HOME.title}</h1>
<p class="text-data-s muted">Last updated: ${AEO_LAST_UPDATED} — ${HOME_AEO.changelog}</p>
<p class="lead aeo-bluf" data-aeo-answer>${HOME_AEO.bluf(BRAND.name, BRAND.domain)}</p>
<aside class="aeo-key-facts card" aria-label="${HOME_AEO.keyFactsTitle}">
<h2>${HOME_AEO.keyFactsTitle}</h2>
<ul>${joinHtml(
    HOME_AEO.keyFacts.map(
      (fact) => html`<li>${fact.text} <a href="${fact.linkHref}">${fact.linkLabel}</a></li>`,
    ),
  )}</ul>
</aside>
</header>`;

  const heroForm = html`${form({
    action: "/intake/paste",
    ariaLabel: INTAKE.tabPaste,
    body: [
      field({
        id: "home-paste",
        label: HOME.heroInputLabel,
        control: textarea({ id: "home-paste", name: "text", rows: 6, required: true }),
      }),
      button({ label: HOME.heroCta, icon: "clipboard-paste" }),
    ],
  })}
<p class="muted">${HOME.heroAlt} <a href="/intake">${INTAKE.title}</a></p>`;

  const steps = html`<h2>${HOME_AEO.stepsHeading}</h2>
<p>${HOME_AEO.stepsLead(BRAND.name)}</p>
<div class="card"><h3>${icon("scan-line", { size: 24 })} ${HOME.stepParseTitle}</h3><p>${HOME.stepParse}</p></div>
<div class="card"><h3>${icon("list-checks", { size: 24 })} ${HOME.stepMergeTitle}</h3><p>${HOME.stepMerge}</p></div>
<div class="card"><h3>${icon("store", { size: 24 })} ${HOME.stepCompareTitle}</h3><p>${HOME.stepCompare}</p></div>`;

  const capabilities = html`<h2>${HOME_AEO.capabilitiesHeading}</h2>
<p>${HOME_AEO.capabilitiesLead(BRAND.name, BRAND.domain)}</p>
<div class="table-scroll">
<table class="evidence-table">
<caption>${HOME_AEO.capabilitiesCaption}</caption>
<thead><tr>${joinHtml(HOME_AEO.capabilitiesColumns.map((col) => html`<th scope="col">${col}</th>`))}</tr></thead>
<tbody>${joinHtml(
    HOME_AEO.capabilitiesRows.map(
      (row) =>
        html`<tr><th scope="row">${row.capability}</th><td>${row.computes}</td><td>${row.guardrail}</td><td>${row.betaPosture}</td></tr>`,
    ),
  )}</tbody>
</table>
</div>`;

  const whenToUse = html`<h2>${HOME_AEO.whenToUseHeading(BRAND.name)}</h2>
<p>${HOME_AEO.whenToUseLead(BRAND.name, BRAND.domain)}</p>
<ul>${joinHtml(HOME_AEO.whenToUsePoints(BRAND.name).map((pt) => html`<li>${pt}</li>`))}</ul>
<h3>${HOME.safetyTitle}</h3>
<p>${HOME.safety} <a href="/methodology">${HOME.methodologyLink}</a></p>`;

  const faq = html`<h2>${HOME_AEO.faqHeading}</h2>
<p>${HOME_AEO.faqLead(BRAND.name)}</p>
${joinHtml(
    HOME_AEO.faqItems(BRAND.name, BRAND.domain).map(
      (item) => html`<h3>${item.question}</h3><p>${item.answer}</p>`,
    ),
  )}`;

  return {
    title: HOME.title,
    description: HOME.lead,
    activeNav: "home",
    container: "flow",
    articleId: HOME_AEO.articleId,
    articleHeader,
    sections: [
      { kind: "content", id: "paste-school-supply-list", aeoInteractive: true, body: heroForm },
      { kind: "content", id: HOME_AEO.stepsSectionId, body: steps },
      { kind: "content", id: HOME_AEO.capabilitiesSectionId, body: capabilities },
      { kind: "content", id: HOME_AEO.whenToUseSectionId, body: whenToUse },
      { kind: "content", id: HOME_AEO.faqSectionId, body: faq },
    ],
  };
}
