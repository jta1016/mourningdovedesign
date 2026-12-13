import { put } from "@vercel/blob";

const APIFY_TOKEN = process.env.APIFY_TOKEN || "";
const APIFY_ACTOR = "apify~instagram-scraper";
const CRON_SECRET = process.env.CRON_SECRET || "";

export default async function handler(req, res) {
  const authHeader = req.headers.authorization || "";
  if (!CRON_SECRET || authHeader !== `Bearer ${CRON_SECRET}`) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const username = (req.query.username || "").trim().replace(/^@/, "");
  const limit = clampNumber(req.query.limit, 1, 60, 24);

  if (!username) {
    res.status(400).json({ error: "Missing required `username` query parameter." });
    return;
  }

  try {
    const items = await fetchViaApify(username, limit);

    const payload = {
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

    await put(`instagram-feed/${username}.json`, JSON.stringify(payload), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });

    await writeStatus(username, { ok: true, count: items.length });
    res.status(200).json({ ok: true, fetchedAt: payload.fetchedAt, count: items.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[refresh-instagram]", { username, error: message });
    await writeStatus(username, { ok: false, error: message }).catch(() => {});
    res.status(502).json({ error: "Refresh failed." });
  }
}

// Last refresh outcome, surfaced by /api/instagram-feed as `lastRefresh` so a
// failed run can be diagnosed without runtime logs (Hobby keeps only 1 hour).
async function writeStatus(username, status) {
  await put(
    `instagram-feed/${username}-status.json`,
    JSON.stringify({ attemptedAt: new Date().toISOString(), ...status }),
    { access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" }
  );
}

// Instagram blocks Apify's default datacenter proxies (BlockedError since
// 2026-12-05); residential proxies get through.
async function runActor(input, timeoutSecs) {
  const response = await fetch(
    `https://api.apify.com/v2/acts/${APIFY_ACTOR}/run-sync-get-dataset-items?token=${APIFY_TOKEN}&timeout=${timeoutSecs}&memory=1024`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ proxy: { useApifyProxy: true, apifyProxyGroups: ["RESIDENTIAL"] }, ...input }),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Apify error ${response.status}: ${text.slice(0, 300)}`);
  }

  const raw = await response.json();
  if (!Array.isArray(raw)) throw new Error("Apify returned unexpected format.");
  return raw;
}

function describeRows(raw) {
  const errorRow = raw.find((row) => row && row.error);
  if (errorRow) return `${errorRow.error}${errorRow.errorDescription ? ` (${errorRow.errorDescription})` : ""}`;
  const blockedRow = raw.find((row) => row && Array.isArray(row.requestErrorMessages) && row.requestErrorMessages.length);
  if (blockedRow) return String(blockedRow.requestErrorMessages[0]).split("\n")[0];
  return raw.length ? `${raw.length} rows without media` : "no rows";
}

function toItems(rows) {
  // Apify reports problems (quota hit, private or empty profile, blocked
  // request) as rows with an `error` field and no media; normalizeItem drops
  // those and anything else without an image.
  return rows
    .map(normalizeItem)
    .filter(Boolean)
    .sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt));
}

async function fetchViaApify(username, limit) {
  if (!APIFY_TOKEN) throw new Error("APIFY_TOKEN is not set.");

  const startedAt = Date.now();
  const directUrls = [`https://www.instagram.com/${username}/`];

  const postRows = await runActor({ directUrls, resultsType: "posts", resultsLimit: limit }, 45);
  const items = toItems(postRows);
  if (items.length) return items;
  const postsReason = describeRows(postRows);

  // Second try: profile details, whose latestPosts include videos. Only if
  // there is time left inside the function's 60 s limit.
  const remaining = Math.floor(55 - (Date.now() - startedAt) / 1000);
  if (remaining < 10) throw new Error(`Apify posts run returned nothing usable: ${postsReason}`);

  const detailRows = await runActor({ directUrls, resultsType: "details", resultsLimit: 1 }, remaining);
  const latest = detailRows.flatMap((row) => (row && Array.isArray(row.latestPosts) ? row.latestPosts : []));
  const detailItems = toItems(latest).slice(0, limit);
  if (detailItems.length) return detailItems;

  throw new Error(`Apify returned nothing usable. posts: ${postsReason}; details: ${describeRows(detailRows)}`);
}

function proxyUrl(rawUrl) {
  if (!rawUrl) return "";
  return `/api/image-proxy?url=${encodeURIComponent(rawUrl)}`;
}

function videoProxyUrl(rawUrl) {
  if (!rawUrl) return "";
  return `/api/video-proxy?url=${encodeURIComponent(rawUrl)}`;
}

function normalizeItem(item) {
  if (!item || item.error) return null;
  const imageUrl = item.displayUrl || (item.images && item.images[0]) || "";
  if (!imageUrl) return null;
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
