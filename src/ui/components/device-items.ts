/**
 * Items kept only in this browser. A pasted line we cannot match to the
 * product list is free text, and free text is never stored on the server
 * (§1.7), so the lines a parent chooses to keep live in localStorage and are
 * filled into these placeholders by public/assets/list-extras.js. Everything
 * here ships hidden and empty: without the script there is nothing to show.
 */
import type { Html } from "../html";
import { html } from "../html";
import { linkButton } from "./forms";
import { DEVICE_ITEMS } from "../copy/en";

/** Checklist section: one check-off row per kept line. */
export function deviceItemsBlock(): Html {
  return html`<section data-device-items data-remove-label="${DEVICE_ITEMS.remove}" data-child-label="${DEVICE_ITEMS.child}" hidden><h2 class="checklist-store">${DEVICE_ITEMS.title}</h2><p class="row-detail">${DEVICE_ITEMS.note}</p><ul class="list-rows" data-device-items-list></ul></section>`;
}

/** Plan page pointer, so kept lines are not forgotten after saving. */
export function deviceItemsPointer(): Html {
  return html`<div class="card" data-device-items-pointer data-one="${DEVICE_ITEMS.pointerOne}" data-many="${DEVICE_ITEMS.pointerMany}" hidden><p data-device-items-count></p>${linkButton({
    label: DEVICE_ITEMS.pointerCta,
    href: "/plan/checklist",
    variant: "secondary",
  })}</div>`;
}
