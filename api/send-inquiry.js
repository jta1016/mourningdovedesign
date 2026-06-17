const TO_ADDRESS = "mourningdovedesigncj@gmail.com";
const FROM_ADDRESS = "Mourning Dove Design <noreply@mourningdovedesign.com>";
const RESEND_API = "https://api.resend.com/emails";

const ALLOWED_BUDGETS = [
  "Under $500",
  "$500 – $1,000",
  "$1,000 – $2,500",
  "$2,500 – $5,000",
  "$5,000 – $10,000",
  "$10,000+",
  "",
];

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\n/g, "<br>");
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed." });
    return;
  }

  const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
  if (!RESEND_API_KEY) {
    res.status(503).json({ error: "Email is not configured yet." });
    return;
  }

  const { name, email, date, location, budget, subject, message } = req.body || {};

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    res.status(400).json({ error: "Name is required." });
    return;
  }
  if (!email || typeof email !== "string" || !email.includes("@")) {
    res.status(400).json({ error: "A valid email address is required." });
    return;
  }
  if (!message || typeof message !== "string" || message.trim().length === 0) {
    res.status(400).json({ error: "Message is required." });
    return;
  }
  if (budget && !ALLOWED_BUDGETS.includes(budget)) {
    res.status(400).json({ error: "Invalid budget selection." });
    return;
  }

  const safeName = name.trim().slice(0, 200);
  const safeEmail = email.trim().slice(0, 200);
  const safeDate = (date || "").slice(0, 20).replace(/[^0-9\-]/g, "");
  const safeLocation = (location || "").trim().slice(0, 300);
  const safeBudget = (budget || "").slice(0, 50);
  const safeSubject = (subject || "").trim().slice(0, 300);
  const safeMessage = message.trim().slice(0, 5000);

  const emailSubject = safeSubject
    ? `Inquiry: ${safeSubject} — ${safeName}`
    : `New Inquiry from ${safeName}`;

  const html = `
<table style="font-family:Georgia,serif;font-size:16px;color:#242f3a;max-width:600px;width:100%;border-collapse:collapse;">
  <tr><td style="padding:32px 32px 8px;background:#f2f6f9;border-bottom:2px solid #cad6df;">
    <p style="margin:0;font-size:22px;font-style:italic;color:#607489;">New Inquiry — Mourning Dove Design</p>
  </td></tr>
  <tr><td style="padding:24px 32px;">
    <table style="width:100%;border-collapse:collapse;font-size:15px;">
      <tr><td style="padding:6px 0;color:#5e6a77;width:140px;vertical-align:top;">Name</td><td style="padding:6px 0;">${esc(safeName)}</td></tr>
      <tr><td style="padding:6px 0;color:#5e6a77;vertical-align:top;">Email</td><td style="padding:6px 0;"><a href="mailto:${esc(safeEmail)}" style="color:#607489;">${esc(safeEmail)}</a></td></tr>
      ${safeDate ? `<tr><td style="padding:6px 0;color:#5e6a77;vertical-align:top;">Event Date</td><td style="padding:6px 0;">${esc(safeDate)}</td></tr>` : ""}
      ${safeLocation ? `<tr><td style="padding:6px 0;color:#5e6a77;vertical-align:top;">Location</td><td style="padding:6px 0;">${esc(safeLocation)}</td></tr>` : ""}
      ${safeBudget ? `<tr><td style="padding:6px 0;color:#5e6a77;vertical-align:top;">Budget</td><td style="padding:6px 0;">${esc(safeBudget)}</td></tr>` : ""}
      ${safeSubject ? `<tr><td style="padding:6px 0;color:#5e6a77;vertical-align:top;">Subject</td><td style="padding:6px 0;">${esc(safeSubject)}</td></tr>` : ""}
    </table>
    <hr style="border:none;border-top:1px solid #cad6df;margin:16px 0;" />
    <p style="margin:0 0 8px;color:#5e6a77;font-size:13px;text-transform:uppercase;letter-spacing:0.1em;">Message</p>
    <p style="margin:0;line-height:1.7;">${esc(safeMessage)}</p>
  </td></tr>
  <tr><td style="padding:16px 32px;background:#f2f6f9;font-size:13px;color:#5e6a77;">
    Sent via mourningdovedesign.com/contact
  </td></tr>
</table>`;

  try {
    const resp = await fetch(RESEND_API, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_ADDRESS,
        to: [TO_ADDRESS],
        reply_to: safeEmail,
        subject: emailSubject,
        html,
      }),
    });

    if (!resp.ok) {
      const detail = await resp.text();
      console.error("Resend error:", resp.status, detail);
      res.status(502).json({ error: "Could not send your inquiry right now. Please try again." });
      return;
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
