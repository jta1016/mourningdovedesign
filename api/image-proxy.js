// Proxies Instagram CDN images server-side to bypass cross-origin blocks.

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") { res.status(204).end(); return; }

  const url = (req.query.url || "").trim();

  if (!url) {
    res.status(400).end("Missing url parameter.");
    return;
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    res.status(400).end("Invalid url parameter.");
    return;
  }

  const allowed = ["instagram.com", "cdninstagram.com", "fbcdn.net"];
  const isAllowed = allowed.some(
    (host) => parsed.hostname === host || parsed.hostname.endsWith("." + host)
  );

  if (!isAllowed) {
    res.status(403).end("URL host not permitted.");
    return;
  }

  try {
    const upstream = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36",
        Referer: "https://www.instagram.com/",
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
      },
    });

    if (!upstream.ok) {
      res.status(upstream.status).end("Upstream error.");
      return;
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");

    const buffer = Buffer.from(await upstream.arrayBuffer());
    res.status(200).end(buffer);
  } catch (err) {
    res.status(502).end("Failed to fetch image.");
  }
}
