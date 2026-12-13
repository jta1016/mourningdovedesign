import { head } from "@vercel/blob";
import { buildFallbackPayload } from "./_gallery-fallback.js";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  const username = (req.query.username || "").trim().replace(/^@/, "");
  const limit = clampNumber(req.query.limit, 1, 60, 24);

  if (!username) {
    res.status(400).json({ error: "Missing required `username` query parameter." });
    return;
  }

  try {
    const blob = await head(`instagram-feed/${username}.json`);
    const response = await fetch(blob.url, { cache: "no-store" });
    if (!response.ok) throw new Error(`Blob fetch failed: ${response.status}`);

    const payload = await response.json();
    const items = Array.isArray(payload.items)
      ? payload.items.filter((item) => item && (item.thumbnailUrl || item.imageUrl)).slice(0, limit)
      : [];
    if (!items.length) throw new Error("Stored feed has no usable posts.");

    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=43200, stale-while-revalidate=604800");
    res.status(200).json({ ...payload, items, lastRefresh: await readStatus(username) });
  } catch (error) {
    console.error("[instagram-feed]", { username, error: error instanceof Error ? error.message : String(error) });

    const fallback = buildFallbackPayload(username);
    if (fallback) {
      res.setHeader("Cache-Control", "public, max-age=0, s-maxage=1800, stale-while-revalidate=86400");
      res.status(200).json({ ...fallback, lastRefresh: await readStatus(username) });
      return;
    }

    res.status(502).json({ error: "The gallery is temporarily unavailable right now. Please check back shortly." });
  }
}

async function readStatus(username) {
  try {
    const blob = await head(`instagram-feed/${username}-status.json`);
    const response = await fetch(blob.url, { cache: "no-store" });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

function clampNumber(value, min, max, fallback) {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isNaN(parsed) ? fallback : Math.max(min, Math.min(max, parsed));
}
