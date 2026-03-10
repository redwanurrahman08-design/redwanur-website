/* =========================================
   REDWANUR — script.js (FINAL)
   ========================================= */

const VIP_RECEIVE_EMAIL = "redwanur.vip.bd@gmail.com";
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${encodeURIComponent(VIP_RECEIVE_EMAIL)}`;

const BKASH_NUMBER = "01814112128";
const WHATSAPP_NUMBER = "01618899555";
const WHATSAPP_LINK = "https://wa.me/8801618899555";

const SHIPPING_PRICES = {
  "Chattogram": 80,
  "Outside Chattogram": 130,
};

const ADVANCE_RATE = 0.40;

const PRODUCTS = [
  {
    id: "signature-tee",
    name: "Signature Tee",
    price: 1490,
    short: "Heavyweight • clean neckline • refined drape.",
    description: "A premium essential tee with a clean silhouette and refined finish.",
    image: "assets/signature-tee.jpeg", // ✅ T-shirt image
    sizes: ["S","M","L","XL"],
  },
  {
    id: "essential-hoodie",
    name: "Essential Hoodie",
    price: 2990,
    short: "Structured fit • soft interior • premium finish.",
    description: "A structured hoodie built for comfort, durability, and a premium look.",
    image: "assets/gold-texture.jpeg",
    sizes: ["S","M","L","XL"],
  }
];

function $(sel, root = document){ return root.querySelector(sel); }
function $all(sel, root = document){ return [...root.querySelectorAll(sel)]; }

function toast(msg){
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3800);
}

function money(n){
  const val = Number(n || 0);
  return `৳${val.toLocaleString("en-US")}`;
}

document.addEventListener("DOMContentLoaded", () => {
  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();

  const menuBtn = $("#menuBtn");
  const mobileMenu = $("#mobileMenu");
  if (menuBtn && mobileMenu){
    menuBtn.addEventListener("click", () => mobileMenu.classList.toggle("open"));
    $all("#mobileMenu a").forEach(a => a.addEventListener("click", () => mobileMenu.classList.remove("open")));
  }

  // Keep these
  setupVipForms();
  setupLightbox();

  // Render pages
  updateCartLinkCount();
  renderShop();
  renderProductPage();
  renderCartPage();
  setupCheckoutPage();
  setupConfirmationPage();

  // ✅ FIX: reveal AFTER dynamic HTML is rendered
  setupReveal();
});

/* ✅ FIX: On some phones IntersectionObserver doesn't trigger until a small scroll.
   This makes reveal elements visible immediately if they are already in/near viewport. */
function setupReveal(){
  const els = $all(".reveal");
  if (!els.length) return;

  const showIfInView = (el) => {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.top < vh * 0.98) el.classList.add("visible");
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); });
  }, { threshold: 0.12 });

  els.forEach(el => {
    io.observe(el);
    showIfInView(el); // ✅ immediate check (fixes checkout form on phone)
  });

  // One more pass after full load (fonts/layout settle)
  window.addEventListener("load", () => {
    els.forEach(showIfInView);
  }, { once: true });
}

function setupVipForms(){
  const forms = $all('form[data-vip-form]');
  if (!forms.length) return;

  forms.forEach(form => {
    const btn = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[data-status]');

    ensureHidden(form, "_subject", "REDWANUR — New VIP Signup");
    ensureHidden(form, "_template", "table");
    ensureHidden(form, "_captcha", "false");

    if (!form.querySelector('input[name="_honey"]')){
      const honey = document.createElement("input");
      honey.type = "text";
      honey.name = "_honey";
      honey.style.display = "none";
      form.appendChild(honey);
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (location.protocol === "file:") {
        toast("VIP will work after you publish on GitHub Pages.");
        if (status) status.textContent = "Publish to GitHub Pages to activate VIP sending.";
        return;
      }

      const email = (form.querySelector('[name="email"]')?.value || "").trim();
      if (!email){
        toast("Please enter your email.");
        if (status) status.textContent = "Email is required.";
        return;
      }

      const payload = new FormData(form);

      if (btn){
        btn.disabled = true;
        btn.style.opacity = ".7";
        btn.textContent = "Joining…";
      }
      if (status) status.textContent = "";

      try{
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          body: payload,
          headers: { "Accept": "application/json" }
        });

        if (!res.ok) throw new Error("VIP request failed");

        toast("VIP joined. We will message you before launch.");
        if (status) status.textContent = "Done. You’re on the VIP list.";
        form.reset();
      }catch{
        toast("Could not join VIP. Please try again.");
        if (status) status.textContent = "Error. Please try again.";
      }finally{
        if (btn){
          btn.disabled = false;
          btn.style.opacity = "";
          btn.textContent = "Join VIP";
        }
      }
    });
  });
}

function ensureHidden(form, name, value){
  let el = form.querySelector(`input[name="${name}"]`);
  if (!el){
    el = document.createElement("input");
    el.type = "hidden";
    el.name = name;
    form.appendChild(el);
  }
  el.value = value;
}

function setupLightbox(){
  const lb = $("#lightbox");
  const lbImg = $("#lightboxImg");
  const lbTitle = $("#lightboxTitle");
  const lbClose = $("#lightboxClose");
  if (!lb || !lbImg) return;

  function open(src, title){
    lbImg.src = src;
    if (lbTitle) lbTitle.textContent = title || "PREVIEW";
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function close(){
    lb.classList.remove("open");
    document.body.style.overflow = "";
    lbImg.src = "";
  }

  $all("[data-lightbox]").forEach(el => {
    el.addEventListener("click", () => {
      const src = el.getAttribute("data-src");
      const title = el.getAttribute("data-title");
      if (src) open(src, title);
    });
  });

  if (lbClose) lbClose.addEventListener("click", close);
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
}

/* =============================
   SHOP / CART / CHECKOUT
============================= */

const CART_KEY = "rn_cart_v1";
const LAST_ORDER_KEY = "rn_last_order_v1";

function loadCart(){
  try{ return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); }
  catch{ return []; }
}
function saveCart(cart){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartLinkCount();
}
function cartCount(){
  return loadCart().reduce((s, it) => s + (it.qty || 0), 0);
}

function addToCart(productId, size, qty=1){
  const cart = loadCart();
  const key = `${productId}__${size}`;
  const found = cart.find(x => x.key === key);
  if (found) found.qty += qty;
  else cart.push({ key, productId, size, qty });
  saveCart(cart);
}
function removeFromCart(key){
  saveCart(loadCart().filter(x => x.key !== key));
}
function setQty(key, qty){
  const cart = loadCart();
  const it = cart.find(x => x.key === key);
  if (!it) return;
  it.qty = Math.max(1, Number(qty||1));
  saveCart(cart);
}
function clearCart(){ saveCart([]); }

function getProduct(id){ return PRODUCTS.find(p => p.id === id) || null; }

function cartDetailed(){
  const items = loadCart().map(it => {
    const p = getProduct(it.productId);
    if (!p) return null;
    const lineTotal = p.price * it.qty;
    return { ...it, product: p, lineTotal };
  }).filter(Boolean);

  const subtotal = items.reduce((s, it) => s + it.lineTotal, 0);
  return { items, subtotal };
}

function updateCartLinkCount(){
  const el = $("#cartLink");
  if (!el) return;
  const c = cartCount();
  el.textContent = c > 0 ? `Cart (${c})` : "Cart";
}

/* ✅ Shop: add sizes line ONLY for Signature Tee */
function renderShop(){
  const grid = $("[data-shop-grid]");
  if (!grid) return;

  grid.innerHTML = PRODUCTS.map(p => `
    <a class="shop-card" href="product.html?id=${encodeURIComponent(p.id)}">
      <div class="shop-thumb ${p.id === "signature-tee" ? "shop-thumb-tee" : ""}" style="background-image:url('${escapeAttr(p.image)}')"></div>
      <div class="shop-meta">
        <div>
          <div class="card-title">${escapeHtml(p.name)}</div>
          <div class="card-text">${escapeHtml(p.short)}</div>
          ${p.id === "signature-tee"
            ? `<div class="card-text" style="margin-top:6px;">Available Sizes: ${escapeHtml(p.sizes.join(" • "))}</div>`
            : ``
          }
        </div>
        <div class="shop-price">${money(p.price)}</div>
      </div>
    </a>
  `).join("");
}

function renderProductPage(){
  const root = $("[data-product-view]");
  if (!root) return;

  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const p = getProduct(id);

  if (!p){
    root.innerHTML = `<div class="card"><div class="card-title">Product not found</div></div>`;
    return;
  }

  root.innerHTML = `
    <div class="grid grid-2">
      <div class="card reveal">
        <div class="product-hero" style="background-image:url('${escapeAttr(p.image)}')"></div>
      </div>

      <div class="card card-luxe reveal">
        <div class="eyebrow">PRODUCT</div>
        <h1 class="h2" style="margin-top:10px;">${escapeHtml(p.name)}</h1>
        <p class="p">${escapeHtml(p.description)}</p>

        <div class="hr"></div>
        <div class="rowline">
          <div class="badge">PRICE</div>
          <div style="font-weight:700;">${money(p.price)}</div>
        </div>

        <div class="hr"></div>
        <div class="eyebrow">SIZE</div>
        <div class="size-grid" style="margin-top:10px;">
          ${p.sizes.map(s => `<button class="size-btn" type="button" data-size="${escapeAttr(s)}">${escapeHtml(s)}</button>`).join("")}
        </div>

        <div class="hr"></div>
        <div class="hero-actions">
          <button class="btn btn-dark" type="button" data-add>Add to Cart</button>
          <a class="btn btn-light" href="cart.html">Go to Cart</a>
        </div>

        <div class="small">bKash: ${BKASH_NUMBER} • WhatsApp: ${WHATSAPP_NUMBER}</div>
      </div>
    </div>
  `;

  let selectedSize = "";
  const sizeBtns = $all("[data-size]", root);
  sizeBtns.forEach(b => {
    b.addEventListener("click", () => {
      sizeBtns.forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      selectedSize = b.getAttribute("data-size");
    });
  });

  $("[data-add]", root).addEventListener("click", () => {
    if (!selectedSize){
      toast("Please select a size.");
      return;
    }
    addToCart(p.id, selectedSize, 1);
    toast("Added to cart.");
  });
}

function renderCartPage(){
  const box = $("[data-cart-items]");
  if (!box) return;

  const { items, subtotal } = cartDetailed();

  const subtotalEl = $("[data-cart-subtotal]");
  const totalEl = $("[data-cart-total]");
  if (subtotalEl) subtotalEl.textContent = money(subtotal);
  if (totalEl) totalEl.textContent = money(subtotal);

  if (!items.length){
    box.innerHTML = `
      <div class="card-title">Your cart is empty</div>
      <div class="card-text" style="margin-top:10px;">Go to Shop and pick something.</div>
      <div class="hero-actions" style="margin-top:14px;">
        <a class="btn btn-dark" href="shop.html">Shop</a>
      </div>
    `;
    return;
  }

  box.innerHTML = `
    <div class="card-title">Items</div>
    <div class="cart-list" style="margin-top:12px;">
      ${items.map(it => `
        <div class="cart-item">
          <div class="cart-left">
            <div class="cart-name">${escapeHtml(it.product.name)}</div>
            <div class="cart-sub">Size: <strong>${escapeHtml(it.size)}</strong> • ${money(it.product.price)}</div>
          </div>

          <div class="cart-right">
            <input class="input qty-input" type="number" min="1" value="${it.qty}" data-qty="${escapeAttr(it.key)}">
            <div class="cart-line-total">${money(it.lineTotal)}</div>
            <button class="link-danger" type="button" data-remove="${escapeAttr(it.key)}">Remove</button>
          </div>
        </div>
      `).join("")}
    </div>
  `;

  $all("[data-qty]").forEach(inp => {
    inp.addEventListener("change", () => {
      setQty(inp.getAttribute("data-qty"), inp.value);
      renderCartPage();
    });
  });

  $all("[data-remove]").forEach(btn => {
    btn.addEventListener("click", () => {
      removeFromCart(btn.getAttribute("data-remove"));
      toast("Removed.");
      renderCartPage();
    });
  });
}

function makeOrderId(){
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2,6).toUpperCase();
  return `RN-${stamp}-${rand}`;
}

function setupCheckoutPage(){
  const form = $('form[data-order-form]');
  if (!form) return;

  const status = form.querySelector("[data-status]");
  const btn = form.querySelector('button[type="submit"]');
  const orderIdEl = $("[data-checkout-orderid]");
  const trxHelpEl = $("[data-trx-help]");

  const orderId = makeOrderId();
  if (orderIdEl) orderIdEl.textContent = orderId;

  ensureHidden(form, "_template", "table");
  ensureHidden(form, "_captcha", "false");

  if (!form.querySelector('input[name="_honey"]')){
    const honey = document.createElement("input");
    honey.type = "text";
    honey.name = "_honey";
    honey.style.display = "none";
    form.appendChild(honey);
  }

  const updateSummary = () => {
    const { items, subtotal } = cartDetailed();

    const shippingChoice = (form.querySelector('input[name="shipping"]:checked')?.value || "Chattogram");
    const shippingCost = SHIPPING_PRICES[shippingChoice] ?? 0;

    const payType = (form.querySelector('input[name="paymentType"]:checked')?.value || "Advance + COD");
    const total = subtotal + shippingCost;

    const advanceOnly = Math.ceil(subtotal * ADVANCE_RATE);
    const payNow = (payType === "Full Payment") ? total : (advanceOnly + shippingCost);
    const codDue = (payType === "Full Payment") ? 0 : Math.max(0, subtotal - advanceOnly);

    const itemsEl = $("[data-checkout-items]");
    const subEl = $("[data-checkout-subtotal]");
    const shipEl = $("[data-checkout-shipping]");
    const totalEl = $("[data-checkout-total]");
    const payNowEl = $("[data-checkout-paynow]");
    const codEl = $("[data-checkout-cod]");

    if (itemsEl) itemsEl.textContent = String(items.reduce((s, it) => s + it.qty, 0));
    if (subEl) subEl.textContent = money(subtotal);
    if (shipEl) shipEl.textContent = money(shippingCost);
    if (totalEl) totalEl.textContent = money(total);
    if (payNowEl) payNowEl.textContent = money(payNow);
    if (codEl) codEl.textContent = money(codDue);

    if (trxHelpEl){
      trxHelpEl.textContent =
        `Pay now includes full delivery charge. Pay now: ${money(payNow)} to bKash ${BKASH_NUMBER}, then enter TrxID.`;
    }

    return { items, subtotal, shippingChoice, shippingCost, total, payType, payNow, codDue, advanceOnly };
  };

  $all('input[name="shipping"], input[name="paymentType"]', form).forEach(r => {
    r.addEventListener("change", updateSummary);
  });

  updateSummary();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (location.protocol === "file:") {
      toast("Checkout works after you publish on GitHub Pages.");
      if (status) status.textContent = "Publish to GitHub Pages to activate checkout.";
      return;
    }

    const calc = updateSummary();
    if (!calc.items.length){
      toast("Your cart is empty.");
      if (status) status.textContent = "Cart is empty.";
      return;
    }

    const fullName = (form.querySelector('[name="fullName"]')?.value || "").trim();
    const phone = (form.querySelector('[name="phone"]')?.value || "").trim();
    const city = (form.querySelector('[name="city"]')?.value || "").trim();
    const address = (form.querySelector('[name="address"]')?.value || "").trim();

    const senderBkash = (form.querySelector('[name="senderBkashNumber"]')?.value || "").trim();
    const trx = (form.querySelector('[name="bkashTrxId"]')?.value || "").trim();

    if (!fullName || !phone || !city || !address){
      toast("Please fill your details.");
      if (status) status.textContent = "Name, phone, city, address required.";
      return;
    }
    if (!senderBkash){
      toast("Sender bKash number is required.");
      if (status) status.textContent = "Sender bKash number required.";
      return;
    }
    if (!trx){
      toast("Transaction ID (TrxID) is required.");
      if (status) status.textContent = "TrxID required.";
      return;
    }

    ensureHidden(form, "_subject", `REDWANUR — New Order (${orderId})`);
    ensureHidden(form, "orderId", orderId);

    ensureHidden(form, "bkashReceiveNumber", BKASH_NUMBER);
    ensureHidden(form, "whatsappNumber", WHATSAPP_NUMBER);
    ensureHidden(form, "whatsappLink", WHATSAPP_LINK);

    ensureHidden(form, "subtotal", String(calc.subtotal));
    ensureHidden(form, "shippingChoice", calc.shippingChoice);
    ensureHidden(form, "shippingCost", String(calc.shippingCost));
    ensureHidden(form, "total", String(calc.total));
    ensureHidden(form, "paymentType", calc.payType);

    ensureHidden(form, "advanceRate", "40%");
    ensureHidden(form, "advanceOnlyProduct", String(calc.advanceOnly));
    ensureHidden(form, "payNow", String(calc.payNow));
    ensureHidden(form, "codDue", String(calc.codDue));

    const itemsText = calc.items.map(it =>
      `${it.product.name} | Size: ${it.size} | Qty: ${it.qty} | Unit: ${it.product.price} | Line: ${it.lineTotal}`
    ).join("\n");
    ensureHidden(form, "items", itemsText);

    const payload = new FormData(form);

    if (btn){
      btn.disabled = true;
      btn.style.opacity = ".7";
      btn.textContent = "Placing…";
    }
    if (status) status.textContent = "";

    try{
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        body: payload,
        headers: { "Accept": "application/json" }
      });
      if (!res.ok) throw new Error("Order failed");

      localStorage.setItem(LAST_ORDER_KEY, JSON.stringify({
        orderId,
        fullName, phone, city, address,
        shippingChoice: calc.shippingChoice,
        paymentType: calc.payType,
        payNow: calc.payNow,
        codDue: calc.codDue,
        senderBkashNumber: senderBkash,
        bkashTrxId: trx
      }));

      clearCart();
      toast("Order placed.");
      location.href = `confirmation.html?orderId=${encodeURIComponent(orderId)}`;
    }catch{
      toast("Could not place order. Please try again.");
      if (status) status.textContent = "Error. Please try again.";
    }finally{
      if (btn){
        btn.disabled = false;
        btn.style.opacity = "";
        btn.textContent = "Place Order";
      }
    }
  });
}

function setupConfirmationPage(){
  const idEl = $("[data-order-id]");
  const waBtn = $("[data-wa-btn]");
  if (!idEl || !waBtn) return;

  const params = new URLSearchParams(location.search);
  const orderId = params.get("orderId") || "—";
  idEl.textContent = orderId;

  let last = null;
  try{ last = JSON.parse(localStorage.getItem(LAST_ORDER_KEY) || "null"); }catch{}

  const msg = (last && last.orderId === orderId)
    ? `REDWANUR Order Confirmation
Order ID: ${last.orderId}
Name: ${last.fullName}
Phone: ${last.phone}
Payment: ${last.paymentType}
Pay Now: ৳${last.payNow} (includes delivery)
COD Due: ৳${last.codDue}
Sender bKash: ${last.senderBkashNumber}
TrxID: ${last.bkashTrxId}

(Optional: I will send payment screenshot.)`
    : `REDWANUR Order Confirmation
Order ID: ${orderId}
Hi, I placed an order. Please confirm.
(Optional: I will send payment screenshot.)`;

  waBtn.href = `${WHATSAPP_LINK}?text=${encodeURIComponent(msg)}`;
}

function escapeHtml(str=""){
  return String(str)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}
function escapeAttr(str=""){ return escapeHtml(str); }