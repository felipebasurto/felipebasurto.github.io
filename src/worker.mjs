const CANONICAL_HOST = "felipebasurto.com";
const ALIAS_HOSTS = new Set([
  "www.felipebasurto.com",
  "felipe.md",
  "www.felipe.md",
]);

function escapeXml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function sanitizeHex(value, fallback) {
  return /^[0-9a-f]{3,6}$/i.test(value ?? "") ? value : fallback;
}

function isLightHex(hex) {
  const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 155;
}

function formatCount(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

function renderFlatSquareBadge(label, value, labelColor, color) {
  const lw = Math.round(label.length * 6.8 + 12);
  const vw = Math.round(value.length * 6.4 + 12);
  const total = lw + vw;
  const labelText = isLightHex(labelColor) ? "#27272a" : "#ffffff";
  const valueText = isLightHex(color) ? "#27272a" : "#ffffff";
  const title = escapeXml(`${label}: ${value}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="20" role="img" aria-label="${title}"><title>${title}</title><g shape-rendering="crispEdges"><rect width="${lw}" height="20" fill="#${labelColor}"/><rect x="${lw}" width="${vw}" height="20" fill="#${color}"/></g><g text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" text-rendering="geometricPrecision" font-size="110"><text x="${Math.round((lw / 2) * 10)}" y="140" transform="scale(.1)" fill="${labelText}">${escapeXml(label)}</text><text x="${Math.round((lw + vw / 2) * 10)}" y="140" transform="scale(.1)" fill="${valueText}">${escapeXml(value)}</text></g></svg>`;
}

async function handlePypiBadge(url) {
  const pkg = url.pathname.slice("/badge/pypi/".length).replace(/\/$/, "");
  if (!/^[a-z0-9._-]+$/i.test(pkg)) {
    return new Response("Not found", { status: 404 });
  }
  const label = url.searchParams.get("label") || "PyPI";
  const labelColor = sanitizeHex(url.searchParams.get("labelColor"), "27272a");
  const color = sanitizeHex(url.searchParams.get("color"), "34446b");
  let value = "n/a";
  try {
    const res = await fetch(`https://pypistats.org/api/packages/${encodeURIComponent(pkg)}/recent`, {
      headers: { "User-Agent": "felipebasurto.com/1.0" },
      cf: { cacheTtl: 21600, cacheEverything: true },
    });
    if (res.ok) {
      const json = await res.json();
      const monthly = json?.data?.last_month;
      if (typeof monthly === "number") value = `${formatCount(monthly)}/month`;
    }
  } catch {
    // Fall back to n/a if upstream is unreachable.
  }
  const svg = renderFlatSquareBadge(label, value, labelColor, color);
  return new Response(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=21600, stale-while-revalidate=86400",
    },
  });
}

function applyResponseHeaders(pathname, response) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  if (response.ok) {
    if (pathname.startsWith("/css/")) {
      headers.set("Cache-Control", "public, max-age=31536000, immutable");
    } else if (pathname.startsWith("/assets/")) {
      headers.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
    } else if (pathname.startsWith("/blog/") && pathname.endsWith(".md")) {
      headers.set("Content-Type", "text/markdown; charset=utf-8");
    }
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = (request.headers.get("host") || url.hostname).split(":")[0].toLowerCase();
    const isEdge = request.headers.has("cf-ray");

    if (
      ALIAS_HOSTS.has(host) ||
      (isEdge && host === CANONICAL_HOST && url.protocol === "http:")
    ) {
      url.protocol = "https:";
      url.hostname = CANONICAL_HOST;
      url.port = "";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname.startsWith("/badge/pypi/")) {
      return handlePypiBadge(url);
    }

    const response = await env.ASSETS.fetch(request);
    return applyResponseHeaders(url.pathname, response);
  },
};
