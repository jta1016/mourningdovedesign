import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 8787);
const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map();

const mimeTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".md", "text/markdown; charset=utf-8"],
  [".svg", "image/svg+xml"],
]);

export function createAppServer() {
  return createServer(async (request, response) => {
    try {
      const requestUrl = new URL(request.url, `http://${request.headers.host || "localhost"}`);

      if (requestUrl.pathname === "/api/instagram-feed") {
        await handleInstagramFeed(requestUrl, response);
        return;
      }

      if (requestUrl.pathname === "/health") {
        sendJson(response, 200, { ok: true, now: new Date().toISOString() });
        return;
      }

      await serveStaticFile(requestUrl.pathname, response);
    } catch (error) {
      sendJson(response, 500, {
        error: "Unexpected server error.",
        details: error instanceof Error ? error.message : String(error),
      });
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  createAppServer().listen(PORT, HOST, () => {
    console.log(`Instagram gallery demo running at http://${HOST}:${PORT}`);
  });
}

async function handleInstagramFeed(requestUrl, response) {
  const username = requestUrl.searchParams.get("username")?.trim().replace(/^@/, "");
  const limit = clampNumber(requestUrl.searchParams.get("limit"), 1, 60, 24);

  if (!username) {
    sendJson(response, 400, { error: "Missing required `username` query parameter." });
    return;
  }

  try {
    const payload = await getInstagramFeed(username, limit);
    sendJson(response, 200, payload, {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=1800",
    });
  } catch (error) {
    sendJson(response, 502, {
      error: "Unable to load the public Instagram feed right now.",
      details: error instanceof Error ? error.message : String(error),
    });
  }
}

export async function getInstagramFeed(username, limit) {
  const cacheKey = `${username}:${limit}`;
  const cachedEntry = cache.get(cacheKey);
  const now = Date.now();

  if (cachedEntry && cachedEntry.expiresAt > now) {
    return cachedEntry.value;
  }

  try {
    const instagramResponse = await fetch(
      `https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
      {
        headers: {
          Accept: "application/json",
          "Accept-Language": "en-US,en;q=0.9",
          Referer: `https://www.instagram.com/${username}/`,
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36",
          "X-ASBD-ID": "129477",
          "X-IG-App-ID": "936619743392459",
        },
      },
    );

    const rawText = await instagramResponse.text();

    if (!instagramResponse.ok) {
      throw new Error(
        `Instagram responded with ${instagramResponse.status}. ${rawText.slice(0, 160)}`.trim(),
      );
    }

    const profilePayload = JSON.parse(rawText);
    const user = profilePayload?.data?.user;

    if (!user) {
      throw new Error("Instagram did not return a public user payload.");
    }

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
      value: result,
    });

    return result;
  } catch (error) {
    if (cachedEntry) {
      return {
        ...cachedEntry.value,
        stale: true,
      };
    }

    throw error;
  }
}

function normalizeFeedItems(edges) {
  const items = [];

  for (const edge of edges) {
    const node = edge?.node;

    if (!node) {
      continue;
    }

    if (node.__typename === "GraphSidecar" && node.edge_sidecar_to_children?.edges?.length) {
      for (const childEdge of node.edge_sidecar_to_children.edges) {
        const childNode = childEdge?.node;

        if (!childNode || childNode.is_video) {
          continue;
        }

        items.push(formatMediaItem(childNode, node));
      }

      continue;
    }

    if (node.is_video) {
      continue;
    }

    items.push(formatMediaItem(node, node));
  }

  return items;
}

function formatMediaItem(node, parentNode) {
  const caption =
    parentNode?.edge_media_to_caption?.edges?.[0]?.node?.text ||
    node?.edge_media_to_caption?.edges?.[0]?.node?.text ||
    "";
  const shortcode = parentNode?.shortcode || node?.shortcode || "";
  const postedAtTimestamp = parentNode?.taken_at_timestamp || node?.taken_at_timestamp || null;

  return {
    alt: node.accessibility_caption || parentNode.accessibility_caption || caption || "",
    caption,
    height: Number(node.dimensions?.height || parentNode.dimensions?.height || 1),
    id: String(node.id || parentNode.id || crypto.randomUUID()),
    imageUrl: node.display_url || parentNode.display_url || "",
    permalink: shortcode ? `https://www.instagram.com/p/${shortcode}/` : "",
    postedAt: postedAtTimestamp ? new Date(postedAtTimestamp * 1000).toISOString() : null,
    shortcode,
    thumbnailUrl: node.thumbnail_src || parentNode.thumbnail_src || node.display_url || "",
    width: Number(node.dimensions?.width || parentNode.dimensions?.width || 1),
  };
}

async function serveStaticFile(urlPathname, response) {
  const relativePath = urlPathname === "/" ? "/index.html" : urlPathname;
  const absolutePath = path.resolve(__dirname, `.${relativePath}`);
  const rootPrefix = __dirname.endsWith(path.sep) ? __dirname : `${__dirname}${path.sep}`;

  if (absolutePath !== __dirname && !absolutePath.startsWith(rootPrefix)) {
    sendText(response, 403, "Forbidden");
    return;
  }

  try {
    const fileStats = await stat(absolutePath);

    if (!fileStats.isFile()) {
      sendText(response, 404, "Not found");
      return;
    }

    const fileContents = await readFile(absolutePath);
    const extension = path.extname(absolutePath);
    response.writeHead(200, {
      "Cache-Control": "no-cache",
      "Content-Type": mimeTypes.get(extension) || "application/octet-stream",
    });
    response.end(fileContents);
  } catch {
    sendText(response, 404, "Not found");
  }
}

function sendJson(response, statusCode, payload, extraHeaders = {}) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
  response.end(JSON.stringify(payload, null, 2));
}

function sendText(response, statusCode, message) {
  response.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
  });
  response.end(message);
}

function clampNumber(value, min, max, fallbackValue) {
  const parsed = Number.parseInt(value || "", 10);

  if (Number.isNaN(parsed)) {
    return fallbackValue;
  }

  return Math.max(min, Math.min(max, parsed));
}
