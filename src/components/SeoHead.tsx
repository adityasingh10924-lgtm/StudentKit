import { useEffect } from "react";
import {
  buildCanonicalUrl,
  buildJsonLd,
  SITE_NAME,
  type RouteMeta,
} from "../seoData.ts";

function setMetaTag(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    document.head.appendChild(el);
  }
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value);
  }
}

export function SeoHead({ route }: { route: RouteMeta }) {
  useEffect(() => {
    const siteUrl = import.meta.env.VITE_SITE_URL;
    document.title = route.title;

    setMetaTag('meta[name="description"]', {
      name: "description",
      content: route.description,
    });

    setMetaTag('meta[name="robots"]', {
      name: "robots",
      content: route.kind === "not-found" ? "noindex, follow" : "index, follow",
    });

    setMetaTag('meta[property="og:type"]', {
      property: "og:type",
      content: "website",
    });
    setMetaTag('meta[property="og:site_name"]', {
      property: "og:site_name",
      content: SITE_NAME,
    });
    setMetaTag('meta[property="og:title"]', {
      property: "og:title",
      content: route.title,
    });
    setMetaTag('meta[property="og:description"]', {
      property: "og:description",
      content: route.description,
    });
    setMetaTag('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: "summary",
    });
    setMetaTag('meta[name="twitter:title"]', {
      name: "twitter:title",
      content: route.title,
    });
    setMetaTag('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: route.description,
    });

    const existingCanonical = document.head.querySelector('link[rel="canonical"]');
    const existingOgUrl = document.head.querySelector('meta[property="og:url"]');

    if (route.kind === "not-found") {
      existingCanonical?.remove();
      existingOgUrl?.remove();
    } else {
      const canonical = buildCanonicalUrl(route.path, siteUrl);
      let linkEl = existingCanonical as HTMLLinkElement | null;
      if (!linkEl) {
        linkEl = document.createElement("link");
        linkEl.setAttribute("rel", "canonical");
        document.head.appendChild(linkEl);
      }
      linkEl.setAttribute("href", canonical);
      setMetaTag('meta[property="og:url"]', {
        property: "og:url",
        content: canonical,
      });
    }

    document.head
      .querySelectorAll('script[type="application/ld+json"][data-studentkit-seo="true"]')
      .forEach((node) => node.remove());

    const schemas = buildJsonLd(route, siteUrl);
    for (const schema of schemas) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-studentkit-seo", "true");
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [route]);

  return null;
}
