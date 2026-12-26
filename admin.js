const $ = selector => document.querySelector(selector);
const DEFAULT = {
  siteName: "AXIS", brandCaption: "МОЛОДЁЖНЫЙ ЦЕНТР", city: "Комрат", footerText: "Место для молодых людей", location: "Комрат, Молдова", ideaEmail: "", instagram: "", telegram: "", logo: "axis-logo.jpg",
  hero: { kicker: "КОМРАТ · МЕСТО ДЛЯ ТВОИХ ИДЕЙ", title: "Твоя идея\nначинается здесь.", description: "Встречайся, пробуй новое и создавай то, чего не хватало городу.", buttonLabel: "Смотреть события" },
  about: "AXIS — открытое пространство для молодых людей Комрата. Здесь можно найти единомышленников, развить навыки и вместе придумать, как сделать жизнь вокруг интереснее.",
  nav: { about: "О центре", events: "События", gallery: "Галерея", ideas: "Предложить идею" },
  pages: {
    about: { title: "Здесь начинается\nчто-то новое.", description: "AXIS — открытое пространство для молодых людей Комрата.", cardTitle: "О центре", cardDescription: "Кто мы и чем занимаемся" },
    events: { title: "Встречи, которые\nдают импульс.", description: "Мастерские, встречи и новые знакомства — выбирай своё.", cardTitle: "События", cardDescription: "Что происходит в AXIS" },
    gallery: { title: "Люди, встречи\nи классные моменты.", description: "Живые кадры нашей жизни — смотри, вспоминай, вдохновляйся.", cardTitle: "Галерея", cardDescription: "Моменты и впечатления" },
    ideas: { title: "Есть идея?\nДавай запустим.", description: "Встреча, мастерская или что-то новое для Комрата — расскажи нам.", cardTitle: "Твоя идея", cardDescription: "Предложи, что сделать вместе" }
  },
  values: [{ title: "Твои идеи важны", description: "Большие перемены начинаются с простого «а что, если?»" }, { title: "Расти вместе", description: "Учись, делись опытом и находи людей, которые поддержат." }, { title: "Действуй рядом", description: "Создавай перемены здесь — в своём городе и сообществе." }],
  colors: {"paper": "#070b18", "ink": "#eef4ff", "orange": "#ff8a1f", "blue": "#3b7bff", "green": "#7ed321", "violet": "#9d5cff"}, events: [], photos: []
};
let content = structuredClone(DEFAULT), contentSha = null, connected = false, editingIndex = -1;
const stored = JSON.parse(localStorage.getItem("axis-repo-settings") || "{}");
$("#owner").value = stored.owner || "sasahuyka-netizen";
$("#repo").value = stored.repo || "axis-comrat";
$("#branch").value = stored.branch || "main";
function mergeRemote(remote) {
  return { ...DEFAULT, ...remote, hero: { ...DEFAULT.hero, ...(remote.hero || {}) }, nav: { ...DEFAULT.nav, ...(remote.nav || {}) }, pages: Object.fromEntries(Object.keys(DEFAULT.pages).map(key => [key, { ...DEFAULT.pages[key], ...(remote.pages?.[key] || {}) }])), colors: { ...DEFAULT.colors, ...(remote.colors || {}) }, values: Array.isArray(remote.values) ? remote.values : structuredClone(DEFAULT.values), events: Array.isArray(remote.events) ? remote.events : [], photos: Array.isArray(remote.photos) ? remote.photos : [] };
}
function repoSettings() { return { owner: $("#owner").value.trim(), repo: $("#repo").value.trim(), branch: $("#branch").value.trim() || "main", token: $("#token").value.trim() }; }
function contentUrl(path) { const { owner, repo } = repoSettings(); return `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path.split("/").map(encodeURIComponent).join("/")}`; }
function apiHeaders() { const token = repoSettings().token; if (!token) throw new Error("Вставь GitHub token."); return { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }; }
async function github(url, options = {}) { const response = await fetch(url, options); const result = await response.json().catch(() => ({})); if (!response.ok) throw new Error(result.message || `GitHub ответил с ошибкой ${response.status}.`); return result; }
function decodeBase64(value) { const bytes = Uint8Array.from(atob(value.replace(/\s/g, "")), char => char.charCodeAt(0)); return new TextDecoder().decode(bytes); }
function encodeBase64(value) { const bytes = new TextEncoder().encode(value); let binary = ""; for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000)); return btoa(binary); }
function escapeHtml(value = "") { return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]); }
function status(selector, message, error = false) { const node = $(selector); if (!node) return; node.textContent = message; node.style.color = error ? "#b94b26" : "#5d6f82"; }
function requireConnection() { if (!connected) throw new Error("Сначала загрузи данные сайта в блоке «Подключение»."); }
function persistSettings() { const { owner, repo, branch } = repoSettings(); localStorage.setItem("axis-repo-settings", JSON.stringify({ owner, repo, branch })); }

async function loadRemote() {
  persistSettings(); status("#connection-status", "Подключаюсь к GitHub…");
  try {
    const { branch } = repoSettings();
    const file = await github(`${contentUrl("data/content.json")}?ref=${encodeURIComponent(branch)}`, { headers: apiHeaders() });
    contentSha = file.sha;
    content = mergeRemote(JSON.parse(decodeBase64(file.content || "")));
    connected = true;
    fillEditor();
    status("#connection-status", `Подключено. Событий: ${content.events.length}, фотографий: ${content.photos.length}.`);
  } catch (error) { connected = false; status("#connection-status", error.message, true); }
}
async function saveRemote(message = "Обновить настройки сайта AXIS") {
  requireConnection();
  const { branch } = repoSettings();
  const payload = { message, content: encodeBase64(JSON.stringify(content, null, 2)), branch };
  if (contentSha) payload.sha = contentSha;
  const saved = await github(contentUrl("data/content.json"), { method: "PUT", headers: { ...apiHeaders(), "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  contentSha = saved.content.sha;
  persistSettings();
}
function buildPageEditor() {
  const host = $("#pages-edit");
  host.innerHTML = Object.keys(DEFAULT.pages).map(key => `<article class="admin-card-edit" data-edit-page="${key}"><h3>${escapeHtml(DEFAULT.nav[key])}</h3><div class="admin-grid"><label class="admin-field">Название в меню<input data-page-nav="${key}" maxlength="50"></label><label class="admin-field">Название на главной<input data-page-card-title="${key}" maxlength="50"></label><label class="admin-field full">Заголовок страницы<textarea data-page-title="${key}" rows="2" maxlength="120"></textarea></label><label class="admin-field full">Описание страницы<textarea data-page-description="${key}" rows="2" maxlength="250"></textarea></label><label class="admin-field full">Короткая подпись карточки на главной<input data-page-card-description="${key}" maxlength="90"></label></div></article>`).join("");
}
function buildValueEditor() {
  const host = $("#values-edit");
  host.innerHTML = content.values.map((value, index) => `<article class="admin-card-edit"><h3>Принцип ${index + 1}</h3><div class="admin-grid"><label class="admin-field">Заголовок<input data-value-title="${index}" maxlength="65" value="${escapeHtml(value.title)}"></label><label class="admin-field">Описание<input data-value-description="${index}" maxlength="150" value="${escapeHtml(value.description)}"></label></div></article>`).join("");
}
function fillEditor() {
  for (const id of ["siteName", "brandCaption", "city", "location", "ideaEmail", "footerText", "instagram", "telegram", "about"]) $("#" + id).value = content[id] || "";
  for (const [id, key] of [["hero-kicker", "kicker"], ["hero-title", "title"], ["hero-description", "description"], ["hero-button-label", "buttonLabel"]]) $("#" + id).value = content.hero[key] || "";
  for (const key of Object.keys(content.pages)) {
    $(`[data-page-nav="${key}"]`).value = content.nav[key] || "";
    $(`[data-page-card-title="${key}"]`).value = content.pages[key].cardTitle || "";
    $(`[data-page-title="${key}"]`).value = content.pages[key].title || "";
    $(`[data-page-description="${key}"]`).value = content.pages[key].description || "";
    $(`[data-page-card-description="${key}"]`).value = content.pages[key].cardDescription || "";
  }
  const colorKeys = ["paper", "ink", "orange", "blue", "green", "violet"];
  colorKeys.forEach(key => $("#color-" + key).value = content.colors[key]);
  buildValueEditor(); renderEvents(); renderPhotos();
  $("#logo-current").textContent = `Текущий логотип: ${content.logo || "axis-logo.jpg"}`;
  document.querySelectorAll(".brand-logo").forEach(img => img.src = content.logo || "axis-logo.jpg");
}
function readEditor() {
  for (const id of ["siteName", "brandCaption", "city", "location", "ideaEmail", "footerText", "instagram", "telegram", "about"]) content[id] = $("#" + id).value.trim();
  content.hero = { kicker: $("#hero-kicker").value.trim(), title: $("#hero-title").value.trim(), description: $("#hero-description").value.trim(), buttonLabel: $("#hero-button-label").value.trim() };
  for (const key of Object.keys(content.pages)) {
    content.nav[key] = $(`[data-page-nav="${key}"]`).value.trim();
    content.pages[key] = { ...content.pages[key], cardTitle: $(`[data-page-card-title="${key}"]`).value.trim(), title: $(`[data-page-title="${key}"]`).value.trim(), description: $(`[data-page-description="${key}"]`).value.trim(), cardDescription: $(`[data-page-card-description="${key}"]`).value.trim() };
  }
  content.colors = Object.fromEntries(["paper", "ink", "orange", "blue", "green", "violet"].map(key => [key, $("#color-" + key).value]));
  content.values = content.values.map((value, index) => ({ ...value, title: $(`[data-value-title="${index}"]`).value.trim(), description: $(`[data-value-description="${index}"]`).value.trim() }));
}
function renderEvents() {
  const host = $("#event-admin-list");
  host.innerHTML = content.events.length ? content.events.map((event, index) => `<div class="admin-event-row"><span><strong>${escapeHtml(event.title || "Без названия")}</strong><br>${event.status === "past" ? "Прошедшее" : "Предстоящее"} · ${escapeHtml(event.date || "дата не указана")}</span><span><button data-edit-event="${index}">Изменить</button> <button data-delete-event="${index}">Удалить</button></span></div>`).join("") : `<p class="admin-small">Пока событий нет. Добавь первое выше.</p>`;
  host.querySelectorAll("[data-edit-event]").forEach(button => button.addEventListener("click", () => fillEvent(Number(button.dataset.editEvent))));
  host.querySelectorAll("[data-delete-event]").forEach(button => button.addEventListener("click", () => { content.events.splice(Number(button.dataset.deleteEvent), 1); renderEvents(); status("#event-status-text", "Событие удалено из черновика. Нажми «Сохранить изменения сайта»."); }));
}
function fillEvent(index) {
  const event = content.events[index]; editingIndex = index;
  $("#event-title").value = event.title || ""; $("#event-date").value = event.date || ""; $("#event-status").value = event.status === "past" ? "past" : "upcoming";
  $("#event-category").value = event.category || ""; $("#event-description").value = event.description || ""; $("#event-location").value = event.location || ""; $("#event-image").value = event.image || ""; $("#event-link").value = event.link || "";
  $("#save-event").textContent = "Обновить событие"; $("#event-title").focus();
}
function clearEventForm() { editingIndex = -1; ["#event-title", "#event-date", "#event-category", "#event-description", "#event-location", "#event-image", "#event-link"].forEach(id => $(id).value = ""); $("#event-status").value = "upcoming"; $("#save-event").textContent = "Добавить событие"; }
function renderPhotos() {
  const host = $("#photo-list");
  host.innerHTML = content.photos.length ? content.photos.map((photo, index) => `<div class="admin-event-row"><div class="admin-photo-row"><img src="${escapeHtml(photo.src)}" alt=""><span><strong>${escapeHtml(photo.alt || "Фотография")}</strong><br>${escapeHtml(photo.src)}</span></div><button data-delete-photo="${index}">Убрать</button></div>`).join("") : `<p class="admin-small">Фотографий пока нет.</p>`;
  host.querySelectorAll("[data-delete-photo]").forEach(button => button.addEventListener("click", () => { content.photos.splice(Number(button.dataset.deletePhoto), 1); renderPhotos(); status("#upload-status", "Фото убрано из галереи. Сохрани изменения сайта."); }));
}
async function imageToBase64(file) {
  return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onerror = () => reject(new Error("Не удалось прочитать файл.")); reader.onload = () => resolve(String(reader.result).split(",")[1]); reader.readAsDataURL(file); });
}
async function uploadAsset(inputSelector, statusSelector) {
  requireConnection(); readEditor();
  const file = $(inputSelector).files[0];
  if (!file) throw new Error("Сначала выбери изображение.");
  if (file.size > 4 * 1024 * 1024) throw new Error("Файл больше 4 МБ. Уменьши его и попробуй снова.");
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Подойдут JPG, PNG или WEBP.");
  status(statusSelector, "Загружаю изображение…");
  const cleanName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "image";
  const path = `assets/uploads/${Date.now()}-${cleanName}`;
  await github(contentUrl(path), { method: "PUT", headers: { ...apiHeaders(), "Content-Type": "application/json" }, body: JSON.stringify({ message: `Добавить изображение ${file.name}`, content: await imageToBase64(file), branch: repoSettings().branch }) });
  return { path, file };
}

buildPageEditor();
$("#load-button").addEventListener("click", loadRemote);
$("#toggle-token").addEventListener("click", () => {
  const field = $("#token"), show = field.type === "password";
  field.type = show ? "text" : "password";
  $("#toggle-token").textContent = show ? "Скрыть" : "Показать";
  $("#toggle-token").setAttribute("aria-pressed", String(show));
  field.focus();
});
$("#save-all").addEventListener("click", async () => {
  try { readEditor(); status("#connection-status", "Сохраняю изменения…"); await saveRemote(); status("#connection-status", "Готово! Сайт обновится через минуту или две."); }
  catch (error) { status("#connection-status", error.message, true); }
});
$("#new-event").addEventListener("click", clearEventForm);
$("#save-event").addEventListener("click", async () => {
  try {
    requireConnection(); readEditor();
    const event = { title: $("#event-title").value.trim(), date: $("#event-date").value, status: $("#event-status").value, category: $("#event-category").value.trim(), description: $("#event-description").value.trim(), location: $("#event-location").value.trim(), image: $("#event-image").value.trim(), link: $("#event-link").value.trim() };
    if (!event.title) throw new Error("Добавь название события.");
    if (editingIndex < 0) content.events.unshift(event); else content.events[editingIndex] = event;
    clearEventForm(); renderEvents(); status("#event-status-text", "Сохраняю событие…"); await saveRemote("Обновить события AXIS"); status("#event-status-text", "Событие опубликовано.");
  } catch (error) { status("#event-status-text", error.message, true); }
});
$("#upload-photo").addEventListener("click", async () => {
  try { const { path, file } = await uploadAsset("#photo-file", "#upload-status"); content.photos.unshift({ src: path, alt: file.name.replace(/\.[^.]+$/, "") }); await saveRemote("Добавить фото в галерею AXIS"); renderPhotos(); $("#photo-file").value = ""; status("#upload-status", "Фото опубликовано в галерее."); }
  catch (error) { status("#upload-status", error.message, true); }
});
$("#upload-logo").addEventListener("click", async () => {
  try { const { path } = await uploadAsset("#logo-file", "#logo-status"); content.logo = path; await saveRemote("Обновить логотип AXIS"); fillEditor(); $("#logo-file").value = ""; status("#logo-status", "Логотип обновлён."); }
  catch (error) { status("#logo-status", error.message, true); }
});
document.querySelectorAll("[data-tab]").forEach(button => button.addEventListener("click", () => { document.querySelectorAll("[data-tab]").forEach(tab => tab.classList.toggle("active", tab === button)); document.querySelectorAll("[data-section]").forEach(section => section.classList.toggle("active", section.dataset.section === button.dataset.tab)); }));
document.querySelectorAll(".brand-logo").forEach(img => img.src = content.logo);
