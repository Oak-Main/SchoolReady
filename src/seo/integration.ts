/**
 * Server integration — Phase 8 (seo-architect) + Symbiotic AEO + GEO.
 *
 * The ONLY module src/ui/server.ts imports from src/seo. It resolves a
 * per-request head (robots directive, canonical, IndexNow key, alternate
 * page-facts link, connected JSON-LD @graph) from the route metadata map and
 * serves the generated crawl assets (/sitemap.xml, /robots.txt,
 * /<indexnow_key>.txt, /data/page-facts.json).
 */
import { BRAND } from "../../config/brand";
import { DEFAULT_SUPPRESSION_THRESHOLDS } from "../algorithms/suppression";
import { SIGNAL_FAMILIES } from "../algorithms/trend";
import { SESSION_COOKIE } from "../api/contracts";
import { parseCookies } from "../api/session";
import { AEO_LAST_UPDATED, HOME_AEO, METHODOLOGY_AEO } from "../ui/copy/aeo";
import {
  BASKET,
  BUDGET,
  CAPSULE,
  COMMON,
  DEALS,
  HOME,
  INTAKE,
  LEGAL_PAGES,
  METHODOLOGY,
} from "../ui/copy/en";
import {
  PRIMARY_SOURCE_CITATIONS,
  SYMBIOTIC_DOMAIN_ID,
  SYMBIOTIC_FACTS_ROUTE,
  SYMBIOTIC_INDEXNOW_KEY,
  SYMBIOTIC_VERTICAL,
  canonicalOrigin,
} from "./config";
import type { RequestSeoContext, RobotsDirective, RouteSeoEntry } from "./route-metadata";
import { resolveRobots } from "./route-metadata";
import { generateRobotsTxt, generateSitemapXml } from "./sitemap";
import { serializeJsonLd, symbioticGraphJsonLd } from "./structured-data";

/** Structurally satisfies SeoHead in src/ui/components/chrome.ts. */
export interface ResolvedSeo {
  readonly robots: RobotsDirective;
  readonly canonicalUrl: string | null;
  readonly indexNowKey: string | null;
  readonly factsHref: string | null;
  readonly jsonLd: readonly string[];
}

function routeCopyFor(pattern: string): { headline: string; description: string } {
  switch (pattern) {
    case "/":
      return { headline: HOME.title, description: HOME.lead };
    case "/intake":
      return { headline: INTAKE.title, description: INTAKE.lead };
    case "/methodology":
      return { headline: METHODOLOGY.title, description: METHODOLOGY.lead };
    case "/capsule":
      return { headline: CAPSULE.title, description: CAPSULE.lead };
    case "/plan/basket":
      return { headline: BASKET.title, description: BASKET.lead };
    case "/budget":
      return { headline: BUDGET.title, description: BUDGET.lead };
    case "/deals":
      return { headline: DEALS.title, description: DEALS.lead };
    case "/privacy":
      return { headline: LEGAL_PAGES.privacyTitle, description: LEGAL_PAGES.privacyLead };
    case "/terms":
      return {
        headline: LEGAL_PAGES.termsTitle,
        description: LEGAL_PAGES.termsLead(BRAND.name, BRAND.legalEntity),
      };
    default:
      return { headline: BRAND.name, description: HOME.lead };
  }
}

function jsonLdFor(entry: RouteSeoEntry, canonicalPath: string): string[] {
  const copy = routeCopyFor(entry.pattern);
  const isLegal = entry.rationale.code === "legal_policy";
  const hasBreadcrumb = entry.jsonLd.includes("breadcrumb") && entry.breadcrumbLabel !== null;
  const graph = symbioticGraphJsonLd({
    canonicalPath,
    headline: copy.headline,
    description: copy.description,
    includeArticle: !isLegal,
    includeWebApp: entry.jsonLd.includes("webapp"),
    includeFaq: entry.jsonLd.includes("faq"),
    breadcrumbItems: hasBreadcrumb
      ? [
          { name: COMMON.navHome, path: "/" },
          { name: entry.breadcrumbLabel!, path: entry.pattern },
        ]
      : null,
  });
  return [serializeJsonLd(graph)];
}

export function resolveSeoForPath(path: string, ctx: RequestSeoContext): ResolvedSeo {
  const { robots, entry } = resolveRobots(path, ctx);
  if (!robots.startsWith("index,follow") || entry === null) {
    // Canonical + structured data are index-only signals; a noindex render
    // carries neither (mixed signals confuse crawlers and audits alike).
    return {
      robots,
      canonicalUrl: null,
      indexNowKey: null,
      factsHref: null,
      jsonLd: [],
    };
  }
  // Canonical strips query state (?tab=, ?view=, ?days=...) to the pattern;
  // parameterized patterns canonicalize to the concrete request path.
  const canonicalPath = entry.pattern.includes("/:") ? path : entry.pattern;
  return {
    robots,
    canonicalUrl: `${canonicalOrigin()}${canonicalPath}`,
    indexNowKey: SYMBIOTIC_INDEXNOW_KEY,
    factsHref: SYMBIOTIC_FACTS_ROUTE,
    jsonLd: jsonLdFor(entry, canonicalPath),
  };
}

export function resolveSeoForRequest(request: Request): ResolvedSeo {
  const url = new URL(request.url);
  // Exact cookie-NAME match via the API's own parser (gate finding P8-4): a
  // substring test would count any cookie whose name merely ends in the
  // session name.
  const cookies = parseCookies(request.headers.get("cookie"));
  const hasSession = cookies[SESSION_COOKIE] !== undefined;
  return resolveSeoForPath(url.pathname, { method: request.method, hasSession });
}

/* ------------------------------------------------------------------ */
/* Pure-TS SHA-256 (zero node:* dependencies for neutral/Worker build) */
/* ------------------------------------------------------------------ */

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15]!, 7) ^ rotr(w[i - 15]!, 18) ^ (w[i - 15]! >>> 3);
      const s1 = rotr(w[i - 2]!, 17) ^ rotr(w[i - 2]!, 19) ^ (w[i - 2]! >>> 10);
      w[i] = (w[i - 16]! + s0 + w[i - 7]! + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + s1 + ch + SHA256_K[i]! + w[i]!) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, "0"))
    .join("");
}

const MIN_TREND_FAMILIES = 3;
const PROVENANCE_FIELDS = 10;

export function generatePageFactsJson(): string {
  const origin = canonicalOrigin();
  const citations = [...PRIMARY_SOURCE_CITATIONS];
  const downgradeHours = Math.round(
    DEFAULT_SUPPRESSION_THRESHOLDS.priceStockDowngradeAfterSeconds / 3600,
  );
  const suppressDays = Math.round(
    DEFAULT_SUPPRESSION_THRESHOLDS.priceStockSuppressAfterSeconds / 86_400,
  );

  const rawPages = [
    {
      route: "/",
      title: `${HOME.title} — ${BRAND.name}`,
      answerLead: HOME_AEO.bluf(BRAND.name, BRAND.domain),
    },
    {
      route: "/methodology",
      title: `${METHODOLOGY.title} — ${BRAND.name}`,
      answerLead: METHODOLOGY_AEO.bluf(
        BRAND.name,
        BRAND.domain,
        MIN_TREND_FAMILIES,
        SIGNAL_FAMILIES.length,
        PROVENANCE_FIELDS,
        downgradeHours,
        suppressDays,
      ),
    },
    {
      route: "/intake",
      title: `${INTAKE.title} — ${BRAND.name}`,
      answerLead: INTAKE.lead,
    },
  ];

  const pages = rawPages.map((p) => {
    const pageUrl = `${origin}${p.route}`;
    const seo = resolveSeoForPath(p.route, { method: "GET", hasSession: false });
    return {
      page_url: pageUrl,
      route: p.route,
      title: p.title,
      vertical: SYMBIOTIC_VERTICAL,
      date_modified_utc: AEO_LAST_UPDATED,
      answer_lead: p.answerLead,
      citations,
      substantive_body_sha256: sha256Hex(
        JSON.stringify({ answer_lead: p.answerLead, citations }),
      ),
      jsonld_graph_sha256: sha256Hex(seo.jsonLd.join("")),
    };
  });

  return `${JSON.stringify(
    {
      schema_version: "1.0.0",
      domain_id: SYMBIOTIC_DOMAIN_ID,
      canonical_origin: origin,
      indexnow_key: SYMBIOTIC_INDEXNOW_KEY,
      generated_at_utc: `${AEO_LAST_UPDATED}T00:00:00Z`,
      pages,
    },
    null,
    2,
  )}\n`;
}

/** Serves /sitemap.xml, /robots.txt, /<indexnow_key>.txt, and /data/page-facts.json. */
export function seoAssetResponse(url: URL): Response | null {
  if (url.pathname === "/sitemap.xml") {
    return new Response(generateSitemapXml(), {
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  }
  if (url.pathname === "/robots.txt") {
    return new Response(generateRobotsTxt(), {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  }
  if (url.pathname === `/${SYMBIOTIC_INDEXNOW_KEY}.txt`) {
    return new Response(`${SYMBIOTIC_INDEXNOW_KEY}\n`, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  }
  if (url.pathname === SYMBIOTIC_FACTS_ROUTE) {
    return new Response(generatePageFactsJson(), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  }
  return null;
}
