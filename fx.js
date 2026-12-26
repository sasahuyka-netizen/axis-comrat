(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement.style;
const bg=document.body.appendChild(document.createElement('div'));bg.id='bg';bg.innerHTML='<div class="floor"></div>';
const add=(cls,css,txt='')=>{const e=bg.appendChild(document.createElement('div'));e.className=cls;e.style.cssText=css;e.textContent=txt};
[['-15%','-10%','#b9b0ff'],['60%','0%','#ffd1b8'],['-10%','55%','#b5ead7'],['65%','60%','#bcd7ff']].forEach(([l,t,c],i)=>add('blob',`left:${l};top:${t};background:${c};--d:20px;--t:${11+i*3}s`));
[[4,18,70,'#ff7a1a'],[88,12,46,'#14c8e8'],[82,68,96,'#9d5cff'],[9,74,40,'#7ed321'],[52,8,24,'#ff4fa3']].forEach(([l,t,s,c],i)=>add('ball',`left:${l}%;top:${t}%;width:${s}px;height:${s}px;--c:${c};--d:${s/2}px;--t:${6+i}s`));
let last;
if(!calm)addEventListener('pointermove',e=>{root.setProperty('--mx',e.clientX/innerWidth-.5);root.setProperty('--my',e.clientY/innerHeight-.5);
const c=e.target.closest?.('.card,.icons button');if(last&&last!==c)last.style.transform='';last=c;if(c){const r=c.getBoundingClientRect();c.style.transform=`perspective(600px) rotateY(${((e.clientX-r.left)/r.width-.5)*18}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*18}deg)`}});
const hero=document.querySelector('.hero');
if(hero){const t=document.createElement('div');t.className='ticker';t.innerHTML='<span>'+'🍿 Кино 🖌️ Творчество ⚡ Проекты 🧠 Тренинги 🎧 Музыка '.repeat(8)+'</span>';hero.after(t)}
})();
(()=>{
const re=/(\p{Extended_Pictographic}\uFE0F?)/u;
const wrap=el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),list=[];while(w.nextNode())list.push(w.currentNode);
for(const t of list){const p=t.parentElement;if(!p||p.closest('.em,script,style,textarea,#bg svg')||!re.test(t.data))continue;
t.replaceWith(...t.data.split(re).map((s,i)=>{if(!(i%2))return s;const e=document.createElement('span');e.className='em';e.textContent=s;return e}))}};
wrap(document.body);
new MutationObserver(m=>m.forEach(r=>r.target.isConnected&&wrap(r.target))).observe(document.body,{childList:true,subtree:true});
})();
