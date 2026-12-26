(()=>{
const box=document.querySelector('.orbit');if(!box)return;
const sats=[...box.querySelectorAll('a')],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let a=1.57,v=0,drag=false,hold=false,x0=0,moved=0;
box.addEventListener('pointerdown',e=>{drag=true;x0=e.clientX;moved=0});
addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-x0;x0=e.clientX;moved+=Math.abs(d);v=d*.008;a+=v});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>drag=false));
box.addEventListener('click',e=>{if(moved>8&&e.target.closest('a'))e.preventDefault()});
sats.forEach(s=>{s.draggable=false;['pointerenter','focus'].forEach(n=>s.addEventListener(n,()=>hold=true));['pointerleave','blur'].forEach(n=>s.addEventListener(n,()=>hold=false))});
box.querySelector('button').onclick=()=>v=.25;
(function spin(){
  if(!drag){a+=v+(calm||hold?0:.006);v*=.95}
  const w=box.clientWidth;
  sats.forEach((s,i)=>{const t=a+i*2*Math.PI/sats.length,z=Math.sin(t);
    s.style.transform=`translate(-50%,-50%) translate(${Math.cos(t)*w*.38}px,${z*w*.33}px) scale(${.92+z*.18})`;
    s.style.zIndex=z>0?3:1});
  requestAnimationFrame(spin);
})();
})();
