/**
 * Workers-runtime verification of zero-telemetry AX endpoints over the real
 * k8-planner Worker fetch handler and real AEO_MD_KV binding.
 */
import { env } from "cloudflare:test";
import { beforeAll, describe, expect, it } from "vitest";
import { BRAND } from "../config/brand";
import worker from "../src/index";

describe("k8-planner Worker zero-telemetry AX endpoints", () => {
  beforeAll(async () => {
    await env.AEO_MD_KV.put(`${BRAND.domain}/llms.txt`, `# ${BRAND.domain}\n\n- [Home](https://${BRAND.domain}/index.md)\n`);
    await env.AEO_MD_KV.put(`${BRAND.domain}/index.md`, `---\nroute: "/"\n---\n# Home\n`);
    await env.AEO_MD_KV.put(`${BRAND.domain}/aeo/index.md`, `---\nroute: "/"\n---\n# Home\n`);
    await env.AEO_MD_KV.put(`${BRAND.domain}/methodology.md`, `---\nroute: "/methodology"\n---\n# Methodology\n`);
    await env.AEO_MD_KV.put(`${BRAND.domain}/privacy.md`, `---\nroute: "/privacy"\n---\n# Privacy\n`);
    await env.AEO_MD_KV.put(`${BRAND.domain}/terms.md`, `---\nroute: "/terms"\n---\n# Terms\n`);
  });

  it("exposes AEO_MD_KV and strictly omits AEO_DB from Worker env", () => {
    expect(env.AEO_MD_KV).toBeDefined();
    expect("AEO_DB" in env).toBe(false);
  });

  it("serves /llms.txt, /*.md, and /aeo/*.md for public routes with AX headers", async () => {
    for (const path of ["/llms.txt", "/index.md", "/aeo/index.md", "/methodology.md", "/privacy.md", "/terms.md"]) {
      const res = await worker.fetch(new Request(`https://${BRAND.domain}${path}`), env);
      expect(res.status, path).toBe(200);
      expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
      expect(res.headers.get("x-robots-tag")).toBe("noindex");
      expect(res.headers.get("x-content-type-options")).toBe("nosniff");
      expect(res.headers.get("vary")).toBe("Accept");
      expect((await res.text()).length).toBeGreaterThan(0);

      const head = await worker.fetch(
        new Request(`https://${BRAND.domain}${path}`, { method: "HEAD" }),
        env,
      );
      expect(head.status, `HEAD ${path}`).toBe(200);
      expect(await head.text()).toBe("");
    }
  });

  it("serves Accept: text/markdown on public routes and appends Link header on public HTML", async () => {
    const mdRes = await worker.fetch(
      new Request(`https://${BRAND.domain}/`, { headers: { Accept: "text/markdown" } }),
      env,
    );
    expect(mdRes.status).toBe(200);
    expect(mdRes.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    expect(await mdRes.text()).toContain("# Home");

    for (const [route, mdPath] of [
      ["/", "/index.md"],
      ["/methodology", "/methodology.md"],
      ["/privacy", "/privacy.md"],
      ["/terms", "/terms.md"],
    ] as const) {
      const htmlRes = await worker.fetch(new Request(`https://${BRAND.domain}${route}`), env);
      expect(htmlRes.status, route).toBe(200);
      expect(htmlRes.headers.get("content-type")).toContain("text/html");
      expect(htmlRes.headers.get("link")).toBe(
        `<https://${BRAND.domain}${mdPath}>; rel="alternate"; type="text/markdown"`,
      );
      expect(htmlRes.headers.get("vary")).toContain("Accept");
    }
  });

  it("never exposes Link headers, Accept: text/markdown, or .md mirrors on saved-plan/private routes", async () => {
    for (const route of ["/plan", "/plan/checklist", "/household", "/account", "/intake"]) {
      const htmlRes = await worker.fetch(new Request(`https://${BRAND.domain}${route}`), env);
      expect(htmlRes.status, route).toBe(200);
      expect(htmlRes.headers.get("link"), `${route} must not emit Link alternate`).toBeNull();

      const negRes = await worker.fetch(
        new Request(`https://${BRAND.domain}${route}`, { headers: { Accept: "text/markdown" } }),
        env,
      );
      expect(negRes.headers.get("content-type"), `${route} must stay text/html`).toContain("text/html");

      const mdRes = await worker.fetch(new Request(`https://${BRAND.domain}${route}.md`), env);
      expect(mdRes.status, `${route}.md must be 404`).toBe(404);
    }
  });

  it("returns HTTP 405 Method Not Allowed on /_aeo/attribution (POST and GET) with zero telemetry", async () => {
    const postRes = await worker.fetch(
      new Request(`https://${BRAND.domain}/_aeo/attribution`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ source: "chatgpt", page_path: "/" }),
      }),
      env,
    );
    expect(postRes.status).toBe(405);
    expect(postRes.headers.get("allow")).toBe("");
    expect(postRes.headers.get("cache-control")).toBe("no-store");

    const getRes = await worker.fetch(
      new Request(`https://${BRAND.domain}/_aeo/attribution`, { method: "GET" }),
      env,
    );
    expect(getRes.status).toBe(405);
    expect(getRes.headers.get("allow")).toBe("");
  });
});
