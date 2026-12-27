const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const esc=v=>String(v||'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const safe=u=>/^https?:\/\//i.test(u||'')?u:'';
let data={events:[],photos:[]},filter='upcoming';
function events(){
  $$('[data-events]').forEach(box=>{
    const home=box.dataset.events==='next',f=home?'upcoming':filter;
    let list=data.events.filter(e=>f==='all'||(e.status==='past'?'past':'upcoming')===f);
    list.sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')*(f==='past'?-1:1));
    if(home)list=list.slice(0,3);
    box.innerHTML=list.map(e=>`<article class="card">${e.image?`<img src="${esc(e.image)}" alt="">`:''}<h3>${esc(e.title)}</h3><p>🗓️ ${esc(e.date?e.date.split('-').reverse().join('.'):'Дата уточняется')}${e.location?'<br>🗺️ '+esc(e.location):''}</p><p>${esc(e.description)}</p>${safe(e.link)?`<a class="btn small" target="_blank" rel="noopener" href="${esc(e.link)}">👉 Подробнее</a>`:''}</article>`).join('')||'<p>Здесь пока нет событий. <a href="ideas.html">Предложи своё</a></p>';
  });
}
function render(){
  const c=data,put=(el,v)=>{if(v)el.textContent=v};
  if(c.colors&&!['#100a1d','#f3f7f6','#070b18'].includes(c.colors.paper))for(const[k,v]of Object.entries(c.colors))document.documentElement.style.setProperty('--'+k,v);
  $$('[data-logo]').forEach(i=>i.src=c.logo||'axis-logo.jpg');
  $$('[data-hero]').forEach(e=>put(e,c.hero?.[e.dataset.hero]));
  $$('[data-title]').forEach(e=>put(e,c.pages?.[e.dataset.title]?.title));
  $$('[data-desc]').forEach(e=>put(e,c.pages?.[e.dataset.desc]?.description));
  $$('[data-about]').forEach(e=>put(e,c.about));
  $$('[data-values]').forEach(e=>e.innerHTML=(c.values||[]).map(v=>`<article class="card"><h3>${esc(v.title)}</h3><p>${esc(v.description)}</p></article>`).join(''));
  $$('[data-social]').forEach(a=>{const u=safe(c[a.dataset.social]);a.hidden=!u;if(u){a.href=u;a.target='_blank';a.rel='noopener'}});
  $$('[data-gallery]').forEach(g=>g.innerHTML=(c.photos||[]).map(p=>`<figure class="card"><img tabindex="0" src="${esc(p.src)}" alt="${esc(p.alt)}"></figure>`).join('')||'<p>Фотографии скоро появятся. Добавить их можно в админке.</p>');
  events();
}
document.addEventListener('click',e=>{
  const t=e.target;
  const room=t.closest('[data-room]');
  if(room){$$('[data-room]').forEach(b=>b.setAttribute('aria-pressed',b===room));$('#room').textContent=room.dataset.room}
  if(t.dataset.filter){filter=t.dataset.filter;$$('[data-filter]').forEach(b=>b.classList.toggle('on',b===t));events()}
  if(t.dataset.copy)navigator.clipboard.writeText(t.dataset.copy).then(()=>t.textContent='👌 Скопировано');
  if(t.matches('[data-gallery] img')){$('#zoom img').src=t.src;$('#zoom').showModal()}
});
$('#idea')?.addEventListener('submit',async e=>{
  e.preventDefault();const f=new FormData(e.target),text=`Идея от ${f.get('name')} (${f.get('contact')}):\n${f.get('message')}`;
  if(data.ideaEmail){location.href=`mailto:${data.ideaEmail}?subject=${encodeURIComponent('Идея для AXIS')}&body=${encodeURIComponent(text)}`;return}
  try{await navigator.clipboard.writeText(text);$('#sent').textContent='Текст скопирован. Отправь его нам в Instagram (ссылка внизу).'}catch{$('#sent').textContent='Скопируй текст идеи и отправь его нам в Instagram.'}
});
fetch('data/content.json?'+Date.now()).then(r=>r.json()).then(j=>{data={...data,...j};render()}).catch(events);

;(() => {
  const root = document.documentElement;
  const palettes = {
    lavender: { name: "Лавандовый космос", paper: "#f3f1ff", ink: "#211c3b", orange: "#ff914d", blue: "#6976e8", green: "#55bc8a", violet: "#8d63dd", swatch: "linear-gradient(135deg,#ff914d 0 25%,#6976e8 25% 50%,#55bc8a 50% 75%,#8d63dd 75%)" },
    sunset: { name: "Закат", paper: "#fff2ee", ink: "#352132", orange: "#ff714a", blue: "#6b7fe5", green: "#59b48e", violet: "#c45bac", swatch: "linear-gradient(135deg,#ff714a 0 25%,#6b7fe5 25% 50%,#59b48e 50% 75%,#c45bac 75%)" },
    ocean: { name: "Океан", paper: "#edf7ff", ink: "#152538", orange: "#ff984e", blue: "#3686df", green: "#38b78b", violet: "#7569dc", swatch: "linear-gradient(135deg,#ff984e 0 25%,#3686df 25% 50%,#38b78b 50% 75%,#7569dc 75%)" },
    midnight: { name: "Ночная орбита", paper: "#080c20", ink: "#edf2ff", orange: "#ff8a45", blue: "#4c82ff", green: "#70d58a", violet: "#a78bfa", swatch: "linear-gradient(135deg,#ff8a45 0 25%,#4c82ff 25% 50%,#70d58a 50% 75%,#a78bfa 75%)" }
  };
  const emojis = ["✨", "🪐", "🚀", "🌙", "💫", "🛰️"];
  const storageKey = "axis-visitor-style-v1";
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey) || "{}"); } catch (_) {}

  const css = document.createElement("style");
  css.textContent = [
    "#axis-style-toggle{position:fixed;right:18px;bottom:calc(94px + env(safe-area-inset-bottom));z-index:30;width:58px;height:58px;padding:7px;border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;background:conic-gradient(from 20deg,#ff5c7a,#ffad38,#f9e85d,#48d69b,#32c4dc,#557bfa,#a66cf2,#ff5c7a);box-shadow:0 9px 24px #28204a40,inset 0 0 0 3px #fff;transition:transform .25s,filter .25s}",
    "#axis-style-toggle:before{content:'';position:absolute;inset:5px;border:1px solid #ffffffb8;border-radius:50%;pointer-events:none}",
    "#axis-style-toggle:hover{transform:rotate(12deg) scale(1.06);filter:saturate(1.15)}",
    "#axis-style-toggle:focus-visible,#axis-style-panel button:focus-visible{outline:3px solid #7559df;outline-offset:3px}",
    ".axis-style-emoji{position:relative;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#fff;color:#211c3b;box-shadow:0 2px 7px #1f174533;font:20px/1 system-ui,sans-serif}",
    "#axis-style-panel{position:fixed;right:18px;bottom:calc(164px + env(safe-area-inset-bottom));z-index:29;width:min(310px,calc(100vw - 28px));max-height:min(72vh,520px);overflow:auto;padding:18px;border:1px solid #ffffffc9;border-radius:23px;background:rgba(255,255,255,.96);color:#211c3b;box-shadow:0 22px 58px #21183b38;backdrop-filter:blur(20px);font:14px/1.45 Onest,system-ui,sans-serif}",
    "#axis-style-panel[hidden]{display:none!important}",
    ".axis-style-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px}",
    ".axis-style-title{margin:0!important;font:700 16px/1.25 Onest,system-ui,sans-serif!important;color:inherit!important}",
    ".axis-style-note{margin:4px 0 0!important;font-size:12px;opacity:.7}",
    ".axis-style-close{width:32px;height:32px;border:0;border-radius:11px;background:#f0edfa;color:#352b54;font-size:20px;cursor:pointer}",
    ".axis-style-section{margin-top:14px}",
    ".axis-style-label{display:block;margin:0 0 8px;font-weight:700;font-size:12px;letter-spacing:.02em}",
    ".axis-style-palettes{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
    ".axis-style-palette{min-width:0;display:flex;align-items:center;gap:8px;padding:8px;border:1px solid #e6e2f1;border-radius:13px;background:#fff;color:#29233e;text-align:left;font:600 12px Onest,system-ui,sans-serif;cursor:pointer;transition:transform .18s,border-color .18s,box-shadow .18s}",
    ".axis-style-palette:hover{transform:translateY(-2px);box-shadow:0 5px 14px #30245b18}",
    ".axis-style-palette[aria-pressed=true]{border-color:#8d63dd;box-shadow:0 0 0 2px #8d63dd28}",
    ".axis-style-swatch{flex:none;width:27px;height:27px;border-radius:9px;box-shadow:inset 0 0 0 1px #fff8}",
    ".axis-style-emoji-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:7px}",
    ".axis-style-choice{height:38px;border:1px solid #e6e2f1;border-radius:12px;background:#fff;font:20px/1 system-ui,sans-serif;cursor:pointer;transition:transform .18s,background .18s}",
    ".axis-style-choice:hover{transform:translateY(-2px) scale(1.04)}",
    ".axis-style-choice[aria-pressed=true]{border-color:#8d63dd;background:#f1ebff;box-shadow:0 0 0 2px #8d63dd28}",
    ".axis-style-brand-mark{display:inline-grid;place-items:center;margin-left:5px;vertical-align:middle;font:18px/1 system-ui,sans-serif;filter:drop-shadow(0 3px 5px #7456ca44)}",
    "html[data-axis-palette=lavender]{--paper:#f3f1ff!important;--ink:#211c3b!important;--orange:#ff914d!important;--blue:#6976e8!important;--green:#55bc8a!important;--violet:#8d63dd!important;color-scheme:light!important}",
    "html[data-axis-palette=sunset]{--paper:#fff2ee!important;--ink:#352132!important;--orange:#ff714a!important;--blue:#6b7fe5!important;--green:#59b48e!important;--violet:#c45bac!important;color-scheme:light!important}",
    "html[data-axis-palette=ocean]{--paper:#edf7ff!important;--ink:#152538!important;--orange:#ff984e!important;--blue:#3686df!important;--green:#38b78b!important;--violet:#7569dc!important;color-scheme:light!important}",
    "html[data-axis-palette=midnight]{--paper:#080c20!important;--ink:#edf2ff!important;--orange:#ff8a45!important;--blue:#4c82ff!important;--green:#70d58a!important;--violet:#a78bfa!important;color-scheme:dark!important}",
    "html[data-axis-palette=midnight] body{background-color:var(--paper)!important;background-image:radial-gradient(70vw 50vh at 90% 0,#3a1b7a88,transparent),radial-gradient(60vw 50vh at 0 70%,#06604e55,transparent)!important;color:var(--ink)!important}",
    "html[data-axis-palette=midnight] .card,html[data-axis-palette=midnight] .panel,html[data-axis-palette=midnight] dialog,html[data-axis-palette=midnight] input,html[data-axis-palette=midnight] textarea{background:#111936!important;color:var(--ink)!important;border-color:#43549a!important}",
    "html[data-axis-palette=midnight] .dock,html[data-axis-palette=midnight] .jump{background:#101838ee!important;border-color:#43549a!important;color:var(--ink)!important}",
    "html[data-axis-palette=midnight] .ghost,html[data-axis-palette=midnight] .chips button{background:#111936!important;border-color:#43549a!important;color:var(--ink)!important}",
    "html[data-axis-palette=midnight] footer{color:#a7b4d6!important}",
    "@media(max-width:600px){#axis-style-toggle{right:12px;bottom:calc(91px + env(safe-area-inset-bottom));width:54px;height:54px}#axis-style-panel{right:12px;bottom:calc(157px + env(safe-area-inset-bottom))}}",
    "@media(prefers-reduced-motion:reduce){#axis-style-toggle,.axis-style-palette,.axis-style-choice{transition:none!important}}"
  ].join("\n");
  document.head.append(css);

  const toggle = document.createElement("button");
  toggle.id = "axis-style-toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-label", "Настроить цвета и эмодзи");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "axis-style-panel");
  const toggleEmoji = document.createElement("span");
  toggleEmoji.className = "axis-style-emoji";
  toggle.append(toggleEmoji);

  const panel = document.createElement("section");
  panel.id = "axis-style-panel";
  panel.setAttribute("aria-label", "Настройки оформления сайта");
  panel.hidden = true;
  const head = document.createElement("div");
  head.className = "axis-style-head";
  const headText = document.createElement("div");
  const title = document.createElement("h2");
  title.className = "axis-style-title";
  title.textContent = "Настрой свой AXIS";
  const note = document.createElement("p");
  note.className = "axis-style-note";
  note.textContent = "Выбор сохранится на этом устройстве";
  headText.append(title, note);
  const close = document.createElement("button");
  close.className = "axis-style-close";
  close.type = "button";
  close.setAttribute("aria-label", "Закрыть настройки");
  close.textContent = "×";
  head.append(headText, close);
  panel.append(head);

  const paletteSection = document.createElement("div");
  paletteSection.className = "axis-style-section";
  const paletteLabel = document.createElement("span");
  paletteLabel.className = "axis-style-label";
  paletteLabel.textContent = "Цветовая тема";
  const paletteGrid = document.createElement("div");
  paletteGrid.className = "axis-style-palettes";
  Object.keys(palettes).forEach((id) => {
    const item = palettes[id];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "axis-style-palette";
    button.dataset.palette = id;
    button.setAttribute("aria-pressed", "false");
    const swatch = document.createElement("span");
    swatch.className = "axis-style-swatch";
    swatch.style.background = item.swatch;
    const text = document.createElement("span");
    text.textContent = item.name;
    button.append(swatch, text);
    paletteGrid.append(button);
  });
  paletteSection.append(paletteLabel, paletteGrid);
  panel.append(paletteSection);

  const emojiSection = document.createElement("div");
  emojiSection.className = "axis-style-section";
  const emojiLabel = document.createElement("span");
  emojiLabel.className = "axis-style-label";
  emojiLabel.textContent = "Эмодзи для кнопки и логотипа";
  const emojiGrid = document.createElement("div");
  emojiGrid.className = "axis-style-emoji-grid";
  emojis.forEach((emoji) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "axis-style-choice";
    button.dataset.emoji = emoji;
    button.setAttribute("aria-label", "Выбрать эмодзи " + emoji);
    button.setAttribute("aria-pressed", "false");
    button.textContent = emoji;
    emojiGrid.append(button);
  });
  emojiSection.append(emojiLabel, emojiGrid);
  panel.append(emojiSection);
  document.body.append(toggle, panel);

  const brandMarks = [];
  document.querySelectorAll(".brand").forEach((brand) => {
    const mark = document.createElement("span");
    mark.className = "axis-style-brand-mark";
    mark.setAttribute("aria-hidden", "true");
    brand.append(mark);
    brandMarks.push(mark);
  });

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch (_) {}
  }
  function applyPalette(id) {
    if (!palettes[id]) return;
    root.dataset.axisPalette = id;
    paletteGrid.querySelectorAll("[data-palette]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.palette === id));
    });
    saved.palette = id;
    save();
  }
  function applyEmoji(emoji) {
    if (!emojis.includes(emoji)) return;
    toggleEmoji.textContent = emoji;
    brandMarks.forEach((mark) => { mark.textContent = emoji; });
    emojiGrid.querySelectorAll("[data-emoji]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.emoji === emoji));
    });
    saved.emoji = emoji;
    save();
  }
  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) close.focus();
  }
  toggle.addEventListener("click", () => setOpen(panel.hidden));
  close.addEventListener("click", () => { setOpen(false); toggle.focus(); });
  panel.addEventListener("click", (event) => {
    const paletteButton = event.target.closest("[data-palette]");
    const emojiButton = event.target.closest("[data-emoji]");
    if (paletteButton) applyPalette(paletteButton.dataset.palette);
    if (emojiButton) applyEmoji(emojiButton.dataset.emoji);
  });
  document.addEventListener("click", (event) => {
    if (!panel.hidden && !panel.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) { setOpen(false); toggle.focus(); }
  });

  applyPalette(palettes[saved.palette] ? saved.palette : "lavender");
  applyEmoji(emojis.includes(saved.emoji) ? saved.emoji : "✨");
})();

;(() => {
  const footer = document.querySelector("footer");
  if (!footer || document.querySelector(".axis-bogdan-signoff")) return;
  const signoff = document.createElement("p");
  signoff.className = "axis-bogdan-signoff";
  signoff.textContent = "Богдан лучший бог наш";
  signoff.style.cssText = "width:min(1080px,calc(100% - 40px));box-sizing:border-box;margin:36px auto 124px;padding:clamp(32px,6vw,64px) 24px;border:1px solid rgba(141,99,221,.25);border-radius:30px;background:radial-gradient(90% 120% at 100% 0%,rgba(141,99,221,.20),transparent 58%),linear-gradient(135deg,rgba(141,99,221,.12),rgba(105,118,232,.07),rgba(85,188,138,.10));box-shadow:0 18px 46px rgba(34,27,70,.12);text-align:center;font-family:Unbounded,Onest,system-ui,sans-serif;font-size:clamp(30px,6vw,62px);font-weight:800;line-height:1.12;letter-spacing:-.035em;color:var(--ink);";
  footer.after(signoff);
})();
