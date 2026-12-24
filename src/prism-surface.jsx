import React,{useEffect,useRef,useState} from 'react';
import {GlassLayer} from '@/components/liquid-glass/glass-layer';
import {panelPrismOptics,prismOptics,pressedPrismOptics} from './prism-optics';
import {registerOpticalHost} from './prism-budget.js';
const panels=/(?:^|\s)(?:glass-panel(?:-strong)?|prism-header|prism-menu|run-sheet|run-card|report-card|rep-range|reference-checkin|reference-calendar(?:-card|-summary|-detail)?|reference-body-tabs|reference-water-log|reference-run-week|reference-pearl|reference-focus|rep-steps-panel|rep-topic|reference-studio-sheet|reference-water|reference-dial|rc-streak|rc-trio|fit-panel|rep-nutrition-ring|reference-hydration-history|reference-check-item|rc-result|rc-previous|pro-panel|rc-picker|rc-live-grid|rc-live-clock|rc-segs)(?:\s|$)/;
const buttons=/(?:^|\s)(?:glass-soft|glass-panel(?:-strong)?|btn-accent|prism-icon|prism-wide|reference-primary|reference-check-pill|reference-calendar-secondary|run-pill|rc-plan|gps|run-start|precision-continue|reference-calendar-date|reference-discard-run|reference-stepper|report-coach|rc-mode|reference-hero-dial|rc-more)(?:\s|$)/;
const excluded=/(?:^|\s)(?:reference-daily-hero|reference-daily-image|rc-preflight|rc-athlete|rc-photo|hd-fuel|reference-slide-start|reference-start-alternative|reference-dial|reference-hero-dial|rep-nutrition-ring|rc-trio|rc-streak|prism-menu-overlay|rep-modal-backdrop|days|reference-calendar-grid|maplibre[^\s]*)(?:\s|$)/;
function OpticalHost({as:Tag,className='',children,ref:outerRef,interactive,...props}){
 const host=useRef(null),[visible,setVisible]=useState(false),[pressed,setPressed]=useState(false);
 const assign=node=>{host.current=node;if(typeof outerRef==='function')outerRef(node);else if(outerRef)outerRef.current=node};
 useEffect(()=>{const el=host.current;if(!el)return;
  const unregister=registerOpticalHost(el,interactive,setVisible);
  if(!interactive)return unregister;
  const down=()=>setPressed(true),up=()=>setPressed(false);
  el.addEventListener('pointerdown',down,{passive:true});window.addEventListener('pointerup',up,{passive:true});window.addEventListener('pointercancel',up,{passive:true});el.addEventListener('lostpointercapture',up);
  return()=>{unregister();el.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);el.removeEventListener('lostpointercapture',up)};
 },[interactive]);
 return <Tag {...props} ref={assign} className={className} data-rep-prism={interactive?'control':'panel'} data-glass-host="">
  {visible&&<GlassLayer surface="clear" material="clear" tint={interactive?.18:.20} blur={0} swell={interactive} pull={false} live={false} optics={interactive?(pressed?pressedPrismOptics:prismOptics):panelPrismOptics}/>}
  {children}
 </Tag>
}
export function PrismSurface({as:Tag,className='',children,...props}){
 const c=typeof className==='string'?className:'';
 const interactive=Tag==='button'||Tag==='summary';
 // Explicit selection controls without a named material also get optical feedback.
 const eligible=props['data-prism-static']===undefined&&!excluded.test(c)&&(interactive?(buttons.test(c)||props['aria-pressed']!==undefined||props.role==='switch'||Tag==='summary'):panels.test(c));
 if(!eligible||props.dangerouslySetInnerHTML)return <Tag {...props} className={className}>{children}</Tag>;
 return <OpticalHost as={Tag} className={className} interactive={interactive} {...props}>{children}</OpticalHost>
}
