(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement.style;
const bg=document.body.appendChild(document.createElement('div'));bg.id='bg';bg.innerHTML='<div class="floor"></div>';
const add=(cls,css,txt='')=>{const e=bg.appendChild(document.createElement('div'));e.className=cls;e.style.cssText=css;e.textContent=txt};
[['-15%','-10%','#7b45e0'],['60%','0%','#e0447c'],['-10%','55%','#0fa88a'],['65%','60%','#2563eb']].forEach(([l,t,c],i)=>add('blob',`left:${l};top:${t};background:${c};--d:20px;--t:${11+i*3}s`));
[[4,18,70,'#ff7a1a'],[88,12,46,'#14c8e8'],[82,68,96,'#9d5cff'],[9,74,40,'#7ed321'],[52,8,24,'#ff4fa3']].forEach(([l,t,s,c],i)=>add('ball',`left:${l}%;top:${t}%;width:${s}px;height:${s}px;--c:${c};--d:${s/2}px;--t:${6+i}s`));
['🪐','🦄','🎈','🍭','🌟','🐙'].forEach((x,i)=>add('toy',`left:${i%2?90-i:3+i}%;top:${12+i*13}%;--d:${-20-i*6}px;--t:${5+i}s`,x));
const burst=(x,y)=>{if(calm)return;for(let i=0;i<12;i++){const b=document.body.appendChild(document.createElement('span'));b.className='bit';b.textContent=['🎉','💜','⭐','🔥','🍀','💎'][i%6];b.style.left=x+'px';b.style.top=y+'px';const a=i*Math.PI/6,r=60+Math.random()*80;b.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) rotate(240deg) scale(.5)`,opacity:0}],{duration:900,easing:'ease-out'}).onfinish=()=>b.remove()}};
const pal=[['#9d5cff','#3b7bff','#7ed321'],['#ff4fa3','#ff7a1a','#ffd23f'],['#0fb5a0','#2563eb','#a3e635'],['#7c3aed','#db2777','#22d3ee']];let n=0;
const paint=document.body.appendChild(document.createElement('button'));paint.id='paint';paint.textContent='🪄';paint.setAttribute('aria-label','Сменить цвета');
paint.onclick=()=>{const p=pal[++n%pal.length];['violet','blue','green'].forEach((k,i)=>root.setProperty('--'+k,p[i]));bg.style.filter=`hue-rotate(${n*90}deg)`};
document.addEventListener('click',e=>{if(e.target.closest('button,.dock a')||[...bg.querySelectorAll('.toy,.ball')].some(t=>{const r=t.getBoundingClientRect();return e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom}))burst(e.clientX,e.clientY)});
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
