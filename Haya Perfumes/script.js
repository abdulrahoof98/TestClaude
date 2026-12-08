/* ============================================================
   HAYA PERFUMES — settings you can change
   ============================================================ */
const CONFIG = {
  // Orders and enquiries are emailed here (through formsubmit.co).
  orderEmail: "abdulrahoofudy98@gmail.com",
  // Your UPI ID for Google Pay, e.g. "hayaperfumes@okicici". Leave "" until you have one.
  upiId: "",
  // A card payment link from your gateway (Razorpay / Cashfree / PayU / Instamojo "Payment Link"). Leave "" until you have one.
  cardPaymentLink: "",
  businessName: "Haya Perfumes"
};

const PRICES = { 30: 299, 100: 499, gift: 200 };

const FRAGRANCES = [
  { id: "oud",    name: "Oud",    color: "#5b2a14", line: "Deep, smoky and woody — the classic scent of Arabia.", notes: ["Agarwood", "Amber", "Sandalwood"] },
  { id: "vivid",  name: "Vivid",  color: "#b8324f", line: "Bright and joyful, with fresh florals and a spark of citrus.", notes: ["Taif rose", "Bergamot", "Musk"] },
  { id: "luxury", name: "Luxury", color: "#c8963e", line: "Rich and golden, a warm, long-lasting evening fragrance.", notes: ["Saffron", "Vanilla", "Oud accord"] }
];

{
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = n => "₹" + Number(n).toLocaleString("en-IN");
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  /* ---------- collection cards ---------- */
  $("#cards").innerHTML = FRAGRANCES.map(f => `
    <article class="card">
      <div class="pic"><svg viewBox="0 0 120 220" aria-hidden="true"><use href="#bottle" style="color:${f.color}"/></svg></div>
      <div class="body">
        <h3>${f.name}</h3>
        <p>${f.line}</p>
        <ul class="notes">${f.notes.map(n => `<li>${n}</li>`).join("")}</ul>
        <div class="sizes">
          <button type="button" data-add="${f.id}" data-size="30">30ml<b>${inr(PRICES[30])}</b></button>
          <button type="button" data-add="${f.id}" data-size="100">100ml<b>${inr(PRICES[100])}</b></button>
        </div>
      </div>
    </article>`).join("");
  $("#pFrag").innerHTML = FRAGRANCES.map(f => `<option value="${f.id}">${f.name}</option>`).join("") +
    `<option value="gift">Gift pack (3 × 10ml) — ₹200</option>`;
  $("#yr").textContent = new Date().getFullYear();

  /* ---------- cart ---------- */
  let cart = store.get("haya-cart", []);
  const itemOf = (frag, size) => {
    if (frag === "gift") return { key: "gift", name: "Gift pack — Oud, Vivid, Luxury (10ml each)", price: PRICES.gift };
    const f = FRAGRANCES.find(x => x.id === frag);
    return f && { key: `${frag}-${size}`, name: `${f.name} — ${size}ml`, price: PRICES[size] };
  };
  const total = () => cart.reduce((s, i) => s + i.price * i.qty, 0);

  function addToCart(frag, size, qty = 1) {
    const it = itemOf(frag, size);
    if (!it) return;
    const ex = cart.find(c => c.key === it.key);
    if (ex) ex.qty = Math.min(20, ex.qty + qty); else cart.push({ ...it, qty });
    renderCart();
  }
  function renderCart() {
    store.set("haya-cart", cart);
    $("#cart").innerHTML = cart.length ? cart.map((c, i) => `
      <li>
        <span>${esc(c.name)}</span>
        <span class="qty"><button type="button" data-q="${i}" data-d="-1" aria-label="Decrease">−</button><b>${c.qty}</b><button type="button" data-q="${i}" data-d="1" aria-label="Increase">+</button></span>
        <span class="amt">${inr(c.price * c.qty)}</span>
        <button type="button" class="x" data-rm="${i}" aria-label="Remove ${esc(c.name)}">×</button>
      </li>`).join("") : `<li class="empty">No items yet — add a fragrance above or from the collection.</li>`;
    $("#total").textContent = inr(total());
    renderPay();
  }
  $("#cart").addEventListener("click", e => {
    const q = e.target.closest("[data-q]"), rm = e.target.closest("[data-rm]");
    if (q) { const c = cart[q.dataset.q]; c.qty = Math.max(1, Math.min(20, c.qty + +q.dataset.d)); }
    else if (rm) cart.splice(+rm.dataset.rm, 1);
    else return;
    renderCart();
  });
  $("#pFrag").addEventListener("change", () => { $("#pSize").disabled = $("#pFrag").value === "gift"; });
  $("#addItem").addEventListener("click", () => {
    const qty = Math.max(1, Math.min(20, parseInt($("#pQty").value, 10) || 1));
    addToCart($("#pFrag").value, $("#pSize").value, qty);
    $("#pQty").value = 1;
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-add]");
    if (b) { addToCart(b.dataset.add, b.dataset.size); flash(b, "Added ✓"); }
    if (e.target.closest("[data-add-gift]")) { addToCart("gift"); flash(e.target.closest("[data-add-gift]"), "Added to order ✓"); }
  });
  function flash(btn, text) {
    const old = btn.innerHTML; btn.textContent = text;
    setTimeout(() => { btn.innerHTML = old; }, 1200);
  }

  /* ---------- unique order id ---------- */
  function newOrderId() {
    const used = new Set(store.get("haya-order-ids", []));
    const d = new Date();
    const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    let id;
    do {
      const rnd = (crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Math.floor(Math.random() * 2 ** 32))
        .toString(36).toUpperCase().padStart(7, "0").slice(-5);
      const t = Date.now().toString(36).toUpperCase().slice(-4);
      id = `HAYA-${ymd}-${t}${rnd}`;
    } while (used.has(id));
    return id;
  }
  let orderId = newOrderId();
  $("#orderId").textContent = orderId;

  /* ---------- payment ---------- */
  const payMethod = () => document.querySelector('input[name="pay"]:checked')?.value || "";
  function renderPay() {
    const m = payMethod(), box = $("#payBox"), amt = total();
    box.hidden = !m; $("#refWrap").hidden = !m;
    if (!m) return;
    if (m === "gpay") {
      const upi = CONFIG.upiId;
      const link = upi ? `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(CONFIG.businessName)}&am=${amt}&cu=INR&tn=${encodeURIComponent(orderId)}` : "";
      box.innerHTML = `
        <p>Pay <b>${inr(amt)}</b> with Google Pay to UPI ID <code>${upi ? esc(upi) : "not set up yet"}</code></p>
        <p>Add your order number <b>${orderId}</b> in the payment note.</p>
        ${upi ? `<div class="mact" style="justify-content:flex-start"><a class="btn dark" href="${link}">Open Google Pay</a><button type="button" class="btn ghost" style="color:inherit" id="copyUpi">Copy UPI ID</button></div>` : ""}
        <p class="owner">${upi ? "On a phone, “Open Google Pay” fills in the amount for you. After paying, enter the UPI transaction ID below." : "Owner: add your UPI ID in script.js (CONFIG.upiId)."}</p>`;
      $("#copyUpi")?.addEventListener("click", ev => copy(upi, ev.target));
      $("#payRef").placeholder = "12-digit UPI transaction ID";
    } else {
      const url = CONFIG.cardPaymentLink;
      box.innerHTML = `
        <p>Pay <b>${inr(amt)}</b> securely by debit or credit card on our payment page.</p>
        ${url ? `<a class="btn dark" href="${esc(url)}" target="_blank" rel="noopener">Pay ${inr(amt)} by card</a>` : ""}
        <p class="owner">${url ? `Your card details are entered only on the secure payment page, never on this site. Use order number <b>${orderId}</b> as the reference, then enter the payment ID below.` : "Owner: add your card payment link in script.js (CONFIG.cardPaymentLink)."}</p>`;
      $("#payRef").placeholder = "Payment ID from your receipt";
    }
  }
  document.querySelectorAll('input[name="pay"]').forEach(r => r.addEventListener("change", renderPay));

  async function copy(text, btn) {
    try { await navigator.clipboard.writeText(text); const t = btn.textContent; btn.textContent = "Copied ✓"; setTimeout(() => btn.textContent = t, 1200); }
    catch { btn.textContent = "Copy failed — select the text"; }
  }

  /* ---------- validation ---------- */
  const val = id => $(id).value.trim();
  const phoneOk = p => /^(\+?91)?[6-9]\d{9}$/.test(p.replace(/[\s-]/g, ""));
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
  const setErr = (k, msg) => { document.querySelector(`[data-err="${k}"]`).textContent = msg || ""; };
  const mark = (id, bad) => $(id).classList.toggle("bad", !!bad);

  function validateOrder() {
    let ok = true;
    setErr("cart", cart.length ? "" : "Please add at least one item to your order.");
    if (!cart.length) ok = false;

    const checks = [
      ["#cName", v => v.length >= 2, "your full name"],
      ["#cPhone", phoneOk, "a valid 10-digit phone number"],
      ["#cEmail", emailOk, "a valid email"],
      ["#cAddr", v => v.length >= 8, "your delivery address"],
      ["#cCity", v => v.length >= 2, "your city"],
      ["#cPin", v => /^\d{6}$/.test(v), "a 6-digit PIN code"]
    ];
    const missing = checks.filter(([id, fn]) => { const bad = !fn(val(id)); mark(id, bad); return bad; }).map(c => c[2]);
    setErr("details", missing.length ? "Please enter " + missing.join(", ") + "." : "");
    if (missing.length) ok = false;

    let payMsg = "";
    if (!payMethod()) payMsg = "Please choose a payment method.";
    else if (val("#payRef").length < 6) { payMsg = "Please complete the payment and enter its reference / transaction ID."; }
    mark("#payRef", payMethod() && val("#payRef").length < 6);
    setErr("pay", payMsg);
    if (payMsg) ok = false;

    setErr("agree", $("#agree").checked ? "" : "Please tick the box to confirm your details.");
    if (!$("#agree").checked) ok = false;
    return ok;
  }

  /* ---------- sending email ---------- */
  async function sendMail(subject, fields) {
    const r = await fetch(`https://formsubmit.co/ajax/${CONFIG.orderEmail}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ _subject: subject, _template: "table", _captcha: "false", ...fields })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || String(j.success) === "false") throw new Error(j.message || "send failed");
  }
  const mailto = (subject, body) => `mailto:${CONFIG.orderEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  /* ---------- confirm order ---------- */
  $("#orderForm").addEventListener("submit", async e => {
    e.preventDefault();
    if (!validateOrder()) { document.querySelector(".err:not(:empty)")?.scrollIntoView({ block: "center" }); return; }

    const order = {
      id: orderId, placed: new Date().toLocaleString("en-IN"),
      name: val("#cName"), phone: val("#cPhone"), email: val("#cEmail"),
      address: `${val("#cAddr")}, ${val("#cCity")} - ${val("#cPin")}`,
      items: cart.map(c => ({ ...c })), total: total(),
      payment: payMethod() === "gpay" ? "Google Pay (UPI)" : "Debit / Credit card", paymentRef: val("#payRef")
    };
    const itemsText = order.items.map(i => `${i.name} × ${i.qty} = ${inr(i.price * i.qty)}`).join("\n");
    const summary = `Order ID: ${order.id}\nPlaced: ${order.placed}\n\nName: ${order.name}\nPhone: ${order.phone}\nEmail: ${order.email}\nAddress: ${order.address}\n\nItems:\n${itemsText}\n\nTotal: ${inr(order.total)}\nPayment: ${order.payment}\nPayment reference: ${order.paymentRef}\nNo cash on delivery.`;

    // lock the id so it is never issued again on this device
    store.set("haya-order-ids", [...store.get("haya-order-ids", []), order.id]);
    store.set("haya-orders", [...store.get("haya-orders", []), order]);

    const btn = $("#confirmBtn"); btn.disabled = true; btn.textContent = "Confirming…";
    showModal(order, summary);
    const subject = `New Haya order ${order.id} — ${inr(order.total)}`;
    try {
      await sendMail(subject, {
        "Order ID": order.id, Placed: order.placed, Name: order.name, Phone: order.phone, Email: order.email,
        Address: order.address, Items: itemsText, Total: inr(order.total), Payment: order.payment, "Payment reference": order.paymentRef
      });
      $("#mStatus").textContent = "Your order has been sent to Haya Perfumes. We’ll contact you to confirm dispatch.";
    } catch {
      $("#mStatus").textContent = "We couldn’t send your order automatically. Please email it to us so we can process it: " + CONFIG.orderEmail;
      $("#mAct").innerHTML = `<a class="btn dark" href="${esc(mailto(subject, summary))}">Email order</a><button type="button" class="btn ghost" style="color:inherit" id="copyOrder">Copy order details</button>`;
      $("#copyOrder").addEventListener("click", ev => copy(summary, ev.target));
    }
    btn.disabled = false; btn.textContent = "Confirm order";

    // reset for a new order with a fresh unique id
    cart = []; $("#orderForm").reset(); $("#pSize").disabled = false;
    orderId = newOrderId(); $("#orderId").textContent = orderId;
    renderCart();
  });

  function showModal(order, summary) {
    $("#mName").textContent = order.name;
    $("#mId").textContent = order.id;
    $("#mSum").innerHTML = order.items.map(i => `<li><span>${esc(i.name)} × ${i.qty}</span><span>${inr(i.price * i.qty)}</span></li>`).join("") +
      `<li><b>Total paid (${esc(order.payment)})</b><b>${inr(order.total)}</b></li>`;
    $("#mStatus").textContent = "Sending your order to Haya Perfumes…";
    $("#mAct").innerHTML = "";
    $("#modal").hidden = false;
    $("#mClose").focus();
  }
  $("#mClose").addEventListener("click", () => { $("#modal").hidden = true; location.hash = "home"; });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#modal").hidden) $("#mClose").click(); });

  /* ---------- contact form ---------- */
  $("#contactForm").addEventListener("submit", async e => {
    e.preventDefault();
    const f = { name: val("#qName"), phone: val("#qPhone"), email: val("#qEmail"), msg: val("#qMsg") };
    const bad = [];
    if (f.name.length < 2) bad.push("your name"); mark("#qName", f.name.length < 2);
    if (!phoneOk(f.phone)) bad.push("a valid phone number"); mark("#qPhone", !phoneOk(f.phone));
    if (!emailOk(f.email)) bad.push("a valid email ID"); mark("#qEmail", !emailOk(f.email));
    if (f.msg.length < 3) bad.push("your message"); mark("#qMsg", f.msg.length < 3);
    setErr("contact", bad.length ? "Please enter " + bad.join(", ") + "." : "");
    if (bad.length) return;

    const ok = $("#contactOk"), btn = e.target.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Sending…";
    const subject = `Enquiry from ${f.name} — Haya Perfumes`;
    try {
      await sendMail(subject, { Name: f.name, Phone: f.phone, Email: f.email, Message: f.msg });
      ok.textContent = "Thank you! Your enquiry has been sent. We’ll reply soon.";
      e.target.reset();
    } catch {
      const body = `Name: ${f.name}\nPhone: ${f.phone}\nEmail: ${f.email}\n\n${f.msg}`;
      ok.innerHTML = `We couldn’t send this automatically. Please <a href="${esc(mailto(subject, body))}">email your enquiry</a> to ${esc(CONFIG.orderEmail)}.`;
    }
    ok.hidden = false; btn.disabled = false; btn.textContent = "Send enquiry";
  });

  renderCart();
}
