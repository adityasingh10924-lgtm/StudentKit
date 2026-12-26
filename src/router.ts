import { useEffect, useState } from "react";

const NAVIGATE_EVENT = "studentkit:navigate";

export function navigate(to: string, options?: { replace?: boolean }) {
  if (typeof window === "undefined") return;

  const targetUrl = new URL(to, window.location.origin);
  const nextLocation = `${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`;
  const currentLocation = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (options?.replace) {
    window.history.replaceState(null, "", nextLocation);
  } else if (nextLocation !== currentLocation) {
    window.history.pushState(null, "", nextLocation);
  }

  window.dispatchEvent(new Event(NAVIGATE_EVENT));

  if (targetUrl.hash) {
    const id = targetUrl.hash.slice(1);
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    });
  } else {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

export function useCurrentPath(): string {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : "/"
  );

  useEffect(() => {
    const update = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", update);
    window.addEventListener(NAVIGATE_EVENT, update);
    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener(NAVIGATE_EVENT, update);
    };
  }, []);

  return pathname;
}
