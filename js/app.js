/**
 * Amazon.in Clone Main Application Controller & Views
 */
import { HERO_CARDS, QUAD_GRID_ROWS, PRODUCTS, COUPONS, DEFAULT_REVIEWS, PINCODE_DIRECTORY } from "./data.js";
import { getArtwork, getPhotoPath } from "./illustrations.js";
import { store } from "./store.js";
import { formatINR, renderStars, getDiscountPct, getDeliveryDateText, escapeHtml, renderProductCard } from "./components.js";

const appRoot = document.getElementById("appRoot");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalContent = document.getElementById("modalContent");
const cartDrawer = document.getElementById("cartDrawer");
const cartDrawerBackdrop = document.getElementById("cartDrawerBackdrop");
const cartDrawerBody = document.getElementById("cartDrawerBody");
const amzSidebar = document.getElementById("amzSidebar");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const toastEl = document.getElementById("amzToast");

const routerState = {
  view: "home", // home | catalog | product | cart | checkout | orders | wishlist | amazon-pay | coupons | funzone | flights
  query: "",
  category: "All",
  tag: "", // deals | bestsellers | new-releases
  maxPrice: null,
  minRating: 0,
  primeOnly: false,
  brands: [],
  sortBy: "featured",
  productId: null,
  lastOrderId: null
};

let heroAutoInterval = null;
let heroAutoPlaying = true;
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2800);
}

/* ==========================================================================
   HEADER & SHELL SYNC
   ========================================================================== */
function syncHeader() {
  const s = store.state;
  document.getElementById("headerDeliverTo").textContent = `Delivering to ${s.locationLabel}`;
  document.getElementById("headerCartCount").textContent = String(store.getCartCount());
  document.getElementById("ddWishlistCount").textContent = String(s.wishlist.length);

  const greeting = s.user ? `Hello, ${s.user.name.split(" ")[0]}` : "Hello, sign in";
  document.getElementById("headerUserGreeting").textContent = greeting;
  document.getElementById("sidebarGreeting").textContent = greeting;

  const ddHeader = document.getElementById("accountDdHeader");
  const signOutLink = document.getElementById("ddSignOutLink");
  if (s.user) {
    ddHeader.innerHTML = `
      <div style="font-weight:700;font-size:14px;">Signed in as ${escapeHtml(s.user.name)}</div>
      <div class="dd-sub">${escapeHtml(s.user.email)}</div>
    `;
    signOutLink.classList.remove("hidden");
  } else {
    ddHeader.innerHTML = `
      <button type="button" class="amz-btn amz-btn-primary full-width" id="ddSignInBtn">Sign in</button>
      <p class="dd-sub">New customer? <a href="#" id="ddStartHere">Start here.</a></p>
    `;
    signOutLink.classList.add("hidden");
    document.getElementById("ddSignInBtn")?.addEventListener("click", openSignInModal);
    document.getElementById("ddStartHere")?.addEventListener("click", (e) => {
      e.preventDefault();
      openSignInModal(true);
    });
  }

  document.getElementById("currentLangLabel").textContent = `${s.language} ▾`;
  const langNames = { EN: "English", HI: "हिन्दी", MR: "मराठी", TA: "தமிழ்", TE: "తెలుగు" };
  document.getElementById("footerLangText").textContent = langNames[s.language] || "English";
  document.querySelectorAll('input[name="siteLang"]').forEach((r) => {
    r.checked = r.value === s.language;
  });

  // Active sub-nav highlight
  document.querySelectorAll("#subNavLinks a").forEach((a) => {
    const isCat = a.dataset.category && routerState.view === "catalog" && routerState.category === a.dataset.category;
    const isNav = a.dataset.nav && (routerState.view === a.dataset.nav || (routerState.view === "catalog" && routerState.tag === a.dataset.nav));
    a.classList.toggle("active", Boolean(isCat || isNav));
  });
}

/* ==========================================================================
   NAVIGATION HELPERS
   ========================================================================== */
function navigate(next) {
  Object.assign(routerState, next);
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderApp();
}

function openCategory(category, opts = {}) {
  navigate({
    view: "catalog",
    category: category || "All",
    query: opts.query ?? "",
    tag: opts.tag ?? "",
    maxPrice: opts.maxPrice ?? null,
    minRating: opts.minRating ?? 0,
    primeOnly: false,
    brands: [],
    sortBy: "featured"
  });
}

function openProduct(id) {
  navigate({ view: "product", productId: id });
}

/* ==========================================================================
   HOME VIEW (Hero Carousel + 4-Column Deal Cards + Product Shelves)
   ========================================================================== */
let activeDealTab = "all";
let dealSecondsRemaining = 4 * 3600 + 28 * 60 + 15;
let dealTimerInterval = null;

function formatTimer(secs) {
  const h = String(Math.floor(secs / 3600)).padStart(2, "0");
  const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function getFilteredDealsForTab(tab) {
  const deals = PRODUCTS.filter((p) => p.deal);
  switch (tab) {
    case "under499":
      return deals.filter((p) => p.price <= 499);
    case "electronics":
      return deals.filter((p) => ["Electronics", "Mobiles", "Computers", "Amazon Devices"].includes(p.category));
    case "home":
      return deals.filter((p) => ["Home & Kitchen", "Beauty"].includes(p.category));
    case "fashion":
      return deals.filter((p) => p.category === "Fashion");
    case "toys":
      return deals.filter((p) => ["Toys & Games", "Sports & Fitness"].includes(p.category));
    default:
      return deals;
  }
}

function renderHomeView() {
  const heroHtml = HERO_CARDS.map((card, idx) => {
    const photo = getPhotoPath(card.artwork);
    const isFullBleed = card.layout === "full-bleed" || card.layout === "funzone";

    return `
      <div class="hero-promo-card ${card.theme}" data-hero-id="${card.id}">
        ${isFullBleed && photo ? `<img class="hero-bg-photo" src="${photo}" alt="${escapeHtml(card.title)}" /><div class="hero-bg-scrim"></div>` : ""}
        <div class="hero-card-inner">
          <div class="hero-card-top">
            <h2>${escapeHtml(card.title)}</h2>
            ${card.subtitle ? `<p>${escapeHtml(card.subtitle)}</p>` : ""}
            ${card.brandPills?.length ? `<div class="hero-brand-pills">${card.brandPills.map((b) => `<span class="brand-chip">${escapeHtml(b)}</span>`).join("")}</div>` : ""}
          </div>

          ${
            card.layout === "framed" && photo
              ? `<div class="hero-framed-photo"><img src="${photo}" alt="${escapeHtml(card.title)}" /></div>`
              : card.layout === "funzone"
              ? `<div class="hero-funzone-hub"><span>FUN</span><span>ZONE</span></div>`
              : `<div style="flex:1;"></div>`
          }

          <div class="hero-card-footer">
            ${card.saleBadge ? `<div class="hero-sale-strip">${escapeHtml(card.saleBadge)}</div>` : ""}
            ${
              card.banks.length
                ? `<div class="hero-bank-strip">
                     <div class="hero-bank-logos">${card.banks.map((b) => `<span>${b}</span>`).join(" • ")}</div>
                     <div>${escapeHtml(card.bankText)}</div>
                   </div>`
                : ""
            }
            <div class="hero-tc-row">
              <span>${card.banks.length ? "*T&amp;C apply" : escapeHtml(card.bankText)}</span>
            </div>
          </div>
        </div>
        <button type="button" class="hero-card-play" data-hero-toggle="true" title="Pause/Resume carousel">
          ${idx === 0 ? (heroAutoPlaying ? "❚❚" : "▶") : "▶"}
        </button>
      </div>
    `;
  }).join("");

  const quadRowsHtml = QUAD_GRID_ROWS.map((row) => `
    <section class="quad-grid">
      ${row.map((card) => {
        const tilesCls = card.type === "2x2" ? "quad-tiles-4" : "quad-tiles-2";
        const tilesHtml = card.tiles.map((tile) => {
          if (tile.promoBig) {
            return `
              <div class="quad-tile" data-tile-max="${tile.maxPrice}">
                <div class="quad-tile-img ${tile.bg}">
                  <div class="tile-promo-overlay">
                    <span class="small">${escapeHtml(tile.promoSmall)}</span>
                    <span class="big">${escapeHtml(tile.promoBig)}</span>
                  </div>
                </div>
                <span class="quad-tile-label">${escapeHtml(tile.label)}</span>
              </div>
            `;
          }
          return `
            <div class="quad-tile" data-tile-product="${tile.productId || ""}" data-tile-max="${tile.maxPrice || ""}">
              <div class="quad-tile-img ${tile.bg}">
                ${getArtwork(tile.artwork, tile.label)}
              </div>
              <span class="quad-tile-label">${escapeHtml(tile.label)}</span>
            </div>
          `;
        }).join("");

        return `
          <div class="quad-card">
            <div class="quad-card-header" data-quad-cat="${escapeHtml(card.targetCategory)}" data-quad-max="${card.targetMaxPrice || ""}">
              <h3>${escapeHtml(card.title)}</h3>
              <span class="quad-chevron">›</span>
            </div>
            <div class="${tilesCls}">${tilesHtml}</div>
          </div>
        `;
      }).join("")}
    </section>
  `).join("");

  const dealProducts = getFilteredDealsForTab(activeDealTab);
  // Distinct non-overlapping bestseller shelf (devices, storage, fashion, sports)
  const bestsellerProducts = PRODUCTS.filter((p) => p.bestseller && !dealProducts.slice(0, 5).some((d) => d.id === p.id));

  appRoot.innerHTML = `
    <div class="home-container">
      <section class="hero-carousel-wrap" aria-label="Featured promotions">
        <div class="hero-track" id="heroTrack">${heroHtml}</div>
        <button type="button" class="hero-nav-arrow hero-arrow-prev" id="heroPrevBtn" aria-label="Previous deals">‹</button>
        <button type="button" class="hero-nav-arrow hero-arrow-next" id="heroNextBtn" aria-label="Next deals">›</button>
      </section>

      ${quadRowsHtml}

      <section class="shelf-card">
        <div class="shelf-header">
          <div class="shelf-title-group">
            <h2>Black Friday Lightning Deals</h2>
            <span class="deal-timer-pill">
              <span class="pulse-dot"></span>
              Ends in <span id="dealCountdownEl">${formatTimer(dealSecondsRemaining)}</span>
            </span>
          </div>
          <a href="#deals" id="seeAllDealsLink">See all deals ›</a>
        </div>
        <div class="shelf-tabs" id="dealFilterTabs">
          ${[
            { id: "all", label: "All Deals" },
            { id: "under499", label: "Under ₹499" },
            { id: "electronics", label: "Electronics & Devices" },
            { id: "home", label: "Home & Beauty" },
            { id: "fashion", label: "Fashion" },
            { id: "toys", label: "Toys & Fitness" }
          ].map((t) => `<button type="button" class="shelf-tab ${activeDealTab === t.id ? "active" : ""}" data-deal-tab="${t.id}">${t.label}</button>`).join("")}
        </div>
        <div class="shelf-carousel-wrap">
          <div class="shelf-track" id="dealsTrack">
            ${dealProducts.map((p) => renderProductCard(p, { carousel: true, showClaimBar: true })).join("")}
          </div>
          <button type="button" class="shelf-nav-btn shelf-prev" data-scroll-target="dealsTrack" data-dir="-1" aria-label="Scroll left">‹</button>
          <button type="button" class="shelf-nav-btn shelf-next" data-scroll-target="dealsTrack" data-dir="1" aria-label="Scroll right">›</button>
        </div>
      </section>

      <section class="shelf-card">
        <div class="shelf-header">
          <h2>Bestsellers in Devices, Storage &amp; Fashion</h2>
          <a href="#bestsellers" id="seeAllBestLink">Explore bestsellers ›</a>
        </div>
        <div class="shelf-carousel-wrap">
          <div class="shelf-track" id="bestsellersTrack">
            ${bestsellerProducts.map((p) => renderProductCard(p, { carousel: true })).join("")}
          </div>
          <button type="button" class="shelf-nav-btn shelf-prev" data-scroll-target="bestsellersTrack" data-dir="-1" aria-label="Scroll left">‹</button>
          <button type="button" class="shelf-nav-btn shelf-next" data-scroll-target="bestsellersTrack" data-dir="1" aria-label="Scroll right">›</button>
        </div>
      </section>
    </div>
  `;

  // Live countdown timer
  clearInterval(dealTimerInterval);
  dealTimerInterval = setInterval(() => {
    if (dealSecondsRemaining > 0) dealSecondsRemaining -= 1;
    const el = document.getElementById("dealCountdownEl");
    if (el) el.textContent = formatTimer(dealSecondsRemaining);
  }, 1000);

  // Deal Filter Tabs (dynamic in-place update)
  document.querySelectorAll("[data-deal-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeDealTab = btn.dataset.dealTab;
      document.querySelectorAll("[data-deal-tab]").forEach((b) => b.classList.toggle("active", b === btn));
      const filtered = getFilteredDealsForTab(activeDealTab);
      const track = document.getElementById("dealsTrack");
      if (track) {
        track.innerHTML = filtered.map((p) => renderProductCard(p, { carousel: true, showClaimBar: true })).join("");
        track.scrollTo({ left: 0, behavior: "smooth" });
      }
    });
  });

  // Shelf Horizontal Scroll Buttons
  document.querySelectorAll(".shelf-nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTrack = document.getElementById(btn.dataset.scrollTarget);
      if (!targetTrack) return;
      const dir = Number(btn.dataset.dir);
      targetTrack.scrollBy({ left: dir * 520, behavior: "smooth" });
    });
  });

  // Wire Hero Carousel controls
  const track = document.getElementById("heroTrack");
  document.getElementById("heroPrevBtn")?.addEventListener("click", () => {
    track.scrollBy({ left: -300, behavior: "smooth" });
  });
  document.getElementById("heroNextBtn")?.addEventListener("click", () => {
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 20) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: 300, behavior: "smooth" });
    }
  });
  document.querySelectorAll("[data-hero-toggle]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      heroAutoPlaying = !heroAutoPlaying;
      document.querySelectorAll("[data-hero-toggle]").forEach((b, i) => {
        if (i === 0) b.textContent = heroAutoPlaying ? "❚❚" : "▶";
      });
      setupHeroAutoplay();
    });
  });
  setupHeroAutoplay();

  document.querySelectorAll(".hero-promo-card").forEach((el) => {
    el.addEventListener("click", () => {
      const card = HERO_CARDS.find((c) => c.id === el.dataset.heroId);
      if (!card) return;
      if (card.action === "funzone") {
        navigate({ view: "funzone" });
      } else {
        openCategory(card.filterCategory);
      }
    });
  });

  document.querySelectorAll(".quad-card-header").forEach((el) => {
    el.addEventListener("click", () => {
      const maxP = el.dataset.quadMax ? Number(el.dataset.quadMax) : null;
      openCategory(el.dataset.quadCat, { maxPrice: maxP });
    });
  });

  document.querySelectorAll(".quad-tile").forEach((el) => {
    el.addEventListener("click", () => {
      if (el.dataset.tileMax) {
        openCategory("All", { maxPrice: Number(el.dataset.tileMax) });
      } else if (el.dataset.tileProduct) {
        openProduct(el.dataset.tileProduct);
      }
    });
  });

  document.getElementById("seeAllDealsLink")?.addEventListener("click", (e) => {
    e.preventDefault();
    openCategory("All", { tag: "deals" });
  });
  document.getElementById("seeAllBestLink")?.addEventListener("click", (e) => {
    e.preventDefault();
    openCategory("All", { tag: "bestsellers" });
  });
}

function setupHeroAutoplay() {
  clearInterval(heroAutoInterval);
  if (!heroAutoPlaying) return;
  heroAutoInterval = setInterval(() => {
    const track = document.getElementById("heroTrack");
    if (!track) return;
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 20) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: 290, behavior: "smooth" });
    }
  }, 4200);
}

/* ==========================================================================
   CATALOG / SEARCH RESULTS VIEW
   ========================================================================== */
function getFilteredProducts() {
  let list = [...PRODUCTS];

  if (routerState.category && routerState.category !== "All") {
    list = list.filter(
      (p) => p.category === routerState.category || (p.extraCategories && p.extraCategories.includes(routerState.category))
    );
  }

  if (routerState.tag === "deals") list = list.filter((p) => p.deal);
  if (routerState.tag === "bestsellers") list = list.filter((p) => p.bestseller);
  if (routerState.tag === "new-releases") list = list.filter((p) => p.newRelease);

  if (routerState.query) {
    const q = routerState.query.toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  if (routerState.maxPrice) list = list.filter((p) => p.price <= routerState.maxPrice);
  if (routerState.minRating > 0) list = list.filter((p) => p.rating >= routerState.minRating);
  if (routerState.primeOnly) list = list.filter((p) => p.prime);
  if (routerState.brands.length) list = list.filter((p) => routerState.brands.includes(p.brand));

  switch (routerState.sortBy) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      list.sort((a, b) => b.rating - a.rating);
      break;
    default:
      list.sort((a, b) => Number(b.bestseller) - Number(a.bestseller) || b.reviewsCount - a.reviewsCount);
  }
  return list;
}

function renderCatalogView() {
  const results = getFilteredProducts();
  const categories = ["All", "Mobiles", "Electronics", "Computers", "Amazon Devices", "Fashion", "Home & Kitchen", "Toys & Games", "Sports & Fitness", "Beauty", "Books", "Kindle", "Pet Supplies"];
  const allBrands = [...new Set(PRODUCTS.map((p) => p.brand))].sort();

  const headingParts = [];
  if (routerState.tag === "deals") headingParts.push("Today's Deals");
  else if (routerState.tag === "bestsellers") headingParts.push("Bestsellers");
  else if (routerState.tag === "new-releases") headingParts.push("New Releases");
  if (routerState.category !== "All") headingParts.push(routerState.category);
  if (routerState.query) headingParts.push(`"${routerState.query}"`);
  if (routerState.maxPrice) headingParts.push(`Under ₹${formatINR(routerState.maxPrice)}`);
  const label = headingParts.length ? headingParts.join(" • ") : "All Products";

  appRoot.innerHTML = `
    <div class="results-topbar">
      <div class="results-summary">
        Showing <strong>${results.length}</strong> ${results.length === 1 ? "result" : "results"} for <strong>${escapeHtml(label)}</strong>
      </div>
      <div class="results-sort">
        <label for="sortSelect">Sort by: </label>
        <select id="sortSelect">
          <option value="featured" ${routerState.sortBy === "featured" ? "selected" : ""}>Featured</option>
          <option value="price-asc" ${routerState.sortBy === "price-asc" ? "selected" : ""}>Price: Low to High</option>
          <option value="price-desc" ${routerState.sortBy === "price-desc" ? "selected" : ""}>Price: High to Low</option>
          <option value="rating" ${routerState.sortBy === "rating" ? "selected" : ""}>Avg. Customer Review</option>
        </select>
      </div>
    </div>

    <div class="results-layout">
      <aside class="filters-sidebar">
        <div class="filter-group">
          <h4>Delivery</h4>
          <label class="filter-option">
            <input type="checkbox" id="filterPrime" ${routerState.primeOnly ? "checked" : ""} />
            <span class="prime-badge"><span class="check">✓</span>prime</span> Eligible
          </label>
        </div>

        <div class="filter-group">
          <h4>Department</h4>
          ${categories.map((cat) => `
            <button type="button" class="filter-link ${routerState.category === cat ? "active" : ""}" data-filter-cat="${escapeHtml(cat)}">
              ${escapeHtml(cat)}
            </button>
          `).join("")}
        </div>

        <div class="filter-group">
          <h4>Customer Review</h4>
          ${[4.5, 4, 3].map((r) => `
            <button type="button" class="filter-link ${routerState.minRating === r ? "active" : ""}" data-filter-rating="${r}">
              <span class="stars">${renderStars(r)}</span> &amp; Up
            </button>
          `).join("")}
        </div>

        <div class="filter-group">
          <h4>Price</h4>
          ${[
            { label: "Any Price", val: null },
            { label: "Under ₹500", val: 500 },
            { label: "Under ₹1,000", val: 1000 },
            { label: "Under ₹2,000", val: 2000 },
            { label: "Under ₹10,000", val: 10000 }
          ].map((p) => `
            <button type="button" class="filter-link ${routerState.maxPrice === p.val ? "active" : ""}" data-filter-price="${p.val ?? ""}">
              ${p.label}
            </button>
          `).join("")}
        </div>

        <div class="filter-group">
          <h4>Brands</h4>
          <div style="max-height:190px;overflow-y:auto;">
            ${allBrands.map((b) => `
              <label class="filter-option">
                <input type="checkbox" class="brand-cb" value="${escapeHtml(b)}" ${routerState.brands.includes(b) ? "checked" : ""} />
                <span>${escapeHtml(b)}</span>
              </label>
            `).join("")}
          </div>
        </div>

        <button type="button" class="amz-btn amz-btn-secondary full-width" id="clearFiltersBtn">Reset all filters</button>
      </aside>

      <section>
        ${
          results.length
            ? `<div class="results-grid">${results.map(renderProductCard).join("")}</div>`
            : `<div class="shelf-card" style="text-align:center;padding:48px 20px;">
                 <h3>No products matched your filters</h3>
                 <p style="color:#565959;">Try removing a filter or searching for another keyword like "boAt", "Kindle", or "SSD".</p>
                 <button type="button" class="amz-btn amz-btn-primary" id="emptyResetBtn">Show All Products</button>
               </div>`
        }
      </section>
    </div>
  `;

  document.getElementById("sortSelect")?.addEventListener("change", (e) => {
    routerState.sortBy = e.target.value;
    renderCatalogView();
  });
  document.getElementById("filterPrime")?.addEventListener("change", (e) => {
    routerState.primeOnly = e.target.checked;
    renderCatalogView();
  });
  document.querySelectorAll("[data-filter-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      routerState.category = btn.dataset.filterCat;
      routerState.tag = "";
      renderCatalogView();
    });
  });
  document.querySelectorAll("[data-filter-rating]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = Number(btn.dataset.filterRating);
      routerState.minRating = routerState.minRating === r ? 0 : r;
      renderCatalogView();
    });
  });
  document.querySelectorAll("[data-filter-price]").forEach((btn) => {
    btn.addEventListener("click", () => {
      routerState.maxPrice = btn.dataset.filterPrice ? Number(btn.dataset.filterPrice) : null;
      renderCatalogView();
    });
  });
  document.querySelectorAll(".brand-cb").forEach((cb) => {
    cb.addEventListener("change", () => {
      routerState.brands = [...document.querySelectorAll(".brand-cb:checked")].map((x) => x.value);
      renderCatalogView();
    });
  });

  const resetFn = () => openCategory("All");
  document.getElementById("clearFiltersBtn")?.addEventListener("click", resetFn);
  document.getElementById("emptyResetBtn")?.addEventListener("click", resetFn);
}

/* ==========================================================================
   PRODUCT DETAIL VIEW
   ========================================================================== */
function renderProductView() {
  const product = PRODUCTS.find((p) => p.id === routerState.productId) || PRODUCTS[0];
  const pct = getDiscountPct(product.price, product.mrp);
  const inWish = store.state.wishlist.includes(product.id);
  const delivery = getDeliveryDateText(product.deliveryDays);
  const userReviews = store.state.reviewsByProduct[product.id] || [];
  const allReviews = [...userReviews, ...DEFAULT_REVIEWS];
  const related = PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4);

  appRoot.innerHTML = `
    <div class="pdp-container">
      <div class="breadcrumb">
        <a href="#home" id="bcHome">Amazon.in</a> ›
        <a href="#cat" id="bcCat">${escapeHtml(product.category)}</a> ›
        <span>${escapeHtml(product.brand)}</span>
      </div>

      <div class="pdp-grid">
        <div class="pdp-gallery" id="pdpGalleryBox">
          ${getArtwork(product.artwork, product.title)}
          <div style="margin-top:14px;font-size:12px;color:#565959;">Click image to zoom • 100% Genuine ${escapeHtml(product.brand)} Product</div>
        </div>

        <div class="pdp-info">
          <div class="pdp-brand">Visit the ${escapeHtml(product.brand)} Store</div>
          <h1>${escapeHtml(product.title)}</h1>
          <div class="pdp-rating-bar">
            <strong>${product.rating}</strong>
            <span class="stars">${renderStars(product.rating)}</span>
            <span class="rating-count">${formatINR(product.reviewsCount + userReviews.length)} ratings</span>
            ${product.bestseller ? `<span class="deal-pill" style="background:#c45500;">#1 Best Seller</span>` : ""}
          </div>

          <div class="pdp-price-block">
            ${product.deal ? `<span class="deal-pill" style="margin-bottom:8px;">Black Friday Sale</span>` : ""}
            <div class="pdp-discount-row">
              ${pct > 0 ? `<span class="pdp-pct">-${pct}%</span>` : ""}
              <span class="pdp-price"><span class="price-symbol" style="font-size:16px;">₹</span>${formatINR(product.price)}</span>
            </div>
            ${product.mrp > product.price ? `<div style="font-size:12.5px;color:#565959;">M.R.P.: <span class="price-mrp">₹${formatINR(product.mrp)}</span></div>` : ""}
            <div style="font-size:13px;margin-top:4px;">Inclusive of all taxes • EMI starts at ₹${formatINR(Math.max(99, Math.round(product.price / 6)))}/month</div>
          </div>

          <div>
            <strong>Available Offers</strong>
            <div class="pdp-offers-grid">
              <div class="offer-mini-card">
                <strong>Bank Offer</strong>
                10% Instant Discount up to ₹1,500 on HDFC &amp; ICICI Bank Cards
              </div>
              <div class="offer-mini-card">
                <strong>Partner Offer</strong>
                Use code <code>BLACKFRIDAY</code> for 15% off above ₹499
              </div>
              <div class="offer-mini-card">
                <strong>Cashback</strong>
                5% back with Amazon Pay ICICI Credit Card
              </div>
            </div>
          </div>

          <strong>About this item</strong>
          <ul class="pdp-highlights">
            ${product.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
          </ul>
        </div>

        <div class="pdp-buybox">
          <div class="pdp-price" style="font-size:24px;"><span class="price-symbol">₹</span>${formatINR(product.price)}</div>
          <div style="margin:6px 0;font-size:13px;">
            ${product.prime ? `<span class="prime-badge"><span class="check">✓</span>prime</span> ` : ""}
            FREE delivery <strong>${delivery}</strong>
          </div>
          <div style="font-size:12.5px;color:#007185;margin-bottom:10px;cursor:pointer;" id="pdpLocLink">
            📍 Delivering to ${escapeHtml(store.state.locationLabel)}
          </div>
          <div class="stock-status">In stock</div>
          <div style="font-size:12px;color:#565959;">Sold by Appario Retail Private Ltd and Fulfilled by Amazon.</div>

          <div class="qty-row">
            <label for="pdpQty">Quantity:</label>
            <select id="pdpQty">
              ${[1, 2, 3, 4, 5].map((n) => `<option value="${n}">${n}</option>`).join("")}
            </select>
          </div>

          <div class="pdp-buy-actions">
            <button type="button" class="amz-btn amz-btn-primary full-width" id="pdpAddCartBtn">Add to Cart</button>
            <button type="button" class="amz-btn amz-btn-buy full-width" id="pdpBuyNowBtn">Buy Now</button>
            <button type="button" class="amz-btn amz-btn-secondary full-width" id="pdpWishBtn">
              ${inWish ? "♥ In Wish List" : "♡ Add to Wish List"}
            </button>
          </div>
        </div>
      </div>

      ${related.length ? `
        <section style="margin-top:34px;">
          <h2 style="font-size:19px;margin-bottom:12px;">Products related to this item</h2>
          <div class="shelf-grid">${related.map(renderProductCard).join("")}</div>
        </section>
      ` : ""}

      <section class="pdp-reviews-section">
        <div>
          <h2 style="margin-top:0;">Customer reviews</h2>
          <div style="font-size:18px;font-weight:700;margin-bottom:8px;">
            <span class="stars">${renderStars(product.rating)}</span> ${product.rating} out of 5
          </div>
          <div style="font-size:13px;color:#565959;margin-bottom:14px;">${formatINR(product.reviewsCount + userReviews.length)} global ratings</div>
          ${[
            { stars: 5, pct: 72 },
            { stars: 4, pct: 18 },
            { stars: 3, pct: 6 },
            { stars: 2, pct: 2 },
            { stars: 1, pct: 2 }
          ].map((row) => `
            <div class="rating-histogram-row">
              <span>${row.stars} star</span>
              <div class="histogram-bar"><div class="histogram-fill" style="width:${row.pct}%"></div></div>
              <span>${row.pct}%</span>
            </div>
          `).join("")}
        </div>

        <div>
          <form class="review-form" id="reviewForm">
            <h3 style="margin:0 0 10px;font-size:16px;">Write a customer review</h3>
            <select id="revRating">
              <option value="5">★★★★★ (5 stars - Loved it)</option>
              <option value="4">★★★★☆ (4 stars - Good)</option>
              <option value="3">★★★☆☆ (3 stars - Okay)</option>
              <option value="2">★★☆☆☆ (2 stars - Disappointed)</option>
              <option value="1">★☆☆☆☆ (1 star - Poor)</option>
            </select>
            <input type="text" id="revTitle" placeholder="Add a headline (e.g., Great value!)" required />
            <textarea id="revBody" rows="3" placeholder="What did you like or dislike?" required></textarea>
            <button type="submit" class="amz-btn amz-btn-secondary">Submit Review</button>
          </form>

          <h3 style="margin-bottom:4px;">Top reviews from India</h3>
          ${allReviews.map((r) => `
            <div class="review-card">
              <div class="review-author">👤 ${escapeHtml(r.author)}</div>
              <div><span class="stars">${renderStars(r.rating)}</span> <strong>${escapeHtml(r.title)}</strong></div>
              <div style="font-size:12px;color:#565959;margin:2px 0 6px;">Reviewed in India on ${escapeHtml(r.date)} • <span style="color:#c45500;font-weight:700;">Verified Purchase</span></div>
              <p style="margin:0;font-size:13.5px;">${escapeHtml(r.body)}</p>
            </div>
          `).join("")}
        </div>
      </section>
    </div>
  `;

  document.getElementById("bcHome")?.addEventListener("click", (e) => {
    e.preventDefault();
    navigate({ view: "home" });
  });
  document.getElementById("bcCat")?.addEventListener("click", (e) => {
    e.preventDefault();
    openCategory(product.category);
  });
  document.querySelector("#pdpGalleryBox img")?.addEventListener("click", (e) => {
    e.target.classList.toggle("zoomed");
  });
  document.getElementById("pdpLocLink")?.addEventListener("click", openLocationModal);
  document.getElementById("pdpAddCartBtn")?.addEventListener("click", () => {
    const qty = Number(document.getElementById("pdpQty").value);
    store.addToCart(product.id, qty);
    showToast(`Added ${qty} item(s) to Cart`);
    openCartDrawer();
  });
  document.getElementById("pdpBuyNowBtn")?.addEventListener("click", () => {
    const qty = Number(document.getElementById("pdpQty").value);
    store.addToCart(product.id, qty);
    navigate({ view: "checkout" });
  });
  document.getElementById("pdpWishBtn")?.addEventListener("click", () => {
    const added = store.toggleWishlist(product.id);
    showToast(added ? "Added to your Wish List" : "Removed from Wish List");
    renderProductView();
  });
  document.getElementById("reviewForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const author = store.state.user ? store.state.user.name : "Amazon Customer";
    store.addReview(product.id, {
      author,
      rating: Number(document.getElementById("revRating").value),
      title: document.getElementById("revTitle").value.trim(),
      body: document.getElementById("revBody").value.trim()
    });
    showToast("Thank you! Your review has been posted.");
    renderProductView();
  });
}

/* ==========================================================================
   CART PAGE & CART DRAWER
   ========================================================================== */
function renderCartView() {
  const { items, subtotal, mrpTotal, deliveryFee, discount, total, coupon } = store.getCartTotals();
  const savedItems = store.state.savedForLater.map((id) => store.getProduct(id)).filter(Boolean);
  const totalCount = store.getCartCount();

  appRoot.innerHTML = `
    <div class="page-shell">
      <div class="cart-layout">
        <div>
          <div class="cart-panel">
            <h1 style="margin:0 0 4px;font-size:26px;font-weight:500;">Shopping Cart</h1>
            <div style="border-bottom:1px solid #e7e7e7;padding-bottom:10px;display:flex;justify-content:space-between;color:#565959;font-size:13px;">
              <span>${items.length ? "In-stock items ready for dispatch" : "Your Amazon Cart is empty."}</span>
              <span>Price</span>
            </div>

            ${
              items.length
                ? items.map((item) => `
                    <div class="cart-item-row">
                      <div class="cart-item-img" data-action="open-product" data-id="${item.id}">
                        ${getArtwork(item.artwork)}
                      </div>
                      <div>
                        <a href="#" data-action="open-product" data-id="${item.id}" style="font-size:16px;font-weight:500;color:#0f1111;">
                          ${escapeHtml(item.title)}
                        </a>
                        <div style="color:#067d62;font-size:12px;margin:4px 0;">In stock • ${item.prime ? `<span class="prime-badge"><span class="check">✓</span>prime</span>` : ""}</div>
                        <label style="font-size:12.5px;display:flex;align-items:center;gap:6px;margin-top:4px;cursor:pointer;">
                          <input type="checkbox" class="cart-gift-cb" data-id="${item.id}" ${item.gift ? "checked" : ""} />
                          This will be a gift
                        </label>
                        <div class="cart-item-controls">
                          <div class="qty-stepper">
                            <button type="button" class="qty-dec" data-id="${item.id}">${item.qty === 1 ? "🗑" : "−"}</button>
                            <span>${item.qty}</span>
                            <button type="button" class="qty-inc" data-id="${item.id}">+</button>
                          </div>
                          <button type="button" class="text-link-btn cart-del-btn" data-id="${item.id}">Delete</button>
                          <button type="button" class="text-link-btn cart-save-btn" data-id="${item.id}">Save for later</button>
                        </div>
                      </div>
                      <div style="text-align:right;font-weight:700;font-size:17px;">
                        ₹${formatINR(item.price * item.qty)}
                      </div>
                    </div>
                  `).join("")
                : `<div style="padding:36px 0;text-align:center;">
                     <p style="font-size:15px;color:#565959;">Check your saved items below or explore today's Black Friday deals.</p>
                     <button type="button" class="amz-btn amz-btn-primary" id="cartContinueBtn">Continue shopping</button>
                   </div>`
            }

            ${
              items.length
                ? `<div style="text-align:right;padding-top:14px;font-size:18px;">
                     Subtotal (${totalCount} ${totalCount === 1 ? "item" : "items"}): <strong>₹${formatINR(subtotal)}</strong>
                   </div>`
                : ""
            }
          </div>

          ${
            savedItems.length
              ? `<div class="cart-panel" style="margin-top:16px;">
                   <h2 style="margin:0 0 12px;font-size:19px;">Saved for later (${savedItems.length} ${savedItems.length === 1 ? "item" : "items"})</h2>
                   <div class="shelf-grid">
                     ${savedItems.map((p) => `
                       <div class="product-card">
                         <div class="product-img-box" data-action="open-product" data-id="${p.id}">${getArtwork(p.artwork)}</div>
                         <div class="product-title" data-action="open-product" data-id="${p.id}">${escapeHtml(p.title)}</div>
                         <div class="price-current" style="font-size:17px;margin-bottom:8px;">₹${formatINR(p.price)}</div>
                         <button type="button" class="amz-btn amz-btn-secondary amz-btn-sm full-width move-cart-btn" data-id="${p.id}">Move to Cart</button>
                       </div>
                     `).join("")}
                   </div>
                 </div>`
              : ""
          }
        </div>

        <aside class="summary-panel">
          ${
            subtotal >= 499
              ? `<div style="color:#067d62;font-size:13px;margin-bottom:10px;">✔ Your order is eligible for <strong>FREE Delivery</strong>.</div>`
              : subtotal > 0
              ? `<div style="font-size:13px;margin-bottom:10px;">Add <strong>₹${formatINR(499 - subtotal)}</strong> more for <strong>FREE Delivery</strong>.</div>`
              : ""
          }
          <div style="font-size:18px;margin-bottom:12px;">
            Subtotal (${totalCount} items): <strong>₹${formatINR(subtotal)}</strong>
          </div>
          ${discount > 0 ? `<div style="color:#067d62;font-size:13.5px;margin-bottom:6px;">Promo (${coupon.code}): −₹${formatINR(discount)} <button type="button" class="text-link-btn" id="clearCouponBtn">Remove</button></div>` : ""}
          ${deliveryFee > 0 ? `<div style="font-size:13px;color:#565959;margin-bottom:6px;">Delivery fee: ₹${deliveryFee}</div>` : ""}
          <div style="font-size:16px;font-weight:700;padding-top:8px;border-top:1px solid #eee;margin-bottom:14px;">
            Order Total: ₹${formatINR(total)}
          </div>

          <button type="button" class="amz-btn amz-btn-primary full-width" id="proceedBuyBtn" ${items.length ? "" : "disabled"}>
            Proceed to Buy
          </button>

          <form class="coupon-box" id="couponForm">
            <input type="text" id="couponInput" placeholder="Promo code (e.g. BLACKFRIDAY)" value="${coupon ? coupon.code : ""}" />
            <button type="submit" class="amz-btn amz-btn-secondary amz-btn-sm">Apply</button>
          </form>
          <div style="font-size:11.5px;color:#565959;">
            Try: <code>BLACKFRIDAY</code> (15% off), <code>SAVE10</code> (10% off), <code>FUN300</code>
          </div>
          ${mrpTotal > subtotal ? `<div style="margin-top:10px;font-size:12.5px;color:#067d62;font-weight:600;">You save ₹${formatINR(mrpTotal - subtotal + discount)} on this order!</div>` : ""}
        </aside>
      </div>
    </div>
  `;

  document.getElementById("cartContinueBtn")?.addEventListener("click", () => navigate({ view: "home" }));
  document.querySelectorAll(".qty-dec").forEach((b) => {
    b.addEventListener("click", () => {
      const item = store.state.cart.find((c) => c.id === b.dataset.id);
      if (item) store.updateCartQty(item.id, item.qty - 1);
    });
  });
  document.querySelectorAll(".qty-inc").forEach((b) => {
    b.addEventListener("click", () => {
      const item = store.state.cart.find((c) => c.id === b.dataset.id);
      if (item) store.updateCartQty(item.id, item.qty + 1);
    });
  });
  document.querySelectorAll(".cart-del-btn").forEach((b) => {
    b.addEventListener("click", () => store.removeFromCart(b.dataset.id));
  });
  document.querySelectorAll(".cart-save-btn").forEach((b) => {
    b.addEventListener("click", () => {
      store.saveForLater(b.dataset.id);
      showToast("Saved for later");
    });
  });
  document.querySelectorAll(".move-cart-btn").forEach((b) => {
    b.addEventListener("click", () => store.moveToCart(b.dataset.id));
  });
  document.querySelectorAll(".cart-gift-cb").forEach((cb) => {
    cb.addEventListener("change", () => store.toggleGift(cb.dataset.id));
  });
  document.getElementById("couponForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const res = store.applyCoupon(document.getElementById("couponInput").value);
    showToast(res.message);
  });
  document.getElementById("clearCouponBtn")?.addEventListener("click", () => store.clearCoupon());
  document.getElementById("proceedBuyBtn")?.addEventListener("click", () => {
    if (items.length) navigate({ view: "checkout" });
  });
}

function openCartDrawer() {
  renderCartDrawerContent();
  cartDrawer.classList.remove("hidden");
  cartDrawerBackdrop.classList.remove("hidden");
}

function closeCartDrawer() {
  cartDrawer.classList.add("hidden");
  cartDrawerBackdrop.classList.add("hidden");
}

function renderCartDrawerContent() {
  const { items, subtotal } = store.getCartTotals();
  if (!items.length) {
    cartDrawerBody.innerHTML = `<p style="color:#565959;">Your cart is empty.</p>`;
    return;
  }
  cartDrawerBody.innerHTML = `
    <div style="padding-bottom:12px;border-bottom:1px solid #eee;margin-bottom:12px;">
      <div style="font-size:15px;">Subtotal: <strong>₹${formatINR(subtotal)}</strong></div>
      <div style="font-size:12px;color:#067d62;margin:4px 0 10px;">${subtotal >= 499 ? "Eligible for FREE Delivery" : `Add ₹${formatINR(499 - subtotal)} for FREE Delivery`}</div>
      <button type="button" class="amz-btn amz-btn-primary full-width" id="drawerCheckoutBtn" style="margin-bottom:8px;">Proceed to Buy (${store.getCartCount()} items)</button>
      <button type="button" class="amz-btn amz-btn-secondary full-width" id="drawerGoCartBtn">Go to Cart</button>
    </div>
    ${items.map((item) => `
      <div style="display:flex;gap:10px;padding:10px 0;border-bottom:1px solid #f0f0f0;">
        <div style="width:64px;height:64px;background:#f7f7f7;border-radius:6px;padding:4px;flex-shrink:0;">
          ${getArtwork(item.artwork)}
        </div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.title)}</div>
          <div style="font-weight:700;margin:3px 0;">₹${formatINR(item.price)} × ${item.qty}</div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="amz-btn amz-btn-secondary amz-btn-sm drawer-dec" data-id="${item.id}">−</button>
            <button type="button" class="amz-btn amz-btn-secondary amz-btn-sm drawer-inc" data-id="${item.id}">+</button>
            <button type="button" class="text-link-btn drawer-del" data-id="${item.id}">Remove</button>
          </div>
        </div>
      </div>
    `).join("")}
  `;

  document.getElementById("drawerCheckoutBtn")?.addEventListener("click", () => {
    closeCartDrawer();
    navigate({ view: "checkout" });
  });
  document.getElementById("drawerGoCartBtn")?.addEventListener("click", () => {
    closeCartDrawer();
    navigate({ view: "cart" });
  });
  cartDrawerBody.querySelectorAll(".drawer-dec").forEach((b) => {
    b.addEventListener("click", () => {
      const it = store.state.cart.find((c) => c.id === b.dataset.id);
      if (it) store.updateCartQty(it.id, it.qty - 1);
      renderCartDrawerContent();
    });
  });
  cartDrawerBody.querySelectorAll(".drawer-inc").forEach((b) => {
    b.addEventListener("click", () => {
      const it = store.state.cart.find((c) => c.id === b.dataset.id);
      if (it) store.updateCartQty(it.id, it.qty + 1);
      renderCartDrawerContent();
    });
  });
  cartDrawerBody.querySelectorAll(".drawer-del").forEach((b) => {
    b.addEventListener("click", () => {
      store.removeFromCart(b.dataset.id);
      renderCartDrawerContent();
    });
  });
}

/* ==========================================================================
   CHECKOUT & ORDER CONFIRMATION VIEW
   ========================================================================== */
function renderCheckoutView() {
  if (routerState.lastOrderId) {
    const order = store.state.orders.find((o) => o.id === routerState.lastOrderId);
    appRoot.innerHTML = `
      <div class="page-shell" style="max-width:760px;">
        <div class="shelf-card" style="border-left:6px solid #067d62;padding:28px;">
          <h1 style="margin:0 0 8px;color:#067d62;font-size:24px;">✔ Order placed, thank you!</h1>
          <p style="margin:0 0 14px;font-size:15px;">Confirmation will be sent to your email. Order ID: <strong>${escapeHtml(order?.id || routerState.lastOrderId)}</strong></p>
          <div style="background:#f7fafa;padding:14px;border-radius:6px;border:1px solid #d5d9d9;margin-bottom:18px;">
            <div><strong>Delivery to:</strong> ${escapeHtml(order?.address || store.state.locationLabel)}</div>
            <div style="margin-top:4px;"><strong>Estimated delivery:</strong> Tomorrow by 9 PM</div>
            <div style="margin-top:4px;"><strong>Total Paid:</strong> ₹${formatINR(order?.total || 0)} (${escapeHtml(order?.payment || "")})</div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="amz-btn amz-btn-primary" id="confirmOrdersBtn">Review or edit your orders</button>
            <button type="button" class="amz-btn amz-btn-secondary" id="confirmHomeBtn">Continue shopping</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById("confirmOrdersBtn")?.addEventListener("click", () => {
      routerState.lastOrderId = null;
      navigate({ view: "orders" });
    });
    document.getElementById("confirmHomeBtn")?.addEventListener("click", () => {
      routerState.lastOrderId = null;
      navigate({ view: "home" });
    });
    return;
  }

  const { items, subtotal, deliveryFee, discount, total } = store.getCartTotals();
  if (!items.length) {
    navigate({ view: "cart" });
    return;
  }

  appRoot.innerHTML = `
    <div class="page-shell">
      <h1 style="margin:0 0 14px;font-size:24px;">Checkout (${store.getCartCount()} ${store.getCartCount() === 1 ? "item" : "items"})</h1>
      <div class="cart-layout">
        <div>
          <div class="checkout-step-card">
            <h3><span class="step-num">1</span> Select a delivery address</h3>
            ${store.state.addresses.map((addr) => `
              <label class="address-option ${store.state.selectedAddressId === addr.id ? "selected" : ""}">
                <input type="radio" name="checkoutAddr" value="${addr.id}" ${store.state.selectedAddressId === addr.id ? "checked" : ""} />
                <div>
                  <strong>${escapeHtml(addr.name)}</strong> • ${escapeHtml(addr.phone)}<br/>
                  <span>${escapeHtml(addr.line)}, ${escapeHtml(addr.cityStatePin)}</span>
                </div>
              </label>
            `).join("")}

            <details style="margin-top:10px;">
              <summary style="cursor:pointer;color:#007185;font-weight:600;">+ Add a new delivery address</summary>
              <form id="newAddrForm" style="margin-top:12px;">
                <input class="amz-input" id="addrName" placeholder="Full name" required />
                <input class="amz-input" id="addrPhone" placeholder="Mobile number" required />
                <input class="amz-input" id="addrLine" placeholder="Flat, House no., Building, Street" required />
                <input class="amz-input" id="addrCity" placeholder="City, State - PIN Code" required />
                <button type="submit" class="amz-btn amz-btn-secondary amz-btn-sm">Use this address</button>
              </form>
            </details>
          </div>

          <div class="checkout-step-card">
            <h3><span class="step-num">2</span> Payment method</h3>
            ${[
              { val: "Amazon Pay UPI", label: "Amazon Pay UPI (Instant • No OTP needed)" },
              { val: "Amazon Pay Balance", label: `Amazon Pay Balance (Available: ₹${formatINR(store.state.amazonPayBalance)})` },
              { val: "Credit or Debit Card", label: "Credit / Debit Card (HDFC, ICICI, SBI, Axis)" },
              { val: "Cash on Delivery", label: "Cash on Delivery / Pay on Delivery" }
            ].map((pm, idx) => `
              <label class="payment-option ${idx === 0 ? "selected" : ""}">
                <input type="radio" name="payMethod" value="${pm.val}" ${idx === 0 ? "checked" : ""} />
                <span><strong>${pm.label}</strong></span>
              </label>
            `).join("")}
          </div>

          <div class="checkout-step-card">
            <h3><span class="step-num">3</span> Review items and delivery</h3>
            ${items.map((item) => `
              <div style="display:flex;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid #f0f0f0;">
                <div style="width:58px;height:58px;background:#f7f7f7;border-radius:6px;padding:4px;">${getArtwork(item.artwork)}</div>
                <div style="flex:1;">
                  <div style="font-weight:500;">${escapeHtml(item.title)}</div>
                  <div style="font-size:12.5px;color:#067d62;">Delivery: ${getDeliveryDateText(item.deliveryDays)} • Qty: ${item.qty}</div>
                </div>
                <strong>₹${formatINR(item.price * item.qty)}</strong>
              </div>
            `).join("")}
          </div>
        </div>

        <aside class="summary-panel" style="border:1px solid #d5d9d9;border-radius:8px;">
          <button type="button" class="amz-btn amz-btn-primary full-width" id="placeOrderBtn" style="margin-bottom:12px;">
            Place your order
          </button>
          <p style="font-size:11.5px;color:#565959;text-align:center;margin:0 0 12px;">
            By placing your order, you agree to Amazon's privacy notice and conditions of use.
          </p>
          <h4 style="margin:0 0 10px;border-top:1px solid #eee;padding-top:12px;">Order Summary</h4>
          <div style="display:flex;justify-content:space-between;margin-bottom:5px;"><span>Items:</span><span>₹${formatINR(subtotal)}</span></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:5px;"><span>Delivery:</span><span>${deliveryFee ? `₹${deliveryFee}` : "FREE"}</span></div>
          ${discount > 0 ? `<div style="display:flex;justify-content:space-between;color:#067d62;margin-bottom:5px;"><span>Promo Discount:</span><span>−₹${formatINR(discount)}</span></div>` : ""}
          <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:700;color:#b12704;border-top:1px solid #eee;padding-top:10px;margin-top:8px;">
            <span>Order Total:</span><span>₹${formatINR(total)}</span>
          </div>
        </aside>
      </div>
    </div>
  `;

  document.querySelectorAll('input[name="checkoutAddr"]').forEach((r) => {
    r.addEventListener("change", () => {
      store.selectAddress(r.value);
      renderCheckoutView();
    });
  });

  document.querySelectorAll('input[name="payMethod"]').forEach((r) => {
    r.addEventListener("change", () => {
      document.querySelectorAll(".payment-option").forEach((el) => el.classList.remove("selected"));
      r.closest(".payment-option")?.classList.add("selected");
    });
  });

  document.getElementById("newAddrForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    store.addAddress({
      name: document.getElementById("addrName").value.trim(),
      phone: document.getElementById("addrPhone").value.trim(),
      line: document.getElementById("addrLine").value.trim(),
      cityStatePin: document.getElementById("addrCity").value.trim()
    });
    showToast("New delivery address added");
    renderCheckoutView();
  });

  document.getElementById("placeOrderBtn")?.addEventListener("click", () => {
    const pay = document.querySelector('input[name="payMethod"]:checked')?.value || "Amazon Pay UPI";
    const result = store.placeOrder(pay);
    if (result?.error) {
      showToast(result.error);
      return;
    }
    if (result?.order) {
      routerState.lastOrderId = result.order.id;
      renderCheckoutView();
    }
  });
}

/* ==========================================================================
   ORDERS, WISHLIST, COUPONS, AMAZON PAY, FUN ZONE & FLIGHTS
   ========================================================================== */
function renderOrdersView() {
  const orders = store.state.orders;
  appRoot.innerHTML = `
    <div class="page-shell" style="max-width:980px;">
      <h1 style="margin:0 0 16px;font-size:26px;font-weight:500;">Your Orders</h1>
      ${
        orders.length
          ? orders.map((order) => `
              <div class="order-card">
                <div class="order-card-head">
                  <div>ORDER PLACED<strong>${escapeHtml(order.date)}</strong></div>
                  <div>TOTAL<strong>₹${formatINR(order.total)}</strong></div>
                  <div>SHIP TO<strong>${escapeHtml(order.address)}</strong></div>
                  <div>ORDER # <strong>${escapeHtml(order.id)}</strong></div>
                </div>
                <div class="order-card-body">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                    <strong style="font-size:16px;color:${order.status === "Cancelled" ? "#cc0c39" : "#067d62"};">${escapeHtml(order.status)}</strong>
                    ${order.status === "Arriving Tomorrow" ? `<button type="button" class="amz-btn amz-btn-secondary amz-btn-sm cancel-order-btn" data-id="${order.id}">Cancel Order</button>` : ""}
                  </div>
                  ${order.items.map((it) => {
                    const p = store.getProduct(it.id);
                    if (!p) return "";
                    return `
                      <div style="display:flex;gap:14px;align-items:center;padding:8px 0;">
                        <div style="width:72px;height:72px;background:#f7f7f7;border-radius:6px;padding:6px;">${getArtwork(p.artwork)}</div>
                        <div style="flex:1;">
                          <a href="#" data-action="open-product" data-id="${p.id}" style="font-weight:600;">${escapeHtml(p.title)}</a>
                          <div style="font-size:12.5px;color:#565959;">Qty: ${it.qty} • ₹${formatINR(it.price)}</div>
                        </div>
                        <button type="button" class="amz-btn amz-btn-primary amz-btn-sm" data-action="add-cart" data-id="${p.id}">Buy it again</button>
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>
            `).join("")
          : `<div class="shelf-card">You haven't placed any orders yet.</div>`
      }
    </div>
  `;

  document.querySelectorAll(".cancel-order-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      store.cancelOrder(btn.dataset.id);
      showToast("Order cancelled");
      renderOrdersView();
    });
  });
}

function renderWishlistView() {
  const wishProducts = store.state.wishlist.map((id) => store.getProduct(id)).filter(Boolean);
  appRoot.innerHTML = `
    <div class="page-shell">
      <div class="shelf-card">
        <div class="shelf-header">
          <h2>Your Wish List (${wishProducts.length} items)</h2>
          <a href="#home" id="wishBackHome">Continue shopping ›</a>
        </div>
        ${
          wishProducts.length
            ? `<div class="results-grid">${wishProducts.map(renderProductCard).join("")}</div>`
            : `<p style="color:#565959;">Your Wish List is empty. Click the heart icon on any product to save it here.</p>`
        }
      </div>
    </div>
  `;
  document.getElementById("wishBackHome")?.addEventListener("click", (e) => {
    e.preventDefault();
    navigate({ view: "home" });
  });
}

function renderAmazonPayView() {
  appRoot.innerHTML = `
    <div class="page-shell" style="max-width:960px;">
      <div class="shelf-card" style="background:linear-gradient(135deg,#131921,#232f3e);color:#fff;">
        <h1 style="margin:0 0 6px;">Amazon Pay Balance</h1>
        <div style="font-size:34px;font-weight:800;color:#febd69;">₹${formatINR(store.state.amazonPayBalance)}</div>
        <p style="margin:6px 0 0;opacity:0.85;">Use Amazon Pay balance for 1-click checkout on shopping, bills &amp; flights.</p>
      </div>
      <div class="shelf-card">
        <h3 style="margin-top:0;">Add Money to Amazon Pay</h3>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          ${[500, 1000, 2000, 5000].map((amt) => `
            <button type="button" class="amz-btn amz-btn-secondary quick-topup-btn" data-amt="${amt}">+ ₹${formatINR(amt)}</button>
          `).join("")}
        </div>
        <form id="customTopupForm" style="display:flex;gap:8px;max-width:340px;">
          <input type="number" id="topupInput" class="amz-input" style="margin:0;" min="10" max="50000" placeholder="Enter amount in ₹" required />
          <button type="submit" class="amz-btn amz-btn-primary">Add Money</button>
        </form>
      </div>
    </div>
  `;
  document.querySelectorAll(".quick-topup-btn").forEach((b) => {
    b.addEventListener("click", () => {
      store.addAmazonPayMoney(Number(b.dataset.amt));
      showToast(`Added ₹${formatINR(b.dataset.amt)} to Amazon Pay`);
      renderAmazonPayView();
    });
  });
  document.getElementById("customTopupForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const amt = Number(document.getElementById("topupInput").value);
    if (amt > 0) {
      store.addAmazonPayMoney(amt);
      showToast(`Added ₹${formatINR(amt)} to Amazon Pay`);
      renderAmazonPayView();
    }
  });
}

function renderCouponsView() {
  appRoot.innerHTML = `
    <div class="page-shell" style="max-width:980px;">
      <div class="shelf-card">
        <h1 style="margin-top:0;">Amazon Coupons &amp; Bank Offers</h1>
        <div class="results-grid">
          ${COUPONS.map((c) => `
            <div class="product-card" style="padding:18px;">
              <div>
                <span class="deal-pill">COLLECT &amp; APPLY</span>
                <h3 style="margin:10px 0 6px;font-size:20px;"><code>${c.code}</code></h3>
                <p style="margin:0 0 14px;color:#565959;">${escapeHtml(c.desc)}</p>
              </div>
              <button type="button" class="amz-btn amz-btn-primary full-width apply-coupon-card-btn" data-code="${c.code}">
                ${store.state.appliedCoupon === c.code ? "✔ Applied to Cart" : "Apply Coupon"}
              </button>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
  document.querySelectorAll(".apply-coupon-card-btn").forEach((b) => {
    b.addEventListener("click", () => {
      store.state.appliedCoupon = b.dataset.code;
      store.notify();
      showToast(`Coupon ${b.dataset.code} saved! It will apply automatically in your Cart.`);
      renderCouponsView();
    });
  });
}

function renderFunZoneView() {
  appRoot.innerHTML = `
    <div class="page-shell" style="max-width:740px;">
      <div class="shelf-card" style="background:linear-gradient(155deg,#e00611,#8a0024);color:#fff;text-align:center;">
        <h1 style="margin:0 0 6px;font-size:28px;">🎡 Amazon Fun Zone — Spin &amp; Win</h1>
        <p style="margin:0 0 12px;">Spin the wheel to win up to ₹300 Amazon Pay Cashback or instant promo codes!</p>
        <div class="wheel-stage">
          <div class="wheel-pointer"></div>
          <div class="spin-wheel-disc" id="spinWheelDisc">
            <div class="wheel-center-hub">FUN<br/>ZONE</div>
          </div>
          <button type="button" class="amz-btn amz-btn-primary" id="spinWheelBtn" style="font-size:16px;padding:10px 28px;">
            ${store.state.spinClaimed ? "Spin Again for Fun!" : "Tap to Spin & Win ₹300"}
          </button>
          <div id="spinResultBox" style="font-size:17px;font-weight:700;min-height:28px;"></div>
        </div>
      </div>
    </div>
  `;

  document.getElementById("spinWheelBtn")?.addEventListener("click", () => {
    const disc = document.getElementById("spinWheelDisc");
    const resultBox = document.getElementById("spinResultBox");
    const deg = 1440 + Math.floor(Math.random() * 360);
    disc.style.transform = `rotate(${deg}deg)`;
    resultBox.textContent = "Spinning...";
    setTimeout(() => {
      if (!store.state.spinClaimed) {
        store.claimSpinPrize({ payCredit: 300, coupon: "BLACKFRIDAY" });
        resultBox.textContent = "🎉 Congratulations! ₹300 added to Amazon Pay Balance + BLACKFRIDAY coupon unlocked!";
      } else {
        resultBox.textContent = "🎉 Lucky Spin! Use code FUN300 or BLACKFRIDAY at checkout!";
      }
    }, 3250);
  });
}

function renderFlightsView() {
  appRoot.innerHTML = `
    <div class="page-shell" style="max-width:900px;">
      <div class="shelf-card">
        <h1 style="margin-top:0;">✈️ Amazon Pay Flights</h1>
        <p style="color:#565959;">Zero convenience fee for Prime members • Instant bank discounts</p>
        <form id="flightSearchForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:18px;">
          <input class="amz-input" style="margin:0;" id="flFrom" value="Pune (PNQ)" required />
          <input class="amz-input" style="margin:0;" id="flTo" value="New Delhi (DEL)" required />
          <input class="amz-input" style="margin:0;" type="date" id="flDate" value="2026-12-05" required />
          <button type="submit" class="amz-btn amz-btn-primary">Search Flights</button>
        </form>
        <div id="flightResults"></div>
      </div>
    </div>
  `;
  const renderFlightsList = () => {
    const from = document.getElementById("flFrom").value;
    const to = document.getElementById("flTo").value;
    const flights = [
      { airline: "IndiGo 6E-2142", time: "07:15 → 09:30", dur: "2h 15m Non-stop", price: 4899 },
      { airline: "Air India AI-852", time: "13:40 → 15:55", dur: "2h 15m Non-stop", price: 5340 },
      { airline: "Akasa Air QP-1314", time: "19:20 → 21:40", dur: "2h 20m Non-stop", price: 4650 }
    ];
    document.getElementById("flightResults").innerHTML = flights.map((f) => `
      <div style="display:flex;justify-content:space-between;align-items:center;border:1px solid #d5d9d9;border-radius:8px;padding:14px;margin-bottom:10px;flex-wrap:wrap;gap:10px;">
        <div>
          <strong>${f.airline}</strong>
          <div style="font-size:13px;color:#565959;">${escapeHtml(from)} to ${escapeHtml(to)} • ${f.time} (${f.dur})</div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;">
          <strong style="font-size:18px;">₹${formatINR(f.price)}</strong>
          <button type="button" class="amz-btn amz-btn-buy amz-btn-sm book-flight-btn" data-airline="${f.airline}">Book</button>
        </div>
      </div>
    `).join("");
    document.querySelectorAll(".book-flight-btn").forEach((b) => {
      b.addEventListener("click", () => showToast(`Flight ${b.dataset.airline} reserved! Check your email for itinerary.`));
    });
  };
  renderFlightsList();
  document.getElementById("flightSearchForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    renderFlightsList();
  });
}

/* ==========================================================================
   MODALS: LOCATION, SIGN IN, INFO
   ========================================================================== */
function openModal(html) {
  modalContent.innerHTML = html;
  modalBackdrop.classList.remove("hidden");
}

function closeModal() {
  modalBackdrop.classList.add("hidden");
}

function openLocationModal() {
  openModal(`
    <div class="modal-header-strip">Choose your location</div>
    <p style="font-size:13px;color:#565959;margin-top:0;">Delivery options and speeds may vary for different locations</p>
    <div style="margin-bottom:14px;">
      ${Object.entries(PINCODE_DIRECTORY).slice(0, 4).map(([pin, name]) => `
        <button type="button" class="amz-btn amz-btn-secondary full-width quick-pin-btn" data-pin="${pin}" style="margin-bottom:6px;justify-content:flex-start;">
          📍 ${name}
        </button>
      `).join("")}
    </div>
    <form id="pinForm">
      <label style="font-size:13px;font-weight:700;display:block;margin-bottom:6px;">or enter an Indian pincode</label>
      <div style="display:flex;gap:8px;">
        <input class="amz-input" style="margin:0;" id="pinInput" maxlength="6" pattern="\\d{6}" placeholder="e.g. 411005" value="${escapeHtml(store.state.pincode)}" required />
        <button type="submit" class="amz-btn amz-btn-primary">Apply</button>
      </div>
    </form>
  `);
  document.querySelectorAll(".quick-pin-btn").forEach((b) => {
    b.addEventListener("click", () => {
      store.setLocation(b.dataset.pin);
      closeModal();
      showToast(`Delivery location updated to ${store.state.locationLabel}`);
      renderApp();
    });
  });
  document.getElementById("pinForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    store.setLocation(document.getElementById("pinInput").value);
    closeModal();
    showToast(`Delivery location updated to ${store.state.locationLabel}`);
    renderApp();
  });
}

function openSignInModal(isRegister = false) {
  openModal(`
    <div class="modal-header-strip">${isRegister ? "Create Account" : "Sign in"}</div>
    <form id="signInForm">
      <label style="font-size:13px;font-weight:700;">Your Name</label>
      <input class="amz-input" id="authName" placeholder="e.g. Aditi Sharma" required />
      <label style="font-size:13px;font-weight:700;">Email or mobile phone number</label>
      <input class="amz-input" id="authEmail" type="email" placeholder="aditi@example.com" required />
      <label style="font-size:13px;font-weight:700;">Password</label>
      <input class="amz-input" id="authPass" type="password" placeholder="At least 6 characters" minlength="4" required />
      <button type="submit" class="amz-btn amz-btn-primary full-width">Continue</button>
    </form>
    <p style="font-size:12px;color:#565959;margin-bottom:0;">By continuing, you agree to Amazon's Conditions of Use and Privacy Notice.</p>
  `);
  document.getElementById("signInForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    store.signIn(document.getElementById("authName").value, document.getElementById("authEmail").value);
    closeModal();
    showToast(`Welcome, ${store.state.user.name}!`);
  });
}

/* ==========================================================================
   MASTER RENDER & EVENT DELEGATION
   ========================================================================== */
function renderApp() {
  syncHeader();
  switch (routerState.view) {
    case "catalog":
      renderCatalogView();
      break;
    case "product":
      renderProductView();
      break;
    case "cart":
      renderCartView();
      break;
    case "checkout":
      renderCheckoutView();
      break;
    case "orders":
      renderOrdersView();
      break;
    case "wishlist":
      renderWishlistView();
      break;
    case "amazon-pay":
      renderAmazonPayView();
      break;
    case "coupons":
      renderCouponsView();
      break;
    case "funzone":
      renderFunZoneView();
      break;
    case "flights":
      renderFlightsView();
      break;
    default:
      renderHomeView();
  }
}

function openQuickViewModal(id) {
  const product = store.getProduct(id);
  if (!product) return;
  const pct = getDiscountPct(product.price, product.mrp);
  openModal(`
    <div class="modal-header-strip">Quick View</div>
    <div style="display:grid;grid-template-columns:150px 1fr;gap:16px;align-items:start;">
      <div style="background:#f7f7f7;border-radius:8px;overflow:hidden;height:150px;display:flex;align-items:center;justify-content:center;">
        ${getArtwork(product.artwork, product.title)}
      </div>
      <div>
        <div style="font-size:12px;color:#007185;font-weight:700;">${escapeHtml(product.brand)}</div>
        <h3 style="margin:4px 0 6px;font-size:15px;line-height:1.3;">${escapeHtml(product.title)}</h3>
        <div class="product-rating-row"><span class="stars">${renderStars(product.rating)}</span> <span class="rating-count">${formatINR(product.reviewsCount)}</span></div>
        <div class="product-price-row" style="margin:6px 0;">
          <span class="price-current">₹${formatINR(product.price)}</span>
          ${product.mrp > product.price ? `<span class="price-mrp">₹${formatINR(product.mrp)}</span>` : ""}
          ${pct > 0 ? `<span class="price-discount">(${pct}% off)</span>` : ""}
        </div>
        <div style="font-size:12px;color:#067d62;margin-bottom:10px;">FREE delivery ${getDeliveryDateText(product.deliveryDays)}</div>
      </div>
    </div>
    <ul class="pdp-highlights" style="margin:12px 0 16px;">
      ${product.highlights.slice(0, 3).map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
    </ul>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button type="button" class="amz-btn amz-btn-primary" id="qvAddCartBtn" style="flex:1;">Add to Cart</button>
      <button type="button" class="amz-btn amz-btn-buy" id="qvBuyNowBtn" style="flex:1;">Buy Now</button>
      <button type="button" class="amz-btn amz-btn-secondary full-width" id="qvFullBtn">View Full Product Details ›</button>
    </div>
  `);
  document.getElementById("qvAddCartBtn")?.addEventListener("click", () => {
    store.addToCart(product.id, 1);
    closeModal();
    showToast("Added to Cart");
    openCartDrawer();
  });
  document.getElementById("qvBuyNowBtn")?.addEventListener("click", () => {
    store.addToCart(product.id, 1);
    closeModal();
    navigate({ view: "checkout" });
  });
  document.getElementById("qvFullBtn")?.addEventListener("click", () => {
    closeModal();
    openProduct(product.id);
  });
}

function initEventListeners() {
  store.subscribe(() => {
    syncHeader();
    if (routerState.view === "cart") renderCartView();
    if (routerState.view === "wishlist") renderWishlistView();
  });

  // Global delegated product card actions
  appRoot.addEventListener("click", (e) => {
    const target = e.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;
    const id = target.dataset.id;
    if (action === "quick-view") {
      e.preventDefault();
      e.stopPropagation();
      openQuickViewModal(id);
    } else if (action === "open-product") {
      e.preventDefault();
      openProduct(id);
    } else if (action === "add-cart") {
      store.addToCart(id, 1);
      const badge = document.getElementById("headerCartCount");
      badge?.classList.remove("cart-pop");
      void badge?.offsetWidth;
      badge?.classList.add("cart-pop");
      const orig = target.textContent;
      target.textContent = "✓ Added";
      setTimeout(() => {
        if (target.isConnected) target.textContent = orig;
      }, 1100);
      showToast("Added to Cart");
      openCartDrawer();
    } else if (action === "toggle-wish") {
      const added = store.toggleWishlist(id);
      target.classList.toggle("active", added);
      target.textContent = added ? "♥" : "♡";
      showToast(added ? "Added to Wish List" : "Removed from Wish List");
    }
  });

  // Header Logo & Footer Logo
  [document.getElementById("logoBtn"), document.getElementById("footerLogoBtn")].forEach((el) => {
    el?.addEventListener("click", (e) => {
      e.preventDefault();
      routerState.lastOrderId = null;
      navigate({ view: "home" });
    });
  });

  // Location & Cart & Orders header links
  document.getElementById("locationBtn")?.addEventListener("click", openLocationModal);
  document.getElementById("ddLocationLink")?.addEventListener("click", (e) => {
    e.preventDefault();
    openLocationModal();
  });
  document.getElementById("cartBtn")?.addEventListener("click", (e) => {
    e.preventDefault();
    navigate({ view: "cart" });
  });
  document.getElementById("ordersBtn")?.addEventListener("click", (e) => {
    e.preventDefault();
    navigate({ view: "orders" });
  });
  document.getElementById("ddSignOutLink")?.addEventListener("click", (e) => {
    e.preventDefault();
    store.signOut();
    showToast("Signed out");
  });

  // Language switcher
  document.querySelectorAll('input[name="siteLang"]').forEach((r) => {
    r.addEventListener("change", () => {
      store.setLanguage(r.value);
      showToast(`Language set to ${r.value}`);
    });
  });

  // Search Bar + Autocomplete
  const searchCategory = document.getElementById("searchCategory");
  const searchInput = document.getElementById("searchInput");
  const searchClearBtn = document.getElementById("searchClearBtn");
  const suggestionsBox = document.getElementById("searchSuggestions");

  searchCategory?.addEventListener("change", () => {
    document.getElementById("scopeDisplay").textContent = `${searchCategory.value} ▾`;
  });

  searchInput?.addEventListener("input", () => {
    const val = searchInput.value.trim();
    searchClearBtn.classList.toggle("hidden", !val);
    if (!val) {
      suggestionsBox.classList.add("hidden");
      return;
    }
    const q = val.toLowerCase();
    const matches = PRODUCTS.filter(
      (p) => p.title.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    ).slice(0, 6);

    if (!matches.length) {
      suggestionsBox.classList.add("hidden");
      return;
    }
    suggestionsBox.innerHTML = matches.map((m) => `
      <div class="suggestion-item" data-sug-id="${m.id}">
        <span>${escapeHtml(m.title.slice(0, 58))}${m.title.length > 58 ? "..." : ""}</span>
        <span class="suggestion-meta">${escapeHtml(m.category)} • ₹${formatINR(m.price)}</span>
      </div>
    `).join("");
    suggestionsBox.classList.remove("hidden");
    suggestionsBox.querySelectorAll(".suggestion-item").forEach((item) => {
      item.addEventListener("click", () => {
        suggestionsBox.classList.add("hidden");
        openProduct(item.dataset.sugId);
      });
    });
  });

  searchClearBtn?.addEventListener("click", () => {
    searchInput.value = "";
    searchClearBtn.classList.add("hidden");
    suggestionsBox.classList.add("hidden");
    searchInput.focus();
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-search")) {
      suggestionsBox.classList.add("hidden");
    }
  });

  document.getElementById("searchForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    suggestionsBox.classList.add("hidden");
    openCategory(searchCategory.value, { query: searchInput.value.trim() });
  });

  // Sub-navigation & Sidebar & Footer navigation
  document.querySelectorAll("[data-category]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      closeSidebar();
      openCategory(el.dataset.category);
    });
  });

  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      closeSidebar();
      const target = el.dataset.nav;
      if (target === "deals" || target === "bestsellers" || target === "new-releases") {
        openCategory("All", { tag: target });
      } else {
        navigate({ view: target });
      }
    });
  });

  // Footer info links
  document.querySelectorAll("[data-info]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const title = el.textContent.trim();
      openModal(`
        <div class="modal-header-strip">${escapeHtml(title)}</div>
        <p>Welcome to <strong>Amazon.in</strong> — India's trusted online shopping destination for Mobiles, Electronics, Fashion, Home &amp; Kitchen, Books, and more.</p>
        <p style="color:#565959;font-size:13px;">100% Purchase Protection • Easy Returns • Fast Prime Delivery across 19,000+ Indian PIN codes.</p>
        <button type="button" class="amz-btn amz-btn-primary" id="infoCloseBtn">Got it</button>
      `);
      document.getElementById("infoCloseBtn")?.addEventListener("click", closeModal);
    });
  });

  // Sidebar controls
  const closeSidebar = () => {
    amzSidebar.classList.add("hidden");
    sidebarBackdrop.classList.add("hidden");
  };
  document.getElementById("openSidebarBtn")?.addEventListener("click", () => {
    amzSidebar.classList.remove("hidden");
    sidebarBackdrop.classList.remove("hidden");
  });
  document.getElementById("closeSidebarBtn")?.addEventListener("click", closeSidebar);
  sidebarBackdrop?.addEventListener("click", closeSidebar);

  // Cart drawer & modal close controls
  document.getElementById("closeCartDrawerBtn")?.addEventListener("click", closeCartDrawer);
  cartDrawerBackdrop?.addEventListener("click", closeCartDrawer);
  document.getElementById("modalCloseBtn")?.addEventListener("click", closeModal);
  modalBackdrop?.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  // Back to top
  document.getElementById("backToTopBtn")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

initEventListeners();
renderApp();
