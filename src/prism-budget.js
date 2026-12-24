// Shared optical rendering budget: reserve the live renderer for visible foreground surfaces.
// Every eligible host remains interactive and keeps its accessible material fallback.
const entries=new Map()
let observer=null, resizeObserver=null, frame=0, touch=null
const MAX_VISIBLE=12
const MAX_PIXEL_AREA=1200000
function schedule(){if(!frame)frame=requestAnimationFrame(rebalance)}
function rebalance(){
 frame=0
 const overlays=[...document.querySelectorAll('.rep-modal-backdrop,.prism-menu-overlay')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden')
 const overlay=overlays.at(-1)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.prismMotion==='reduced';
 const limit=reduced?4:MAX_VISIBLE;
 let pixels=0;const dpr=Math.min(devicePixelRatio||1,2)
 const eligible=[]
 for(const [el,e] of entries){
  if(!el.isConnected||!e.visible||(overlay&&!overlay.contains(el)))continue
  const r=el.getBoundingClientRect()
  // A long scroll container must never allocate a full-height optical texture.
  if(r.height>Math.min(innerHeight*1.1,720)||r.width>innerWidth*1.05||r.width*r.height*dpr*dpr>MAX_PIXEL_AREA)continue;
  const area=Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0))*Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))
  if(!area)continue
  const selected=el.getAttribute('aria-pressed')==='true'||el.getAttribute('aria-checked')==='true'
  const score=(touch&&el.contains(touch)?1000:0)+(el===document.activeElement?100:0)+(selected?60:0)+(e.interactive?10:20)+Math.min(25,area/4000)+(e.active?5:0)
  eligible.push({el,e,score,cost:(r.width+80)*(r.height+80)*dpr*dpr})
 }
 eligible.sort((a,b)=>b.score-a.score)
 const active=new Set();for(const x of eligible){if(active.size>=limit)break;if(pixels+x.cost>MAX_PIXEL_AREA&&active.size)continue;active.add(x.el);pixels+=x.cost}
 for(const [el,e] of entries){const next=active.has(el);if(next!==e.active){e.active=next;e.set(next)}}
}
function interact(e){if(e.target instanceof Element){touch=e.target;schedule()}}
function focus(e){if(e.target instanceof Element){touch=e.target;schedule()}}
export function registerOpticalHost(el,interactive,set){
 if(!observer&&'IntersectionObserver' in window)observer=new IntersectionObserver(changes=>{for(const change of changes){const e=entries.get(change.target);if(e)e.visible=change.isIntersecting}schedule()},{threshold:0,rootMargin:'0px'})
 if(!resizeObserver&&'ResizeObserver' in window)resizeObserver=new ResizeObserver(schedule);
 if(!entries.size){window.addEventListener('pointerdown',interact,{capture:true,passive:true});window.addEventListener('focusin',focus);window.addEventListener('resize',schedule,{passive:true});window.addEventListener('scroll',schedule,{capture:true,passive:true})}
 entries.set(el,{visible:!observer,active:false,interactive,set})
 observer?.observe(el);resizeObserver?.observe(el);schedule()
 return()=>{observer?.unobserve(el);resizeObserver?.unobserve(el);entries.delete(el);if(touch&&el.contains(touch))touch=null;if(!entries.size){observer?.disconnect();observer=null;resizeObserver?.disconnect();resizeObserver=null;window.removeEventListener('pointerdown',interact,true);window.removeEventListener('focusin',focus);window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule,true);if(frame)cancelAnimationFrame(frame);frame=0}else schedule()}
}
