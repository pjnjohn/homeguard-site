// HomeGuard site: menu on phones, YouTube video loaded only on click, price list from the app's plans.json.
"use strict";

// ---- settings: edit here -------------------------------------------------------------------------
const SITE = {
  // YouTube video id of the 8-minute guide (the part after "v=" in the link). Empty: the picture opens the guide page.
  youtubeId: "",
  // Same price list the app reads (public keys repo); the list below is used when it cannot be fetched.
  plansUrl: "https://raw.githubusercontent.com/pjnjohn/homeguard-keys/main/plans.json",
};

// Built-in copy of the price list (homeguard/licensing/default_plans.py), used when plansUrl cannot be read.
const FALLBACK_PLANS = {
  plans: [
    { id: "trial", name: { vi: "Dùng thử" }, price: 0, cameras: 4,
      items: [{ vi: "30 ngày tự động khi cài, sau đó key dùng thử 3 tháng" }, { vi: "Tối đa 4 camera" },
        { vi: "Đủ mọi tính năng: clip, báo ngã, báo trẻ em, khu vực nhân viên, xem nhiều camera" },
        { vi: "Gửi mã khách hàng để nhận key" }] },
    { id: "basic", name: { vi: "Cơ bản" }, price: 149000, unit: { vi: "năm" }, cameras: 4,
      multi_year: { 2: 277000, 3: 402000, 4: 506000, 5: 596000 },
      items: [{ vi: "Báo có người vào vùng qua Telegram kèm ảnh" }, { vi: "Tối đa 4 camera" },
        { vi: "Clip video khi có cảnh báo" }, { vi: "Thống kê không giới hạn ngày" }] },
    { id: "family", name: { vi: "Gia đình" }, price: 299000, unit: { vi: "năm" }, cameras: 8, highlight: true,
      multi_year: { 2: 556000, 3: 807000, 4: 1016000, 5: 1196000 },
      items: [{ vi: "Mọi tính năng gói Cơ bản" }, { vi: "Tối đa 8 camera" },
        { vi: "Báo ngã, báo trẻ em lại gần chỗ nguy hiểm" },
        { vi: "Khu vực nhân viên: nhận diện khuôn mặt, báo người lạ vào quầy thu ngân" },
        { vi: "Bật/tắt báo động riêng từng camera" }, { vi: "Xem nhiều camera cùng lúc" },
        { vi: "Thống kê không giới hạn ngày" }] },
    { id: "business", name: { vi: "Doanh nghiệp" }, price: 599000, unit: { vi: "năm" }, cameras: 16,
      multi_year: { 2: 1114000, 3: 1617000, 4: 2036000, 5: 2396000 },
      items: [{ vi: "Mọi tính năng gói Gia đình" }, { vi: "Tối đa 16 camera (cửa hàng, văn phòng, nhà nhiều tầng)" }] },
  ],
};

const ZALO = "https://zalo.me/0344619933";
const DOWNLOAD = "https://github.com/pjnjohn/homeguard-releases/releases/latest";

// ---- menu ----------------------------------------------------------------------------------------
function initMenu() {
  const btn = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  if (!btn || !links) return;
  btn.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "✕" : "☰";
  });
}

// ---- video ---------------------------------------------------------------------------------------
function initVideo() {
  document.querySelectorAll("[data-video]").forEach((box) => {
    const btn = box.querySelector("button.play-btn");
    if (!btn) return;
    if (!SITE.youtubeId) {           // no video yet: the picture leads to the written guide
      btn.addEventListener("click", () => { location.href = "huong-dan.html"; });
      return;
    }
    btn.addEventListener("click", () => {
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(SITE.youtubeId)}?autoplay=1&rel=0`;
      f.title = "Video hướng dẫn HomeGuard";
      f.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      box.replaceChildren(f);
    });
  });
}

// ---- pricing -------------------------------------------------------------------------------------
const vnd = (n) => new Intl.NumberFormat("vi-VN").format(Math.round(n)) + "đ";
const vi = (x) => (x && typeof x === "object" ? x.vi || x.en || "" : String(x || ""));

function el(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "text") e.textContent = v;
    else if (k === "class") e.className = v;
    else e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k);
  return e;
}

/** Keep only plans that look right: never show a broken price list. */
function validPlans(data) {
  const list = data && Array.isArray(data.plans) ? data.plans : [];
  return list.filter((p) => p && typeof p.id === "string" && Number.isFinite(Number(p.price)) && Array.isArray(p.items));
}

function planCard(p) {
  const paid = Number(p.price) > 0;
  const card = el("article", { class: "card plan" + (p.highlight ? " highlight" : "") });
  if (p.highlight) card.append(el("span", { class: "badge", text: "Nhiều người chọn" }));
  card.append(el("h3", { text: vi(p.name) }));
  const price = el("div", { class: "price" });
  if (paid) price.append(vnd(p.price), el("small", { text: " / " + (vi(p.unit) || "năm") }));
  else price.append("Miễn phí");
  card.append(price);
  if (p.cameras) card.append(el("div", { class: "cams", text: `Tối đa ${p.cameras} camera` }));
  card.append(el("ul", {}, p.items.map((it) => el("li", { text: vi(it) }))));
  const y5 = p.multi_year && Number(p.multi_year["5"]);
  if (paid && y5) {
    const pct = Math.round((1 - y5 / (5 * p.price)) * 100);
    card.append(el("p", { class: "multi", text: `Trả 5 năm: ${vnd(y5)}` + (pct > 0 ? ` (giảm ${pct}%)` : "") }));
  }
  card.append(paid
    ? el("a", { class: "btn btn-primary", href: ZALO, target: "_blank", rel: "noopener", text: "Mua qua Zalo" })
    : el("a", { class: "btn btn-outline", href: DOWNLOAD, target: "_blank", rel: "noopener", text: "Tải bản dùng thử" }));
  return card;
}

function yearsTable(plans) {
  const paid = plans.filter((p) => Number(p.price) > 0);
  const years = [1, 2, 3, 4, 5];
  const head = el("tr", {}, el("th", { text: "Gói" }), years.map((y) => el("th", { text: `${y} năm` })));
  const rows = paid.map((p) => el("tr", {}, el("td", { text: vi(p.name) }), years.map((y) => {
    const v = y === 1 ? Number(p.price) : Number(p.multi_year && p.multi_year[String(y)]) || Number(p.price) * y;
    const pct = Math.round((1 - v / (y * p.price)) * 100);
    return el("td", {}, vnd(v), pct > 0 ? el("span", { class: "save", text: `giảm ${pct}%` }) : null);
  })));
  return el("table", { class: "years" }, el("thead", {}, head), el("tbody", {}, rows));
}

function renderPlans(plans) {
  const box = document.getElementById("plans");
  if (box) box.replaceChildren(...plans.map(planCard));
  const tbl = document.getElementById("years");
  if (tbl) tbl.replaceChildren(yearsTable(plans));
}

async function initPricing() {
  if (!document.getElementById("plans") && !document.getElementById("years")) return;
  renderPlans(validPlans(FALLBACK_PLANS));     // show at once, then refresh from the live list
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const r = await fetch(SITE.plansUrl, { cache: "no-cache", signal: ctrl.signal });
    clearTimeout(timer);
    if (!r.ok) return;
    const plans = validPlans(await r.json());
    if (plans.length) renderPlans(plans);
  } catch (_) { /* offline or blocked: keep the built-in list */ }
}

// ---- footer year ---------------------------------------------------------------------------------
function initYear() {
  document.querySelectorAll("[data-year]").forEach((e) => { e.textContent = String(new Date().getFullYear()); });
}

document.addEventListener("DOMContentLoaded", () => {
  initMenu();
  initVideo();
  initPricing();
  initYear();
});
