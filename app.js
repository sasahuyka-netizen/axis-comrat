const DEFAULT_CONTENT = {
  siteName: "AXIS", brandCaption: "МОЛОДЁЖНЫЙ ЦЕНТР", city: "Комрат", footerText: "Место для молодых людей",
  hero: { kicker: "КОМРАТ · МЕСТО ДЛЯ ТВОИХ ИДЕЙ", title: "Твоя идея\nначинается здесь.", description: "Встречайся, пробуй новое и создавай то, чего не хватало городу.", buttonLabel: "Смотреть события" },
  about: "AXIS — открытое пространство для молодых людей Комрата. Здесь можно найти единомышленников, развить навыки и вместе придумать, как сделать жизнь вокруг интереснее.",
  ideaEmail: "", location: "Комрат, Молдова", instagram: "", telegram: "", logo: "axis-logo.jpg",
  nav: { about: "О центре", events: "События", gallery: "Галерея", ideas: "Предложить идею" },
  pages: {
    about: { title: "Здесь начинается\nчто-то новое.", description: "AXIS — открытое пространство для молодых людей Комрата.", cardTitle: "О центре", cardDescription: "Кто мы и чем занимаемся" },
    events: { title: "Встречи, которые\nдают импульс.", description: "Мастерские, встречи и новые знакомства — выбирай своё.", cardTitle: "События", cardDescription: "Что происходит в AXIS" },
    gallery: { title: "Люди, встречи\nи классные моменты.", description: "Живые кадры нашей жизни — смотри, вспоминай, вдохновляйся.", cardTitle: "Галерея", cardDescription: "Моменты и впечатления" },
    ideas: { title: "Есть идея?\nДавай запустим.", description: "Встреча, мастерская или что-то новое для Комрата — расскажи нам.", cardTitle: "Твоя идея", cardDescription: "Предложи, что сделать вместе" }
  },
  values: [
    { title: "Твои идеи важны", description: "Большие перемены начинаются с простого «а что, если?»" },
    { title: "Расти вместе", description: "Учись, делись опытом и находи людей, которые поддержат." },
    { title: "Действуй рядом", description: "Создавай перемены здесь — в своём городе и сообществе." }
  ],
  colors: { paper: "#f3f7f6", ink: "#142137", orange: "#ff762e", blue: "#2874db", green: "#64c875", violet: "#9275ed" },
  events: [], photos: []
};

const $ = selector => document.querySelector(selector);
const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
function mergeContent(remote = {}) {
  return {
    ...DEFAULT_CONTENT, ...remote,
    hero: { ...DEFAULT_CONTENT.hero, ...(remote.hero || {}) },
    nav: { ...DEFAULT_CONTENT.nav, ...(remote.nav || {}) },
    pages: Object.fromEntries(Object.keys(DEFAULT_CONTENT.pages).map(key => [key, { ...DEFAULT_CONTENT.pages[key], ...(remote.pages?.[key] || {}) }])),
    colors: { ...DEFAULT_CONTENT.colors, ...(remote.colors || {}) },
    values: Array.isArray(remote.values) ? remote.values : DEFAULT_CONTENT.values,
    events: Array.isArray(remote.events) ? remote.events : [],
    photos: Array.isArray(remote.photos) ? remote.photos : []
  };
}
function setText(selector, value) { const node = $(selector); if (node) node.textContent = value ?? ""; }
function setMultiline(node, value) {
  if (!node) return;
  node.replaceChildren();
  String(value || "").split("\n").forEach((line, index) => { if (index) node.append(document.createElement("br")); node.append(document.createTextNode(line)); });
}
function applySite(content) {
  const colorMap = { paper: "--paper", ink: "--ink", orange: "--orange", blue: "--blue", green: "--green", violet: "--violet" };
  for (const [key, variable] of Object.entries(colorMap)) if (/^#[0-9a-f]{6}$/i.test(content.colors[key] || "")) document.documentElement.style.setProperty(variable, content.colors[key]);
  document.querySelectorAll(".brand-name").forEach(node => node.textContent = content.siteName || "AXIS");
  document.querySelectorAll(".brand-caption").forEach(node => node.textContent = content.brandCaption || "МОЛОДЁЖНЫЙ ЦЕНТР");
  document.querySelectorAll(".brand-logo").forEach(node => { node.src = content.logo || "axis-logo.jpg"; node.alt = `${content.siteName || "AXIS"} — логотип`; });
  document.querySelectorAll(".footer-city").forEach(node => node.textContent = content.city || "Комрат");
  document.querySelectorAll(".footer-text").forEach(node => { node.replaceChildren(document.createTextNode(content.footerText || "Место для молодых людей"), document.createElement("br")); const span = document.createElement("span"); span.className = "footer-city"; span.textContent = content.city || "Комрата"; node.append(span, document.createTextNode(".")); });
  document.querySelectorAll("[data-nav]").forEach(node => { const key = node.dataset.nav; const label = content.nav[key]; const orb = node.querySelector(".button-orb"); node.replaceChildren(document.createTextNode(label || "")); if (orb) node.append(" ", orb); });
  const instagram = $("#instagram-link"); if (instagram && content.instagram) { instagram.href = content.instagram; instagram.hidden = false; instagram.target = "_blank"; instagram.rel = "noopener"; }
  const telegram = $("#telegram-link"); if (telegram && content.telegram) { telegram.href = content.telegram; telegram.hidden = false; telegram.target = "_blank"; telegram.rel = "noopener"; }
  const year = $("#year"); if (year) year.textContent = new Date().getFullYear();
  const page = document.body.dataset.page || "home";
  if (page === "home") renderHome(content);
  if (page === "about") renderAbout(content);
  if (page === "events") renderEvents(content);
  if (page === "gallery") renderGallery(content);
  if (page === "ideas") renderIdeaForm(content);
}
function renderHome(content) {
  setText("#hero-kicker", content.hero.kicker);
  setMultiline($("#hero-title"), content.hero.title);
  setText("#hero-description", content.hero.description);
  setText("#hero-button-label", content.hero.buttonLabel);
  for (const key of Object.keys(content.pages)) {
    setText(`#card-${key}-title`, content.pages[key].cardTitle || content.nav[key]);
    setText(`#card-${key}-desc`, content.pages[key].cardDescription || content.pages[key].description);
  }
  const host = $("#home-events");
  if (!host) return;
  const upcoming = content.events.filter(event => event.status !== "past").sort((a, b) => (a.date || "").localeCompare(b.date || "")).slice(0, 3);
  host.innerHTML = upcoming.map(event => eventCard(event, false)).join("");
  const empty = $("#home-events-empty"); if (empty) empty.hidden = upcoming.length > 0;
}
function renderAbout(content) {
  fillPageIntro(content, "about");
  setText("#about-text", content.about);
  setText("#contact-location", content.location || content.city);
  const host = $("#values-grid"); if (!host) return;
  host.innerHTML = content.values.map((value, index) => `<article class="value-card"><span class="value-icon">${["✦", "◉", "✚"][index % 3]}</span><h3>${escapeHtml(value.title)}</h3><p>${escapeHtml(value.description)}</p></article>`).join("");
}
function fillPageIntro(content, key) {
  const page = content.pages[key]; if (!page) return;
  setMultiline($("[data-page-title]"), page.title);
  setText("[data-page-description]", page.description);
  document.title = `${page.cardTitle || content.nav[key]} — ${content.siteName}`;
}
function formattedDate(date) {
  if (!date) return "Дата уточняется";
  const parsed = new Date(`${date}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? date : new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(parsed);
}
function eventCard(event, compact = false) {
  const image = event.image ? `<img class="event-image" src="${escapeHtml(event.image)}" alt="${escapeHtml(event.title || "Фото события")}" loading="lazy">` : `<div class="event-image-placeholder" aria-hidden="true">✦</div>`;
  return `<article class="event-card">${image}<div class="event-content"><div class="event-meta"><span>${escapeHtml(formattedDate(event.date))}</span><span class="event-pill ${event.status === "past" ? "past" : ""}">${event.status === "past" ? "Прошло" : escapeHtml(event.category || "Скоро")}</span></div><h3>${escapeHtml(event.title || "Событие AXIS")}</h3>${event.description ? `<p>${escapeHtml(event.description)}</p>` : ""}${event.location ? `<div class="event-place">⌖ ${escapeHtml(event.location)}</div>` : ""}</div></article>`;
}
function renderEvents(content) {
  fillPageIntro(content, "events");
  let selected = "upcoming";
  const list = $("#event-list"); if (!list) return;
  const render = () => {
    const filtered = content.events.filter(event => (event.status === "past" ? "past" : "upcoming") === selected).sort((a, b) => selected === "past" ? (b.date || "").localeCompare(a.date || "") : (a.date || "").localeCompare(b.date || ""));
    list.innerHTML = filtered.map(event => eventCard(event, false)).join("");
    const empty = $("#empty-events"); if (empty) empty.hidden = filtered.length > 0;
    document.querySelectorAll("[data-filter]").forEach(button => button.classList.toggle("active", button.dataset.filter === selected));
  };
  const upcomingCount = $("#upcoming-count"), pastCount = $("#past-count");
  if (upcomingCount) upcomingCount.textContent = String(content.events.filter(event => event.status !== "past").length);
  if (pastCount) pastCount.textContent = String(content.events.filter(event => event.status === "past").length);
  document.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => { selected = button.dataset.filter; render(); }));
  render();
}
function renderGallery(content) {
  fillPageIntro(content, "gallery");
  const host = $("#gallery-grid"); if (!host) return;
  host.innerHTML = content.photos.map(photo => `<figure class="gallery-item"><img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt || "Фото из центра AXIS")}" loading="lazy">${photo.caption ? `<figcaption class="gallery-caption">${escapeHtml(photo.caption)}</figcaption>` : ""}</figure>`).join("");
  const empty = $("#gallery-empty"); if (empty) empty.hidden = content.photos.length > 0;
}
function renderIdeaForm(content) {
  fillPageIntro(content, "ideas");
  const form = $("#idea-form"); if (!form) return;
  const hint = $("#form-hint");
  if (!content.ideaEmail) { if (hint) hint.textContent = "Форма заработает после того, как центр укажет email в настройках сайта."; }
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!content.ideaEmail) { if (hint) hint.textContent = "Попроси организатора добавить email центра на странице настроек."; return; }
    const name = $("#idea-name").value.trim(), contact = $("#idea-contact")?.value.trim() || "", message = $("#idea-message").value.trim();
    const body = `Имя: ${name}\n${contact ? `Контакт: ${contact}\n` : ""}\nИдея:\n${message}`;
    location.href = `mailto:${encodeURIComponent(content.ideaEmail)}?subject=${encodeURIComponent(`Идея для AXIS от ${name}`)}&body=${encodeURIComponent(body)}`;
    if (hint) hint.textContent = "Почтовое приложение откроется для отправки идеи.";
  });
}
function setupMenu() {
  const toggle = $(".menu-toggle"), nav = $(".main-nav");
  if (toggle && nav) toggle.addEventListener("click", () => { const open = nav.classList.toggle("open"); toggle.setAttribute("aria-expanded", String(open)); });
  const page = document.body.dataset.page;
  const active = document.querySelector(`[data-nav="${page}"]`); if (active) active.classList.add("is-current");
}
async function start() {
  setupMenu();
  try {
    const response = await fetch("data/content.json", { cache: "no-store" });
    if (!response.ok) throw new Error("content unavailable");
    applySite(mergeContent(await response.json()));
  } catch { applySite(mergeContent()); }
}
start();
