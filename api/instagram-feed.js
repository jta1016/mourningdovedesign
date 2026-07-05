import { buildFallbackPayload } from "./_gallery-fallback.js";

const CACHE_TTL_MS = 30 * 60 * 1000;
const STALE_IF_ERROR_MS = 24 * 60 * 60 * 1000;
const FALLBACK_RETRY_MS = 10 * 60 * 1000;
const APIFY_TOKEN = process.env.APIFY_TOKEN || "";
const APIFY_ACTOR = "apify~instagram-scraper";
const cache = new Map();

function proxyUrl(rawUrl) {
  if (!rawUrl) return "";
  return `/api/image-proxy?url=${encodeURIComponent(rawUrl)}`;
}

function videoProxyUrl(rawUrl) {
  if (!rawUrl) return "";
  return `/api/video-proxy?url=${encodeURIComponent(rawUrl)}`;
}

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
    const payload = await getInstagramFeed(username, limit);
    // Cache the fallback briefly so the live feed returns soon after Apify
    // recovers; cache real feed data for much longer.
    res.setHeader(
      "Cache-Control",
      payload.source === "fallback"
        ? "public, max-age=0, s-maxage=1800, stale-while-revalidate=86400"
        : "public, max-age=0, s-maxage=43200, stale-while-revalidate=604800"
    );
    res.status(200).json(payload);
  } catch (error) {
    console.error("[instagram-feed]", { username, error: error instanceof Error ? error.message : String(error) });
    res.status(502).json({ error: "The gallery is temporarily unavailable right now. Please check back shortly." });
  }
}

async function getInstagramFeed(username, limit) {
  const cacheKey = `${username}:${limit}`;
  const cached = cache.get(cacheKey);
  const now = Date.now();

  if (cached && cached.expiresAt > now) return cached.value;

  try {
    const items = await fetchViaApify(username, limit);

    const result = {
      fetchedAt: new Date().toISOString(),
      profile: {
        username,
        url: `https://www.instagram.com/${username}/`,
        fullName: items[0]?.ownerFullName || username,
        avatarUrl: "",
        bio: "",
        followerCount: 0,
        postCount: items.length,
      },
      source: "apify",
      stale: false,
      items,
    };

    cache.set(cacheKey, {
      expiresAt: now + CACHE_TTL_MS,
      staleExpiresAt: now + STALE_IF_ERROR_MS,
      value: result,
    });

    return result;
  } catch (error) {
    console.error("[instagram-feed] live fetch failed", {
      username,
      error: error instanceof Error ? error.message : String(error),
    });

    if (cached && cached.staleExpiresAt > now) {
      return { ...cached.value, stale: true };
    }

    const fallback = buildFallbackPayload(username);
    if (!fallback) throw error;

    // Negative-cache so a warm instance doesn't launch a new Apify run on
    // every request while the service is down.
    cache.set(cacheKey, {
      expiresAt: now + FALLBACK_RETRY_MS,
      staleExpiresAt: 0,
      value: fallback,
    });

    return fallback;
  }
}

async function fetchViaApify(username, limit) {
  if (!APIFY_TOKEN) throw new Error("APIFY_TOKEN is not set.");

  const response = await fetch(
    `https://api.apify.com/v2/acts/${APIFY_ACTOR}/run-sync-get-dataset-items?token=${APIFY_TOKEN}&timeout=55&memory=1024`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        directUrls: [`https://www.instagram.com/${username}/`],
        resultsType: "posts",
        resultsLimit: limit,
        proxy: { useApifyProxy: true },
      }),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Apify error ${response.status}: ${text.slice(0, 300)}`);
  }

  const raw = await response.json();
  if (!Array.isArray(raw)) throw new Error("Apify returned unexpected format.");

  return raw.map(normalizeItem).filter(Boolean).sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt));
}

function normalizeItem(item) {
  if (!item) return null;
  const imageUrl = item.displayUrl || (item.images && item.images[0]) || "";
  const thumbnailUrl = item.thumbnailUrl || imageUrl;
  const isVideo = Boolean(item.isVideo || item.type === "Video");

  return {
    alt: item.imageAlt || item.caption || "",
    caption: item.caption || "",
    height: item.dimensionsHeight || 1,
    id: String(item.id || item.shortCode || crypto.randomUUID()),
    imageUrl: proxyUrl(imageUrl),
    isVideo,
    permalink: item.url || (item.shortCode ? `https://www.instagram.com/p/${item.shortCode}/` : ""),
    postedAt: item.timestamp ? new Date(item.timestamp).toISOString() : null,
    shortcode: item.shortCode || "",
    thumbnailUrl: proxyUrl(thumbnailUrl),
    videoUrl: isVideo ? videoProxyUrl(item.videoUrl || "") : "",
    width: item.dimensionsWidth || 1,
  };
}

function clampNumber(value, min, max, fallback) {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isNaN(parsed) ? fallback : Math.max(min, Math.min(max, parsed));
}
