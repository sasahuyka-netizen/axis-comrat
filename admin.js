const $ = selector => document.querySelector(selector);
const defaultContent = { about: "AXIS — открытое пространство для молодых людей Комрата. Здесь можно найти единомышленников, развить навыки и вместе придумать, как сделать жизнь вокруг интереснее.", ideaEmail: "", events: [], photos: [] };
let content = structuredClone(defaultContent);
let contentSha = null;
let editingIndex = -1;

const stored = JSON.parse(localStorage.getItem("axis-repo-settings") || "{}");
$("#owner").value = stored.owner || "";
$("#repo").value = stored.repo || "axis-comrat";
$("#branch").value = stored.branch || "main";

function settings() {
  return { owner: $("#owner").value.trim(), repo: $("#repo").value.trim(), branch: $("#branch").value.trim() || "main", token: $("#token").value.trim() };
}
function apiUrl(path) {
  const { owner, repo } = settings();
  return `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path.split("/").map(encodeURIComponent).join("/")}`;
}
function headers() {
  const token = settings().token;
  if (!token) throw new Error("Вставь GitHub token.");
  return { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
}
async function github(path, options = {}) {
  const response = await fetch(path, options);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || `GitHub ответил с ошибкой ${response.status}.`);
  return result;
}
function decodeBase64(value) {
  const bytes = Uint8Array.from(atob(value.replace(/\s/g, "")), char => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
function encodeBase64(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  return btoa(binary);
}
function setStatus(selector, message, error = false) {
  const node = $(selector);
  node.textContent = message;
  node.style.color = error ? "#b94f2d" : "#65706a";
}
function persistSettings() {
  const { owner, repo, branch } = settings();
  localStorage.setItem("axis-repo-settings", JSON.stringify({ owner, repo, branch }));
}
async function readRemoteContent() {
  const { branch } = settings();
  const file = await github(`${apiUrl("data/content.json")}?ref=${encodeURIComponent(branch)}`, { headers: headers() });
  contentSha = file.sha;
  content = { ...defaultContent, ...JSON.parse(decodeBase64(file.content || "")) };
}
async function writeRemoteContent(message) {
  const { branch } = settings();
  if (!contentSha) {
    try {
      const existing = await github(`${apiUrl("data/content.json")}?ref=${encodeURIComponent(branch)}`, { headers: headers() });
      contentSha = existing.sha;
    } catch (error) {
      if (!String(error.message).includes("Not Found")) throw error;
    }
  }
  const payload = { message, content: encodeBase64(JSON.stringify(content, null, 2)), branch };
  if (contentSha) payload.sha = contentSha;
  const saved = await github(apiUrl("data/content.json"), { method: "PUT", headers: { ...headers(), "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  contentSha = saved.content.sha;
  persistSettings();
}
function renderEvents() {
  const list = $("#event-admin-list");
  list.innerHTML = content.events.length ? content.events.map((event, index) => `<div class="admin-event-row"><span><strong>${escapeHtml(event.title || "Без названия")}</strong> · ${event.status === "past" ? "прошедшее" : "предстоящее"} · ${escapeHtml(event.date || "дата не указана")}</span><span><button data-edit="${index}">Изменить</button> <button data-delete="${index}">Удалить</button></span></div>`).join("") : `<p class="admin-small">Пока нет событий. Добавь первое выше.</p>`;
  list.querySelectorAll("[data-edit]").forEach(button => button.addEventListener("click", () => fillEvent(Number(button.dataset.edit))));
  list.querySelectorAll("[data-delete]").forEach(button => button.addEventListener("click", () => {
    content.events.splice(Number(button.dataset.delete), 1);
    if (editingIndex === Number(button.dataset.delete)) clearEventForm();
    renderEvents();
  }));
}
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
function fillEvent(index) {
  const event = content.events[index];
  editingIndex = index;
  $("#event-title").value = event.title || "";
  $("#event-date").value = event.date || "";
  $("#event-status").value = event.status === "past" ? "past" : "upcoming";
  $("#event-category").value = event.category || "";
  $("#event-description").value = event.description || "";
  $("#event-location").value = event.location || "";
  $("#event-image").value = event.image || "";
  $("#save-event").textContent = "Обновить событие";
  $("#event-title").focus();
}
function clearEventForm() {
  editingIndex = -1;
  ["#event-title", "#event-date", "#event-category", "#event-description", "#event-location", "#event-image"].forEach(id => $(id).value = "");
  $("#event-status").value = "upcoming";
  $("#save-event").textContent = "Сохранить событие";
}
function renderPhotos() {
  const node = $("#photo-list");
  node.innerHTML = content.photos.length ? content.photos.map(photo => `<div class="admin-event-row"><span>${escapeHtml(photo.src || "")}</span><button data-copy="${escapeHtml(photo.src || "")}">Скопировать путь</button></div>`).join("") : "";
  node.querySelectorAll("[data-copy]").forEach(button => button.addEventListener("click", async () => {
    const path = button.dataset.copy;
    await navigator.clipboard.writeText(path);
    $("#event-image").value = path;
    setStatus("#upload-status", "Путь скопирован и добавлен в поле фото события.");
  }));
}

$("#load-button").addEventListener("click", async () => {
  persistSettings();
  setStatus("#connection-status", "Подключаюсь…");
  try {
    await readRemoteContent();
    $("#about").value = content.about || "";
    $("#idea-email").value = content.ideaEmail || "";
    renderEvents(); renderPhotos();
    setStatus("#connection-status", `Подключено: ${content.events.length} событий, ${content.photos.length} фото.`);
  } catch (error) { setStatus("#connection-status", error.message, true); }
});

$("#save-about").addEventListener("click", async () => {
  content.about = $("#about").value.trim();
  content.ideaEmail = $("#idea-email").value.trim();
  setStatus("#about-status", "Сохраняю…");
  try { await writeRemoteContent("Обновить информацию о центре AXIS"); setStatus("#about-status", "Сохранено. GitHub Pages обновит сайт через минуту или две."); }
  catch (error) { setStatus("#about-status", error.message, true); }
});

$("#new-event").addEventListener("click", clearEventForm);
$("#save-event").addEventListener("click", async () => {
  const event = { title: $("#event-title").value.trim(), date: $("#event-date").value, status: $("#event-status").value, category: $("#event-category").value.trim(), description: $("#event-description").value.trim(), location: $("#event-location").value.trim(), image: $("#event-image").value.trim() };
  if (!event.title) { setStatus("#event-status-text", "Добавь название события.", true); return; }
  if (editingIndex < 0) content.events.unshift(event); else content.events[editingIndex] = event;
  renderEvents(); clearEventForm();
  setStatus("#event-status-text", "Сохраняю…");
  try { await writeRemoteContent("Обновить события AXIS"); setStatus("#event-status-text", "Событие опубликовано."); }
  catch (error) { setStatus("#event-status-text", error.message, true); }
});

$("#upload-photo").addEventListener("click", async () => {
  const file = $("#photo-file").files[0];
  if (!file) { setStatus("#upload-status", "Сначала выбери фотографию.", true); return; }
  if (file.size > 4 * 1024 * 1024) { setStatus("#upload-status", "Фото больше 4 МБ. Уменьши файл и попробуй снова.", true); return; }
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) { setStatus("#upload-status", "Подойдут JPG, PNG, WEBP или GIF.", true); return; }
  setStatus("#upload-status", "Загружаю фото…");
  try {
    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Не удалось прочитать файл."));
      reader.onload = () => resolve(String(reader.result).split(",")[1]);
      reader.readAsDataURL(file);
    });
    const cleanName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "photo";
    const path = `assets/uploads/${Date.now()}-${cleanName}`;
    await github(apiUrl(path), { method: "PUT", headers: { ...headers(), "Content-Type": "application/json" }, body: JSON.stringify({ message: `Добавить фото ${file.name}`, content: base64, branch: settings().branch }) });
    content.photos.unshift({ src: path, alt: file.name.replace(/\.[^.]+$/, "") });
    await writeRemoteContent("Добавить фотографию в галерею AXIS");
    renderPhotos();
    $("#event-image").value = path;
    $("#photo-file").value = "";
    persistSettings();
    setStatus("#upload-status", `Фото загружено: ${path}. Добавлено в галерею; путь вставлен в событие.`);
  } catch (error) { setStatus("#upload-status", error.message, true); }
});

renderEvents();
renderPhotos();
