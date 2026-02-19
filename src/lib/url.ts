const TRACKING_EXACT_PARAMS = new Set([
  "gclid",
  "fbclid",
  "dclid",
  "mc_cid",
  "mc_eid",
  "mkt_tok",
  "igshid",
  "si",
  "spm",
  "wt_mc",
  "xtor",
  "ga_source",
  "ga_medium",
  "ga_campaign",
  "ga_term",
  "ga_content",
]);

export function normalizeUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) {
    return null;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (!isHttpProtocol(url.protocol)) {
    return null;
  }

  url.protocol = url.protocol.toLowerCase();
  url.hostname = url.hostname.toLowerCase();

  if ((url.protocol === "http:" && url.port === "80") ||
      (url.protocol === "https:" && url.port === "443")) {
    url.port = "";
  }

  url.hash = "";
  url.pathname = normalizePathname(url.pathname);

  const nextSearch = new URLSearchParams();
  Array.from(url.searchParams.entries())
    .filter(([key]) => !isTrackingParam(key))
    .sort(([aKey, aValue], [bKey, bValue]) => {
      if (aKey === bKey) {
        return aValue.localeCompare(bValue);
      }
      return aKey.localeCompare(bKey);
    })
    .forEach(([key, value]) => {
      nextSearch.append(key, value);
    });

  url.search = nextSearch.toString();

  return url.toString();
}

export function normalizeUrlOrFallback(
  rawUrl: string | null | undefined,
  fallback: string | null = null,
): string | null {
  return normalizeUrl(rawUrl) ?? fallback;
}

function normalizePathname(pathname: string): string {
  const collapsed = pathname.replace(/\/\/{2,}/g, "/");
  if (collapsed === "/") {
    return collapsed;
  }

  return collapsed.replace(/\/+$/g, "") || "/";
}

function isTrackingParam(key: string): boolean {
  const normalized = key.toLowerCase();
  if (normalized.startsWith("utm_")) {
    return true;
  }

  return TRACKING_EXACT_PARAMS.has(normalized);
}

function isHttpProtocol(protocol: string): boolean {
  return protocol === "http:" || protocol === "https:";
}
