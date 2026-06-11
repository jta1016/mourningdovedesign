import crypto from "node:crypto";

const REPO = "jta1016/mourningdovedesign";
const FILE_PATH = "site/content.json";
const BRANCH = "main";
const MAX_VALUE_LENGTH = 3000;

const GITHUB_TOKEN = process.env.CONTENT_GITHUB_TOKEN || "";
const EDIT_PASSWORD = process.env.EDIT_PASSWORD || "";

function passwordMatches(given) {
  if (!EDIT_PASSWORD || typeof given !== "string") return false;
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(EDIT_PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

async function fetchCurrentFile() {
  const url = `https://api.github.com/repos/${REPO}/contents/${FILE_PATH}?ref=${BRANCH}`;
  const resp = await fetch(url, {
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "mourningdovedesign-edit-page",
    },
  });
  if (!resp.ok) throw new Error(`GitHub read failed (${resp.status})`);
  const data = await resp.json();
  const content = JSON.parse(Buffer.from(data.content, "base64").toString("utf8"));
  return { content, sha: data.sha };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (!GITHUB_TOKEN || !EDIT_PASSWORD) {
    res.status(503).json({ error: "The edit page is not set up yet. CONTENT_GITHUB_TOKEN and EDIT_PASSWORD must be configured in Vercel." });
    return;
  }

  try {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Method not allowed." });
      return;
    }

    const body = req.body || {};
    if (!passwordMatches(body.password)) {
      res.status(401).json({ error: "That password doesn't look right." });
      return;
    }

    // Unlock step: password is good, hand back the current text to edit.
    if (body.verify) {
      const { content } = await fetchCurrentFile();
      res.status(200).json({ ok: true, content });
      return;
    }

    const updates = body.content;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      res.status(400).json({ error: "Missing text content to save." });
      return;
    }

    const { content: current, sha } = await fetchCurrentFile();

    // Only known fields, only plain strings, with a sane length cap.
    const merged = { ...current };
    for (const [key, value] of Object.entries(updates)) {
      if (!(key in current)) continue;
      if (typeof value !== "string") continue;
      merged[key] = value.slice(0, MAX_VALUE_LENGTH);
    }

    if (JSON.stringify(merged) === JSON.stringify(current)) {
      res.status(200).json({ ok: true, message: "Nothing changed." });
      return;
    }

    const putResp = await fetch(`https://api.github.com/repos/${REPO}/contents/${FILE_PATH}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "mourningdovedesign-edit-page",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: "Update website text via /edit page",
        content: Buffer.from(JSON.stringify(merged, null, 2) + "\n", "utf8").toString("base64"),
        sha,
        branch: BRANCH,
      }),
    });

    if (!putResp.ok) {
      const detail = await putResp.text();
      console.error("GitHub write failed:", putResp.status, detail);
      res.status(502).json({ error: "Couldn't save right now. Please try again in a minute." });
      return;
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
