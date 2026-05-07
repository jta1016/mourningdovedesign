// Proxies Instagram CDN videos server-side to bypass cross-origin blocks.
// Forwards Range headers so the browser can seek without re-downloading.

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  const rawUrl = (req.query.url || "").trim();

  if (!rawUrl) {
    res.status(400).end("Missing url parameter.");
    return;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    res.status(400).end("Invalid url parameter.");
    return;
  }

  if (!isAllowedHost(parsedUrl)) {
    res.status(403).end("URL host not permitted.");
    return;
  }

  const upstreamHeaders = {
    Referer: "https://www.instagram.com/",
    "User-Agent":
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36",
    "Accept-Encoding": "identity",
  };

  if (req.headers.range) {
    upstreamHeaders.Range = req.headers.range;
  }

  try {
    const upstream = await fetch(rawUrl, { headers: upstreamHeaders });

    if (!upstream.ok && upstream.status !== 206) {
      res.status(upstream.status).end("Upstream error.");
      return;
    }

    const contentType = upstream.headers.get("content-type") || "video/mp4";
    const contentLength = upstream.headers.get("content-length");
    const contentRange = upstream.headers.get("content-range");
    const acceptRanges = upstream.headers.get("accept-ranges") || "bytes";

    res.setHeader("Cache-Control", "public, max-age=3600");
    res.setHeader("Content-Type", contentType);
    res.setHeader("Accept-Ranges", acceptRanges);
    if (contentLength) res.setHeader("Content-Length", contentLength);
    if (contentRange) res.setHeader("Content-Range", contentRange);

    res.status(upstream.status);

    const reader = upstream.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        res.end();
        return;
      }
      const ok = res.write(Buffer.from(value));
      if (!ok) {
        await new Promise((resolve) => res.once("drain", resolve));
      }
    }
  } catch {
    if (!res.headersSent) {
      res.status(502).end("Failed to fetch video.");
    }
  }
}

function isAllowedHost(url) {
  const allowedHosts = ["instagram.com", "cdninstagram.com", "fbcdn.net"];
  return allowedHosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
}
