// Shared optical rendering budget: reserve the live renderer for visible foreground surfaces.
// Every eligible host remains interactive and keeps its accessible material fallback.
const entries=new Map()
let observer=null, frame=0, touch=null
const MAX_VISIBLE=12
function schedule(){if(!frame)frame=requestAnimationFrame(rebalance)}
function rebalance(){
 frame=0
 const overlays=[...document.querySelectorAll('.rep-modal-backdrop,.prism-menu-overlay')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden')
 const overlay=overlays.at(-1)
 const eligible=[]
 for(const [el,e] of entries){
  if(!el.isConnected||!e.visible||(overlay&&!overlay.contains(el)))continue
  const r=el.getBoundingClientRect()
  const area=Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0))*Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))
  if(!area)continue
  const selected=el.getAttribute('aria-pressed')==='true'||el.getAttribute('aria-checked')==='true'
  const score=(touch&&el.contains(touch)?1000:0)+(el===document.activeElement?100:0)+(selected?60:0)+(e.interactive?10:20)+Math.min(25,area/4000)+(e.active?5:0)
  eligible.push({el,e,score})
 }
 eligible.sort((a,b)=>b.score-a.score)
 const active=new Set(eligible.slice(0,MAX_VISIBLE).map(x=>x.el))
 for(const [el,e] of entries){const next=active.has(el);if(next!==e.active){e.active=next;e.set(next)}}
}
function interact(e){if(e.target instanceof Element){touch=e.target;schedule()}}
function focus(e){if(e.target instanceof Element){touch=e.target;schedule()}}
export function registerOpticalHost(el,interactive,set){
 if(!observer&&'IntersectionObserver' in window)observer=new IntersectionObserver(changes=>{for(const change of changes){const e=entries.get(change.target);if(e)e.visible=change.isIntersecting}schedule()},{threshold:0,rootMargin:'0px'})
 if(!entries.size){window.addEventListener('pointerdown',interact,{capture:true,passive:true});window.addEventListener('focusin',focus);window.addEventListener('resize',schedule,{passive:true})}
 entries.set(el,{visible:!observer,active:false,interactive,set})
 observer?.observe(el);schedule()
 return()=>{observer?.unobserve(el);entries.delete(el);if(touch&&el.contains(touch))touch=null;if(!entries.size){observer?.disconnect();observer=null;window.removeEventListener('pointerdown',interact,true);window.removeEventListener('focusin',focus);window.removeEventListener('resize',schedule);if(frame)cancelAnimationFrame(frame);frame=0}else schedule()}
}
