/**
 * Reactive LocalStorage-backed Application State
 */
import { PRODUCTS, COUPONS, PINCODE_DIRECTORY } from "./data.js";

const STORAGE_KEY = "amazon_in_clone_v1";

const DEFAULT_STATE = {
  user: null, // { name, email }
  pincode: "411005",
  locationLabel: "Pune 411005",
  language: "EN",
  cart: [], // [{ id, qty, gift }]
  savedForLater: [], // [id]
  wishlist: ["p-kindle", "p-ssd"],
  appliedCoupon: null,
  amazonPayBalance: 1250,
  spinClaimed: false,
  addresses: [
    {
      id: "addr-1",
      name: "Aditi Sharma",
      phone: "+91 98230 45120",
      line: "Flat 402, Emerald Residency, FC Road, Shivajinagar",
      cityStatePin: "Pune, Maharashtra - 411005"
    },
    {
      id: "addr-2",
      name: "Aditi Sharma (Work)",
      phone: "+91 98230 45120",
      line: "Tower B, Magarpatta Cybercity, Hadapsar",
      cityStatePin: "Pune, Maharashtra - 411028"
    }
  ],
  selectedAddressId: "addr-1",
  orders: [
    {
      id: "408-9214563-1128904",
      date: "21 Nov 2026",
      status: "Delivered",
      total: 1299,
      payment: "Amazon Pay UPI",
      address: "Flat 402, Emerald Residency, FC Road, Pune - 411005",
      items: [{ id: "p-speaker", qty: 1, price: 1299 }]
    }
  ],
  reviewsByProduct: {} // { [productId]: [{ author, rating, title, body, date }] }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_STATE), ...parsed };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

class Store {
  constructor() {
    this.state = loadState();
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    for (const fn of this.listeners) fn(this.state);
  }

  getProduct(id) {
    return PRODUCTS.find((p) => p.id === id);
  }

  getCartCount() {
    return this.state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  getCartDetailed() {
    return this.state.cart
      .map((entry) => {
        const product = this.getProduct(entry.id);
        return product ? { ...product, qty: entry.qty, gift: !!entry.gift } : null;
      })
      .filter(Boolean);
  }

  getCartTotals() {
    const items = this.getCartDetailed();
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const mrpTotal = items.reduce((sum, item) => sum + item.mrp * item.qty, 0);
    const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 40;

    let discount = 0;
    const coupon = COUPONS.find((c) => c.code === this.state.appliedCoupon);
    if (coupon && subtotal >= coupon.minOrder) {
      discount = coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
    }

    const total = Math.max(0, subtotal - discount + deliveryFee);
    return { items, subtotal, mrpTotal, deliveryFee, discount, total, coupon };
  }

  addToCart(id, qty = 1) {
    const existing = this.state.cart.find((item) => item.id === id);
    if (existing) {
      existing.qty = Math.min(10, existing.qty + qty);
    } else {
      this.state.cart.push({ id, qty: Math.min(10, qty), gift: false });
    }
    this.state.savedForLater = this.state.savedForLater.filter((x) => x !== id);
    this.notify();
  }

  updateCartQty(id, qty) {
    if (qty <= 0) {
      this.removeFromCart(id);
      return;
    }
    const item = this.state.cart.find((c) => c.id === id);
    if (item) {
      item.qty = Math.min(10, qty);
      this.notify();
    }
  }

  toggleGift(id) {
    const item = this.state.cart.find((c) => c.id === id);
    if (item) {
      item.gift = !item.gift;
      this.notify();
    }
  }

  removeFromCart(id) {
    this.state.cart = this.state.cart.filter((c) => c.id !== id);
    this.notify();
  }

  saveForLater(id) {
    this.removeFromCart(id);
    if (!this.state.savedForLater.includes(id)) {
      this.state.savedForLater.push(id);
    }
    this.notify();
  }

  moveToCart(id) {
    this.state.savedForLater = this.state.savedForLater.filter((x) => x !== id);
    this.addToCart(id, 1);
  }

  toggleWishlist(id) {
    if (this.state.wishlist.includes(id)) {
      this.state.wishlist = this.state.wishlist.filter((x) => x !== id);
      this.notify();
      return false;
    } else {
      this.state.wishlist.push(id);
      this.notify();
      return true;
    }
  }

  applyCoupon(code) {
    const normalized = String(code || "").trim().toUpperCase();
    const coupon = COUPONS.find((c) => c.code === normalized);
    if (!coupon) return { ok: false, message: "Invalid promo code. Try BLACKFRIDAY or SAVE10." };
    const { subtotal } = this.getCartTotals();
    if (subtotal < coupon.minOrder) {
      return { ok: false, message: `Minimum order of ₹${coupon.minOrder.toLocaleString("en-IN")} required for ${coupon.code}.` };
    }
    this.state.appliedCoupon = coupon.code;
    this.notify();
    return { ok: true, message: `${coupon.code} applied!` };
  }

  clearCoupon() {
    this.state.appliedCoupon = null;
    this.notify();
  }

  setLocation(pincode, customCity) {
    const clean = String(pincode).trim().slice(0, 6);
    const label = customCity?.trim()
      ? `${customCity.trim()} ${clean}`
      : PINCODE_DIRECTORY[clean] || `India ${clean}`;
    this.state.pincode = clean;
    this.state.locationLabel = label;
    this.notify();
  }

  setLanguage(lang) {
    this.state.language = lang;
    this.notify();
  }

  signIn(name, email) {
    this.state.user = { name: name.trim(), email: email.trim() };
    this.notify();
  }

  signOut() {
    this.state.user = null;
    this.notify();
  }

  addAddress(addr) {
    const id = `addr-${Date.now()}`;
    this.state.addresses.unshift({ id, ...addr });
    this.state.selectedAddressId = id;
    this.notify();
  }

  selectAddress(id) {
    this.state.selectedAddressId = id;
    this.notify();
  }

  addAmazonPayMoney(amount) {
    this.state.amazonPayBalance += Number(amount) || 0;
    this.notify();
  }

  claimSpinPrize(reward) {
    this.state.spinClaimed = true;
    if (reward.payCredit) {
      this.state.amazonPayBalance += reward.payCredit;
    }
    if (reward.coupon) {
      this.state.appliedCoupon = reward.coupon;
    }
    this.notify();
  }

  addReview(productId, review) {
    if (!this.state.reviewsByProduct[productId]) {
      this.state.reviewsByProduct[productId] = [];
    }
    this.state.reviewsByProduct[productId].unshift({
      ...review,
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    });
    this.notify();
  }

  placeOrder(paymentMethod) {
    const { items, total } = this.getCartTotals();
    if (!items.length) return null;

    if (paymentMethod === "Amazon Pay Balance") {
      if (this.state.amazonPayBalance < total) {
        return { error: "Insufficient Amazon Pay Balance. Please add money or pick another method." };
      }
      this.state.amazonPayBalance -= total;
    }

    const addr = this.state.addresses.find((a) => a.id === this.state.selectedAddressId) || this.state.addresses[0];
    const orderId = `408-${Math.floor(1000000 + Math.random() * 8999999)}-${Math.floor(1000000 + Math.random() * 8999999)}`;
    const newOrder = {
      id: orderId,
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      status: "Arriving Tomorrow",
      total,
      payment: paymentMethod,
      address: `${addr.line}, ${addr.cityStatePin}`,
      items: items.map((i) => ({ id: i.id, qty: i.qty, price: i.price }))
    };

    this.state.orders.unshift(newOrder);
    this.state.cart = [];
    this.state.appliedCoupon = null;
    this.notify();
    return { order: newOrder };
  }

  cancelOrder(orderId) {
    const order = this.state.orders.find((o) => o.id === orderId);
    if (order && order.status !== "Delivered") {
      order.status = "Cancelled";
      this.notify();
    }
  }
}

export const store = new Store();
