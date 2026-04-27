const template = document.createElement("template");

template.innerHTML = `
  <style>
    :host {
      --gallery-tile-min: 220px;
      --gallery-gap: 14px;
      --gallery-radius: 22px;
      --gallery-border: rgba(52, 47, 39, 0.1);
      --gallery-muted: #6f655a;
      --gallery-panel: rgba(255, 250, 244, 0.72);
      --gallery-panel-strong: rgba(255, 250, 244, 0.88);
      --gallery-shadow: 0 30px 60px rgba(37, 29, 18, 0.12);
      --gallery-text: #211d1a;
      --gallery-wash:
        radial-gradient(circle at top left, rgba(204, 170, 127, 0.2), transparent 34%),
        linear-gradient(180deg, rgba(255, 252, 247, 0.95), rgba(245, 239, 231, 0.94));
      color: var(--gallery-text);
      display: block;
      font-family: "Avenir Next", "Segoe UI", "Helvetica Neue", sans-serif;
    }

    * {
      box-sizing: border-box;
    }

    button {
      font: inherit;
    }

    .shell {
      background: var(--gallery-wash);
      border: 1px solid var(--gallery-border);
      border-radius: 30px;
      box-shadow: var(--gallery-shadow);
      overflow: clip;
      padding: 18px;
      position: relative;
    }

    .meta {
      align-items: center;
      display: flex;
      gap: 16px;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .meta-copy {
      min-width: 0;
    }

    .eyebrow {
      align-items: center;
      color: var(--gallery-muted);
      display: inline-flex;
      font-size: 0.78rem;
      gap: 0.55rem;
      letter-spacing: 0.08em;
      margin-bottom: 0.55rem;
      text-transform: uppercase;
    }

    .pulse {
      background: #2d7a49;
      border-radius: 999px;
      display: inline-block;
      height: 0.58rem;
      position: relative;
      width: 0.58rem;
    }

    .pulse::after {
      animation: pulse 1.8s ease-out infinite;
      background: rgba(45, 122, 73, 0.16);
      border-radius: 999px;
      content: "";
      inset: -8px;
      position: absolute;
    }

    .headline {
      font-family: "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif;
      font-size: clamp(1.65rem, 2vw, 2.15rem);
      font-weight: 600;
      letter-spacing: -0.03em;
      line-height: 1;
      margin: 0;
    }

    .subhead {
      color: var(--gallery-muted);
      line-height: 1.5;
      margin: 0.45rem 0 0;
      max-width: 48rem;
    }

    .refresh {
      background: rgba(255, 255, 255, 0.68);
      border: 1px solid rgba(58, 47, 35, 0.12);
      border-radius: 999px;
      color: var(--gallery-text);
      cursor: pointer;
      padding: 0.8rem 1rem;
      transition: transform 160ms ease, background 160ms ease;
      white-space: nowrap;
    }

    .refresh:hover {
      background: rgba(255, 255, 255, 0.92);
      transform: translateY(-1px);
    }

    .refresh:focus-visible,
    .tile:focus-visible,
    .nav:focus-visible,
    .close:focus-visible {
      outline: 2px solid #1d5f8c;
      outline-offset: 3px;
    }

    .state {
      align-items: center;
      background: rgba(255, 255, 255, 0.5);
      border: 1px dashed rgba(58, 47, 35, 0.15);
      border-radius: 22px;
      color: var(--gallery-muted);
      display: none;
      justify-content: center;
      min-height: 280px;
      padding: 1.5rem;
      text-align: center;
    }

    .state[data-visible="true"] {
      display: flex;
    }

    .grid {
      display: grid;
      gap: var(--gallery-gap);
      grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--gallery-tile-min)), 1fr));
    }

    .grid[data-hidden="true"] {
      display: none;
    }

    .tile {
      appearance: none;
      background: #e8ddd0;
      border: 0;
      border-radius: var(--gallery-radius);
      cursor: pointer;
      overflow: hidden;
      padding: 0;
      position: relative;
      transform: translateZ(0);
      transition: transform 180ms ease, box-shadow 180ms ease;
      width: 100%;
    }

    .tile::before {
      background:
        linear-gradient(180deg, transparent 55%, rgba(17, 13, 10, 0.32)),
        linear-gradient(25deg, rgba(255, 255, 255, 0.18), transparent 45%);
      content: "";
      inset: 0;
      opacity: 0.75;
      pointer-events: none;
      position: absolute;
      transition: opacity 180ms ease;
      z-index: 1;
    }

    .tile:hover {
      box-shadow: 0 18px 32px rgba(37, 29, 18, 0.18);
      transform: translateY(-4px);
    }

    .tile:hover::before {
      opacity: 0.95;
    }

    .tile img {
      display: block;
      height: 100%;
      object-fit: cover;
      width: 100%;
    }

    .tile-date {
      backdrop-filter: blur(12px);
      background: rgba(255, 250, 244, 0.78);
      border: 1px solid rgba(255, 255, 255, 0.5);
      border-radius: 999px;
      bottom: 14px;
      color: #2d261f;
      font-size: 0.77rem;
      left: 14px;
      padding: 0.38rem 0.6rem;
      position: absolute;
      z-index: 2;
    }

    .lightbox {
      inset: 0;
      position: fixed;
      z-index: 9999;
    }

    .lightbox[hidden] {
      display: none;
    }

    .backdrop {
      background: rgba(16, 13, 10, 0.82);
      border: 0;
      cursor: pointer;
      inset: 0;
      position: absolute;
      width: 100%;
    }

    .frame {
      align-items: center;
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      height: 100%;
      padding: 26px;
      position: relative;
      width: 100%;
    }

    .viewer {
      display: grid;
      gap: 0.95rem;
      margin: 0 auto;
      max-width: min(92vw, 1320px);
      position: relative;
      width: 100%;
      z-index: 1;
    }

    .viewer-image {
      background: rgba(0, 0, 0, 0.22);
      border-radius: 24px;
      box-shadow: 0 40px 70px rgba(0, 0, 0, 0.35);
      display: block;
      max-height: 78vh;
      max-width: 100%;
      object-fit: contain;
      width: auto;
    }

    .viewer-meta {
      align-items: end;
      color: #f5efe9;
      display: flex;
      gap: 16px;
      justify-content: space-between;
    }

    .viewer-copy {
      max-width: 48rem;
      min-width: 0;
    }

    .viewer-date {
      color: rgba(245, 239, 233, 0.74);
      font-size: 0.82rem;
      letter-spacing: 0.05em;
      margin: 0 0 0.4rem;
      text-transform: uppercase;
    }

    .viewer-caption {
      line-height: 1.55;
      margin: 0;
    }

    .viewer-count {
      color: rgba(245, 239, 233, 0.8);
      font-size: 0.95rem;
      white-space: nowrap;
    }

    .nav,
    .close {
      backdrop-filter: blur(12px);
      background: rgba(255, 250, 244, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 999px;
      color: #fffaf4;
      cursor: pointer;
      padding: 0.8rem 1rem;
      position: relative;
      z-index: 1;
    }

    .nav {
      min-width: 84px;
    }

    .close {
      position: absolute;
      right: 26px;
      top: 26px;
    }

    @keyframes pulse {
      0% {
        opacity: 0.9;
        transform: scale(0.35);
      }

      100% {
        opacity: 0;
        transform: scale(1);
      }
    }

    @media (max-width: 540px) {
      .grid {
        grid-auto-flow: column;
        grid-auto-columns: 72vw;
        grid-template-columns: unset;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        -webkit-overflow-scrolling: touch;
        padding-bottom: 0.5rem;
        scrollbar-width: none;
      }
      .grid::-webkit-scrollbar { display: none; }
      .tile { scroll-snap-align: start; aspect-ratio: 4/5; }
    }

    @media (max-width: 860px) {
      .meta {
        align-items: start;
        flex-direction: column;
      }

      .refresh {
        width: 100%;
      }

      .frame {
        gap: 12px;
        grid-template-columns: 1fr;
        justify-items: center;
        padding: 18px;
      }

      .viewer {
        max-width: 100%;
      }

      .viewer-image {
        max-height: 72vh;
      }

      .viewer-meta {
        align-items: start;
        flex-direction: column;
      }

      .nav {
        width: 100%;
      }

      .close {
        right: 18px;
        top: 18px;
      }
    }
  </style>

  <section class="shell" part="shell">
    <header class="meta" part="meta">
      <div class="meta-copy">
        <div class="eyebrow">
          <span class="pulse" aria-hidden="true"></span>
          <span class="eyebrow-label">Live gallery</span>
        </div>
        <h2 class="headline"></h2>
        <p class="subhead"></p>
      </div>
      <button class="refresh" part="refresh" type="button">Refresh now</button>
    </header>

    <div class="state" part="state" aria-live="polite"></div>
    <div class="grid" part="grid"></div>

    <div class="lightbox" part="lightbox" hidden aria-hidden="true">
      <button class="backdrop" type="button" aria-label="Close full-size image"></button>
      <div class="frame">
        <button class="nav prev" type="button" aria-label="Show previous image">Prev</button>
        <figure class="viewer">
          <img class="viewer-image" alt="" />
          <figcaption class="viewer-meta">
            <div class="viewer-copy">
              <p class="viewer-date"></p>
              <p class="viewer-caption"></p>
            </div>
            <div class="viewer-count"></div>
          </figcaption>
        </figure>
        <button class="nav next" type="button" aria-label="Show next image">Next</button>
        <button class="close" type="button" aria-label="Close full-size image">Close</button>
      </div>
    </div>
  </section>
`;

class InstagramGallery extends HTMLElement {
  static get observedAttributes() {
    return ["endpoint", "heading", "limit", "refresh-ms", "subheading", "username"];
  }

  constructor() {
    super();

    this.attachShadow({ mode: "open" });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.stateNode = this.shadowRoot.querySelector(".state");
    this.gridNode = this.shadowRoot.querySelector(".grid");
    this.eyebrowLabelNode = this.shadowRoot.querySelector(".eyebrow-label");
    this.headlineNode = this.shadowRoot.querySelector(".headline");
    this.subheadNode = this.shadowRoot.querySelector(".subhead");
    this.refreshButton = this.shadowRoot.querySelector(".refresh");
    this.lightboxNode = this.shadowRoot.querySelector(".lightbox");
    this.viewerImageNode = this.shadowRoot.querySelector(".viewer-image");
    this.viewerDateNode = this.shadowRoot.querySelector(".viewer-date");
    this.viewerCaptionNode = this.shadowRoot.querySelector(".viewer-caption");
    this.viewerCountNode = this.shadowRoot.querySelector(".viewer-count");
    this.previousButton = this.shadowRoot.querySelector(".prev");
    this.nextButton = this.shadowRoot.querySelector(".next");
    this.closeButton = this.shadowRoot.querySelector(".close");
    this.backdropButton = this.shadowRoot.querySelector(".backdrop");

    this.items = [];
    this.profile = null;
    this.signature = "";
    this.lightboxIndex = -1;
    this.refreshTimer = null;
    this.lastFocusedElement = null;

    this.handleTileClick = this.handleTileClick.bind(this);
    this.handleKeydown = this.handleKeydown.bind(this);
  }

  connectedCallback() {
    this.readConfig();
    this.refreshButton.addEventListener("click", () => this.load({ silent: this.items.length > 0 }));
    this.gridNode.addEventListener("click", this.handleTileClick);
    this.previousButton.addEventListener("click", () => this.stepLightbox(-1));
    this.nextButton.addEventListener("click", () => this.stepLightbox(1));
    this.closeButton.addEventListener("click", () => this.closeLightbox());
    this.backdropButton.addEventListener("click", () => this.closeLightbox());

    this.renderMeta();
    this.startAutoRefresh();
    this.load();
  }

  disconnectedCallback() {
    clearInterval(this.refreshTimer);
    this.gridNode.removeEventListener("click", this.handleTileClick);
    document.removeEventListener("keydown", this.handleKeydown);
    this.unlockScroll();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue || !this.isConnected) {
      return;
    }

    this.readConfig();

    if (name === "refresh-ms") {
      this.startAutoRefresh();
      return;
    }

    if (name === "heading" || name === "subheading") {
      this.renderMeta();
      return;
    }

    this.load();
  }

  readConfig() {
    this.endpoint = this.getAttribute("endpoint") || "/api/instagram-feed";
    this.heading = this.getAttribute("heading") || "";
    this.subheading = this.getAttribute("subheading") || "";
    this.username = (this.getAttribute("username") || "").replace(/^@/, "");
    this.limit = clampNumber(this.getAttribute("limit"), 1, 60, 24);
    this.refreshMs = clampNumber(this.getAttribute("refresh-ms"), 60_000, 86_400_000, 600_000);
  }

  startAutoRefresh() {
    clearInterval(this.refreshTimer);
    this.refreshTimer = setInterval(() => {
      this.load({ silent: true });
    }, this.refreshMs);
  }

  async load({ silent = false } = {}) {
    if (!this.username) {
      this.showState("Add a `username` attribute to load the gallery.");
      return;
    }

    if (!silent && !this.items.length) {
      this.showState(`Loading public images from @${this.username}...`);
    }

    try {
      const requestUrl = new URL(this.endpoint, window.location.href);
      requestUrl.searchParams.set("username", this.username);
      requestUrl.searchParams.set("limit", String(this.limit));

      const response = await fetch(requestUrl, {
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.details || payload?.error || "The gallery feed could not be loaded.");
      }

      const previousLightboxId =
        this.lightboxIndex >= 0 && this.items[this.lightboxIndex]
          ? this.items[this.lightboxIndex].id
          : null;

      this.items = Array.isArray(payload.items) ? payload.items : [];
      this.profile = payload.profile || null;
      this.signature = this.items.map((item) => item.id).join("|");
      this.renderMeta(payload);
      this.renderGrid();

      if (!this.items.length) {
        this.showState(`No public images were found for @${this.username}.`);
        return;
      }

      this.hideState();

      if (previousLightboxId) {
        const nextIndex = this.items.findIndex((item) => item.id === previousLightboxId);

        if (nextIndex >= 0) {
          this.lightboxIndex = nextIndex;
          this.renderLightbox();
        } else if (!this.lightboxNode.hidden) {
          this.closeLightbox();
        }
      }

      this.dispatchEvent(
        new CustomEvent("galleryupdated", {
          detail: {
            count: this.items.length,
            fetchedAt: payload.fetchedAt,
            stale: Boolean(payload.stale),
            username: this.username,
          },
        }),
      );
    } catch (error) {
      if (!this.items.length) {
        this.showState(
          error instanceof Error ? error.message : "The gallery could not be loaded right now.",
        );
      }
    }
  }

  renderMeta(payload = null) {
    const profile = payload?.profile || this.profile;
    const followerCount = profile?.followerCount
      ? `${new Intl.NumberFormat().format(profile.followerCount)} followers`
      : "";
    const postCount = this.items.length ? `${this.items.length} images loaded` : "";
    const generatedSubhead =
      this.subheading ||
      [followerCount, postCount].filter(Boolean).join(" · ") ||
      `Public uploads from @${this.username}`;

    this.eyebrowLabelNode.textContent = "Live gallery";
    this.headlineNode.textContent = this.heading || profile?.fullName || "Latest work";
    this.subheadNode.textContent = generatedSubhead;
  }

  renderGrid() {
    if (!this.items.length) {
      this.gridNode.innerHTML = "";
      this.gridNode.dataset.hidden = "true";
      return;
    }

    this.gridNode.dataset.hidden = "false";
    this.gridNode.innerHTML = this.items
      .map((item, index) => {
        const safeAlt = escapeHtml(item.alt || item.caption || `Gallery image ${index + 1}`);
        const safeDate = escapeHtml(formatShortDate(item.postedAt));
        const safeThumb = escapeAttribute(item.thumbnailUrl || item.imageUrl);
        const aspectRatio = `${Math.max(item.width || 1, 1)} / ${Math.max(item.height || 1, 1)}`;

        return `
          <button
            class="tile"
            part="tile"
            type="button"
            data-index="${index}"
            style="aspect-ratio: ${aspectRatio};"
            aria-label="Open image ${index + 1} of ${this.items.length}"
          >
            <img src="${safeThumb}" alt="${safeAlt}" loading="lazy" decoding="async" />
            <span class="tile-date">${safeDate}</span>
          </button>
        `;
      })
      .join("");
  }

  handleTileClick(event) {
    const tile = event.target.closest(".tile");

    if (!tile) {
      return;
    }

    this.openLightbox(Number(tile.dataset.index));
  }

  openLightbox(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.items.length) {
      return;
    }

    this.lightboxIndex = index;
    this.lastFocusedElement = document.activeElement;
    this.lightboxNode.hidden = false;
    this.lightboxNode.setAttribute("aria-hidden", "false");
    this.lockScroll();
    document.addEventListener("keydown", this.handleKeydown);
    this.renderLightbox();
    this.closeButton.focus();
  }

  closeLightbox() {
    this.lightboxIndex = -1;
    this.lightboxNode.hidden = true;
    this.lightboxNode.setAttribute("aria-hidden", "true");
    document.removeEventListener("keydown", this.handleKeydown);
    this.unlockScroll();

    if (this.lastFocusedElement instanceof HTMLElement) {
      this.lastFocusedElement.focus();
    }
  }

  stepLightbox(direction) {
    if (!this.items.length || this.lightboxIndex < 0) {
      return;
    }

    const itemCount = this.items.length;
    this.lightboxIndex = (this.lightboxIndex + direction + itemCount) % itemCount;
    this.renderLightbox();
  }

  renderLightbox() {
    const item = this.items[this.lightboxIndex];

    if (!item) {
      return;
    }

    this.viewerImageNode.src = item.imageUrl;
    this.viewerImageNode.alt = item.alt || item.caption || "Full-size gallery image";
    this.viewerDateNode.textContent = formatLongDate(item.postedAt);
    this.viewerCaptionNode.textContent = item.caption || " ";
    this.viewerCountNode.textContent = `${this.lightboxIndex + 1} / ${this.items.length}`;

    this.preloadNeighbor(this.lightboxIndex - 1);
    this.preloadNeighbor(this.lightboxIndex + 1);
  }

  preloadNeighbor(index) {
    if (!this.items.length) {
      return;
    }

    const wrappedIndex = (index + this.items.length) % this.items.length;
    const neighbor = this.items[wrappedIndex];

    if (!neighbor?.imageUrl) {
      return;
    }

    const image = new Image();
    image.src = neighbor.imageUrl;
  }

  handleKeydown(event) {
    if (this.lightboxNode.hidden) {
      return;
    }

    if (event.key === "Escape") {
      this.closeLightbox();
      return;
    }

    if (event.key === "ArrowLeft") {
      this.stepLightbox(-1);
      return;
    }

    if (event.key === "ArrowRight") {
      this.stepLightbox(1);
    }
  }

  showState(message) {
    this.stateNode.dataset.visible = "true";
    this.stateNode.textContent = message;
    this.gridNode.dataset.hidden = "true";
  }

  hideState() {
    this.stateNode.dataset.visible = "false";
    this.stateNode.textContent = "";
  }

  lockScroll() {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  }

  unlockScroll() {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }
}

if (!customElements.get("instagram-gallery")) {
  customElements.define("instagram-gallery", InstagramGallery);
}

function clampNumber(value, min, max, fallbackValue) {
  const parsed = Number.parseInt(value || "", 10);

  if (Number.isNaN(parsed)) {
    return fallbackValue;
  }

  return Math.max(min, Math.min(max, parsed));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

function formatShortDate(value) {
  if (!value) {
    return "Undated";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function formatLongDate(value) {
  if (!value) {
    return "Public image";
  }

  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}
