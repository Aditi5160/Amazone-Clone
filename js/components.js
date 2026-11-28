/**
 * Reusable UI Rendering Helpers
 */
import { getArtwork } from "./illustrations.js";
import { store } from "./store.js";

export function formatINR(num) {
  return Number(num).toLocaleString("en-IN");
}

export function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.4 ? 1 : 0;
  const empty = 5 - full - half;
  return `${"★".repeat(full)}${half ? "★" : ""}${"☆".repeat(empty)}`;
}

export function getDiscountPct(price, mrp) {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function getDeliveryDateText(days = 1) {
  const target = new Date();
  target.setDate(target.getDate() + days);
  return days <= 1 ? "Tomorrow" : target.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderProductCard(product, opts = {}) {
  const pct = getDiscountPct(product.price, product.mrp);
  const inWish = store.state.wishlist.includes(product.id);
  const delivery = getDeliveryDateText(product.deliveryDays);
  const cardCls = opts.carousel ? "product-card shelf-card-item" : "product-card";

  return `
    <article class="${cardCls}" data-product-id="${product.id}">
      <button type="button" class="product-wish-btn ${inWish ? "active" : ""}" data-action="toggle-wish" data-id="${product.id}" title="Add to Wish List">
        ${inWish ? "♥" : "♡"}
      </button>
      <div class="product-img-box" data-action="open-product" data-id="${product.id}">
        ${getArtwork(product.artwork, product.title)}
        <button type="button" class="quick-view-pill" data-action="quick-view" data-id="${product.id}">Quick View</button>
      </div>
      <div>
        ${
          product.deal
            ? `<div class="deal-badge-row">
                 <span class="deal-pill">${pct >= 50 ? `${pct}% off` : "Black Friday Deal"}</span>
                 <span class="deal-sub-tag">Limited time deal</span>
               </div>`
            : ""
        }
        ${
          opts.showClaimBar && product.claimedPct
            ? `<div class="claimed-bar-wrap">
                 <div class="claimed-bar-track"><div class="claimed-bar-fill" style="width:${product.claimedPct}%"></div></div>
                 <span>${product.claimedPct}% claimed</span>
               </div>`
            : ""
        }
        <h3 class="product-title" data-action="open-product" data-id="${product.id}">${escapeHtml(product.title)}</h3>
        <div class="product-rating-row">
          <span class="stars">${renderStars(product.rating)}</span>
          <span class="rating-count">${formatINR(product.reviewsCount)}</span>
        </div>
        <div class="product-price-row">
          <span class="price-current"><span class="price-symbol">₹</span>${formatINR(product.price)}</span>
          ${product.mrp > product.price ? `<span class="price-mrp">₹${formatINR(product.mrp)}</span>` : ""}
          ${pct > 0 ? `<span class="price-discount">(${pct}% off)</span>` : ""}
        </div>
        <div class="product-delivery">
          ${product.prime ? `<span class="prime-badge"><span class="check">✓</span>prime</span> ` : ""}
          FREE delivery <strong>${delivery}</strong>
        </div>
        <div class="product-card-actions">
          <button type="button" class="amz-btn amz-btn-primary amz-btn-sm full-width" data-action="add-cart" data-id="${product.id}">
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  `;
}
