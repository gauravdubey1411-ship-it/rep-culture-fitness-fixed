// Bound renderer work on mobile. Keep a stable foreground selection while scrolling.
// Dedicated drawer and tab-bar are managed separately; no nested canvases inside either.
const entries=new Map()
let observer=null,resizeObserver=null,frame=0,settle=0,touch=null
let startupReady=false,startupPending=false,startupFrame=0,startupIdle=0,startupTimer=0
const MAX_VISIBLE=3
const MAX_PIXEL_AREA=800000
let startupSlots=1,rampIdle=0,rampTimer=0;
// Activate at most one extra optical host per idle/frame cycle, not a startup burst.
function rampStartup(){
 if(startupSlots>=MAX_VISIBLE||rampIdle||rampTimer||!entries.size||document.hidden)return;
 const advance=deadline=>{rampIdle=0;rampTimer=0;if(!entries.size||document.hidden)return;if(deadline&&deadline.timeRemaining()<8){rampTimer=setTimeout(()=>{rampTimer=0;rampStartup()},120);return}startupSlots++;schedule()};
 if(typeof window.requestIdleCallback==='function')rampIdle=window.requestIdleCallback(advance);
 else rampTimer=setTimeout(advance,120);
}
function schedule(){
 if(!startupReady){
  if(startupPending)return;
  startupPending=true;
  startupFrame=requestAnimationFrame(()=>{startupFrame=requestAnimationFrame(()=>{
   const activate=deadline=>{startupIdle=0;startupTimer=0;if(!entries.size){startupPending=false;return}if(deadline&&deadline.timeRemaining()<8){startupTimer=setTimeout(()=>{startupTimer=0;if(typeof window.requestIdleCallback==='function')startupIdle=window.requestIdleCallback(activate);else activate()},100);return}startupPending=false;startupReady=true;schedule()};
   if(typeof window.requestIdleCallback==='function')startupIdle=window.requestIdleCallback(activate);
   else startupTimer=setTimeout(activate,80);
  })});
  return;
 }
 if(!frame)frame=requestAnimationFrame(rebalance)
}
function scroll(){clearTimeout(settle);settle=setTimeout(schedule,120)}
function rebalance(){
 frame=0
 const overlays=[...document.querySelectorAll('.rep-modal-backdrop,.prism-menu-overlay')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden')
 const overlay=overlays.at(-1)
 const drawer=overlay?.classList.contains('prism-menu-overlay')
 const root=document.documentElement
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||root.dataset.prismMotion!=='full'||root.dataset.prismPerformance==='lite'
 const limit=reduced?1:Math.min(MAX_VISIBLE,startupSlots)
 let pixels=0;const dpr=Math.min(devicePixelRatio||1,2)
 const eligible=[]
 if(!document.hidden&&!drawer)for(const [el,e] of entries){
  if(!el.isConnected||!e.visible||(overlay&&!overlay.contains(el))||el.closest('.prism-menu,.rep-prism-dock,.rc-preflight,.reference-dial,.rep-nutrition-ring,.reference-hero-dial'))continue
  const header=el.classList.contains('prism-header')
  if(!header&&el.closest('.prism-header'))continue
  const r=el.getBoundingClientRect()
  const cost=(r.width+48)*(r.height+48)*dpr*dpr
  if(!r.width||!r.height||r.height>Math.min(innerHeight*.70,440)||r.width>innerWidth*1.05||cost>MAX_PIXEL_AREA)continue
  const area=Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0))*Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))
  if(!area)continue
  const selected=el.getAttribute('aria-pressed')==='true'||el.getAttribute('aria-checked')==='true'
  const score=(header?2000:0)+(touch&&el.contains(touch)?90:0)+(el===document.activeElement?45:0)+(selected?15:0)+(e.interactive?8:24)+Math.min(25,area/4000)+(e.active?75:0)
  eligible.push({el,e,score,cost})
 }
 eligible.sort((a,b)=>b.score-a.score)
 const active=new Set()
 for(const x of eligible){
  if(active.size>=limit)break
  if(pixels+x.cost>MAX_PIXEL_AREA)continue
  if([...active].some(el=>el.contains(x.el)||x.el.contains(el)))continue
  active.add(x.el);pixels+=x.cost
 }
 for(const [el,e] of entries){const next=active.has(el);if(next!==e.active){e.active=next;e.set(next)}}
 rampStartup()
}
function interact(e){if(e.target instanceof Element){touch=e.target;schedule()}}
export function registerOpticalHost(el,interactive,set){
 if(!observer&&'IntersectionObserver' in window)observer=new IntersectionObserver(changes=>{for(const change of changes){const e=entries.get(change.target);if(e)e.visible=change.isIntersecting}scroll()},{threshold:0,rootMargin:'0px'})
 if(!resizeObserver&&'ResizeObserver' in window)resizeObserver=new ResizeObserver(scroll)
 if(!entries.size){window.addEventListener('pointerdown',interact,{capture:true,passive:true});window.addEventListener('focusin',interact);window.addEventListener('resize',scroll,{passive:true});window.addEventListener('scroll',scroll,{capture:true,passive:true});document.addEventListener('visibilitychange',schedule)}
 entries.set(el,{visible:!observer,active:false,interactive,set})
 observer?.observe(el);resizeObserver?.observe(el);schedule()
 return()=>{observer?.unobserve(el);resizeObserver?.unobserve(el);entries.delete(el);if(touch&&el.contains(touch))touch=null;if(!entries.size){observer?.disconnect();observer=null;resizeObserver?.disconnect();resizeObserver=null;window.removeEventListener('pointerdown',interact,true);window.removeEventListener('focusin',interact);window.removeEventListener('resize',scroll);window.removeEventListener('scroll',scroll,true);document.removeEventListener('visibilitychange',schedule);clearTimeout(settle);if(frame)cancelAnimationFrame(frame);frame=0;if(rampIdle)window.cancelIdleCallback?.(rampIdle);clearTimeout(rampTimer);rampIdle=0;rampTimer=0;if(startupPending){cancelAnimationFrame(startupFrame);if(startupIdle)window.cancelIdleCallback?.(startupIdle);clearTimeout(startupTimer);startupPending=false;startupIdle=0;startupTimer=0}}else schedule()}
}
