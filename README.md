# Instagram Public Gallery Widget

This is a dependency-free HTML widget that turns a public Instagram profile into a clean tiled gallery with a full-size lightbox view.

## Why it uses a proxy

Instagram blocks reliable browser-side cross-origin requests, so a pure front-end widget is not a stable way to do this. The included server-side endpoint fetches the public profile feed on your behalf and returns normalized image data to the widget.

This means:

- No Instagram API key is required.
- Only public uploads are used.
- The widget stays current by polling your own `/api/instagram-feed` endpoint.
- The full-size viewer uses the highest-resolution public `display_url` values Instagram exposes for each image.

## Run locally

```bash
npm start
```

Then open [http://localhost:8787](http://localhost:8787).

## Embed on your site

Serve `instagram-gallery.js` and expose the JSON endpoint from `server.mjs` or port the same logic into your serverless platform.

```html
<script type="module" src="/instagram-gallery.js"></script>

<instagram-gallery
  username="mourningdovedesign"
  endpoint="/api/instagram-feed"
  heading="Latest floral work"
  subheading="Public uploads from @mourningdovedesign"
  limit="24"
  refresh-ms="600000"
></instagram-gallery>
```

## Endpoint response

`GET /api/instagram-feed?username=mourningdovedesign&limit=24`

Returns:

- `profile`: public account details such as name and follower count
- `items`: normalized image records with `imageUrl`, `thumbnailUrl`, dimensions, alt text, caption, and permalink
- `fetchedAt`: when your server refreshed the payload
- `stale`: `true` if Instagram was temporarily unavailable and a cached payload was returned instead

## Notes

- This currently focuses on images. Videos are skipped so the viewer stays image-first.
- Instagram can change its public endpoints at any time, so this approach is practical but not guaranteed forever.
- For a production site, hosting the proxy as a serverless function is cleaner than keeping the included Node demo server.
