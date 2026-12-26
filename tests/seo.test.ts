import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ALL_INDEXABLE_ROUTES,
  buildCanonicalUrl,
  buildJsonLd,
  buildRobotsTxt,
  buildSitemapXml,
  matchRoute,
  normalizePath,
  NOT_FOUND_ROUTE,
  TOOL_ROUTES,
} from "../src/seoData.ts";

describe("route matching & normalization", () => {
  it("normalizes trailing slashes, leading slashes, query strings, and hashes", () => {
    assert.equal(normalizePath("/"), "/");
    assert.equal(normalizePath(""), "/");
    assert.equal(normalizePath("/tools/cgpa-calculator"), "/tools/cgpa-calculator/");
    assert.equal(normalizePath("/tools/cgpa-calculator/?ref=home#top"), "/tools/cgpa-calculator/");
    assert.equal(normalizePath("about"), "/about/");
  });

  it("matches all required tool routes and static pages with or without trailing slash", () => {
    const expectedPaths = [
      "/",
      "/tools/attendance-calculator/",
      "/tools/cgpa-calculator/",
      "/tools/sgpa-calculator/",
      "/tools/percentage-calculator/",
      "/tools/exam-countdown/",
      "/tools/word-counter/",
      "/about/",
      "/contact/",
      "/privacy-policy/",
    ];

    for (const p of expectedPaths) {
      const matched = matchRoute(p);
      assert.ok(matched, `Expected route to match: ${p}`);
      assert.equal(matched.path, p);

      const withoutSlash = p === "/" ? "/" : p.slice(0, -1);
      const matchedNoSlash = matchRoute(withoutSlash);
      assert.ok(matchedNoSlash, `Expected route to match without trailing slash: ${withoutSlash}`);
      assert.equal(matchedNoSlash.path, p);
    }
  });

  it("returns null for unknown paths so the 404 page renders", () => {
    assert.equal(matchRoute("/does-not-exist/"), null);
    assert.equal(matchRoute("/tools/unknown-calculator/"), null);
    assert.equal(matchRoute("/tools/cgpa-calculator/extra/"), null);
    assert.equal(matchRoute("/404.html"), null);
  });
});

describe("metadata uniqueness & completeness", () => {
  it("has unique titles, descriptions, and paths across all indexable routes and 404", () => {
    const allRoutes = [...ALL_INDEXABLE_ROUTES, NOT_FOUND_ROUTE];
    const titles = new Set(allRoutes.map((r) => r.title));
    const descriptions = new Set(allRoutes.map((r) => r.description));
    const paths = new Set(allRoutes.map((r) => r.path));

    assert.equal(titles.size, allRoutes.length);
    assert.equal(descriptions.size, allRoutes.length);
    assert.equal(paths.size, allRoutes.length);
  });

  it("provides original copy, formula details, FAQs, and valid related links for all 6 tools", () => {
    assert.equal(TOOL_ROUTES.length, 6);
    const toolIds = new Set(TOOL_ROUTES.map((t) => t.id));

    for (const tool of TOOL_ROUTES) {
      assert.ok(tool.h1.trim().length > 0);
      assert.ok(tool.overviewParagraphs.length >= 2);
      assert.ok(tool.formula.expression.trim().length > 0);
      assert.ok(tool.formula.explanation.trim().length > 0);
      assert.ok(tool.formula.example.trim().length > 0);
      assert.ok(tool.faqs.length >= 2);
      assert.ok(tool.related.length >= 2);
      for (const rel of tool.related) {
        assert.ok(toolIds.has(rel), `Invalid related tool id "${rel}" on ${tool.id}`);
        assert.notEqual(rel, tool.id, `Tool "${tool.id}" should not link to itself as related`);
      }
    }
  });
});

describe("canonical URLs, structured data, robots.txt & sitemap.xml", () => {
  const customDomain = "https://studentkit.example/";

  it("builds canonical URLs using the configurable production domain without double slashes", () => {
    assert.equal(buildCanonicalUrl("/", customDomain), "https://studentkit.example/");
    assert.equal(
      buildCanonicalUrl("/tools/cgpa-calculator", customDomain),
      "https://studentkit.example/tools/cgpa-calculator/"
    );
  });

  it("generates accurate structured data without fake ratings or reviews", () => {
    for (const route of ALL_INDEXABLE_ROUTES) {
      const schemas = buildJsonLd(route, customDomain);
      assert.ok(schemas.length > 0);
      const serialized = JSON.stringify(schemas);
      assert.equal(serialized.includes("aggregateRating"), false);
      assert.equal(serialized.includes('"review"'), false);

      if (route.kind === "tool") {
        const faqSchema = schemas.find((s) => s["@type"] === "FAQPage");
        assert.ok(faqSchema, `Expected FAQPage schema on ${route.path}`);
        const entities = faqSchema.mainEntity as { name: string; acceptedAnswer: { text: string } }[];
        assert.equal(entities.length, route.faqs.length);
        entities.forEach((entity, idx) => {
          assert.equal(entity.name, route.faqs[idx].question);
          assert.equal(entity.acceptedAnswer.text, route.faqs[idx].answer);
        });
      }
    }

    assert.deepEqual(buildJsonLd(NOT_FOUND_ROUTE, customDomain), []);
  });

  it("generates valid robots.txt and sitemap.xml excluding 404", () => {
    const robots = buildRobotsTxt(customDomain);
    assert.match(robots, /User-agent:\s*\*/);
    assert.match(robots, /Allow:\s*\//);
    assert.match(robots, /Sitemap:\s*https:\/\/studentkit\.example\/sitemap\.xml/);

    const sitemap = buildSitemapXml(customDomain);
    assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
    assert.equal(sitemap.includes("404.html"), false);
    for (const route of ALL_INDEXABLE_ROUTES) {
      assert.ok(
        sitemap.includes(`<loc>${buildCanonicalUrl(route.path, customDomain)}</loc>`),
        `Missing sitemap entry for ${route.path}`
      );
    }
  });
});
