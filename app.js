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
    box.innerHTML=list.map(e=>`<article class="card">${e.image?`<img src="${esc(e.image)}" alt="">`:''}<h3>${esc(e.title)}</h3><p>📅 ${esc(e.date?e.date.split('-').reverse().join('.'):'Дата уточняется')}${e.location?'<br>📍 '+esc(e.location):''}</p><p>${esc(e.description)}</p>${safe(e.link)?`<a class="btn small" target="_blank" rel="noopener" href="${esc(e.link)}">🔗 Подробнее</a>`:''}</article>`).join('')||'<p>Здесь пока нет событий. <a href="ideas.html">Предложи своё</a></p>';
  });
}
function render(){
  const c=data,put=(el,v)=>{if(v)el.textContent=v};
  if(c.colors&&!['#100a1d','#f3f7f6'].includes(c.colors.paper))for(const[k,v]of Object.entries(c.colors))document.documentElement.style.setProperty('--'+k,v);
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
  if(t.dataset.copy)navigator.clipboard.writeText(t.dataset.copy).then(()=>t.textContent='✅ Скопировано');
  if(t.matches('[data-gallery] img')){$('#zoom img').src=t.src;$('#zoom').showModal()}
});
$('#idea')?.addEventListener('submit',async e=>{
  e.preventDefault();const f=new FormData(e.target),text=`Идея от ${f.get('name')} (${f.get('contact')}):\n${f.get('message')}`;
  if(data.ideaEmail){location.href=`mailto:${data.ideaEmail}?subject=${encodeURIComponent('Идея для AXIS')}&body=${encodeURIComponent(text)}`;return}
  try{await navigator.clipboard.writeText(text);$('#sent').textContent='Текст скопирован. Отправь его нам в Instagram (ссылка внизу).'}catch{$('#sent').textContent='Скопируй текст идеи и отправь его нам в Instagram.'}
});
addEventListener('pointermove',e=>$$('.pupil').forEach(p=>{const r=p.parentNode.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,a=Math.atan2(y,x),d=Math.min(12,Math.hypot(x,y)/12);p.setAttribute('cx',Math.cos(a)*d);p.setAttribute('cy',Math.sin(a)*d)}));
fetch('data/content.json?'+Date.now()).then(r=>r.json()).then(j=>{data={...data,...j};render()}).catch(events);
