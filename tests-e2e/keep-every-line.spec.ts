/**
 * The audit's 14-item list, in a real browser at phone size: the save button
 * count, the named left-out lines, and the browser-only lines must all agree
 * with what ends up on the plan and the checklist.
 */
import { expect, test } from "@playwright/test";
import { gotoStable, MOBILE_VIEWPORT } from "./helpers";

const LIST = `Mrs. Johnson 3rd Grade Supply List 2026-2027
24 #2 Ticonderoga pencils, sharpened
2 boxes of 24 count Crayola crayons
4 large glue sticks
1 pair Fiskars scissors
3 wide ruled composition notebooks
2 plastic pocket folders with prongs (red and blue)
1 box Kleenex
1 container Clorox wipes
1 pack of dry erase markers (black)
1 water bottle labeled with name
Ziploc bags - gallon (boys), quart (girls)
1 inch binder
Headphones or earbuds
1 backpack - no wheels
2 yoga mats`;

test("every pasted line is saved, kept in the browser, or named as left out", async ({ page }) => {
  await page.setViewportSize(MOBILE_VIEWPORT);
  const confirmBodies: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/intake/confirm")) confirmBodies.push(r.postData() ?? "");
  });
  await gotoStable(page, "/intake");
  await page.locator("textarea").fill(LIST);
  await page.locator('form[action="/intake/paste"] button').click();

  const save = page.locator("#confirm-submit");
  const leftOut = page.locator("[data-left-out-list] li");
  await expect(save).toHaveText("Save 14 items"); // 13 products + the yoga mats
  await expect(leftOut.filter({ hasText: "Headphones or earbuds" })).toHaveCount(1);

  // Choosing between the two products and ticking the box brings it in.
  const either = page.locator('[data-review-line="Headphones or earbuds"]');
  await either.locator("select").first().selectOption("headphones");
  await either.locator('input[type="checkbox"]').check();
  await expect(save).toHaveText("Save 15 items");
  await expect(leftOut.filter({ hasText: "Headphones or earbuds" })).toHaveCount(0);

  await save.click();
  await page.waitForURL("**/plan");
  await expect(page.locator("[data-device-items-pointer]")).toContainText("1 more item");
  expect(confirmBodies.join(""), "kept text is never sent").not.toMatch(/yoga/i);

  await gotoStable(page, "/plan/checklist");
  await expect(page.locator("[data-checklist] [data-check-item]")).toHaveCount(14);
  const kept = page.locator("[data-device-items] .check-row");
  await expect(kept).toHaveCount(1);
  await expect(kept).toContainText("2 yoga mats");

  // Its tick survives a reload, and "delete everything" removes it.
  await expect(page.locator("#checklist-progress")).toHaveText("0 of 15 crossed off");
  await kept.locator("input").check();
  await expect(page.locator("#checklist-progress")).toHaveText("1 of 15 crossed off");
  await page.locator("[data-checklist] [data-check-item]").first().check();
  await expect(page.locator("#checklist-progress")).toHaveText("2 of 15 crossed off");
  await gotoStable(page, "/plan/checklist");
  await expect(kept.locator("input")).toBeChecked();
  await gotoStable(page, "/account");
  await page.locator('form[action="/account/delete"] button').click();
  await gotoStable(page, "/plan/checklist");
  await expect(page.locator("[data-device-items]")).toBeHidden();
});

test("a list with no known product goes to the checklist, not to an error", async ({ page }) => {
  await gotoStable(page, "/intake");
  await page.locator("textarea").fill("2 yoga mats\n1 recorder");
  await page.locator('form[action="/intake/paste"] button').click();
  await expect(page.locator("#confirm-submit")).toHaveText("Save 2 items");
  await page.locator("#confirm-submit").click();
  await page.waitForURL("**/plan/checklist");
  await expect(page.locator("[data-device-items] .check-row")).toHaveCount(2);
});
