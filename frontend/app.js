/* POD Business AI — frontend SPA (vanilla JS, hash routing, no build step) */
(() => {
  "use strict";

  // ---------- Utilities ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toNum = (v) => (v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? 0 : Number(v));
  const money = (v, cur = "INR") => {
    try { return new Intl.NumberFormat("en-IN", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(toNum(v)); }
    catch { return `${cur} ${toNum(v).toFixed(0)}`; }
  };
  const moneyPrecise = (v, cur = "INR") => {
    try { return new Intl.NumberFormat("en-IN", { style: "currency", currency: cur, maximumFractionDigits: 2 }).format(toNum(v)); }
    catch { return `${cur} ${toNum(v).toFixed(2)}`; }
  };
  const nf = (v) => new Intl.NumberFormat("en-IN").format(toNum(v));
  const pct = (v) => (v === null || v === undefined || Number.isNaN(Number(v)) ? "—" : `${Number(v).toFixed(1)}%`);
  const dateTime = (s) => {
    if (!s) return "—";
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? String(s) : d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  };
  const dayLabel = (s) => {
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };
  const parseJSON = (v, fallback = {}) => { if (typeof v !== "string") return v ?? fallback; try { return JSON.parse(v); } catch { return fallback; } };
  const humanize = (s) => String(s ?? "").replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ICONS = {
    overview: "M3 13h8V3H3zm10 8h8V11h-8zM3 21h8v-6H3zm10-18v6h8V3z",
    channels: "M4 7h16l-1.5 11.5a2 2 0 0 1-2 1.5H7.5a2 2 0 0 1-2-1.5zM4 7l1-3h14l1 3M9 11a3 3 0 0 0 6 0",
    products: "M12 2 3 7v10l9 5 9-5V7zM3 7l9 5m0 0 9-5m-9 5v10",
    orders: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0",
    inventory: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
    workforce: "M12 8V4m-4 4h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm-3 4H3m18 0h-2M9 14h.01M15 14h.01",
    ceo: "M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z",
    design: "M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18zM2 2l7.6 7.6",
    research: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
    marketing: "M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14",
    finance: "M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
    analytics: "M3 3v18h18M7 15l4-4 3 3 5-6",
    automation: "M13 2 3 14h9l-1 8 10-12h-9z",
    approvals: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
    activity: "M22 12h-4l-3 9L9 3l-3 9H2",
    settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4 0a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
    wallet: "M20 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15V7M16 14h.01",
    sparkle: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6",
    plus: "M12 5v14M5 12h14",
    search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
    edit: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
    trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
    logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
    shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    check: "M20 6 9 17l-5-5",
    arrow: "M5 12h14M13 5l7 7-7 7",
    store: "M3 9l2-5h14l2 5M3 9v11h18V9M3 9h18M9 20v-6h6v6",
  };
  const icon = (name, size = 18) =>
    `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name] || ICONS.sparkle}"/></svg>`;

  // ---------- State & caches ----------
  const state = { role: null };
  const cache = { products: [], agents: [], approvalFilter: "PENDING", productFilter: { q: "", status: "" } };
  let renderToken = 0;
  const view = () => $("#view");
  const rerender = (fn) => fn(++renderToken);

  const canOperate = () => ["owner", "operator", "local-development"].includes(state.role);
  const canAdmin = () => ["owner", "local-development"].includes(state.role);

  // ---------- API client ----------
  async function api(path, { method = "GET", body, query } = {}) {
    const url = query ? `${path}?${new URLSearchParams(query)}` : path;
    const res = await fetch(url, {
      method,
      credentials: "same-origin",
      headers: body !== undefined ? { "Content-Type": "application/json" } : {},
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401 && path !== "/api/auth/login") {
      showLogin();
      throw new Error("Your session has ended. Please sign in again.");
    }
    let data = null;
    try { data = await res.json(); } catch { data = null; }
    if (!res.ok) {
      let msg = data?.detail || `Request failed (${res.status})`;
      if (Array.isArray(msg)) msg = msg.map((m) => m.msg || "Invalid value").join(" ");
      throw new Error(msg);
    }
    return data;
  }

  // ---------- Feedback: toasts, modals, buttons ----------
  function toast(message, type = "info") {
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    const glyph = type === "ok" ? "✓" : type === "error" ? "!" : "i";
    el.innerHTML = `<span class="t-icon">${glyph}</span><span>${esc(message)}</span>`;
    $("#toasts").appendChild(el);
    setTimeout(() => {
      el.classList.add("leaving");
      setTimeout(() => el.remove(), 320);
    }, 4200);
  }

  function openModal({ title, body, actions = "", wide = false, onMount }) {
    const root = $("#modal-root");
    root.innerHTML = `
      <div class="modal-backdrop" data-backdrop>
        <div class="modal ${wide ? "wide" : ""}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
          <h2>${esc(title)}</h2>
          ${body}
          <div class="modal-actions">${actions}</div>
        </div>
      </div>`;
    const backdrop = root.querySelector("[data-backdrop]");
    const close = () => {
      document.removeEventListener("keydown", onKey);
      backdrop.classList.add("closing");
      setTimeout(() => { if (root.contains(backdrop)) root.innerHTML = ""; }, 200);
    };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop || e.target.closest("[data-close]")) close(); });
    onMount?.(root.querySelector(".modal"), close);
    setTimeout(() => root.querySelector("input, select, textarea")?.focus(), 60);
    return close;
  }

  async function withLoading(btn, fn) {
    if (!btn) return fn();
    btn.classList.add("loading");
    btn.disabled = true;
    try { return await fn(); }
    finally { btn.classList.remove("loading"); btn.disabled = false; }
  }

  function attachRipples() {
    document.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest(".btn");
      if (!btn || btn.disabled || reduceMotion) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const s = document.createElement("span");
      s.className = "ripple";
      s.style.width = s.style.height = `${size}px`;
      s.style.left = `${e.clientX - r.left - size / 2}px`;
      s.style.top = `${e.clientY - r.top - size / 2}px`;
      btn.appendChild(s);
      setTimeout(() => s.remove(), 650);
    });
  }

  // ---------- Motion helpers ----------
  function countUp(el, target, formatter = nf, duration = 1100) {
    const end = toNum(target);
    if (reduceMotion || !end) { el.textContent = formatter(end); return; }
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      el.textContent = formatter(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const FORMATTERS = {
    money: (x) => money(x),
    pct: (x) => `${x.toFixed(1)}%`,
    num: (x) => nf(Math.round(x)),
  };

  function animateScope(scope = document) {
    requestAnimationFrame(() => {
      $$("[data-w]", scope).forEach((el) => { el.style.width = `${el.dataset.w}%`; });
    });
    $$("[data-count]", scope).forEach((el) => {
      countUp(el, Number(el.dataset.value), FORMATTERS[el.dataset.count] || FORMATTERS.num);
    });
  }

  function pageIn() {
    if (reduceMotion) return;
    view().animate(
      [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
      { duration: 480, easing: "cubic-bezier(.2,.7,.2,1)" }
    );
  }

  // ---------- Shared view pieces ----------
  const skeleton = () => `
    <div class="page-head"><div style="width:100%"><div class="skeleton" style="height:12px;width:120px;margin-bottom:12px"></div><div class="skeleton" style="height:34px;width:300px"></div></div></div>
    <div class="grid-kpi">${Array.from({ length: 6 }, () => `<div class="card flat"><div class="skeleton" style="height:14px;width:60%"></div><div class="skeleton" style="height:32px;width:50%;margin:16px 0 8px"></div><div class="skeleton" style="height:10px;width:40%"></div></div>`).join("")}</div>`;

  const errorState = (message) => `
    <div class="empty" style="margin-top:20px">
      <div class="empty-icon">${icon("shield", 22)}</div>
      <h4>Something didn't load</h4>
      <p>${esc(message)}</p>
      <div style="margin-top:14px"><button class="btn primary" data-retry>Try again</button></div>
    </div>`;

  const emptyState = (iconName, title, text, action = "") => `
    <div class="empty">
      <div class="empty-icon">${icon(iconName, 22)}</div>
      <h4>${esc(title)}</h4>
      <p>${esc(text)}</p>
      ${action ? `<div style="margin-top:14px">${action}</div>` : ""}
    </div>`;

  const pageHead = (eyebrow, title, desc, actions = "") => `
    <div class="page-head">
      <div>
        <div class="eyebrow">${esc(eyebrow)}</div>
        <h1>${esc(title)}</h1>
        <p>${esc(desc)}</p>
      </div>
      <div class="row-actions" style="gap:10px">${actions}</div>
    </div>`;

  const statusPill = (status) => {
    const s = String(status || "").toUpperCase();
    const tone =
      ["PUBLISHED", "DELIVERED", "FULFILLED", "APPROVED", "WINNER", "EVALUATING", "ACTIVE"].includes(s) ? "ok"
      : ["PENDING", "PENDING_APPROVAL", "IN_PRODUCTION", "SHIPPED", "PROCESSING", "RETEST", "RESEARCHED"].includes(s) ? "warn"
      : ["CANCELLED", "CANCELED", "REJECTED", "ARCHIVED", "FAILED", "REFUNDED"].includes(s) ? "danger"
      : ["DESIGNED", "DRAFT", "NEW", "IDEA"].includes(s) ? "info" : "muted";
    return `<span class="pill ${tone}">${esc(humanize(s || "unknown"))}</span>`;
  };

  // ---------- Overview (Business Overview — Figma frame 01) ----------
  async function renderOverview(token) {
    view().innerHTML = skeleton();
    let dash, rep, orders, audit;
    try {
      [dash, rep, orders, audit] = await Promise.all([
        api("/api/dashboard"), api("/api/reports/overview"), api("/api/orders"), api("/api/audit"),
      ]);
    } catch (e) {
      if (token === renderToken) view().innerHTML = errorState(e.message);
      return;
    }
    if (token !== renderToken) return;

    const margin = rep.profit_margin_percent;
    const statusTotal = Object.values(rep.order_statuses || {}).reduce((a, b) => a + toNum(b), 0);
    const pipelineEntries = Object.entries(rep.product_pipeline || {});
    const pipelineTotal = pipelineEntries.reduce((a, [, v]) => a + toNum(v), 0);
    const topProducts = rep.top_products || [];
    const topMax = Math.max(1, ...topProducts.map((p) => toNum(p.revenue)));
    const pending = toNum(dash.pending_approvals);

    // Daily series from real dated orders only
    const byDay = {};
    const dated = orders.filter((o) => o.created_at);
    dated.forEach((o) => {
      const key = new Date(o.created_at).toISOString().slice(0, 10);
      byDay[key] = byDay[key] || { revenue: 0, profit: 0 };
      byDay[key].revenue += toNum(o.revenue);
      byDay[key].profit += toNum(o.revenue) - toNum(o.cost);
    });
    const days = Object.keys(byDay).sort().slice(-14);

    const kpis = [
      { label: "Total revenue", value: rep.revenue, kind: "money", sub: `${nf(rep.orders_recorded)} orders recorded`, icon: "wallet" },
      { label: "Estimated profit", value: rep.profit, kind: "money", sub: `After product costs · ${pct(margin)} margin`, icon: "finance" },
      { label: "Total orders", value: dash.orders, kind: "num", sub: "Recorded in this workspace", icon: "orders" },
      { label: "Profit margin", value: margin, kind: "pct", sub: margin === null ? "Add orders with revenue to calculate" : "Revenue less costs", icon: "analytics", nullable: true },
      { label: "Average order value", value: rep.average_order_value, kind: "money", sub: "Revenue per recorded order", icon: "store" },
      { label: "Published products", value: dash.published_products, kind: "num", sub: `${nf(dash.products)} products in pipeline`, icon: "products" },
    ];
    const kpiHtml = kpis.map((k, i) => {
      const empty = k.nullable && k.value === null;
      return `
      <div class="card hoverable" style="--i:${i}">
        <div class="kpi-top"><span>${esc(k.label)}</span><span class="kpi-icon">${icon(k.icon, 16)}</span></div>
        <div class="kpi-value num">${empty ? "—" : `<span data-count="${k.kind}" data-value="${toNum(k.value)}">0</span>`}</div>
        <div class="kpi-sub">${esc(k.sub)}</div>
      </div>`;
    }).join("");

    const chartHtml = days.length >= 1
      ? buildLineChart(days.map((d) => ({ label: dayLabel(d), revenue: byDay[d].revenue, profit: byDay[d].profit })))
      : emptyState("analytics", "Revenue trend", "Record orders with dates to see the revenue and profit trend here. Nothing is estimated or invented.", `<button class="btn sm" data-nav="#/orders">Record an order</button>`);

    const channels = [
      { name: "Shopify", logo: "shop", key: "S" }, { name: "Amazon", logo: "amz", key: "A" },
      { name: "Etsy", logo: "etsy", key: "E" }, { name: "eBay", logo: "ebay", key: "e" },
    ];

    const pipelineHtml = pipelineEntries.length
      ? pipelineEntries.map(([status, count], i) => `
          <div class="legend-row" style="--i:${i}">
            <span class="label">${esc(humanize(status))}</span><span class="val num">${nf(count)}</span>
            <div class="bar-track"><div class="bar-fill" data-w="${pipelineTotal ? (toNum(count) / pipelineTotal) * 100 : 0}"></div></div>
          </div>`).join("")
      : emptyState("products", "No products yet", "Add your first product idea to start the pipeline.", `<button class="btn primary sm" data-new-product>${icon("plus", 14)} New product</button>`);

    const statusHtml = statusTotal
      ? Object.entries(rep.order_statuses).map(([status, count], i) => `
          <div class="legend-row" style="--i:${i}">
            <span class="label">${esc(humanize(status))}</span><span class="val num">${nf(count)} · ${Math.round((toNum(count) / statusTotal) * 100)}%</span>
            <div class="bar-track"><div class="bar-fill" data-w="${(toNum(count) / statusTotal) * 100}"></div></div>
          </div>`).join("")
      : emptyState("orders", "No order status yet", "Order statuses appear once orders are recorded.");

    const topHtml = topProducts.length
      ? `<div class="bars">${topProducts.slice(0, 6).map((p) => `
          <div class="row"><span class="name">${esc(p.product_name)}</span><span class="num small"><b>${money(p.revenue)}</b></span>
            <div class="track"><div class="fill" data-w="${(toNum(p.revenue) / topMax) * 100}"></div></div>
            <span class="sub">${nf(p.orders)} orders · profit ${money(p.profit)}</span></div>`).join("")}</div>`
      : emptyState("products", "No product sales yet", "Top products are ranked by recorded revenue once orders are added.");

    const recentHtml = (dash.recent_products || []).length
      ? `<div class="feed">${dash.recent_products.slice(0, 6).map((p, i) => `
          <div class="feed-item" style="--i:${i}">
            <span class="dot"></span>
            <div><p><b>${esc(p.name)}</b></p><span class="meta">${esc(p.niche || "No niche set")}</span></div>
            <div>${statusPill(p.status)}</div>
          </div>`).join("")}</div>`
      : emptyState("products", "Nothing here yet", "Recently updated products will appear here.");

    const activityHtml = audit.length
      ? `<div class="feed">${audit.slice(0, 6).map((a, i) => `
          <div class="feed-item" style="--i:${i}">
            <span class="dot"></span>
            <div><p>${esc(humanize(a.action))}</p><span class="meta">${esc(a.actor || "system")}</span></div>
            <span class="meta">${esc(dateTime(a.created_at))}</span>
          </div>`).join("")}</div>`
      : emptyState("activity", "No activity yet", "Business actions and approvals are logged here.");

    view().innerHTML = `
      ${pageHead("Business overview", "Business Overview", "Your POD business, at a glance. Figures come only from records entered in this workspace.",
        `<button class="btn" data-nav="#/finance">${icon("finance", 15)} Profit estimator</button>
         <button class="btn primary" data-new-product>${icon("plus", 15)} New product</button>`)}

      <div class="split">
        <div class="stack">
          <div class="grid-kpi">${kpiHtml}</div>

          <section class="card flat reveal" style="--i:6">
            <div class="section-head"><div><h2>Revenue analytics</h2><p>Daily revenue and estimated profit from recorded orders</p></div>
              <span class="pill accent">${dated.length ? `${nf(dated.length)} dated orders` : "No dated orders"}</span></div>
            ${chartHtml}
          </section>

          <section class="card flat reveal" style="--i:7">
            <div class="section-head"><div><h2>Sales channels</h2><p>Marketplace connections and sync status</p></div>
              <button class="btn sm ghost" data-nav="#/channels">Manage channels →</button></div>
            <div class="grid-2">${channels.map((c, i) => `
              <div class="card hoverable channel" style="--i:${i}; padding:16px">
                <div class="channel-head"><span class="channel-logo ${c.logo}">${c.key}</span>
                  <div style="flex:1"><strong>${c.name}</strong><div class="cell-sub">Not connected</div></div>
                  <span class="pill muted">Offline</span></div>
                <p class="small muted">Connect a marketplace to import its orders, products and fees. Until then no channel figures are shown.</p>
                <div><button class="btn sm" data-nav="#/channels">Connect ${c.name}</button></div>
              </div>`).join("")}</div>
          </section>

          <div class="grid-2">
            <section class="card flat reveal" style="--i:8">
              <div class="section-head"><div><h2>Product pipeline</h2><p>Lifecycle stages across your catalogue</p></div></div>
              ${pipelineHtml}
            </section>
            <section class="card flat reveal" style="--i:9">
              <div class="section-head"><div><h2>Order status split</h2><p>Share of recorded orders by status</p></div></div>
              ${statusHtml}
            </section>
          </div>

          <section class="card flat reveal" style="--i:10">
            <div class="section-head"><div><h2>Top-performing products</h2><p>Ranked by recorded revenue</p></div>
              <button class="btn sm ghost" data-nav="#/orders">View orders →</button></div>
            ${topHtml}
          </section>

          <div class="grid-2">
            <section class="card flat reveal" style="--i:11">
              <div class="section-head"><div><h2>Recent products</h2><p>Latest product activity</p></div>
                <button class="btn sm ghost" data-nav="#/products">View all →</button></div>
              ${recentHtml}
            </section>
            <section class="card flat reveal" style="--i:12">
              <div class="section-head"><div><h2>Recent business activity</h2><p>Audit trail of recent actions</p></div>
                <button class="btn sm ghost" data-nav="#/activity">Full log →</button></div>
              ${activityHtml}
            </section>
          </div>
        </div>

        <aside class="ai-rail stack" style="gap:16px">
          <div class="ai-card reveal" style="--i:1">
            <div style="display:flex;gap:12px;align-items:center">
              <div class="ai-avatar">${icon("ceo", 20)}</div>
              <div><strong>AI CEO</strong><div class="small muted">Central business manager</div></div>
              <span class="pill" style="margin-left:auto;background:rgba(255,255,255,.18);color:#fff">Online</span>
            </div>
            <div class="stack" style="gap:10px;margin-top:16px">
              ${pending ? `<div class="notice warn" style="margin:0"><span>${icon("approvals", 16)}</span><div><b>${pending} approval${pending > 1 ? "s" : ""} waiting</b><div class="small">Review pending owner decisions.</div></div></div>` : ""}
              ${margin !== null && margin < 30 ? `<div class="notice warn" style="margin:0"><span>${icon("analytics", 16)}</span><div><b>Margin is ${pct(margin)}</b><div class="small">Review pricing and costs in the profit estimator.</div></div></div>` : ""}
              ${!pending && (margin === null || margin >= 30) ? `<div class="notice ok" style="margin:0"><span>${icon("check", 16)}</span><div><b>No urgent items</b><div class="small">Nothing needs your decision right now.</div></div></div>` : ""}
            </div>
            <div style="margin-top:14px">
              <button class="btn block ai-ghost" data-nav="#/ceo">Open AI CEO →</button>
            </div>
          </div>
          <div class="card reveal" style="--i:2">
            <div class="section-head" style="margin-bottom:8px"><div><h2>Ask about your business</h2><p>Answers use your recorded data only</p></div></div>
            <div class="chips">
              <button class="chip" data-ask="Summarise my business performance this week.">Performance summary</button>
              <button class="chip" data-ask="Which product should I focus on and why?">Focus product</button>
              <button class="chip" data-ask="What should I review before approving pending actions?">Review approvals</button>
            </div>
            <form class="chat-input" data-quick-chat>
              <input class="input" name="message" placeholder="Ask about your business…" maxlength="4000" required aria-label="Ask the AI CEO" />
              <button class="btn primary" type="submit" aria-label="Send">${icon("arrow", 16)}</button>
            </form>
          </div>
        </aside>
      </div>`;

    animateScope(view());
    view().querySelector("[data-quick-chat]")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = e.currentTarget.querySelector("input[name=message]");
      const msg = input.value.trim();
      if (msg) { input.value = ""; sendQuickChat(msg); }
    });
  }

  function buildLineChart(points) {
    const W = 760, H = 240, P = { t: 16, r: 16, b: 30, l: 60 };
    const maxV = Math.max(1, ...points.map((p) => Math.max(p.revenue, p.profit)));
    const x = (i) => P.l + (points.length === 1 ? 0 : (i / (points.length - 1)) * (W - P.l - P.r));
    const y = (v) => P.t + (1 - v / maxV) * (H - P.t - P.b);
    const path = (key) => points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join(" ");
    const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const v = maxV * f;
      return `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="#E6EEEB"/>
              <text x="${P.l - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#6B7C78">${esc(money(v))}</text>`;
    }).join("");
    const labels = points.map((p, i) => (points.length > 8 && i % 2 ? "" : `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#6B7C78">${esc(p.label)}</text>`)).join("");
    const dots = points.map((p, i) => `<circle class="chart-dot" cx="${x(i)}" cy="${y(p.revenue)}" r="4" fill="#fff" stroke="#0F766E" stroke-width="2" style="animation-delay:${(0.9 + i * 0.05).toFixed(2)}s"><title>${esc(p.label)}: ${esc(money(p.revenue))}</title></circle>`).join("");
    return `
      <div class="small" style="display:flex;gap:16px;margin-bottom:8px;color:var(--muted)">
        <span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#0F766E;margin-right:6px"></i>Revenue</span>
        <span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#14B8A6;opacity:.6;margin-right:6px"></i>Estimated profit</span>
      </div>
      <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Revenue and profit by day" style="overflow:visible">
        <defs>
          <linearGradient id="areaG" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#0F766E" stop-opacity=".22"/><stop offset="100%" stop-color="#0F766E" stop-opacity="0"/></linearGradient>
          <style>
            .draw-rev { stroke-dasharray: 1600; stroke-dashoffset: 1600; animation: drawLine 1.6s ease .15s forwards; }
            .draw-profit { stroke-dasharray: 1600; stroke-dashoffset: 1600; animation: drawLine 1.6s ease .4s forwards; }
            .area-fill { opacity: 0; animation: areaIn 1s ease .9s forwards; }
            .chart-dot { opacity: 0; animation: dotIn .4s ease forwards; }
            @keyframes drawLine { to { stroke-dashoffset: 0; } }
            @keyframes areaIn { to { opacity: 1; } }
            @keyframes dotIn { to { opacity: 1; } }
          </style>
        </defs>
        ${grid}
        <path class="area-fill" d="${path("revenue")} L${x(points.length - 1)},${H - P.b} L${x(0)},${H - P.b} Z" fill="url(#areaG)"/>
        <path class="draw-profit" d="${path("profit")}" fill="none" stroke="#14B8A6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
        <path class="draw-rev" d="${path("revenue")}" fill="none" stroke="#0F766E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        ${dots}
        ${labels}
      </svg>`;
  }

  function sendQuickChat(message) {
    sessionStorage.setItem("pending-chat", message);
    if (location.hash === "#/ceo") route();
    else location.hash = "#/ceo";
  }

  // ---------- Sales channels ----------
  function renderChannels(token) {
    if (token !== renderToken) return;
    view().innerHTML = `
      ${pageHead("Sales channels", "Sales Channels", "Connect the marketplaces where your products are sold.")}
      <section class="hero-module">
        <div>
          <div class="eyebrow">Integration status</div>
          <h2>No marketplace is connected yet</h2>
          <p>POD Business AI only reports figures it can verify. Connecting a channel imports orders, products and fees so every chart reflects real sales.</p>
          <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn primary" data-toast="Marketplace connections arrive in the next release. Your records stay safe.">${icon("plus", 15)} Connect a channel</button>
            <button class="btn" data-nav="#/orders">Record orders manually</button>
          </div>
        </div>
        <ul class="checklist" style="margin:0;padding:0">
          ${["Shopify: orders, products and fulfilment", "Amazon: orders, listings and fees", "Etsy: shop orders and listing status", "eBay: orders, listings and disputes"].map((t, i) => `<li style="--i:${i}"><span class="tick">${i + 1}</span>${esc(t)}</li>`).join("")}
        </ul>
      </section>
      <div class="grid-2" style="margin-top:22px">
        ${["Shopify", "Amazon", "Etsy", "eBay"].map((n, i) => `
          <div class="card hoverable" style="--i:${i}">
            <div class="card-title"><h3>${n}</h3><span class="pill muted">Not connected</span></div>
            <p class="muted small">Waiting for authorisation. No orders or revenue are imported until you connect.</p>
            <div style="margin-top:14px"><button class="btn sm" data-toast="${esc(n)} connection will be available soon.">Connect ${n}</button></div>
          </div>`).join("")}
      </div>`;
    pageIn();
  }

  // ---------- Products ----------
  const PRODUCT_NEXT = {
    IDEA: ["RESEARCHED"], RESEARCHED: ["DESIGNED", "IDEA"], DESIGNED: ["DRAFT", "RESEARCHED"],
    DRAFT: ["PENDING_APPROVAL"], PENDING_APPROVAL: ["APPROVED", "DRAFT"], APPROVED: ["DRAFT"],
    PUBLISHED: ["EVALUATING"], EVALUATING: ["WINNER", "RETEST"], WINNER: ["EVALUATING"], RETEST: ["EVALUATING"],
  };
  const productMargin = (p) => {
    const price = toNum(p.selling_price), cost = toNum(p.unit_cost);
    return price ? ((price - cost) / price) * 100 : null;
  };
  const findProduct = (id) => cache.products.find((p) => String(p.id) === String(id));

  async function renderProducts(token) {
    view().innerHTML = skeleton();
    let products;
    try { products = await api("/api/products"); }
    catch (e) { if (token === renderToken) view().innerHTML = errorState(e.message); return; }
    if (token !== renderToken) return;
    cache.products = products;

    const { q, status } = cache.productFilter;
    const statuses = [...new Set(products.map((p) => p.status))].sort();
    const filtered = products.filter((p) =>
      (!status || p.status === status) && (!q || `${p.name} ${p.niche}`.toLowerCase().includes(q.toLowerCase())));

    const rows = filtered.map((p, r) => {
      const m = productMargin(p);
      const next = PRODUCT_NEXT[p.status] || [];
      const cur = p.currency || "INR";
      return `
        <tr style="--r:${r}">
          <td><div class="cell-title">${esc(p.name)}</div><div class="cell-sub">${esc(p.niche || "No niche")}</div></td>
          <td>${statusPill(p.status)}</td>
          <td class="num">${money(p.selling_price, cur)}</td>
          <td class="num">${money(p.unit_cost, cur)}</td>
          <td class="num">${m === null ? "—" : `<span class="pill ${m >= 30 ? "ok" : m >= 0 ? "warn" : "danger"}">${m.toFixed(1)}%</span>`}</td>
          <td class="num">${p.views_available ? nf(p.views) : "—"}</td>
          <td class="num">${p.sales_available ? nf(p.sales) : "—"}</td>
          <td><div class="row-actions">
            ${canOperate() ? `<button class="btn sm ghost" data-edit="${p.id}" aria-label="Edit ${esc(p.name)}">${icon("edit", 14)}</button>
              <button class="btn sm ghost" data-metrics="${p.id}">Metrics</button>` : ""}
            ${canOperate() && next.length ? `<select class="input" data-advance="${p.id}" aria-label="Move ${esc(p.name)} to stage" style="width:auto;padding:6px 8px;font-size:12px"><option value="">Move to…</option>${next.map((s) => `<option value="${s}">${humanize(s)}</option>`).join("")}</select>` : ""}
            ${canOperate() && p.status !== "ARCHIVED" ? `<button class="btn sm" data-archive="${p.id}">Archive</button>` : ""}
            ${canAdmin() && ["IDEA", "RESEARCHED", "DESIGNED", "DRAFT", "ARCHIVED"].includes(p.status) ? `<button class="btn sm danger" data-delete="${p.id}" aria-label="Delete ${esc(p.name)}">${icon("trash", 14)}</button>` : ""}
          </div></td>
        </tr>`;
    }).join("");

    view().innerHTML = `
      ${pageHead("Catalogue", "Products", "Ideas, drafts and live products. Publishing and archiving always go through owner approval.",
        canOperate() ? `<button class="btn primary" data-new-product>${icon("plus", 15)} New product</button>` : "")}
      <div class="card flat reveal">
        <div class="toolbar">
          <input class="input" type="search" placeholder="Search products or niches…" value="${esc(q)}" data-search aria-label="Search products" />
          <select class="input" data-status-filter aria-label="Filter by status">
            <option value="">All statuses</option>
            ${statuses.map((s) => `<option value="${s}" ${status === s ? "selected" : ""}>${humanize(s)}</option>`).join("")}
          </select>
          <span class="muted small" style="margin-left:auto">${nf(filtered.length)} of ${nf(products.length)} products</span>
        </div>
        ${products.length === 0
          ? emptyState("products", "No products yet", "Start with a product idea. Ideas stay private until you approve publishing.", canOperate() ? `<button class="btn primary" data-new-product>${icon("plus", 15)} Add first product idea</button>` : "")
          : filtered.length === 0
            ? emptyState("search", "No matches", "Try a different search term or clear the status filter.")
            : `<div class="table-wrap"><table>
                <thead><tr><th>Product</th><th>Status</th><th class="num">Price</th><th class="num">Cost</th><th class="num">Margin</th><th class="num">Views</th><th class="num">Sales</th><th></th></tr></thead>
                <tbody>${rows}</tbody></table></div>`}
      </div>`;
    pageIn();

    const search = view().querySelector("[data-search]");
    search?.addEventListener("input", (e) => {
      cache.productFilter.q = e.target.value;
      const pos = e.target.selectionStart;
      rerender(renderProducts);
      requestAnimationFrame(() => { const el = $("[data-search]"); el?.focus(); el?.setSelectionRange(pos, pos); });
    });
    view().querySelector("[data-status-filter]")?.addEventListener("change", (e) => {
      cache.productFilter.status = e.target.value;
      rerender(renderProducts);
    });
  }

  function productModal(product = null) {
    const isEdit = Boolean(product);
    openModal({
      title: isEdit ? "Edit product" : "New product idea",
      body: `
        <p class="muted small" style="margin-bottom:14px">${isEdit ? "Update the details of this product." : "New ideas start privately. Nothing is published without your approval."}</p>
        <form id="product-form" class="form-grid" novalidate>
          <label class="field full"><span>Product name</span><input name="name" required maxlength="160" value="${esc(product?.name || "")}" placeholder="e.g. Minimalist cat line-art tee" /></label>
          <label class="field"><span>Niche</span><input name="niche" maxlength="160" value="${esc(product?.niche || "")}" placeholder="e.g. Pet lovers" /></label>
          ${isEdit ? "" : `<label class="field"><span>Starting stage</span><select name="status">
            <option value="IDEA">Idea</option><option value="RESEARCHED">Researched</option><option value="DESIGNED">Designed</option><option value="DRAFT">Draft</option></select></label>`}
          <label class="field"><span>Selling price (₹)</span><input name="selling_price" type="number" min="0" step="0.01" value="${product?.selling_price ?? ""}" /></label>
          <label class="field"><span>Unit cost (₹)</span><input name="unit_cost" type="number" min="0" step="0.01" value="${product?.unit_cost ?? ""}" /></label>
          <p class="form-error full" data-form-error role="alert"></p>
        </form>`,
      actions: `<button class="btn" data-close type="button">Cancel</button><button class="btn primary" form="product-form" type="submit">${isEdit ? "Save changes" : "Save idea"}</button>`,
      onMount(modal, close) {
        const f = modal.querySelector("#product-form");
        f.addEventListener("submit", async (e) => {
          e.preventDefault();
          const err = f.querySelector("[data-form-error]");
          const d = Object.fromEntries(new FormData(f));
          if (!d.name.trim()) {
            err.textContent = "Please enter a product name.";
            const nameInput = f.querySelector("[name=name]");
            nameInput.setAttribute("aria-invalid", "true");
            nameInput.focus();
            return;
          }
          const body = {
            name: d.name.trim(), niche: d.niche.trim(),
            selling_price: d.selling_price === "" ? null : Number(d.selling_price),
            unit_cost: d.unit_cost === "" ? null : Number(d.unit_cost),
          };
          if (!isEdit) { body.status = d.status || "IDEA"; body.currency = "INR"; }
          await withLoading(modal.querySelector('button[form="product-form"]'), async () => {
            try {
              if (isEdit) await api(`/api/products/${product.id}`, { method: "PATCH", body });
              else await api("/api/products", { method: "POST", body });
              close();
              toast(isEdit ? "Product updated." : "Product idea saved.", "ok");
              rerender(renderProducts);
            } catch (ex) { err.textContent = ex.message; }
          });
        });
      },
    });
  }

  function metricsModal(product) {
    openModal({
      title: `Metrics · ${product.name}`,
      body: `<p class="muted small" style="margin-bottom:14px">Enter values only from your marketplace or store analytics. Leave a field blank if unknown.</p>
        <form id="metrics-form" class="form-grid">
          <label class="field"><span>Views</span><input name="views" type="number" min="0" value="${product.views_available ? product.views : ""}" /></label>
          <label class="field"><span>Clicks</span><input name="clicks" type="number" min="0" value="${product.clicks_available ? product.clicks : ""}" /></label>
          <label class="field"><span>Sales</span><input name="sales" type="number" min="0" value="${product.sales_available ? product.sales : ""}" /></label>
        </form>`,
      actions: `<button class="btn" data-close type="button">Cancel</button><button class="btn primary" form="metrics-form" type="submit">Save metrics</button>`,
      onMount(modal, close) {
        modal.querySelector("#metrics-form").addEventListener("submit", async (e) => {
          e.preventDefault();
          const body = {};
          for (const [k, v] of new FormData(e.currentTarget)) if (v !== "") body[k] = Number(v);
          await withLoading(modal.querySelector('button[form="metrics-form"]'), async () => {
            try {
              await api(`/api/products/${product.id}/metrics`, { method: "PATCH", body });
              close(); toast("Metrics saved.", "ok"); rerender(renderProducts);
            } catch (ex) { toast(ex.message, "error"); }
          });
        });
      },
    });
  }

  function archiveModal(product) {
    openModal({
      title: "Request archive",
      body: `<p class="muted">Archiving <b>${esc(product.name)}</b> creates an approval request. The product stays active until you approve it in the Approval Centre.</p>
        <label class="field" style="margin-top:14px"><span>Reason</span><textarea id="archive-reason" maxlength="1000" placeholder="Why should this product be archived?"></textarea></label>`,
      actions: `<button class="btn" data-close type="button">Cancel</button><button class="btn primary" id="archive-go">Submit for approval</button>`,
      onMount(modal, close) {
        modal.querySelector("#archive-go").addEventListener("click", async (e) => {
          const reason = modal.querySelector("#archive-reason").value.trim();
          if (!reason) { toast("Please add a reason for the archive request.", "error"); return; }
          await withLoading(e.currentTarget, async () => {
            try {
              await api(`/api/products/${product.id}/request-archive`, { method: "POST", body: { status: "ARCHIVED", reason } });
              close(); toast("Archive request sent for approval.", "ok"); rerender(renderProducts);
            } catch (ex) { toast(ex.message, "error"); }
          });
        });
      },
    });
  }

  function deleteProduct(product) {
    openModal({
      title: "Delete product?",
      body: `<p class="muted">This permanently removes <b>${esc(product.name)}</b>. Products with recorded activity cannot be deleted.</p>`,
      actions: `<button class="btn" data-close type="button">Keep product</button><button class="btn danger" id="del-go">Delete</button>`,
      onMount(modal, close) {
        modal.querySelector("#del-go").addEventListener("click", async (e) => {
          await withLoading(e.currentTarget, async () => {
            try {
              await api(`/api/products/${product.id}`, { method: "DELETE" });
              close(); toast("Product deleted.", "ok");
            } catch (ex) { close(); toast(ex.message, "error"); }
            rerender(renderProducts);
          });
        });
      },
    });
  }

  // ---------- Orders ----------
  const ORDER_STATUSES = ["NEW", "PAID", "IN_PRODUCTION", "SHIPPED", "DELIVERED", "CANCELLED"];

  async function renderOrders(token) {
    view().innerHTML = skeleton();
    let orders;
    try { orders = await api("/api/orders"); }
    catch (e) { if (token === renderToken) view().innerHTML = errorState(e.message); return; }
    if (token !== renderToken) return;

    const totals = orders.reduce((a, o) => ({ rev: a.rev + toNum(o.revenue), cost: a.cost + toNum(o.cost) }), { rev: 0, cost: 0 });
    const rows = orders.map((o, r) => {
      const profit = toNum(o.revenue) - toNum(o.cost);
      const current = String(o.status || "").toUpperCase();
      const options = [...new Set([...ORDER_STATUSES, current].filter(Boolean))];
      return `<tr style="--r:${r}">
        <td><div class="cell-title">${esc(o.product_name)}</div><div class="cell-sub">${esc(o.external_id || `Order #${o.id}`)}</div></td>
        <td>${canOperate()
          ? `<select class="input" data-order-status="${o.id}" aria-label="Status for ${esc(o.product_name)}" style="width:auto;padding:6px 10px;font-size:12.5px">
              ${options.map((s) => `<option value="${s}" ${current === s ? "selected" : ""}>${humanize(s)}</option>`).join("")}</select>`
          : statusPill(o.status)}</td>
        <td class="num">${money(o.revenue)}</td>
        <td class="num">${money(o.cost)}</td>
        <td class="num"><span class="pill ${profit >= 0 ? "ok" : "danger"}">${money(profit)}</span></td>
      </tr>`;
    }).join("");

    view().innerHTML = `
      ${pageHead("Fulfilment", "Orders", "Record orders and keep their status current. Figures feed the overview and reports.",
        canOperate() ? `<button class="btn primary" data-new-order>${icon("plus", 15)} Record order</button>` : "")}
      <div class="grid-3" style="margin-bottom:18px">
        <div class="card hoverable" style="--i:0"><div class="kpi-top"><span>Orders</span><span class="kpi-icon">${icon("orders", 16)}</span></div><div class="kpi-value num" data-count="num" data-value="${orders.length}">0</div></div>
        <div class="card hoverable" style="--i:1"><div class="kpi-top"><span>Revenue</span><span class="kpi-icon">${icon("wallet", 16)}</span></div><div class="kpi-value num" data-count="money" data-value="${totals.rev}">₹0</div></div>
        <div class="card hoverable" style="--i:2"><div class="kpi-top"><span>Estimated profit</span><span class="kpi-icon">${icon("finance", 16)}</span></div><div class="kpi-value num" data-count="money" data-value="${totals.rev - totals.cost}">₹0</div></div>
      </div>
      <div class="card flat reveal">
        ${orders.length === 0
          ? emptyState("orders", "No orders recorded", "Orders you record appear here and update the business overview.", canOperate() ? `<button class="btn primary" data-new-order>${icon("plus", 15)} Record first order</button>` : "")
          : `<div class="table-wrap"><table>
              <thead><tr><th>Order</th><th>Status</th><th class="num">Revenue</th><th class="num">Cost</th><th class="num">Profit</th></tr></thead>
              <tbody>${rows}</tbody></table></div>`}
      </div>`;
    animateScope(view());
    pageIn();
  }

  function orderModal() {
    openModal({
      title: "Record order",
      body: `<form id="order-form" class="form-grid">
          <label class="field full"><span>Product name</span><input name="product_name" required maxlength="160" placeholder="Product sold" /></label>
          <label class="field"><span>Order reference (optional)</span><input name="external_id" maxlength="160" placeholder="e.g. 1042" /></label>
          <label class="field"><span>Status</span><select name="status">${ORDER_STATUSES.map((s) => `<option value="${s}">${humanize(s)}</option>`).join("")}</select></label>
          <label class="field"><span>Revenue (₹)</span><input name="revenue" type="number" min="0" step="0.01" value="0" /></label>
          <label class="field"><span>Cost (₹)</span><input name="cost" type="number" min="0" step="0.01" value="0" /></label>
          <p class="form-error full" data-form-error role="alert"></p>
        </form>`,
      actions: `<button class="btn" data-close type="button">Cancel</button><button class="btn primary" form="order-form" type="submit">Save order</button>`,
      onMount(modal) {
        const f = modal.querySelector("#order-form");
        f.addEventListener("submit", async (e) => {
          e.preventDefault();
          const err = f.querySelector("[data-form-error]");
          const d = Object.fromEntries(new FormData(f));
          if (!d.product_name.trim()) { err.textContent = "Enter the product name."; return; }
          const body = {
            product_name: d.product_name.trim(), external_id: d.external_id.trim() || null,
            status: d.status, revenue: Number(d.revenue || 0), cost: Number(d.cost || 0),
          };
          await withLoading(modal.querySelector('button[form="order-form"]'), async () => {
            try {
              await api("/api/orders", { method: "POST", body });
              modal.closest(".modal-backdrop")?.querySelector("[data-close]")?.click();
              toast("Order recorded.", "ok");
              rerender(renderOrders);
            } catch (ex) { err.textContent = ex.message; }
          });
        });
      },
    });
  }

  // ---------- Module screens (honest: no fabricated data) ----------
  function moduleScreen({ eyebrow, title, desc, bullets, status = "Not connected", tone = "muted", cta, action }) {
    return `
      ${pageHead(eyebrow, title, desc)}
      <section class="hero-module">
        <div>
          <span class="pill ${tone}" style="margin-bottom:12px">${esc(status)}</span>
          <h2>${esc(title)} is ready for your data</h2>
          <p>This module reads only verified information from your workspace. Nothing is simulated. Connect the source below and figures appear automatically.</p>
          <div style="margin-top:18px">${action || `<button class="btn primary" data-toast="${esc(cta.toast)}">${esc(cta.label)}</button>`}</div>
        </div>
        <ul class="checklist" style="margin:0;padding:0">${bullets.map((b, i) => `<li style="--i:${i}"><span class="tick">✓</span>${esc(b)}</li>`).join("")}</ul>
      </section>`;
  }

  const MODULES = {
    inventory: () => moduleScreen({
      eyebrow: "Stock & supply", title: "Inventory Management",
      desc: "Blank stock, supplier lead times and reorder points for your print partners.",
      bullets: ["Blank garment and mug stock by supplier", "Reorder points and lead-time alerts", "Cost changes flow into product margins", "Supplier quality issues logged to the audit trail"],
      cta: { label: "Add a supplier", toast: "Supplier management will be available in the next release." },
    }),
    design: () => moduleScreen({
      eyebrow: "Creative", title: "AI Design Studio",
      desc: "Concepts, print-readiness checks and mockup planning for original designs.",
      bullets: ["Original concept briefs from the Design Director", "Print-readiness checklist per product", "Mockup planning and variant sets", "Designs stay drafts until you approve them"],
      action: `<button class="btn primary" data-nav="#/workforce">Open Design Director</button>`,
    }),
    research: () => moduleScreen({
      eyebrow: "Intelligence", title: "Research & Trend Intelligence",
      desc: "Niche validation, demand hypotheses and trend research for your next product bets.",
      bullets: ["Niche validation plans", "Demand hypotheses to test with real listings", "Competitor evidence checklist", "Trends marked as hypotheses until verified"],
      action: `<button class="btn primary" data-nav="#/workforce">Open Research Analyst</button>`,
    }),
    marketing: () => moduleScreen({
      eyebrow: "Growth", title: "Marketing & SEO",
      desc: "Listing titles, keyword clusters and low-cost campaign tests.",
      bullets: ["SEO-friendly listing drafts", "Keyword clusters per niche", "Campaign plans with budget caps", "Paid launches require owner approval"],
      status: "Drafts only", tone: "info",
      action: `<button class="btn primary" data-nav="#/workforce">Open SEO & Listing Specialist</button>`,
    }),
    automation: () => moduleScreen({
      eyebrow: "Operations", title: "Automation Workspace",
      desc: "Scheduled reviews and routine tasks. Automations never execute external actions without approval.",
      bullets: ["Scheduled business reviews", "Routine reports delivered to the owner", "Every automated step is logged", "External actions wait for approval"],
      status: "Planned", tone: "warn",
      cta: { label: "Notify me when available", toast: "Scheduled automation is planned for a future release." },
    }),
  };

  function renderStatic(token, key) {
    if (token !== renderToken) return;
    view().innerHTML = MODULES[key]();
    pageIn();
  }

  // ---------- AI Workforce ----------
  async function renderWorkforce(token) {
    view().innerHTML = skeleton();
    let data, history = [];
    try {
      [data, history] = await Promise.all([api("/api/agents"), api("/api/agent/history").catch(() => [])]);
    } catch (e) { if (token === renderToken) view().innerHTML = errorState(e.message); return; }
    if (token !== renderToken) return;
    const live = data.execution === "shared_model_with_specialist_prompts";
    cache.agents = data.agents || [];
    view().innerHTML = `
      ${pageHead("AI workforce", "AI Workforce", "Ten specialist roles, coordinated by the AI CEO. Each role follows its own brief and deliverables.",
        `<span class="pill ${live ? "ok" : "warn"}">${live ? "Model connected" : "Model key needed"}</span>`)}
      ${live ? "" : `<div class="notice warn" style="margin-bottom:18px"><span>${icon("shield", 16)}</span><div>Add an NVIDIA API key on the server to let roles generate drafts. Until then, roles return structured templates only.</div></div>`}
      <div class="grid-3">${cache.agents.map((a, i) => `
        <article class="card hoverable" style="--i:${i}; display:flex; flex-direction:column; gap:12px">
          <div style="display:flex;gap:12px;align-items:center">
            <div class="kpi-icon" style="width:40px;height:40px">${icon("workforce", 18)}</div>
            <div style="min-width:0"><strong style="display:block">${esc(a.name)}</strong><span class="small muted">${esc(a.department)}</span></div>
          </div>
          <p class="small" style="color:var(--ink-2)">${esc(a.objective || "")}</p>
          <div class="chips" style="margin:0">${(a.responsibilities || []).slice(0, 4).map((r) => `<span class="pill muted">${esc(r)}</span>`).join("")}</div>
          <div style="margin-top:auto"><button class="btn sm" data-assign="${esc(a.id)}" ${canOperate() ? "" : "disabled"}>Assign a task</button></div>
        </article>`).join("")}</div>

      <section class="card flat reveal" style="margin-top:22px">
        <div class="section-head"><div><h2>Recent runs</h2><p>Latest tasks handed to the workforce</p></div></div>
        ${history.length ? `<div class="item-list">${history.slice(0, 8).map((h, i) => `
          <div class="item" style="--i:${i}"><div class="main"><strong>${esc(h.task || "Task")}</strong><small>${esc(humanize(h.department || "general"))} · ${esc(dateTime(h.created_at))}</small></div>${statusPill(h.status || "DRAFT")}</div>`).join("")}</div>`
          : emptyState("workforce", "No tasks run yet", "Assign a task to a specialist role and its brief will appear here.")}
      </section>`;
    pageIn();
  }

  function assignTaskModal(agent) {
    openModal({
      title: `Assign · ${agent.name}`,
      wide: true,
      body: `<p class="muted small" style="margin-bottom:12px">${esc(agent.objective || "")}</p>
        <form id="task-form" class="stack" style="gap:12px">
          <label class="field"><span>Task</span><textarea name="task" required minlength="3" maxlength="4000" placeholder="e.g. Draft three listing titles for a minimalist cat line-art tee."></textarea></label>
          <p class="form-error" data-form-error role="alert"></p>
          <div id="task-output"></div>
        </form>`,
      actions: `<button class="btn" data-close type="button">Close</button><button class="btn primary" form="task-form" type="submit">Run task</button>`,
      onMount(modal) {
        const f = modal.querySelector("#task-form");
        f.addEventListener("submit", async (e) => {
          e.preventDefault();
          const err = f.querySelector("[data-form-error]");
          const out = modal.querySelector("#task-output");
          const task = f.querySelector("[name=task]").value.trim();
          if (task.length < 3) { err.textContent = "Describe the task in at least 3 characters."; return; }
          err.textContent = "";
          out.innerHTML = `<div class="stack" style="gap:8px"><div class="skeleton" style="height:14px;width:80%"></div><div class="skeleton" style="height:14px;width:60%"></div><div class="skeleton" style="height:14px;width:90%"></div></div>`;
          await withLoading(modal.querySelector('button[form="task-form"]'), async () => {
            try {
              const res = await api("/api/agent/execute", { method: "POST", body: { task, department: agent.id } });
              const connected = res.mode === "connected_model";
              out.innerHTML = `
                <div class="notice ${connected ? "ok" : "warn"}" style="margin-bottom:10px"><span>${icon("check", 16)}</span><div>${connected ? "Draft generated by the connected model. Review before use." : "Model not connected. Showing a structured template."}</div></div>
                <div class="card flat" style="padding:16px;font-size:13.5px;line-height:1.65;max-height:320px;overflow:auto;white-space:pre-wrap">${renderMarkdownLite(res.output || "")}</div>`;
              toast("Task completed as a draft.", "ok");
            } catch (ex) { out.innerHTML = ""; err.textContent = ex.message; }
          });
        });
      },
    });
  }

  // Minimal markdown-ish rendering. Escapes input first, so no HTML injection.
  function renderMarkdownLite(text) {
    return esc(text)
      .replace(/^## (.*)$/gm, '<b style="display:block;font-size:14px;margin-top:6px;color:var(--accent)">$1</b>')
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/^- (.*)$/gm, "• $1");
  }

  // ---------- AI CEO (chat) ----------
  async function renderCEO(token) {
    view().innerHTML = skeleton();
    let history;
    try { history = await api("/api/chat/history"); }
    catch (e) { if (token === renderToken) view().innerHTML = errorState(e.message); return; }
    if (token !== renderToken) return;
    view().innerHTML = `
      ${pageHead("AI CEO", "AI CEO Command Centre", "Plan priorities, review performance and prepare decisions. The CEO recommends; you approve.")}
      <div class="split">
        <section class="card flat reveal" style="padding:0;overflow:hidden">
          <div style="padding:18px 20px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:12px">
            <div class="ai-avatar" style="background:var(--accent-soft);color:var(--accent)">${icon("ceo", 20)}</div>
            <div><strong>AI CEO</strong><div class="small muted">Answers use your recorded business data</div></div>
          </div>
          <div class="chat" style="padding:18px 20px">
            <div class="chips">
              ${["What needs my attention today?", "Which products should I prioritise?", "Summarise profit and margin.", "What should I check before approving?"].map((q) => `<button class="chip" data-ask="${esc(q)}">${esc(q)}</button>`).join("")}
            </div>
            <div class="chat-log" id="chat-log" aria-live="polite">
              ${history.length ? history.map(renderMsg).join("") : `<div class="empty" style="margin:auto 0"><div class="empty-icon">${icon("ceo", 22)}</div><h4>Start a conversation</h4><p>Ask about performance, priorities or pending decisions.</p></div>`}
            </div>
            <form class="chat-input" id="chat-form">
              <textarea class="input" name="message" rows="1" maxlength="4000" placeholder="Ask the AI CEO…" required aria-label="Message"></textarea>
              <button class="btn primary" type="submit" aria-label="Send message">${icon("arrow", 16)}</button>
            </form>
          </div>
        </section>
        <aside class="stack" style="gap:16px">
          <div class="card reveal" style="--i:1">
            <div class="card-title"><h3>How the CEO works</h3></div>
            <ul class="checklist" style="margin:0;padding:0">
              <li style="--i:0"><span class="tick">1</span>Reviews verified records only</li>
              <li style="--i:1"><span class="tick">2</span>Routes work to the right specialist role</li>
              <li style="--i:2"><span class="tick">3</span>Sends important actions to the Approval Centre</li>
            </ul>
          </div>
        </aside>
      </div>`;
    pageIn();
    const log = $("#chat-log");
    log.scrollTop = log.scrollHeight;

    const form = $("#chat-form");
    const ta = form.querySelector("[name=message]");
    ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`; });
    ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
    form.addEventListener("submit", (e) => { e.preventDefault(); sendChat(ta.value.trim(), ta); });

    const pending = sessionStorage.getItem("pending-chat");
    if (pending) { sessionStorage.removeItem("pending-chat"); sendChat(pending, ta); }
  }

  function renderMsg(m) {
    const isUser = m.role === "user";
    return `<div class="msg ${isUser ? "user" : "assistant"}"><span class="who">${isUser ? "You" : "AI CEO"}</span>${esc(m.content)}</div>`;
  }

  async function sendChat(message, ta) {
    if (!message) return;
    const log = $("#chat-log");
    if (!log) return;
    log.querySelector(".empty")?.remove();
    log.insertAdjacentHTML("beforeend", renderMsg({ role: "user", content: message }));
    log.insertAdjacentHTML("beforeend", `<div class="msg assistant" id="typing"><span class="who">AI CEO</span><span class="typing"><i></i><i></i><i></i></span></div>`);
    log.scrollTo({ top: log.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
    if (ta) { ta.value = ""; ta.style.height = "auto"; }
    try {
      const res = await api("/api/chat", { method: "POST", body: { message } });
      $("#typing")?.remove();
      const note = res.mode === "connected_model" ? "" : "\n\n— Safe advisor mode (model not connected)";
      log.insertAdjacentHTML("beforeend", renderMsg({ role: "assistant", content: res.answer + note }));
    } catch (ex) {
      $("#typing")?.remove();
      log.insertAdjacentHTML("beforeend", renderMsg({ role: "assistant", content: `Sorry, I couldn't answer that. ${ex.message}` }));
    }
    log.scrollTo({ top: log.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }

  // ---------- Finance ----------
  async function renderFinance(token) {
    view().innerHTML = skeleton();
    let rep;
    try { rep = await api("/api/reports/overview"); }
    catch (e) { if (token === renderToken) view().innerHTML = errorState(e.message); return; }
    if (token !== renderToken) return;
    view().innerHTML = `
      ${pageHead("Unit economics", "Financial Studio", "Estimate profit per product before you commit. Estimates are not actuals. Replace them with verified fees.")}
      <div class="grid-3" style="margin-bottom:18px">
        <div class="card hoverable" style="--i:0"><div class="kpi-top"><span>Recorded revenue</span><span class="kpi-icon">${icon("wallet", 16)}</span></div><div class="kpi-value num" data-count="money" data-value="${toNum(rep.revenue)}">₹0</div><div class="kpi-sub">${nf(rep.orders_recorded)} orders</div></div>
        <div class="card hoverable" style="--i:1"><div class="kpi-top"><span>Recorded costs</span><span class="kpi-icon">${icon("finance", 16)}</span></div><div class="kpi-value num" data-count="money" data-value="${toNum(rep.costs)}">₹0</div><div class="kpi-sub">Product and fulfilment cost</div></div>
        <div class="card hoverable" style="--i:2"><div class="kpi-top"><span>Profit margin</span><span class="kpi-icon">${icon("analytics", 16)}</span></div><div class="kpi-value num">${pct(rep.profit_margin_percent)}</div><div class="kpi-sub">Recorded orders only</div></div>
      </div>
      <div class="split">
        <section class="card flat reveal">
          <div class="section-head"><div><h2>Profit estimator</h2><p>Model one unit before listing it</p></div></div>
          <form id="fin-form" class="form-grid">
            <label class="field"><span>Selling price (₹)</span><input name="selling_price" type="number" min="0" step="0.01" value="999" required /></label>
            <label class="field"><span>Product cost (₹)</span><input name="product_cost" type="number" min="0" step="0.01" value="350" required /></label>
            <label class="field"><span>Shipping (₹)</span><input name="shipping_cost" type="number" min="0" step="0.01" value="60" /></label>
            <label class="field"><span>Other costs (₹)</span><input name="other_costs" type="number" min="0" step="0.01" value="0" /></label>
            <label class="field"><span>Marketplace fee (%)</span><input name="marketplace_fee_percent" type="number" min="0" max="100" step="0.1" value="0" /></label>
            <label class="field"><span>Payment fee (%)</span><input name="payment_fee_percent" type="number" min="0" max="100" step="0.1" value="0" /></label>
            <div class="full" style="display:flex;justify-content:flex-end"><button class="btn primary" type="submit">Calculate</button></div>
          </form>
        </section>
        <section class="card flat reveal" style="--i:1" id="fin-result">
          <div class="section-head"><div><h2>Result</h2><p>Updates as you calculate</p></div></div>
          ${emptyState("finance", "Run an estimate", "Enter a price and costs, then calculate to see profit and margin.")}
        </section>
      </div>`;
    animateScope(view());
    pageIn();
    $("#fin-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = Object.fromEntries(new FormData(e.currentTarget));
      await withLoading(e.currentTarget.querySelector("button[type=submit]"), async () => {
        try {
          const r = await api("/api/finance/profit-estimate", { query: q });
          const positive = toNum(r.estimated_profit) >= 0;
          $("#fin-result").innerHTML = `
            <div class="section-head"><div><h2>Result</h2><p>${esc(r.note || "")}</p></div></div>
            <div class="grid-2">
              <div class="card flat" style="padding:16px"><div class="kpi-sub">Estimated profit</div><div class="kpi-value num" style="color:${positive ? "var(--ok)" : "var(--danger)"}">${esc(moneyPrecise(r.estimated_profit))}</div></div>
              <div class="card flat" style="padding:16px"><div class="kpi-sub">Margin</div><div class="kpi-value num">${pct(r.profit_margin_percent)}</div></div>
              <div class="card flat" style="padding:16px"><div class="kpi-sub">Fees</div><div class="kpi-value num" style="font-size:22px">${esc(moneyPrecise(r.estimated_fees))}</div></div>
              <div class="card flat" style="padding:16px"><div class="kpi-sub">Selling price</div><div class="kpi-value num" style="font-size:22px">${esc(moneyPrecise(r.selling_price))}</div></div>
            </div>
            <div class="bar-track" style="margin-top:16px"><div class="bar-fill" data-w="${Math.max(0, Math.min(100, toNum(r.profit_margin_percent)))}"></div></div>`;
          animateScope($("#fin-result"));
        } catch (ex) { toast(ex.message, "error"); }
      });
    });
  }

  // ---------- Analytics ----------
  async function renderAnalytics(token) {
    view().innerHTML = skeleton();
    let rep, products;
    try { [rep, products] = await Promise.all([api("/api/reports/overview"), api("/api/products")]); }
    catch (e) { if (token === renderToken) view().innerHTML = errorState(e.message); return; }
    if (token !== renderToken) return;
    const km = rep.known_metrics || {};
    const total = products.length;
    const cov = (label, count) => `
      <div class="legend-row"><span class="label">${label}</span><span class="val num">${nf(count)} / ${nf(total)}</span>
        <div class="bar-track"><div class="bar-fill" data-w="${total ? (toNum(count) / total) * 100 : 0}"></div></div></div>`;
    const top = rep.top_products || [];
    const max = Math.max(1, ...top.map((x) => toNum(x.revenue)));
    view().innerHTML = `
      ${pageHead("Reports", "Analytics & Reports", "Verified metrics only. Marketplace analytics appear when a channel is connected.")}
      <div class="grid-3" style="margin-bottom:18px">
        <div class="card hoverable" style="--i:0"><div class="kpi-top"><span>Average order value</span><span class="kpi-icon">${icon("store", 16)}</span></div><div class="kpi-value num" data-count="money" data-value="${toNum(rep.average_order_value)}">₹0</div></div>
        <div class="card hoverable" style="--i:1"><div class="kpi-top"><span>Profit margin</span><span class="kpi-icon">${icon("analytics", 16)}</span></div><div class="kpi-value num">${pct(rep.profit_margin_percent)}</div></div>
        <div class="card hoverable" style="--i:2"><div class="kpi-top"><span>Recorded profit</span><span class="kpi-icon">${icon("finance", 16)}</span></div><div class="kpi-value num" data-count="money" data-value="${toNum(rep.profit)}">₹0</div></div>
      </div>
      <div class="grid-2">
        <section class="card flat reveal"><div class="section-head"><div><h2>Metric coverage</h2><p>How many products have verified figures</p></div></div>
          ${cov("Products with views", km.products_with_views)}
          ${cov("Products with clicks", km.products_with_clicks)}
          ${cov("Products with sales", km.products_with_sales)}
          <p class="small muted" style="margin-top:12px">${esc(rep.data_note || "")}</p></section>
        <section class="card flat reveal" style="--i:1"><div class="section-head"><div><h2>Top products by revenue</h2><p>From recorded orders</p></div></div>
          ${top.length ? `<div class="bars">${top.slice(0, 6).map((p) => `<div class="row"><span class="name">${esc(p.product_name)}</span><span class="num small"><b>${money(p.revenue)}</b></span><div class="track"><div class="fill" data-w="${(toNum(p.revenue) / max) * 100}"></div></div><span class="sub">${nf(p.orders)} orders · profit ${money(p.profit)}</span></div>`).join("")}</div>`
            : emptyState("analytics", "No revenue data yet", "Record orders to rank top products.")}
        </section>
      </div>`;
    animateScope(view());
    pageIn();
  }

  // ---------- Approvals ----------
  async function renderApprovals(token) {
    view().innerHTML = skeleton();
    let items;
    try { items = await api("/api/approvals"); }
    catch (e) { if (token === renderToken) view().innerHTML = errorState(e.message); return; }
    if (token !== renderToken) return;
    const f = cache.approvalFilter;
    const counts = { PENDING: 0, APPROVED: 0, REJECTED: 0 };
    items.forEach((a) => { if (counts[a.status] !== undefined) counts[a.status]++; });
    const shown = items.filter((a) => f === "ALL" || a.status === f);
    view().innerHTML = `
      ${pageHead("Owner control", "Approval Centre", "Important actions wait here for your decision. Recording a decision never runs an external action.",
        canOperate() ? `<button class="btn primary" data-new-approval>${icon("plus", 15)} Request approval</button>` : "")}
      <div class="toolbar">
        <div class="seg" role="tablist" aria-label="Filter approvals">
          ${["PENDING", "APPROVED", "REJECTED", "ALL"].map((k) => `<button role="tab" aria-selected="${f === k}" class="${f === k ? "active" : ""}" data-filter="${k}">${humanize(k)}${k !== "ALL" ? ` · ${counts[k]}` : ""}</button>`).join("")}
        </div>
      </div>
      <section class="card flat reveal">
        ${shown.length ? `<div class="item-list">${shown.map((a, i) => {
          const payload = parseJSON(a.payload, {});
          const detail = Object.entries(payload).slice(0, 3).map(([k, v]) => `${humanize(k)}: ${v}`).join(" · ");
          return `<div class="item" style="--i:${i}">
            <div class="main">
              <div style="display:flex;gap:8px;align-items:center;margin-bottom:4px;flex-wrap:wrap">${statusPill(a.status)}<span class="pill muted">${esc(humanize(a.action_type))}</span></div>
              <strong>${esc(a.reason || "No reason given")}</strong>
              <small>${esc(dateTime(a.created_at))}${detail ? ` · ${esc(detail)}` : ""}</small>
            </div>
            ${a.status === "PENDING" && canAdmin()
              ? `<div class="row-actions"><button class="btn sm" data-decide="${a.id}" data-value="REJECT">Reject</button><button class="btn sm primary" data-decide="${a.id}" data-value="APPROVE">Approve</button></div>`
              : a.status === "PENDING" ? `<span class="small muted">Owner decision required</span>` : ""}
          </div>`;
        }).join("")}</div>`
          : emptyState("approvals", f === "PENDING" ? "All clear" : "Nothing here", f === "PENDING" ? "No actions are waiting for your decision." : "No approvals match this filter.")}
      </section>`;
    pageIn();
  }

  function approvalModal() {
    openModal({
      title: "Request owner approval",
      body: `<form id="appr-form" class="form-grid">
          <label class="field full"><span>Action</span><select name="action_type">
            <option value="publish_product">Publish a product</option><option value="change_price">Change a price</option>
            <option value="remove_product">Remove a product</option><option value="launch_campaign">Launch a paid campaign</option>
            <option value="spend_money">Spend money</option><option value="marketplace_action">Marketplace action</option></select></label>
          <label class="field full"><span>Why is this needed?</span><textarea name="reason" required maxlength="1000" placeholder="Explain the expected result and risk"></textarea></label>
          <label class="field full"><span>Details (optional)</span><input name="detail" maxlength="300" placeholder="Product, amount or target" /></label>
          <p class="form-error full" data-form-error role="alert"></p>
        </form>`,
      actions: `<button class="btn" data-close type="button">Cancel</button><button class="btn primary" form="appr-form" type="submit">Send for approval</button>`,
      onMount(modal, close) {
        const f = modal.querySelector("#appr-form");
        f.addEventListener("submit", async (e) => {
          e.preventDefault();
          const err = f.querySelector("[data-form-error]");
          const d = Object.fromEntries(new FormData(f));
          if (!d.reason.trim()) { err.textContent = "Please explain why approval is needed."; return; }
          await withLoading(modal.querySelector('button[form="appr-form"]'), async () => {
            try {
              await api("/api/approvals", { method: "POST", body: { action_type: d.action_type, reason: d.reason.trim(), payload: { detail: d.detail.trim() } } });
              close(); toast("Sent to the Approval Centre.", "ok"); rerender(renderApprovals);
            } catch (ex) { err.textContent = ex.message; }
          });
        });
      },
    });
  }

  // ---------- Activity ----------
  async function renderActivity(token) {
    view().innerHTML = skeleton();
    let rows;
    try { rows = await api("/api/audit"); }
    catch (e) { if (token === renderToken) view().innerHTML = errorState(e.message); return; }
    if (token !== renderToken) return;
    view().innerHTML = `
      ${pageHead("Audit trail", "Activity Log", "Every change, decision and assistant turn is recorded here for traceability.")}
      <section class="card flat reveal">
        ${rows.length ? `<div class="feed">${rows.map((a, i) => {
          const d = parseJSON(a.details, {});
          const detail = Object.entries(d).filter(([k]) => !k.includes("message")).slice(0, 3)
            .map(([k, v]) => `${humanize(k)}: ${typeof v === "object" ? JSON.stringify(v) : v}`).join(" · ");
          const warn = String(a.actor) === "security";
          return `<div class="feed-item" style="--i:${Math.min(i, 12)}">
            <span class="dot" style="${warn ? "background:var(--danger);box-shadow:0 0 0 4px var(--danger-bg)" : ""}"></span>
            <div><p><b>${esc(humanize(a.action))}</b> <span class="muted">by ${esc(a.actor || "system")}</span></p>${detail ? `<span class="meta" style="white-space:normal">${esc(detail)}</span>` : ""}</div>
            <span class="meta">${esc(dateTime(a.created_at))}</span></div>`;
        }).join("")}</div>`
          : emptyState("activity", "No activity recorded", "Actions appear here as you work.")}
      </section>`;
    pageIn();
  }

  // ---------- Settings ----------
  async function renderSettings(token) {
    view().innerHTML = skeleton();
    let health;
    try { health = await api("/api/health"); }
    catch (e) { if (token === renderToken) view().innerHTML = errorState(e.message); return; }
    if (token !== renderToken) return;
    const roleLabel = { owner: "Owner · full access", operator: "Operator · business operations", viewer: "Viewer · read-only", "local-development": "Local development" }[state.role] || state.role;
    view().innerHTML = `
      ${pageHead("Account & system", "Settings & Profile", "Your account, access level and system status.")}
      <div class="grid-2">
        <section class="card flat reveal">
          <div class="section-head"><div><h2>Profile</h2><p>Signed-in owner account</p></div></div>
          <div style="display:flex;gap:14px;align-items:center;margin-bottom:18px">
            <div class="avatar" style="width:52px;height:52px;font-size:18px">O</div>
            <div><strong style="font-size:16px">Business owner</strong><div class="small muted">${esc(roleLabel)}</div></div>
          </div>
          <div class="notice" style="margin-bottom:16px"><span>${icon("shield", 16)}</span><div>Access is set by the server configuration (OWNER_ROLE). Add individual accounts before sharing access with staff.</div></div>
          <button class="btn danger" data-logout>${icon("logout", 15)} Sign out</button>
        </section>
        <section class="card flat reveal" style="--i:1">
          <div class="section-head"><div><h2>System</h2><p>Live status from the server</p></div></div>
          <div class="legend-row"><span class="label">Backend</span><span class="pill ok">Online</span></div>
          <div class="legend-row"><span class="label">Data store</span><span class="val">${esc(health.mode || "—")}</span></div>
          <div class="legend-row"><span class="label">AI model</span>${health.ai?.configured ? `<span class="pill ok">Connected</span>` : `<span class="pill warn">Key needed</span>`}</div>
          <div class="legend-row"><span class="label">Version</span><span class="val num">${esc(health.version || "—")}</span></div>
          <div class="legend-row"><span class="label">Last checked</span><span class="val">${esc(dateTime(health.timestamp))}</span></div>
        </section>
      </div>`;
    pageIn();
  }

  // ---------- Routing ----------
  const TABS = [
    { key: "overview", label: "Overview" }, { key: "channels", label: "Sales Channels" },
    { key: "products", label: "Products" }, { key: "orders", label: "Orders" },
    { key: "inventory", label: "Inventory" }, { key: "workforce", label: "AI Workforce" },
    { key: "ceo", label: "AI CEO" }, { key: "design", label: "Design Studio" },
    { key: "research", label: "Research" }, { key: "marketing", label: "Marketing" },
    { key: "finance", label: "Finance" }, { key: "analytics", label: "Analytics" },
    { key: "automation", label: "Automation" }, { key: "approvals", label: "Approvals" },
    { key: "activity", label: "Activity" }, { key: "settings", label: "Settings" },
  ];
  const ROUTES = {
    overview: renderOverview, channels: renderChannels, products: renderProducts, orders: renderOrders,
    inventory: (t) => renderStatic(t, "inventory"), workforce: renderWorkforce, ceo: renderCEO,
    design: (t) => renderStatic(t, "design"), research: (t) => renderStatic(t, "research"),
    marketing: (t) => renderStatic(t, "marketing"), finance: renderFinance, analytics: renderAnalytics,
    automation: (t) => renderStatic(t, "automation"), approvals: renderApprovals,
    activity: renderActivity, settings: renderSettings,
  };

  function buildTabs() {
    $("#tabs").innerHTML = TABS.map((t) => `<a class="tab" href="#/${t.key}" data-tab="${t.key}">${esc(t.label)}</a>`).join("");
  }

  function setActiveTab(key) {
    $$(".tab").forEach((a) => {
      const on = a.dataset.tab === key;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    $(`.tab[data-tab="${key}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: reduceMotion ? "auto" : "smooth" });
  }

  function route() {
    const key = (location.hash.replace(/^#\/?/, "") || "overview").split("/")[0];
    const name = ROUTES[key] ? key : "overview";
    setActiveTab(name);
    document.title = `${TABS.find((t) => t.key === name)?.label || "Overview"} · POD Business AI`;
    $("#modal-root").innerHTML = "";
    rerender(ROUTES[name]);
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }

  // ---------- Single delegated handlers for the view ----------
  function onViewClick(e) {
    const t = e.target;
    let el;
    if ((el = t.closest("[data-nav]"))) { location.hash = el.dataset.nav; return; }
    if ((el = t.closest("[data-toast]"))) { toast(el.dataset.toast, "info"); return; }
    if (t.closest("[data-retry]")) { route(); return; }
    if ((el = t.closest("[data-ask]"))) {
      const ta = $("#chat-form textarea");
      if (ta) sendChat(el.dataset.ask, ta); else sendQuickChat(el.dataset.ask);
      return;
    }
    if (t.closest("[data-new-product]")) return productModal();
    if ((el = t.closest("[data-edit]"))) return productModal(findProduct(el.dataset.edit));
    if ((el = t.closest("[data-metrics]"))) return metricsModal(findProduct(el.dataset.metrics));
    if ((el = t.closest("[data-archive]"))) return archiveModal(findProduct(el.dataset.archive));
    if ((el = t.closest("[data-delete]"))) return deleteProduct(findProduct(el.dataset.delete));
    if (t.closest("[data-new-order]")) return orderModal();
    if ((el = t.closest("[data-assign]"))) return assignTaskModal(cache.agents.find((a) => a.id === el.dataset.assign));
    if ((el = t.closest("[data-filter]"))) { cache.approvalFilter = el.dataset.filter; return rerender(renderApprovals); }
    if (t.closest("[data-new-approval]")) return approvalModal();
    if ((el = t.closest("[data-decide]"))) {
      return withLoading(el, async () => {
        try {
          const r = await api(`/api/approvals/${el.dataset.decide}/decision`, { method: "POST", body: { decision: el.dataset.value } });
          toast(r.message || "Decision recorded.", "ok");
        } catch (ex) { toast(ex.message, "error"); }
        rerender(renderApprovals);
      });
    }
    if ((el = t.closest("[data-logout]"))) {
      return withLoading(el, async () => {
        try { await api("/api/auth/logout", { method: "POST" }); } catch { /* ignore */ }
        showLogin();
      });
    }
  }

  function onViewChange(e) {
    const t = e.target;
    let el;
    if ((el = t.closest("[data-advance]"))) {
      if (!el.value) return;
      const product = findProduct(el.dataset.advance);
      const target = el.value;
      api(`/api/products/${product.id}/lifecycle`, { method: "POST", body: { status: target, reason: "Moved from the products screen" } })
        .then(() => { toast(`${product.name} moved to ${humanize(target)}.`, "ok"); rerender(renderProducts); })
        .catch((ex) => { toast(ex.message, "error"); rerender(renderProducts); });
      return;
    }
    if ((el = t.closest("[data-order-status]"))) {
      api(`/api/orders/${el.dataset.orderStatus}`, { method: "PATCH", body: { status: el.value } })
        .then(() => toast("Order status updated.", "ok"))
        .catch((ex) => toast(ex.message, "error"))
        .finally(() => rerender(renderOrders));
    }
  }

  // ---------- Header, status, boot ----------
  async function refreshStatus() {
    const pill = $("#status-pill");
    try {
      const h = await fetch("/api/health", { credentials: "same-origin" }).then((r) => r.json());
      pill.className = "status-pill";
      pill.querySelector("span").textContent = `Live · ${h.mode || "ready"}`;
    } catch {
      pill.className = "status-pill off";
      pill.querySelector("span").textContent = "Offline";
    }
    try {
      const dash = await api("/api/dashboard");
      const n = toNum(dash.pending_approvals);
      const badge = $("#bell-badge");
      badge.textContent = n > 9 ? "9+" : String(n);
      badge.classList.toggle("hidden", n === 0);
      $("#approvals-bell").setAttribute("aria-label", `Approvals, ${n} pending`);
    } catch { /* keep last known badge */ }
  }

  function showLogin() {
    $("#app").classList.add("hidden");
    $("#login").classList.remove("hidden");
    setTimeout(() => $("#login-password")?.focus(), 80);
  }

  function showApp() {
    $("#login").classList.add("hidden");
    $("#app").classList.remove("hidden");
    const label = { owner: "Owner", operator: "Operator", viewer: "Viewer · read-only", "local-development": "Local" }[state.role] || "Owner";
    $("#user-role").textContent = label;
  }

  async function boot() {
    buildTabs();
    attachRipples();
    view().addEventListener("click", onViewClick);
    view().addEventListener("change", onViewChange);
    $("#approvals-bell").addEventListener("click", () => { location.hash = "#/approvals"; });

    $("#login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const pwd = $("#login-password");
      const err = $("#login-error");
      err.textContent = "";
      await withLoading(e.currentTarget.querySelector("button"), async () => {
        try {
          const res = await api("/api/auth/login", { method: "POST", body: { password: pwd.value } });
          pwd.value = "";
          state.role = res.role;
          showApp();
          route();
          refreshStatus();
          toast("Welcome back.", "ok");
        } catch (ex) {
          err.textContent = ex.message;
          $(".login-card").animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 300 });
        }
      });
    });

    window.addEventListener("hashchange", route);

    try {
      const s = await fetch("/api/auth/session", { credentials: "same-origin" }).then((r) => r.json());
      if (!s.authenticated) { showLogin(); return; }
      state.role = s.role;
      showApp();
      route();
      refreshStatus();
      setInterval(refreshStatus, 60000);
    } catch {
      showApp();
      route();
      toast("Can't reach the server. Check that the backend is running.", "error");
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
