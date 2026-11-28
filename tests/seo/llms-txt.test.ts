import test from "node:test";
import assert from "node:assert/strict";
import { buildLlmsTxt } from "../../lib/seo/llms-txt.ts";
import { PUBLIC_ROUTES, ROBOTS_DISALLOW } from "../../lib/seo/routes.ts";
import { CONTACT_EMAIL, SOCIAL_PROFILES } from "../../lib/seo/site.ts";

const BASE = "https://awstulas.org";

function links(t: string): string[] {
  return [...t.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
}

test("llms.txt follows the llmstxt.org layout: H1, blockquote, then H2 sections", () => {
  const t = buildLlmsTxt(BASE);
  assert.ok(t.startsWith("# AWS Student Builder Group at Tulas University\n\n> "));
  assert.equal(t.match(/^# /gm)?.length, 1, "exactly one H1");
  assert.ok(t.indexOf("\n> ") < t.indexOf("\n## "), "blockquote comes before the first H2");
  for (const h of ["About the group", "Events and learning", "Get involved", "Certificates", "Contact and profiles"]) {
    assert.ok(t.includes(`\n## ${h}\n`), h);
  }
  assert.ok(t.includes("\n## Optional\n"));
  assert.ok(t.lastIndexOf("\n## ") === t.indexOf("\n## Optional\n"), "Optional is the last section");
  assert.ok(t.endsWith("\n"));
});

test("every link-list line uses the '- [title](url): note' form", () => {
  const t = buildLlmsTxt(BASE);
  const listLines = t.split("\n").filter((l) => l.startsWith("- ["));
  assert.ok(listLines.length >= 15);
  for (const l of listLines) assert.match(l, /^- \[[^\]]+\]\([^)]+\): \S/);
});

test("site links are absolute on the base host and cover every public route", () => {
  const t = buildLlmsTxt(BASE);
  const all = links(t);
  const site = all.filter((l) => l.startsWith("http") && new URL(l).host === new URL(BASE).host);
  for (const l of site) assert.ok(l === BASE || l.startsWith(`${BASE}/`), l);
  for (const path of PUBLIC_ROUTES) {
    const url = path === "/" ? BASE : `${BASE}${path}`;
    assert.ok(all.includes(url), `missing ${path}`);
  }
  assert.ok(all.includes(`${BASE}/sitemap.xml`));
});

test("external links are https or mailto, and include contact and profiles", () => {
  const all = links(buildLlmsTxt(BASE));
  for (const l of all) assert.ok(l.startsWith("https://") || l.startsWith("mailto:"), l);
  assert.ok(all.includes(`mailto:${CONTACT_EMAIL}`));
  for (const p of SOCIAL_PROFILES) assert.ok(all.includes(p), p);
});

test("private areas are never linked", () => {
  const all = links(buildLlmsTxt(BASE));
  for (const l of all.filter((x) => x.startsWith(BASE))) {
    const path = new URL(l).pathname;
    for (const d of ROBOTS_DISALLOW) assert.ok(!path.startsWith(d), l);
  }
});

test("uses the provided base URL", () => {
  const t = buildLlmsTxt("https://example.test");
  assert.ok(t.includes("](https://example.test/about)"));
  assert.ok(!t.includes("awstulas.org"));
});

test("llms.txt carries no digits-based statistics claims", () => {
  assert.ok(!/\d+\s*\+/.test(buildLlmsTxt(BASE)));
  assert.ok(!/1st AWS/i.test(buildLlmsTxt(BASE)));
});
