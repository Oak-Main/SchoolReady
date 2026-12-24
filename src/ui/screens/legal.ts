/**
 * The privacy and terms pages (legal kit v2, 2026-11-13).
 *
 * The privacy page renders the same Phase 10 policy as the Alerts and privacy
 * page (privacyBlock), plus who operates the site and the export/delete
 * controls the policy points to. Operator strings come from
 * config/brand.ts, the only file allowed to carry them.
 */
import { BRAND } from "../../../config/brand";
import { UPLOAD_BUFFER_TTL_SECONDS } from "../../parsing/upload-buffer";
import { html, joinHtml } from "../html";
import { icon } from "../icons";
import { linkButton } from "../components/forms";
import type { Screen } from "../components/chrome";
import { ACCOUNT, LEGAL_PAGES as L, PRIVACY } from "../copy/en";
import { AEO_LAST_UPDATED, PRIVACY_AEO, TERMS_AEO } from "../copy/aeo";
import { EXPORT_FILE_NAME } from "./account";

/** The date both pages took effect. Change it whenever either page changes. */
export const LEGAL_EFFECTIVE = "2026-12-24";

export function renderPrivacyPage(): Screen {
  const uploadMinutes = Math.round(UPLOAD_BUFFER_TTL_SECONDS / 60);
  const items = (list: readonly string[]) =>
    html`<ul>${joinHtml(list.map((item) => html`<li>${item}</li>`))}</ul>`;

  const articleHeader = html`<header class="page-section">
<h1>${L.privacyTitle}</h1>
<p class="text-data-s muted">Last updated: ${AEO_LAST_UPDATED} — ${L.effective(LEGAL_EFFECTIVE)}</p>
<p class="lead aeo-bluf">${PRIVACY_AEO.bluf(BRAND.name, BRAND.domain, BRAND.legalEntity, uploadMinutes)}</p>
<aside class="aeo-key-facts card" aria-label="${PRIVACY_AEO.keyFactsTitle}">
<h2>${PRIVACY_AEO.keyFactsTitle}</h2>
<ul>${joinHtml(
    PRIVACY_AEO.keyFacts(uploadMinutes).map(
      (fact) => html`<li>${fact.text} <a href="${fact.linkHref}">${fact.linkLabel}</a></li>`,
    ),
  )}</ul>
</aside>
</header>`;

  const operatorAndStorage = html`<h2>${icon("shield-check", { size: 20 })} ${L.operatorTitle}</h2>
<p>${PRIVACY_AEO.operatorLead(
    L.operatorBody(BRAND.name, BRAND.legalEntity, BRAND.legalAddress, BRAND.legalEmail),
    L.effective(LEGAL_EFFECTIVE),
    ACCOUNT.privacyBody,
  )}</p>
<h3>${PRIVACY.collectTitle}</h3>
${items(PRIVACY.collectItems)}
<h3>${PRIVACY.neverTitle}</h3>
${items(PRIVACY.neverItems)}`;

  const retentionAndBoundaries = html`<h2>${PRIVACY.retentionTitle}</h2>
<p>${PRIVACY.retentionUpload(uploadMinutes)} ${PRIVACY.retentionSession}</p>
<h3>${PRIVACY.thirdPartiesTitle}</h3>
<p>${PRIVACY.thirdPartiesBody}</p>
<h3>${PRIVACY.childrenTitle}</h3>
<p>${PRIVACY.childrenBody}</p>
<h3>${PRIVACY.rightsTitle}</h3>
<p>${PRIVACY.rightsBody}</p>`;

  const controls = html`<h2>${icon("download", { size: 20 })} ${L.controlsTitle}</h2>
<p>${PRIVACY_AEO.controlsLead(L.controlsBody)}</p>
<p>${linkButton({
    label: L.controlsExportCta,
    href: "/api/export",
    variant: "secondary",
    icon: "download",
    download: EXPORT_FILE_NAME,
  })} ${linkButton({ label: L.controlsDeleteCta, href: "/account", variant: "secondary", icon: "trash-2" })}</p>`;

  return {
    title: L.privacyTitle,
    description: L.privacyLead,
    activeNav: "privacy",
    container: "flow",
    articleId: PRIVACY_AEO.articleId,
    articleHeader,
    sections: [
      { kind: "content", id: "operator-and-stored-session-data", body: operatorAndStorage },
      { kind: "content", id: "retention-third-parties-and-children", body: retentionAndBoundaries },
      { kind: "content", id: "export-or-delete-your-data", body: controls },
    ],
  };
}

export function renderTermsPage(): Screen {
  const lead = L.termsLead(BRAND.name, BRAND.legalEntity);
  const articleHeader = html`<header class="page-section">
<h1>${L.termsTitle}</h1>
<p class="text-data-s muted">Last updated: ${AEO_LAST_UPDATED} — ${L.effective(LEGAL_EFFECTIVE)}</p>
<p class="lead aeo-bluf">${TERMS_AEO.bluf(lead, BRAND.domain)}</p>
<aside class="aeo-key-facts card" aria-label="${TERMS_AEO.keyFactsTitle}">
<h2>${TERMS_AEO.keyFactsTitle}</h2>
<ul>${joinHtml(
    TERMS_AEO.keyFacts(BRAND.governingLaw).map(
      (fact) => html`<li>${fact.text} <a href="${fact.linkHref}">${fact.linkLabel}</a></li>`,
    ),
  )}</ul>
</aside>
</header>`;

  const betaAndScope = html`<h2>${L.betaTitle}</h2>
<p>${TERMS_AEO.betaLead(L.betaBody)}</p>
<h3>${L.infoTitle}</h3>
<p>${L.infoBody}</p>
<h3>${L.useTitle}</h3>
<p>${L.useBody}</p>`;

  const linksAndLaw = html`<h2>${L.linksTitle}</h2>
<p>${TERMS_AEO.linksLead(L.linksBody)}</p>
<h3>${L.warrantyTitle}</h3>
<p>${L.warrantyBody(BRAND.legalEntity)}</p>
<h3>${L.lawTitle}</h3>
<p>${L.lawBody(BRAND.governingLaw, BRAND.legalEntity, BRAND.legalAddress, BRAND.legalEmail)}</p>
<h3>${L.changesTitle}</h3>
<p>${L.changesBody}</p>`;

  return {
    title: L.termsTitle,
    description: lead,
    activeNav: "terms",
    container: "flow",
    articleId: TERMS_AEO.articleId,
    articleHeader,
    sections: [
      { kind: "content", id: "beta-posture-and-informational-scope", body: betaAndScope },
      { kind: "content", id: "third-party-links-warranty-and-governing-law", body: linksAndLaw },
    ],
  };
}
