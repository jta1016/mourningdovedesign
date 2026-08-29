# Mourning Dove Design — Brand Guide & Keys

Everything you need to own and run Mourning Dove Design, in one place.

---

## 1. Where everything lives

| What | Where |
|---|---|
| Brand assets (logos, business cards, background) | Google Drive folder **"Mourning Dove Design — Brand Kit"** |
| Live website | https://mourningdovedesign.com |
| Website code & every image the site uses | GitHub: https://github.com/jta1016/mourningdovedesign (images are in `site/assets/`) |

### Inside the Brand Kit folder

**1 — Logo**
- `Logo — THICK.png` and `Logo — THIN.png` — the two weights of the dove logo (transparent PNGs)
- `Logo — vector.svg` — scalable version, use for anything that needs resizing
- `Logo — source (Adobe Illustrator).ai` — the editable master file
- `Logo — final (high-res).png` — the finished dove, full resolution
- `Logo — with name (website header).png` — dove + "Mourning Dove Design" lockup used at the top of the website

**Your logo embosser** — the physical embosser stamp was made with `Logo — THICK.png` as the artwork. If the insert ever needs replacing (or you want a new embosser), order here and upload the THICK logo PNG as the design: https://www.amazon.com/dp/B0CHJZC9PX

**2 — Business Cards**
- `Business Card — FRONT (3.5 x 2 in).png` and `Business Card — BACK (3.5 x 2 in).png` — the final design
- `Business Card — print file.pdf` — print-ready file; send this to any printer to reorder cards
- Two `.psd` Photoshop templates (portrait + landscape) — only needed if you redesign the cards

**3 — Website**
- `Background — final (website + business card).png` — the watercolor background used on the site and the cards
- (A rotated variant the site also uses lives in GitHub at `site/assets/background_final_rotated.png`)

---

## 2. Brand basics

**Fonts**
- Headings: **Didot** (falls back to Cormorant Garamond — free on Google Fonts)
- Body text: **Nunito Sans** (free on Google Fonts)

**Colors** (from the website)

| Use | Hex |
|---|---|
| Background (soft blue-white) | `#F2F6F9` |
| Card / panel | `#E5ECF1` |
| Main text (deep blue-gray) | `#242F3A` |
| Muted text | `#5E6A77` |
| Primary (dusty blue) | `#607489` |
| Border | `#CAD6DF` |

**Card / contact info**
Carley Jamrozy · Mourning Dove Design · Bespoke Floral Studio
mourningdovecj@gmail.com · @mourningdovedesign · mourningdovedesign.com
1724 S 13th St · Omaha, NE 68108 · By appointment only

---

## 3. How the website works

- The site is **static files hosted on Vercel** (free plan — no monthly cost).
- The domain **mourningdovedesign.com** is registered at **Cloudflare** — about **$11/year**, current registration runs through **April 26, 2027**. The Cloudflare account is now under mourningdovecj@gmail.com. This is the only recurring cost.
- The **Instagram section updates itself**: a small service (Apify) checks @mourningdovedesign once a day and the site shows the latest posts. Post to Instagram and the website follows within a day, nothing to do. If you need it to show up sooner (a show, a busy week), ask John to trigger a manual refresh.
- To change anything on the site: edit the files in the GitHub repo (`site/` folder). Vercel automatically republishes within a minute of any change to the `main` branch.
- **Contact form**: visitors can submit event inquiries at https://mourningdovedesign.com/contact. Submissions are emailed to mourningdovecj@gmail.com via Resend.
- **Testimonials page**: https://mourningdovedesign.com/feedback — a simple form (name optional, message required) you can send to clients after an event. Submissions arrive in your inbox labeled "Testimonial."

---

## 4. Logins — the keys 🔑

> Fill-in-the-blank: passwords are not stored anywhere in this kit on purpose.

| Service | What it controls | Where to log in | Account | Email | Password |
|---|---|---|---|---|---|
| **Vercel** | Website hosting | vercel.com | `jta1016` (team "jta1016's projects", project `mourningdovedesign`) | _____________ | _____________ |
| **Cloudflare** | The domain mourningdovedesign.com | dash.cloudflare.com | mourningdovecj@gmail.com | (yours) | (yours) |
| **GitHub** | Website code & images | github.com | `jta1016/mourningdovedesign` | _____________ | _____________ |
| **Apify** | Instagram feed on the site | console.apify.com | — | _____________ | _____________ |
| **Resend** | Sends contact form and testimonial emails | resend.com | — | _____________ | _____________ |
| **Google Drive** | This Brand Kit folder | drive.google.com | shared from johnanderson1016@gmail.com | _____________ | _____________ |
| **Gmail** | Business email | gmail.com | mourningdovecj@gmail.com | (yours) | (yours) |
| **Instagram** | @mourningdovedesign | instagram.com | (yours) | (yours) | (yours) |

Technical notes (for whoever maintains the site):
- The Apify API token lives in `vercel.json` in the website code. If the Apify account ever changes, update that one line and the Instagram feed keeps working.
- The `/edit` page needs two environment variables set in the Vercel project: `EDIT_PASSWORD` (Carley's edit password) and `CONTENT_GITHUB_TOKEN` (a fine-grained GitHub token with read/write access to this repo's contents). Saving from `/edit` commits `site/content.json` to the `main` branch, which triggers a redeploy.
- The Resend API key lives in `vercel.json`. If it ever needs to be rotated, generate a new key at resend.com and update that one line.

---

## 5. Editing the website yourself — no GitHub needed ✏️

Go to **https://mourningdovedesign.com/edit**, type your edit password, and press **Unlock**. Change any text, then press **Save**. The site updates itself about a minute later. That's it — every heading and paragraph on the Home, About, and Contact pages can be changed there.

- Edit password: _____________
- If you make a mistake, just fix the text and save again.
- Photos and layout changes still go through GitHub (ask whoever maintains the site).

---

## 6. Common tasks

- **Change the words on the website** → use https://mourningdovedesign.com/edit (see above).
- **Reorder business cards** → send `Business Card — print file.pdf` to any print shop (standard 3.5 × 2 in).
- **Replace the logo embosser insert** → order from https://www.amazon.com/dp/B0CHJZC9PX and upload `Logo — THICK.png` as the artwork.
- **Change a photo on the website** → replace the matching file in `site/assets/` on GitHub.
- **Keep the domain alive** → make sure Cloudflare (mourningdovecj@gmail.com) has a valid payment card; it renews automatically each April.
- **Instagram feed stopped updating** → check the Apify account is active and the token in `vercel.json` is valid.
- **Contact form or feedback emails not arriving** → check the Resend account is active at resend.com.
- **Collect a testimonial** → send the client https://mourningdovedesign.com/feedback.
