/**
 * CITABLE semantic DOM, synchronized JSON-LD, and zero-telemetry AX tests.
 * Brand strings are imported exclusively from config/brand.ts (§0 brand isolation).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BRAND } from "../config/brand";
import { handleAeoRequest, withAeoHtmlHeaders } from "../src/aeo/ax";
import type { AeoKvLike } from "../src/aeo/ax";
import { resolveSeoForPath } from "../src/seo/integration";
import { renderDocument } from "../src/ui/components/chrome";
import { AEO_LAST_UPDATED, HOME_AEO } from "../src/ui/copy/aeo";
import { renderHome } from "../src/ui/screens/home";
import { renderIntake } from "../src/ui/screens/intake";
import { renderPrivacyPage, renderTermsPage } from "../src/ui/screens/legal";
import { renderMethodology } from "../src/ui/screens/methodology";
import { aeoPublicPages } from "../src/ui/static-site";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const wranglerText = readFileSync(join(repoRoot, "wrangler.jsonc"), "utf8");

function makeKv(entries: Record<string, string>): AeoKvLike {
  return {
    async get(key: string): Promise<string | null> {
      return Object.prototype.hasOwnProperty.call(entries, key) ? entries[key]! : null;
    },
  };
}

describe("wrangler.jsonc — zero-telemetry AEO_MD_KV binding boundary", () => {
  it("binds AEO_MD_KV with the expected namespace id and NEVER binds AEO_DB", () => {
    expect(wranglerText).toContain('"binding": "AEO_MD_KV"');
    expect(wranglerText).toContain('"id": "acdfe3e449874e9482758b647bac0559"');
    expect(wranglerText).not.toContain('"binding": "AEO_DB"');
    expect(wranglerText).not.toContain("AEO_DB");
  });

  it("preserves all existing k8-planner bindings and fixture posture untouched", () => {
    for (const anchor of [
      '"name": "k8-planner"',
      '"binding": "DB"',
      '"binding": "SOURCE_KV"',
      '"binding": "UPLOAD_BUFFER"',
      '"binding": "INGESTION_QUEUE"',
      '"FIXTURE_MODE": "true"',
      `"pattern": "${BRAND.domain}"`,
      `"pattern": "www.${BRAND.domain}"`,
    ]) {
      expect(wranglerText, `missing wrangler anchor: ${anchor}`).toContain(anchor);
    }
  });
});

describe("zero-telemetry Worker AX handler", () => {
  const kv = makeKv({
    [`${BRAND.domain}/llms.txt`]: `# ${BRAND.domain}\n`,
    [`${BRAND.domain}/index.md`]: "# Home mirror\n",
    [`${BRAND.domain}/aeo/index.md`]: "# Home mirror\n",
    [`${BRAND.domain}/methodology.md`]: "# Methodology mirror\n",
    [`${BRAND.domain}/privacy.md`]: "# Privacy mirror\n",
    [`${BRAND.domain}/terms.md`]: "# Terms mirror\n",
    [`${BRAND.domain}/plan.md`]: "# Should never be served\n",
  });

  it("returns 405 Method Not Allowed on /_aeo/attribution across methods with zero telemetry", async () => {
    for (const method of ["POST", "GET", "HEAD", "OPTIONS"]) {
      const res = await handleAeoRequest(
        new Request(`https://${BRAND.domain}/_aeo/attribution`, {
          method,
          body: method === "POST" ? JSON.stringify({ source: "chatgpt", page_path: "/" }) : undefined,
        }),
        kv,
      );
      expect(res, method).not.toBeNull();
      expect(res!.status, method).toBe(405);
      expect(res!.headers.get("allow"), method).toBe("");
      expect(res!.headers.get("cache-control"), method).toBe("no-store");
    }
  });

  it("serves GET and HEAD /llms.txt, /*.md, and /aeo/*.md for public routes with required headers", async () => {
    for (const path of ["/llms.txt", "/index.md", "/aeo/index.md", "/methodology.md", "/privacy.md", "/terms.md"]) {
      for (const method of ["GET", "HEAD"]) {
        const res = await handleAeoRequest(
          new Request(`https://${BRAND.domain}${path}`, { method }),
          kv,
        );
        expect(res, `${method} ${path}`).not.toBeNull();
        expect(res!.status, `${method} ${path}`).toBe(200);
        expect(res!.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
        expect(res!.headers.get("x-robots-tag")).toBe("noindex");
        expect(res!.headers.get("x-content-type-options")).toBe("nosniff");
        expect(res!.headers.get("vary")).toBe("Accept");
        if (method === "HEAD") {
          expect(await res!.text()).toBe("");
        } else {
          expect((await res!.text()).length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("negotiates Accept: text/markdown on public routes ONLY and refuses private/saved-plan routes", async () => {
    const homeMd = await handleAeoRequest(
      new Request(`https://${BRAND.domain}/`, { headers: { Accept: "text/markdown, text/html;q=0.9" } }),
      kv,
    );
    expect(homeMd?.status).toBe(200);
    expect(homeMd?.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    expect(await homeMd?.text()).toContain("Home mirror");

    // Private/saved-plan/intake routes never negotiate markdown and return 404 for .md paths.
    for (const privateRoute of ["/plan", "/plan/checklist", "/household", "/account", "/intake"]) {
      const negotiated = await handleAeoRequest(
        new Request(`https://${BRAND.domain}${privateRoute}`, {
          headers: { Accept: "text/markdown" },
        }),
        kv,
      );
      expect(negotiated, `Accept: text/markdown must not mirror ${privateRoute}`).toBeNull();

      const directMd = await handleAeoRequest(
        new Request(`https://${BRAND.domain}${privateRoute}.md`),
        kv,
      );
      expect(directMd?.status, `${privateRoute}.md must return 404`).toBe(404);
    }
  });

  it("appends Link alternate Markdown and Vary: Accept ONLY on public 200 HTML routes", () => {
    const makeHtml = (robots = "index,follow,max-image-preview:large") =>
      new Response("<!doctype html><main></main>", {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": robots },
      });

    const homeRes = withAeoHtmlHeaders(new Request(`https://${BRAND.domain}/`), makeHtml());
    expect(homeRes.headers.get("link")).toBe(
      `<https://${BRAND.domain}/index.md>; rel="alternate"; type="text/markdown"`,
    );
    expect(homeRes.headers.get("vary")).toContain("Accept");

    const methRes = withAeoHtmlHeaders(new Request(`https://${BRAND.domain}/methodology`), makeHtml());
    expect(methRes.headers.get("link")).toBe(
      `<https://${BRAND.domain}/methodology.md>; rel="alternate"; type="text/markdown"`,
    );

    for (const excluded of ["/plan", "/plan/checklist", "/household", "/account", "/intake", "/safety"]) {
      const excludedRes = withAeoHtmlHeaders(
        new Request(`https://${BRAND.domain}${excluded}`),
        makeHtml("noindex"),
      );
      expect(excludedRes.headers.get("link"), excluded).toBeNull();
    }
  });
});

describe("CITABLE semantic DOM, synced JSON-LD, and zero WebMCP on intake forms", () => {
  it("public informational routes carry <article>, Last updated, BLUF, Key Facts, and synced JSON-LD", () => {
    const pages = aeoPublicPages();
    expect(pages.map((p) => p.path)).toEqual([
      "index.html",
      "methodology/index.html",
      "privacy/index.html",
      "terms/index.html",
    ]);

    for (const page of pages) {
      expect(page.html, page.path).toContain("<main ");
      expect(page.html, page.path).toContain("<article id=");
      expect(page.html, page.path).toContain(`Last updated: ${AEO_LAST_UPDATED}`);
      expect(page.html, page.path).toContain("aeo-bluf");
      expect(page.html, page.path).toContain('aria-label="Key facts"');
      expect(page.html, page.path).toContain('"@type":"Organization"');
      expect(page.html, page.path).toContain(BRAND.legalEntity);
    }
  });

  it("homepage includes K-8 capabilities table, conditional hook, and DOM-synced FAQPage + WebApplication JSON-LD", () => {
    const html = renderDocument(renderHome(), {
      fixtureMode: true,
      seo: resolveSeoForPath("/", { method: "GET", hasSession: false }),
    });
    expect(html).toContain('id="k8-supply-planning-and-cpsc-safety-checks"');
    expect(html).toContain('id="when-to-use-back-to-academy"');
    expect(html).toContain("<caption>");
    expect(html).toContain('"@type":"WebApplication"');
    expect(html).toContain('"@type":"Organization"');
    expect(html).toContain('"@type":"FAQPage"');

    // Every FAQ Q&A in JSON-LD is synchronized verbatim with visible DOM strings.
    for (const item of HOME_AEO.faqItems(BRAND.name, BRAND.domain)) {
      expect(html).toContain(item.question);
      expect(html).toContain(item.answer);
    }
  });

  it("zero WebMCP attributes exist on homepage paste form or intake/upload forms", () => {
    const screens = [
      renderDocument(renderHome(), { fixtureMode: true }),
      renderDocument(renderIntake({ kind: "form", tab: "paste" }), { fixtureMode: true }),
      renderDocument(renderIntake({ kind: "form", tab: "manual" }), { fixtureMode: true }),
      renderDocument(renderIntake({ kind: "form", tab: "upload" }), { fixtureMode: true }),
      renderDocument(renderMethodology(), { fixtureMode: true }),
      renderDocument(renderPrivacyPage(), { fixtureMode: true }),
      renderDocument(renderTermsPage(), { fixtureMode: true }),
    ];
    for (const doc of screens) {
      expect(doc).not.toContain("toolname=");
      expect(doc).not.toContain("tooldescription=");
      expect(doc).not.toContain("toolparamdescription=");
      expect(doc).not.toContain("toolautosubmit");
    }
  });
});
