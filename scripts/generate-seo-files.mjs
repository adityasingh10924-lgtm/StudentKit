import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ALL_INDEXABLE_ROUTES,
  buildCanonicalUrl,
  buildJsonLd,
  buildRobotsTxt,
  buildSitemapXml,
  normalizeSiteUrl,
  NOT_FOUND_ROUTE,
  SITE_NAME,
  TOOL_ROUTES,
} from "../src/seoData.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const distDir = path.join(projectRoot, "dist");

const siteUrl = normalizeSiteUrl(process.env.SITE_URL || process.env.VITE_SITE_URL);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function serializeJsonLd(data) {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

function buildHeadInjection(route) {
  const isNotFound = route.kind === "not-found";
  const canonical = isNotFound ? null : buildCanonicalUrl(route.path, siteUrl);
  const lines = [];

  if (canonical) {
    lines.push(`    <link rel="canonical" href="${escapeHtml(canonical)}" />`);
  }

  lines.push(`    <meta property="og:type" content="website" />`);
  lines.push(`    <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`);
  lines.push(`    <meta property="og:title" content="${escapeHtml(route.title)}" />`);
  lines.push(`    <meta property="og:description" content="${escapeHtml(route.description)}" />`);
  if (canonical) {
    lines.push(`    <meta property="og:url" content="${escapeHtml(canonical)}" />`);
  }

  lines.push(`    <meta name="twitter:card" content="summary" />`);
  lines.push(`    <meta name="twitter:title" content="${escapeHtml(route.title)}" />`);
  lines.push(`    <meta name="twitter:description" content="${escapeHtml(route.description)}" />`);

  const schemas = buildJsonLd(route, siteUrl);
  for (const schema of schemas) {
    lines.push(
      `    <script type="application/ld+json" data-studentkit-seo="true">${serializeJsonLd(schema)}</script>`
    );
  }

  return lines.join("\n");
}

function buildNoscript(route) {
  const links = TOOL_ROUTES.map(
    (tool) => `<li><a href="${escapeHtml(tool.path)}">${escapeHtml(tool.shortTitle)}</a></li>`
  ).join("");

  const extra =
    route.kind === "tool"
      ? `<p>${escapeHtml(route.overviewParagraphs[0])}</p><p><strong>Formula:</strong> ${escapeHtml(route.formula.expression)}</p>`
      : "";

  return `<noscript><main><h1>${escapeHtml(route.h1)}</h1><p>${escapeHtml(route.description)}</p>${extra}<nav aria-label="StudentKit pages"><ul><li><a href="/">Home</a></li>${links}<li><a href="/about/">About</a></li><li><a href="/contact/">Contact</a></li><li><a href="/privacy-policy/">Privacy Policy</a></li></ul></nav></main></noscript>`;
}

function renderRouteHtml(template, route) {
  const robots = route.kind === "not-found" ? "noindex, follow" : "index, follow";
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(route.description)}" />`
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/,
      `<meta name="robots" content="${robots}" />`
    )
    .replace("    <!--SEO_HEAD-->", buildHeadInjection(route))
    .replace("    <!--SEO_NOSCRIPT-->", `    ${buildNoscript(route)}`);
}

async function main() {
  const templatePath = path.join(distDir, "index.html");
  const template = await readFile(templatePath, "utf8");

  for (const route of ALL_INDEXABLE_ROUTES) {
    const html = renderRouteHtml(template, route);
    const outPath =
      route.path === "/"
        ? templatePath
        : path.join(distDir, route.path.replace(/^\/+/, ""), "index.html");
    await mkdir(path.dirname(outPath), { recursive: true });
    await writeFile(outPath, html, "utf8");
  }

  const notFoundHtml = renderRouteHtml(template, NOT_FOUND_ROUTE);
  await writeFile(path.join(distDir, "404.html"), notFoundHtml, "utf8");

  await writeFile(path.join(distDir, "robots.txt"), buildRobotsTxt(siteUrl), "utf8");
  await writeFile(path.join(distDir, "sitemap.xml"), buildSitemapXml(siteUrl), "utf8");

  console.log(
    `Generated SEO files for ${ALL_INDEXABLE_ROUTES.length} routes + 404.html, robots.txt, and sitemap.xml (siteUrl: ${siteUrl})`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
