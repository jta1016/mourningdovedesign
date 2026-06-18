const TO_ADDRESS = "mourningdovedesigncj@gmail.com";
const FROM_ADDRESS = "Mourning Dove Design <noreply@mourningdovedesign.com>";
const RESEND_API = "https://api.resend.com/emails";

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
    res.status(503).json({ error: "Email is not configured." });
    return;
  }

  const { name, message } = req.body || {};

  if (!message || typeof message !== "string" || message.trim().length === 0) {
    res.status(400).json({ error: "Message is required." });
    return;
  }

  const safeName = (name || "").trim().slice(0, 200) || "Anonymous";
  const safeMessage = message.trim().slice(0, 5000);

  const html = `
<table style="font-family:Georgia,serif;font-size:16px;color:#242f3a;max-width:600px;width:100%;border-collapse:collapse;">
  <tr><td style="padding:32px 32px 8px;background:#f2f6f9;border-bottom:2px solid #cad6df;">
    <p style="margin:0 0 4px;font-size:11px;text-transform:uppercase;letter-spacing:0.15em;color:#9d7d7e;font-family:'Nunito Sans',sans-serif;">Testimonial</p>
    <p style="margin:0;font-size:22px;font-style:italic;color:#607489;">New Feedback — Mourning Dove Design</p>
  </td></tr>
  <tr><td style="padding:24px 32px;">
    <p style="margin:0 0 8px;color:#5e6a77;font-size:13px;text-transform:uppercase;letter-spacing:0.1em;">From</p>
    <p style="margin:0 0 24px;font-size:16px;">${esc(safeName)}</p>
    <p style="margin:0 0 8px;color:#5e6a77;font-size:13px;text-transform:uppercase;letter-spacing:0.1em;">Message</p>
    <p style="margin:0;line-height:1.75;font-size:17px;font-style:italic;">"${esc(safeMessage)}"</p>
  </td></tr>
  <tr><td style="padding:16px 32px;background:#f2f6f9;font-size:13px;color:#5e6a77;">
    Sent via mourningdovedesign.com/feedback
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
        subject: `Testimonial from ${safeName}`,
        html,
      }),
    });

    if (!resp.ok) {
      const detail = await resp.text();
      console.error("Resend error:", resp.status, detail);
      res.status(502).json({ error: "Could not send right now. Please try again." });
      return;
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
