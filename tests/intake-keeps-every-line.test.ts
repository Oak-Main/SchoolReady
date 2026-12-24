/**
 * No line may leave a pasted list silently: every non-empty line is either a
 * review item with a checkbox, or a named line the parent can keep in the
 * browser. The two lists are the ones that lost items in the December 2026
 * audit (14 items became 8 while the button said 12; 6 of 10 lines vanished).
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parsePasteIntake } from "../src/parsing";
import { renderDocument } from "../src/ui/components/chrome";
import { renderIntake } from "../src/ui/screens/intake";
import { INTAKE } from "../src/ui/copy/en";
import { envelope } from "./helpers/ui";

const CLOCK = () => Date.parse("2026-12-24T12:00:00Z");

const FOURTEEN_ITEMS = [
  "24 #2 Ticonderoga pencils, sharpened",
  "2 boxes of 24 count Crayola crayons",
  "4 large glue sticks",
  "1 pair Fiskars scissors",
  "3 wide ruled composition notebooks",
  "2 plastic pocket folders with prongs (red and blue)",
  "1 box Kleenex",
  "1 container Clorox wipes",
  "1 pack of dry erase markers (black)",
  "1 water bottle labeled with name",
  "Ziploc bags - gallon (boys), quart (girls)",
  "1 inch binder",
  "Headphones or earbuds",
  "1 backpack - no wheels",
];

const TEN_LINES = [
  "2 boxes tissues",
  "PE shoes",
  "USB drive",
  "Planner",
  "Lunch box",
  "1 lunch box",
  "2 packs paper plates",
  "Band-aids",
  "Gym clothes",
  "1 pencil sharpener",
];

function review(text: string): { page: string; outcome: ReturnType<typeof parsePasteIntake> } {
  const outcome = parsePasteIntake({ intakeId: "keep-1", text }, { clock: CLOCK });
  const provenance = Object.fromEntries(outcome.items.map((i) => [i.provenance.id, i.provenance]));
  const page = renderDocument(
    renderIntake({
      kind: "review",
      envelope: envelope(
        {
          intakeId: outcome.intakeId,
          review: outcome.review,
          itemProvenance: outcome.items.map((i) => ({
            lineNumber: i.lineNumber,
            provenanceIds: [i.provenance.id],
          })),
        },
        provenance,
      ),
      intakeMethod: "paste",
      session: null,
      defaultSchoolYear: "2026-2027",
    }),
    { fixtureMode: true },
  );
  return { page, outcome };
}

const count = (page: string, re: RegExp): number => [...page.matchAll(re)].length;
const boxes = (page: string): number => count(page, /id="item-\d+-include"/g);
const ticked = (page: string): number => count(page, /id="item-\d+-include"[^>]* checked/g);
const extras = (page: string): string[] =>
  [...page.matchAll(/data-extra-line="([^"]*)"/g)].map((m) => m[1]!);

describe("a pasted list keeps every line", () => {
  it("14-item list: every item has a box, and only the either/or line needs a choice", () => {
    const { page } = review(["Mrs. Johnson 3rd Grade Supply List", ...FOURTEEN_ITEMS].join("\n"));
    expect(boxes(page)).toBe(14);
    expect(ticked(page)).toBe(13);
    expect(page).toContain(INTAKE.reviewReasons["ambiguous_product"]);
  });

  it("10-line list: every line is recognized and ticked", () => {
    const { page } = review(TEN_LINES.join("\n"));
    expect(boxes(page)).toBe(10);
    expect(ticked(page)).toBe(10);
    expect(extras(page)).toEqual([]);
  });

  it("lines with no product match are named, and ticked only when they carry a quantity", () => {
    const { page } = review("2 yoga mats\nWelcome to our class\n1 box tissues");
    expect(boxes(page)).toBe(1);
    expect(extras(page)).toEqual(["2 yoga mats", "Welcome to our class"]);
    expect(page).toMatch(/data-extra-line="2 yoga mats" checked/);
    expect(page).not.toMatch(/data-extra-line="Welcome to our class" checked/);
  });

  it("a list with nothing recognized still shows its lines instead of an empty result", () => {
    const { page } = review("Yoga mat\nRecorder");
    expect(extras(page)).toEqual(["Yoga mat", "Recorder"]);
    expect(page).not.toContain(INTAKE.emptyParse);
  });

  it("every flag that needs a look has a plain reason on the page", () => {
    const { page, outcome } = review(FOURTEEN_ITEMS.join("\n"));
    for (const item of outcome.review.items.filter((i) => i.needsReview)) {
      const reasons = item.ambiguityFlags.map((f) => INTAKE.reviewReasons[f]).filter(Boolean);
      expect(reasons.length, item.originalText).toBeGreaterThan(0);
      for (const reason of reasons) expect(page).toContain(reason);
    }
  });
});

describe("unmatched text never reaches the server (§1.7)", () => {
  it("extra-line inputs have no name attribute, so the browser never submits them", () => {
    const { page } = review("2 yoga mats\nRecorder");
    const inputs = [...page.matchAll(/<input[^>]*data-extra-line[^>]*>/g)].map((m) => m[0]);
    expect(inputs).toHaveLength(2);
    for (const input of inputs) expect(input).not.toMatch(/\sname=/);
  });

  it("names and room numbers are gone before a line can be kept", () => {
    const { page, outcome } = review("Student Name: Zephyrine Quatermain\nRoom 4127\nRecorder");
    expect(page).not.toMatch(/Zephyrine|Quatermain|4127|\[redacted/);
    expect(JSON.stringify(outcome.review.skippedLines)).not.toMatch(/Zephyrine|Quatermain|4127/);
  });

  it("the browser script makes no network request", () => {
    const source = readFileSync(new URL("../public/assets/list-extras.js", import.meta.url), "utf8");
    expect(source).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|innerHTML/);
  });
});

describe("the save button never shows a wrong number", () => {
  it("carries no count until the script has counted the ticked boxes", () => {
    const { page } = review(FOURTEEN_ITEMS.join("\n"));
    expect(page).toContain(`<span>${INTAKE.confirmSubmit}</span>`);
    expect(INTAKE.confirmSubmit).not.toMatch(/\d/);
    expect(page).toMatch(/data-review-summary[^>]* hidden/);
  });
});
