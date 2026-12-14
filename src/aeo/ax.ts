/**
 * Native zero-telemetry Agent Experience (AX) layer for public informational
 * routes only (§1.7 privacy boundary).
 *
 * Strict guarantees:
 *  - Read-only Markdown mirrors (/llms.txt, /*.md, /aeo/*.md) and
 *    Accept: text/markdown content negotiation run ONLY for the static public
 *    informational allowlist (/, /methodology, /privacy, /terms).
 *  - Saved-plan, private session, intake/upload, account, status, and API
 *    routes NEVER receive Markdown mirrors or Link rel="alternate" headers.
 *  - /_aeo/attribution ALWAYS returns HTTP 405 Method Not Allowed with zero
 *    telemetry writes (no AEO_DB binding exists on this Worker).
 *  - Brand domain is read exclusively from config/brand.ts (§0 brand isolation).
 */
import { BRAND } from "../../config/brand";

export interface AeoKvLike {
  get(key: string): Promise<string | null>;
}

/** Static public informational routes eligible for AX Markdown mirrors. */
export const PUBLIC_AEO_HTML_PATHS: ReadonlySet<string> = new Set([
  "/",
  "/methodology",
  "/privacy",
  "/terms",
]);

/** Direct Markdown paths permitted from AEO_MD_KV (public routes only). */
export const ALLOWED_AEO_MD_PATHS: ReadonlySet<string> = new Set([
  "/llms.txt",
  "/index.md",
  "/methodology.md",
  "/privacy.md",
  "/terms.md",
  "/aeo/index.md",
  "/aeo/methodology.md",
  "/aeo/privacy.md",
  "/aeo/terms.md",
]);

export function canonicalMdPathForPublicRoute(pathname: string): string | null {
  if (!PUBLIC_AEO_HTML_PATHS.has(pathname)) return null;
  if (pathname === "/") return "/index.md";
  return `${pathname}.md`;
}

function acceptsMarkdown(request: Request): boolean {
  const accept = request.headers.get("Accept") ?? "";
  return /\btext\/markdown\b/i.test(accept);
}

function markdownResponse(content: string, method: string): Response {
  return new Response(method === "HEAD" ? null : content, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex",
      "X-Content-Type-Options": "nosniff",
      Vary: "Accept",
      "Cache-Control": "public, max-age=300",
    },
  });
}

function appendVaryAccept(headers: Headers): void {
  const existing = headers.get("Vary");
  if (!existing) {
    headers.set("Vary", "Accept");
    return;
  }
  const tokens = existing
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.includes("accept")) {
    headers.set("Vary", `${existing}, Accept`);
  }
}

/**
 * Handles /_aeo/attribution (405 zero-telemetry), direct /llms.txt & public
 * *.md / /aeo/*.md requests, and Accept: text/markdown on public routes only.
 * Returns null when the request should continue to normal API/UI routing.
 */
export async function handleAeoRequest(
  request: Request,
  kv: AeoKvLike | undefined,
): Promise<Response | null> {
  const url = new URL(request.url);
  const { pathname } = url;

  // Strict zero-telemetry boundary: disable attribution endpoint on all methods.
  if (pathname === "/_aeo/attribution") {
    return new Response(null, {
      status: 405,
      headers: {
        Allow: "",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const isLlms = pathname === "/llms.txt";
  const isMdRequest = pathname.endsWith(".md");

  if (isLlms || isMdRequest) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, {
        status: 405,
        headers: {
          Allow: "GET, HEAD",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex",
        },
      });
    }
    if (url.search || !ALLOWED_AEO_MD_PATHS.has(pathname) || !kv) {
      return new Response("Not found", {
        status: 404,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-Robots-Tag": "noindex",
          Vary: "Accept",
        },
      });
    }
    const content = await kv.get(`${BRAND.domain}${pathname}`);
    if (content === null) {
      return new Response("Not found", {
        status: 404,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-Robots-Tag": "noindex",
          Vary: "Accept",
        },
      });
    }
    return markdownResponse(content, request.method);
  }

  // Content negotiation (Accept: text/markdown) for public informational routes ONLY.
  const negotiatedMdPath = canonicalMdPathForPublicRoute(pathname);
  if (
    negotiatedMdPath !== null &&
    (request.method === "GET" || request.method === "HEAD") &&
    acceptsMarkdown(request) &&
    kv
  ) {
    const content = await kv.get(`${BRAND.domain}${negotiatedMdPath}`);
    if (content !== null) {
      return markdownResponse(content, request.method);
    }
  }

  return null;
}

/**
 * Appends Link rel="alternate" type="text/markdown" and Vary: Accept on public
 * informational 200 text/html responses ONLY. Never touches saved-plan,
 * session-private, intake, account, API, or non-200 responses.
 */
export function withAeoHtmlHeaders(request: Request, response: Response): Response {
  if (response.status !== 200) return response;
  if (request.method !== "GET" && request.method !== "HEAD") return response;

  const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
  if (!contentType.includes("text/html")) return response;

  const robots = (response.headers.get("x-robots-tag") ?? "").toLowerCase();
  if (robots.includes("noindex")) return response;

  const url = new URL(request.url);
  const mdPath = canonicalMdPathForPublicRoute(url.pathname);
  if (mdPath === null) return response;

  const headers = new Headers(response.headers);
  headers.append(
    "Link",
    `<https://${BRAND.domain}${mdPath}>; rel="alternate"; type="text/markdown"`,
  );
  appendVaryAccept(headers);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
