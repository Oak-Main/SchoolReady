/**
 * List intake (paste / manual / upload) + the MANDATORY review-confirm
 * screen (ReviewPayload contract, Phase 3/5): the parser proposes, the user
 * confirms. Confirm posts CONTROLLED-VOCABULARY fields only — originalText
 * has no form field and no path back to the server (P3-2 discipline).
 */
import type { ApiErrorCode, IntakeData, SessionData } from "../../api/contracts";
import type { ApiOk } from "../../api/contracts";
import type { AmbiguityFlag, ReviewItem } from "../../parsing/types";
import { PRODUCT_LEXICON, getLexiconEntry } from "../../parsing/lexicon";
import { REDACTION_TOKEN_RE } from "../../parsing/pii";
import { UNITS, RULING_STYLES } from "../../contracts/product";
import { COLOR_WORDS } from "../../parsing/lexicon";
import { GRADE_LEVELS } from "../../contracts/school";
import { OPTIONALITIES } from "../../contracts/requirement";
import type { IntakeMethod } from "../../contracts/requirement";
import type { Html } from "../html";
import { html, joinHtml, raw } from "../html";
import { icon } from "../icons";
import type { Screen } from "../components/chrome";
import { button, checkbox, field, form, select, textInput, textarea } from "../components/forms";
import { renderFact } from "../render-guard";
import { errorSection, intro, loadingSection, rateLimitedSection } from "./shared";
import { INTAKE } from "../copy/en";

export type IntakeTab = "paste" | "manual" | "upload";

export type IntakeScreenState =
  | { kind: "form"; tab: IntakeTab }
  | { kind: "loading" }
  | { kind: "rate_limited"; retryAfterSeconds: number | null }
  | { kind: "error"; code: ApiErrorCode }
  | {
      kind: "review";
      envelope: ApiOk<IntakeData>;
      intakeMethod: IntakeMethod;
      session: SessionData | null;
      /** Server-computed default (from the clock), e.g. "2026-2027". */
      defaultSchoolYear: string;
    };

/* ------------------------------------------------------------------ */
/* Intake forms                                                        */
/* ------------------------------------------------------------------ */

function tabs(active: IntakeTab): Html {
  const tab = (key: IntakeTab, href: string, label: string, iconName: "clipboard-paste" | "pencil" | "camera"): Html =>
    html`<a class="tab${key === active ? " tab-active" : ""}" href="${href}"${
      key === active ? html` aria-current="page"` : null
    }>${icon(iconName, { size: 20 })}<span>${label}</span></a>`;
  return html`<div class="tabs">${tab("paste", "/intake", INTAKE.tabPaste, "clipboard-paste")}${tab(
    "manual",
    "/intake?tab=manual",
    INTAKE.tabManual,
    "pencil",
  )}${tab("upload", "/intake?tab=upload", INTAKE.tabUpload, "camera")}</div>`;
}

const productOptions = (selected: string | null) =>
  PRODUCT_LEXICON.map((e) => ({ value: e.slug, label: e.displayName, selected: e.slug === selected }));

function pasteForm(): Html {
  return form({
    action: "/intake/paste",
    ariaLabel: INTAKE.tabPaste,
    body: [
      field({
        id: "paste-text",
        label: INTAKE.pasteLabel,
        control: textarea({ id: "paste-text", name: "text", rows: 10, required: true }),
      }),
      button({ label: INTAKE.pasteSubmit, icon: "scan-line" }),
    ],
  });
}

function manualForm(): Html {
  return form({
    action: "/intake/manual",
    ariaLabel: INTAKE.tabManual,
    body: [
      html`<fieldset><legend>${INTAKE.manualLegend}</legend>${joinHtml([
        field({
          id: "manual-product",
          label: INTAKE.manualProduct,
          control: select({ id: "manual-product", name: "productTypeSlug", options: productOptions(null) }),
        }),
        field({
          id: "manual-quantity",
          label: INTAKE.manualQuantity,
          control: textInput({ id: "manual-quantity", name: "quantity", type: "number", min: 1, max: 999, value: "1", required: true, inputmode: "numeric" }),
        }),
        field({
          id: "manual-unit",
          label: INTAKE.manualUnit,
          control: select({
            id: "manual-unit",
            name: "unit",
            options: UNITS.map((u) => ({ value: u, label: u })),
          }),
        }),
        field({
          id: "manual-color",
          label: INTAKE.manualColor,
          control: select({
            id: "manual-color",
            name: "color",
            options: [{ value: "", label: INTAKE.reviewStateNone }, ...COLOR_WORDS.map((c) => ({ value: c, label: c }))],
          }),
        }),
        field({
          id: "manual-ruling",
          label: INTAKE.manualRuling,
          control: select({
            id: "manual-ruling",
            name: "rulingStyle",
            options: [{ value: "", label: INTAKE.reviewStateNone }, ...RULING_STYLES.map((r) => ({ value: r, label: r.replace(/_/g, " ") }))],
          }),
        }),
        field({
          id: "manual-optionality",
          label: INTAKE.manualOptionality,
          control: select({
            id: "manual-optionality",
            name: "optionality",
            options: OPTIONALITIES.map((o) => ({ value: o, label: o })),
          }),
        }),
      ])}</fieldset>`,
      button({ label: INTAKE.manualSubmit, icon: "circle-plus" }),
    ],
  });
}

function uploadForm(): Html {
  return form({
    action: "/intake/upload",
    // Carries a file input: without multipart encoding the browser sends only
    // the filename string and the upload path can never receive bytes.
    enctype: "multipart/form-data",
    ariaLabel: INTAKE.tabUpload,
    body: [
      html`<p class="muted">${INTAKE.uploadPrivacy}</p>`,
      field({
        id: "upload-file",
        label: INTAKE.uploadLabel,
        control: raw(
          '<input class="control" type="file" id="upload-file" name="file" accept="image/png,image/jpeg,image/webp,application/pdf" required>',
        ),
      }),
      button({ label: INTAKE.uploadSubmit, icon: "camera" }),
    ],
  });
}

/* ------------------------------------------------------------------ */
/* Review-confirm                                                      */
/* ------------------------------------------------------------------ */

/**
 * Flags where saving as read could put the wrong thing in the plan, so the
 * box starts unticked (§1.5). Other flags lose only a detail: the item stays
 * ticked and the reason says what is not saved.
 */
const UNTICKED_FLAGS: readonly AmbiguityFlag[] = [
  "ambiguous_product",
  "conflicting_quantities",
  "low_ocr_confidence",
  "multiple_products",
];

const startsTicked = (item: ReviewItem): boolean =>
  item.proposed !== null && !item.ambiguityFlags.some((f) => UNTICKED_FLAGS.includes(f));

function reviewItemFields(item: ReviewItem, index: number): Html {
  const p = item.proposed ?? item.pendingChoice;
  if (p === null) return raw("");
  const reasons = item.ambiguityFlags
    .map((flag) => INTAKE.reviewReasons[flag])
    .filter((reason): reason is string => reason !== undefined);
  const include = checkbox({
    id: `item-${index}-include`,
    name: `item-${index}-include`,
    label: INTAKE.reviewInclude,
    value: "on",
    checked: startsTicked(item),
  });
  const productControl =
    item.productCandidates.length > 1
      ? field({
          id: `item-${index}-product`,
          label: INTAKE.reviewCandidates,
          control: select({
            id: `item-${index}-product`,
            name: `item-${index}-product`,
            options: item.productCandidates.map((slug) => ({
              value: slug,
              label: getLexiconEntry(slug)?.displayName ?? slug,
            })),
          }),
        })
      : field({
          id: `item-${index}-product`,
          label: INTAKE.manualProduct,
          control: select({
            id: `item-${index}-product`,
            name: `item-${index}-product`,
            options: productOptions(p.productTypeSlug),
          }),
        });
  return html`<div class="review-item${reasons.length > 0 ? " review-needs" : ""}" data-review-line="${item.originalText}">
<p class="review-original">${INTAKE.reviewOriginal}: ${item.originalText}</p>
<p>${INTAKE.reviewProposed} <strong>${item.interpretation}</strong> <span class="text-data-s muted">(${INTAKE.reviewConfidence} ${Math.round(p.sourceConfidence * 100)}%)</span></p>
${joinHtml(reasons.map((reason) => html`<p>${reason}</p>`))}
${include}
${productControl}
${field({
    id: `item-${index}-quantity`,
    label: INTAKE.manualQuantity,
    control: textInput({
      id: `item-${index}-quantity`,
      name: `item-${index}-quantity`,
      type: "number",
      min: 1,
      max: 999,
      value: String(p.quantity),
      inputmode: "numeric",
    }),
  })}
${field({
    id: `item-${index}-unit`,
    label: INTAKE.manualUnit,
    control: select({
      id: `item-${index}-unit`,
      name: `item-${index}-unit`,
      options: UNITS.map((u) => ({ value: u, label: u, selected: u === p.unit })),
    }),
  })}
${field({
    id: `item-${index}-optionality`,
    label: INTAKE.manualOptionality,
    control: select({
      id: `item-${index}-optionality`,
      name: `item-${index}-optionality`,
      options: OPTIONALITIES.map((o) => ({ value: o, label: o, selected: o === p.optionality })),
    }),
  })}
<input type="hidden" name="item-${index}-color" value="${p.color ?? ""}">
<input type="hidden" name="item-${index}-ruling" value="${p.rulingStyle ?? ""}">
<input type="hidden" name="item-${index}-packCount" value="${p.packCount ?? ""}">
<input type="hidden" name="item-${index}-dimensions" value="${p.dimensions ?? ""}">
<input type="hidden" name="item-${index}-brandRequirement" value="${p.brandRequirement}">
<input type="hidden" name="item-${index}-brand" value="${p.requiredBrandSlug ?? ""}">
<input type="hidden" name="item-${index}-confidence" value="${p.sourceConfidence}">
</div>`;
}

/** A line kept (or not) as plain text in this browser. */
interface ExtraLine {
  lineNumber: number;
  text: string;
  /** Has a quantity, so it reads as an item: starts ticked. */
  itemLike: boolean;
}

/**
 * Lines with no product match. The inputs carry NO name attribute, so the
 * browser never submits them: the text has no path to the server (§1.7).
 */
function extrasBlock(extras: readonly ExtraLine[]): Html {
  if (extras.length === 0) return raw("");
  return html`<fieldset data-extra-lines><legend>${INTAKE.extrasTitle}</legend><p>${INTAKE.extrasLead}</p><noscript><p>${INTAKE.extrasNoScript}</p></noscript>${joinHtml(
    extras.map(
      (line) =>
        html`<label class="checkbox-row" for="extra-${line.lineNumber}"><input class="checkbox" type="checkbox" id="extra-${line.lineNumber}" data-extra-line="${line.text}"${
          line.itemLike ? html` checked` : null
        }><span>${INTAKE.extrasInclude(line.text)}</span></label>`,
    ),
  )}</fieldset>`;
}

function reviewSection(state: Extract<IntakeScreenState, { kind: "review" }>): Html {
  const { review, intakeId, itemProvenance } = state.envelope.data;
  const provenance = state.envelope.provenance;
  const provByLine = new Map(itemProvenance.map((ip) => [ip.lineNumber, ip.provenanceIds]));
  const ordinals = state.session?.memberOrdinals ?? [];
  const nextOrdinal = (ordinals.length > 0 ? Math.max(...ordinals) : 0) + 1;

  const extras: ExtraLine[] = [
    ...review.items
      .filter((i) => i.proposed === null && i.pendingChoice === null)
      .map((i) => ({ lineNumber: i.lineNumber, text: i.originalText, itemLike: true })),
    ...review.skippedLines.map((l) => ({ ...l, itemLike: false })),
  ]
    // This text is kept and printed, so drop the "[redacted:...]" markers.
    .map((l) => ({ ...l, text: l.text.replace(REDACTION_TOKEN_RE, " ").replace(/\s+/g, " ").trim() }))
    .sort((a, b) => a.lineNumber - b.lineNumber);

  const items = review.items.map((item, index) => {
    if (item.proposed === null && item.pendingChoice === null) return raw("");
    const ids = provByLine.get(item.lineNumber);
    // §1.4: each parsed proposal is a fact — it renders only through the
    // guard, with its provenance line visible; refusals show the reason.
    return renderFact({
      provenanceIds: ids,
      provenance,
      render: () => reviewItemFields(item, index),
    });
  });

  const redaction =
    review.redaction.redactionCount > 0
      ? html`<p class="muted">${icon("shield-check", { size: 20 })} ${INTAKE.reviewRedaction(review.redaction.redactionCount)}</p>`
      : raw("");

  // With no explicit default the browser preselects the FIRST option, so a
  // second child's list silently merges into Child 1 and the per-child receipt
  // renders the same child twice with two different numbers. Defaulting to
  // "new child" only inverts the error (two lists for ONE child then split).
  // Once a household has any child, force an explicit choice instead.
  const hasExistingChildren = ordinals.length > 0;
  const memberOptions = [
    ...(hasExistingChildren
      ? [{ value: "", label: INTAKE.reviewChildChoose, selected: true }]
      : []),
    ...ordinals.map((o) => ({ value: String(o), label: INTAKE.reviewChildOption(o) })),
    { value: String(nextOrdinal), label: INTAKE.reviewNewChild(nextOrdinal), selected: !hasExistingChildren },
  ];

  return html`<h1>${INTAKE.reviewTitle}</h1>
<p class="lead">${INTAKE.reviewLead}</p>
${redaction}
${form({
    action: "/intake/confirm",
    ariaLabel: INTAKE.reviewTitle,
    body: [
      html`<input type="hidden" name="intakeId" value="${intakeId}">`,
      html`<input type="hidden" name="intakeMethod" value="${state.intakeMethod}">`,
      html`<input type="hidden" name="itemCount" value="${review.items.length}">`,
      joinHtml(items),
      extrasBlock(extras),
      html`<fieldset><legend>${INTAKE.reviewChild}</legend>${joinHtml([
        field({
          id: "confirm-member",
          label: INTAKE.reviewChild,
          control: select({
            id: "confirm-member",
            name: "memberOrdinal",
            options: memberOptions,
            required: hasExistingChildren,
          }),
        }),
        field({
          id: "confirm-year",
          label: INTAKE.reviewYear,
          control: textInput({ id: "confirm-year", name: "schoolYear", value: state.defaultSchoolYear, pattern: "\\d{4}-\\d{4}", required: true }),
        }),
        field({
          id: "confirm-grade",
          label: INTAKE.reviewGrade,
          control: select({
            id: "confirm-grade",
            name: "gradeLevel",
            options: [{ value: "", label: INTAKE.reviewGradeNone }, ...GRADE_LEVELS.map((g) => ({ value: g, label: g }))],
          }),
        }),
        field({
          id: "confirm-state",
          label: INTAKE.reviewState,
          control: textInput({ id: "confirm-state", name: "state", pattern: "[A-Z]{2}", hinted: true }),
          hint: INTAKE.reviewStateNone,
        }),
      ])}</fieldset>`,
      // Filled in by list-extras.js; hidden without it, so it is never stale.
      html`<div class="card" data-review-summary data-one="${INTAKE.confirmSubmitOne}" data-many="${INTAKE.confirmSubmitMany}" data-none="${INTAKE.confirmSubmitNone}" data-all="${INTAKE.leftOutNone}" data-left-out="${INTAKE.leftOutTitle}" hidden><p data-left-out-title role="status"></p><ul data-left-out-list></ul></div>`,
      button({ label: INTAKE.confirmSubmit, icon: "list-checks", id: "confirm-submit" }),
    ],
  })}`;
}

/* ------------------------------------------------------------------ */
/* Screen                                                              */
/* ------------------------------------------------------------------ */

export function renderIntake(state: IntakeScreenState): Screen {
  const base = {
    title: INTAKE.title,
    description: INTAKE.lead,
    activeNav: "intake" as const,
    container: "flow" as const,
  };
  switch (state.kind) {
    case "loading":
      return { ...base, sections: [intro(INTAKE.title, INTAKE.lead), loadingSection(4)] };
    case "rate_limited":
      return { ...base, sections: [intro(INTAKE.title, INTAKE.lead), rateLimitedSection(state.retryAfterSeconds)] };
    case "error":
      return {
        ...base,
        sections: [
          intro(INTAKE.title, INTAKE.lead),
          errorSection(state.code),
          { kind: "form", body: html`${tabs("paste")}${pasteForm()}` },
        ],
      };
    case "review":
      return state.envelope.data.review.items.length === 0 &&
        state.envelope.data.review.skippedLines.length === 0
        ? {
            ...base,
            sections: [
              intro(INTAKE.reviewTitle, INTAKE.emptyParse),
              { kind: "form", body: html`${tabs(state.intakeMethod === "upload" ? "upload" : "paste")}${pasteForm()}` },
            ],
          }
        : { ...base, sections: [{ kind: "form", body: reviewSection(state) }] };
    case "form": {
      const body =
        state.tab === "manual" ? manualForm() : state.tab === "upload" ? uploadForm() : pasteForm();
      return {
        ...base,
        sections: [
          {
            kind: "content",
            body: html`<h1>${INTAKE.title}</h1><p class="lead" data-aeo-answer>${INTAKE.lead}</p><ul>${joinHtml(
              INTAKE.formSteps.map((step) => html`<li>${step}</li>`),
            )}</ul>`,
          },
          { kind: "form", body: html`${tabs(state.tab)}${body}` },
        ],
      };
    }
  }
}
