const fallbackContent = { about: "AXIS — открытое пространство для молодых людей Комрата. Здесь можно найти единомышленников, развить навыки и вместе придумать, как сделать жизнь вокруг интереснее.", ideaEmail: "", events: [], photos: [] };
let content = fallbackContent;

async function loadContent() {
  try {
    const response = await fetch(`data/content.json?v=${Date.now()}`, { cache: "no-store" });
    if (response.ok) content = { ...fallbackContent, ...await response.json() };
  } catch { /* The page still works with its built-in starter content. */ }
  renderSite();
}

function safeText(value = "") {
  const node = document.createElement("span");
  node.textContent = value;
  return node.innerHTML;
}

function renderSite() {
  document.querySelector("#about-text").textContent = content.about || fallbackContent.about;
  document.querySelector("#year").textContent = new Date().getFullYear();
  const events = Array.isArray(content.events) ? content.events : [];
  const photos = Array.isArray(content.photos) ? content.photos : [];
  document.querySelector("#upcoming-count").textContent = String(events.filter(e => e.status !== "past").length).padStart(2, "0");
  document.querySelector("#past-count").textContent = String(events.filter(e => e.status === "past").length).padStart(2, "0");
  const eventList = document.querySelector("#event-list");
  const empty = document.querySelector("#empty-events");
  function showEvents(filter) {
    const selected = events.filter(event => filter === "past" ? event.status === "past" : event.status !== "past");
    eventList.innerHTML = selected.map(event => {
      const date = event.date ? new Date(`${event.date}T12:00:00`) : null;
      const day = date && !Number.isNaN(date.getTime()) ? String(date.getDate()).padStart(2, "0") : "—";
      const month = date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString("ru-RU", { month: "short" }).replace(".", "") : "дата уточняется";
      return `<article class="event-card"><div class="event-date"><strong>${day}</strong><span>${safeText(month)}</span></div><div class="event-info"><span class="event-tag">${safeText(event.category || (filter === "past" ? "уже состоялось" : "скоро"))}</span><h3>${safeText(event.title || "Событие AXIS")}</h3><p>${safeText(event.description || "")}${event.location ? ` · ${safeText(event.location)}` : ""}</p></div>${event.image ? `<a class="event-arrow" href="${safeText(event.image)}" target="_blank" rel="noopener" aria-label="Фото события">↗</a>` : `<span class="event-arrow" aria-hidden="true">✳</span>`}</article>`;
    }).join("");
    empty.style.display = selected.length ? "none" : "block";
    empty.querySelector("h3").textContent = filter === "past" ? "Фото и истории появятся после первых событий" : "Скоро здесь появится что-то интересное";
    empty.querySelector("p").textContent = filter === "past" ? "Следи за обновлениями и возвращайся за новыми впечатлениями." : "Следи за обновлениями или предложи своё событие.";
  }
  showEvents("upcoming");
  document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
    showEvents(button.dataset.filter);
  }));
  const galleryItems = [...photos, ...events.filter(event => event.image).map(event => ({ src: event.image, alt: event.title || "Фотография с события AXIS" }))];
  const gallery = document.querySelector("#gallery-grid");
  gallery.innerHTML = galleryItems.length ? galleryItems.slice(0, 9).map(photo => `<div class="gallery-item"><img src="${safeText(photo.src || photo)}" alt="${safeText(photo.alt || "Момент из жизни центра AXIS")}" loading="lazy"></div>`).join("") : `<div class="gallery-placeholder"><span>✳</span><p>Фотографии появятся после первых событий</p></div>`;
  const hint = document.querySelector("#form-hint");
  if (content.ideaEmail) hint.textContent = `Идея будет отправлена на ${content.ideaEmail}.`;
}

document.querySelector("#idea-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const name = String(form.get("name")).trim();
  const message = String(form.get("message")).trim();
  const subject = encodeURIComponent(`Идея для молодёжного центра AXIS от ${name}`);
  const body = encodeURIComponent(`Имя: ${name}\n\nИдея:\n${message}`);
  const recipient = content.ideaEmail || "";
  window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
});

const menuToggle = document.querySelector(".menu-toggle");
menuToggle.addEventListener("click", () => {
  const nav = document.querySelector(".main-nav");
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
document.querySelectorAll(".main-nav a").forEach(link => link.addEventListener("click", () => {
  document.querySelector(".main-nav").classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

loadContent();
