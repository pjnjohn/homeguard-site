// HomeGuard site: menu on phones, YouTube video loaded only on click, price list from the app's plans.json,
// Vietnamese / English and light / dark buttons (early.js applies the remembered choices before the page is drawn).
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

// ---- language ------------------------------------------------------------------------------------
// The pages are written in Vietnamese. English lives in assets/js/i18n-en.js (loaded only when chosen) as
// { "Vietnamese text": "English text" }: the key is the text of a heading, paragraph, list item, link... as it
// reads on the page (spaces collapsed). A text with links or bold parts inside is one entry; in the English text
// <1>...</1> stands for its first inner element, <2>...</2> for the second (the link keeps its address), and <1/>
// keeps an inner element as it is. A text without an entry stays Vietnamese: add it to i18n-en.js.
let LANG = document.documentElement.getAttribute("data-lang") === "en" ? "en" : "vi";
let EN = null;                          // the dictionary, once loaded
const originals = new Map();            // element -> its Vietnamese innerHTML
const originalAttrs = new Map();        // element -> { attribute: Vietnamese value }
const originalTexts = new Map();        // text node -> its Vietnamese text
const missing = new Set();
const INLINE = new Set(["A", "EM", "STRONG", "B", "I", "CODE", "SPAN", "SMALL", "BR", "KBD", "U", "SUP", "SUB"]);
const ATTRS = ["alt", "aria-label", "title", "placeholder"];
const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();
const store = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* private mode */ } };

/** t("Vietnamese text") -> the English text when English is on (and known), else the text itself. */
function t(s) {
  if (LANG !== "en" || !EN) return s;
  const hit = EN[norm(s)];
  if (hit === undefined) { missing.add(norm(s)); return s; }
  return hit;
}

/** {vi, en} of the price list -> the text in the current language. */
const loc = (x) => {
  if (!x || typeof x !== "object") return String(x || "");
  if (LANG === "en") return x.en || (EN && EN[norm(x.vi)]) || x.vi || "";
  return x.vi || x.en || "";
};

function loadEnglish() {
  if (EN) return Promise.resolve();
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "assets/js/i18n-en.js";
    s.onload = () => { EN = window.HG_EN || {}; resolve(); };
    s.onerror = () => { EN = {}; resolve(); };          // no dictionary: the page stays Vietnamese
    document.head.append(s);
  });
}

const keep = (e) => e.hasAttribute("data-year");        // inner elements whose content is not text to translate

/** The key of a text unit: its text with kept inner elements written as {}. */
function unitKey(e) {
  let s = "";
  for (const n of e.childNodes) {
    if (n.nodeType === 3) s += n.nodeValue;
    else if (n.nodeType === 1) s += keep(n) ? "{}" : n.textContent;
  }
  return norm(s);
}

/** Is e one text unit: has text of its own, and only inline elements inside. */
function isUnit(e) {
  let own = false;
  for (const n of e.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) { own = true; break; }
  if (!own) return false;
  for (const d of e.querySelectorAll("*")) if (!INLINE.has(d.tagName)) return false;
  return true;
}

/** Fill e with an English text; <n>...</n> re-uses e's n-th inner element with the new text, <n/> keeps it. */
function fillUnit(e, text) {
  const kids = [...e.children];
  const out = [];
  const re = /<(\d+)\/>|<(\d+)>([\s\S]*?)<\/\2>/g;
  let at = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > at) out.push(text.slice(at, m.index));
    const kid = kids[Number(m[1] || m[2]) - 1];
    if (kid) {
      const c = kid.cloneNode(m[1] !== undefined);
      if (m[1] === undefined) c.textContent = m[3];
      out.push(c);
    } else if (m[3]) out.push(m[3]);
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  e.replaceChildren(...out);
}

function translateTree(root) {
  if (root.nodeType !== 1 || root.hasAttribute("data-i18n-skip")) return;
  const tag = root.tagName;
  if (tag === "SCRIPT" || tag === "STYLE" || tag === "IFRAME") return;
  for (const a of ATTRS) {
    const v = root.getAttribute(a);
    if (!v) continue;
    const hit = EN[norm(v)];
    if (hit === undefined) { missing.add(norm(v)); continue; }
    if (!originalAttrs.has(root)) originalAttrs.set(root, {});
    originalAttrs.get(root)[a] = v;
    root.setAttribute(a, hit);
  }
  if (tag === "META") {
    const v = root.getAttribute("content");
    const which = root.getAttribute("name") || root.getAttribute("property") || "";
    if (v && /description|title/.test(which) && EN[norm(v)] !== undefined) {
      originalAttrs.set(root, { content: v });
      root.setAttribute("content", EN[norm(v)]);
    }
    return;
  }
  if (isUnit(root)) {
    const key = unitKey(root);
    const hit = EN[key];
    if (hit === undefined) { if (/\p{L}/u.test(key)) missing.add(key); return; }
    originals.set(root, root.innerHTML);
    fillUnit(root, hit);
    return;
  }
  for (const n of [...root.childNodes]) {
    if (n.nodeType === 1) translateTree(n);
    else if (n.nodeType === 3 && n.nodeValue.trim()) {       // loose text beside block elements
      const hit = EN[norm(n.nodeValue)];
      if (hit === undefined) { if (/\p{L}/u.test(n.nodeValue)) missing.add(norm(n.nodeValue)); continue; }
      originalTexts.set(n, n.nodeValue);
      n.nodeValue = hit;
    }
  }
}

function restoreVietnamese() {
  originals.forEach((html, e) => { e.innerHTML = html; });
  originalAttrs.forEach((attrs, e) => { for (const [a, v] of Object.entries(attrs)) e.setAttribute(a, v); });
  originalTexts.forEach((v, n) => { n.nodeValue = v; });
  originals.clear();
  originalAttrs.clear();
  originalTexts.clear();
}

async function applyLanguage() {
  restoreVietnamese();
  if (LANG === "en") {
    await loadEnglish();
    translateTree(document.head);
    translateTree(document.body);
  }
  document.documentElement.lang = LANG;
  document.documentElement.setAttribute("data-lang", LANG);
  document.documentElement.classList.remove("i18n-wait");
  paintTools();
  if (lastPlans) renderPlans(lastPlans);
  initYear();
  if (new URLSearchParams(location.search).get("i18n") === "debug") {   // list what has no English yet
    const pre = document.getElementById("i18n-missing") || document.body.appendChild(el("pre", { id: "i18n-missing" }));
    pre.setAttribute("data-i18n-skip", "");
    pre.textContent = JSON.stringify([...missing], null, 1);
  }
}

// ---- language + theme buttons ---------------------------------------------------------------------
let langBtn = null;
let themeBtn = null;

function paintTools() {
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  if (langBtn) {
    langBtn.textContent = LANG === "en" ? "VI" : "EN";      // shows the language the button switches to
    langBtn.setAttribute("aria-label", LANG === "en" ? "Đổi sang tiếng Việt" : "Switch to English");
    langBtn.title = langBtn.getAttribute("aria-label");
  }
  if (themeBtn) {
    themeBtn.textContent = dark ? "☀" : "🌙";
    const label = dark ? "Giao diện sáng" : "Giao diện tối";
    themeBtn.setAttribute("aria-label", t(label));
    themeBtn.title = t(label);
  }
}

function initTools() {
  const nav = document.querySelector(".site-header .nav");
  if (!nav) return;
  langBtn = el("button", { class: "tool-btn", type: "button" });
  themeBtn = el("button", { class: "tool-btn", type: "button" });
  const box = el("div", { class: "nav-tools", "data-i18n-skip": "" }, langBtn, themeBtn);
  nav.insertBefore(box, nav.querySelector(".nav-toggle"));
  langBtn.addEventListener("click", () => {
    LANG = LANG === "en" ? "vi" : "en";
    store("hg-lang", LANG);
    applyLanguage();
  });
  themeBtn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    store("hg-theme", next);
    paintTools();
  });
  paintTools();
}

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
      f.title = t("Video hướng dẫn HomeGuard");
      f.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      box.replaceChildren(f);
    });
  });
}

// ---- pricing -------------------------------------------------------------------------------------
const vnd = (n) => new Intl.NumberFormat(LANG === "en" ? "en-US" : "vi-VN").format(Math.round(n)) + (LANG === "en" ? " ₫" : "đ");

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
  if (p.highlight) card.append(el("span", { class: "badge", text: t("Nhiều người chọn") }));
  card.append(el("h3", { text: loc(p.name) }));
  const price = el("div", { class: "price" });
  if (paid) price.append(vnd(p.price), el("small", { text: " / " + (loc(p.unit) || t("năm")) }));
  else price.append(t("Miễn phí"));
  card.append(price);
  if (p.cameras) card.append(el("div", { class: "cams", text: t("Tối đa {n} camera").replace("{n}", p.cameras) }));
  card.append(el("ul", {}, p.items.map((it) => el("li", { text: loc(it) }))));
  const y5 = p.multi_year && Number(p.multi_year["5"]);
  if (paid && y5) {
    const pct = Math.round((1 - y5 / (5 * p.price)) * 100);
    card.append(el("p", { class: "multi", text: t("Trả 5 năm: {v}").replace("{v}", vnd(y5))
      + (pct > 0 ? " (" + t("giảm {p}%").replace("{p}", pct) + ")" : "") }));
  }
  card.append(paid
    ? el("a", { class: "btn btn-primary", href: ZALO, target: "_blank", rel: "noopener", text: t("Mua qua Zalo") })
    : el("a", { class: "btn btn-outline", href: DOWNLOAD, target: "_blank", rel: "noopener", text: t("Tải bản dùng thử") }));
  return card;
}

function yearsTable(plans) {
  const paid = plans.filter((p) => Number(p.price) > 0);
  const years = [1, 2, 3, 4, 5];
  const head = el("tr", {}, el("th", { text: t("Gói") }),
    years.map((y) => el("th", { text: t(y === 1 ? "1 năm" : "{n} năm").replace("{n}", y) })));
  const rows = paid.map((p) => el("tr", {}, el("td", { text: loc(p.name) }), years.map((y) => {
    const v = y === 1 ? Number(p.price) : Number(p.multi_year && p.multi_year[String(y)]) || Number(p.price) * y;
    const pct = Math.round((1 - v / (y * p.price)) * 100);
    return el("td", {}, vnd(v), pct > 0 ? el("span", { class: "save", text: t("giảm {p}%").replace("{p}", pct) }) : null);
  })));
  return el("table", { class: "years" }, el("thead", {}, head), el("tbody", {}, rows));
}

let lastPlans = null;      // drawn again when the language changes

function renderPlans(plans) {
  lastPlans = plans;
  const box = document.getElementById("plans");
  if (box) { box.setAttribute("data-i18n-skip", ""); box.replaceChildren(...plans.map(planCard)); }
  const tbl = document.getElementById("years");
  if (tbl) { tbl.setAttribute("data-i18n-skip", ""); tbl.replaceChildren(yearsTable(plans)); }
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
  initTools();
  initVideo();
  initYear();
  applyLanguage().then(initPricing);
});
