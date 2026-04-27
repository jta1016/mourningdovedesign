// Vercel serverless function — mirrors the logic in server.mjs
// Deploy to Vercel and set endpoint="/api/instagram-feed" on the <instagram-gallery> element.

const CACHE_TTL_MS = 30 * 60 * 1000;
const STALE_IF_ERROR_MS = 24 * 60 * 60 * 1000;

function proxyUrl(rawUrl) {
  if (!rawUrl) return "";
  return `/api/image-proxy?url=${encodeURIComponent(rawUrl)}`;
}
const cache = new Map();

export default async function handler(req, res) {
  // CORS — allow the gallery widget to call this from any origin
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") { res.status(204).end(); return; }

  const username = (req.query.username || "").trim().replace(/^@/, "");
  const limit = clampNumber(req.query.limit, 1, 60, 24);

  if (!username) {
    res.status(400).json({ error: "Missing required `username` query parameter." });
    return;
  }

  try {
    const payload = await getInstagramFeed(username, limit);
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=1800, stale-while-revalidate=86400");
    res.status(200).json(payload);
  } catch (err) {
    res.status(502).json({
      error: "Unable to load the public Instagram feed right now.",
      details: err instanceof Error ? err.message : String(err),
    });
  }
}

async function getInstagramFeed(username, limit) {
  const cacheKey = `${username}:${limit}`;
  const cached = cache.get(cacheKey);
  const now = Date.now();
  const hasFreshCache = cached && cached.expiresAt > now;
  const hasStaleFallback = cached && cached.staleExpiresAt > now;

  if (hasFreshCache) return cached.value;

  try {
    const igRes = await fetch(
      `https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
      {
        headers: {
          Accept: "application/json",
          "Accept-Language": "en-US,en;q=0.9",
          Referer: `https://www.instagram.com/${username}/`,
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36",
          "X-ASBD-ID": "129477",
          "X-IG-App-ID": "936619743392459",
        },
      }
    );

    const rawText = await igRes.text();
    if (!igRes.ok) throw new Error(`Instagram responded with ${igRes.status}. ${rawText.slice(0, 160)}`);

    const profilePayload = JSON.parse(rawText);
    const user = profilePayload?.data?.user;
    if (!user) throw new Error("Instagram did not return a public user payload.");

    const items = normalizeFeedItems(user.edge_owner_to_timeline_media?.edges || []).slice(0, limit);
    const result = {
      fetchedAt: new Date().toISOString(),
      profile: {
        avatarUrl: user.profile_pic_url_hd || user.profile_pic_url || "",
        bio: user.biography || "",
        followerCount: user.edge_followed_by?.count || 0,
        fullName: user.full_name || user.username,
        postCount: user.edge_owner_to_timeline_media?.count || items.length,
        url: `https://www.instagram.com/${user.username}/`,
        username: user.username,
      },
      stale: false,
      items,
    };

    cache.set(cacheKey, {
      expiresAt: now + CACHE_TTL_MS,
      staleExpiresAt: now + STALE_IF_ERROR_MS,
      value: result,
    });
    return result;
  } catch (err) {
    if (hasStaleFallback) {
      return {
        ...cached.value,
        stale: true,
      };
    }

    throw err;
  }
}

function normalizeFeedItems(edges) {
  const items = [];
  for (const edge of edges) {
    const node = edge?.node;
    if (!node) continue;
    if (node.__typename === "GraphSidecar" && node.edge_sidecar_to_children?.edges?.length) {
      const firstPhoto = node.edge_sidecar_to_children.edges.find(
        (e) => e?.node && !e.node.is_video
      );
      if (firstPhoto) items.push(formatMediaItem(firstPhoto.node, node));
      continue;
    }
    if (node.is_video) continue;
    items.push(formatMediaItem(node, node));
  }
  return items;
}

function formatMediaItem(node, parentNode) {
  const caption = parentNode?.edge_media_to_caption?.edges?.[0]?.node?.text || node?.edge_media_to_caption?.edges?.[0]?.node?.text || "";
  const shortcode = parentNode?.shortcode || node?.shortcode || "";
  const postedAt = parentNode?.taken_at_timestamp || node?.taken_at_timestamp || null;
  return {
    alt: node.accessibility_caption || parentNode.accessibility_caption || caption || "",
    caption,
    height: Number(node.dimensions?.height || parentNode.dimensions?.height || 1),
    id: String(node.id || parentNode.id || crypto.randomUUID()),
    imageUrl: proxyUrl(node.display_url || parentNode.display_url || ""),
    permalink: shortcode ? `https://www.instagram.com/p/${shortcode}/` : "",
    postedAt: postedAt ? new Date(postedAt * 1000).toISOString() : null,
    shortcode,
    thumbnailUrl: proxyUrl(node.thumbnail_src || parentNode.thumbnail_src || node.display_url || ""),
    width: Number(node.dimensions?.width || parentNode.dimensions?.width || 1),
  };
}

function clampNumber(value, min, max, fallback) {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isNaN(parsed) ? fallback : Math.max(min, Math.min(max, parsed));
}
