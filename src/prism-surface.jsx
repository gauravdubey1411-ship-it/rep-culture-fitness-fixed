import React,{useEffect,useRef,useState} from 'react';
import {GlassLayer} from '@/components/liquid-glass/glass-layer';
import {panelPrismOptics,prismOptics,pressedPrismOptics} from './prism-optics';
import {registerOpticalHost} from './prism-budget.js';
import {opticalHostKind} from './prism-policy.js';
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
  {visible&&<GlassLayer surface="liquid" material="clear" tint={interactive?.18:.20} blur={0} swell={interactive} pull={false} live={false} optics={interactive?(pressed?pressedPrismOptics:prismOptics):panelPrismOptics}/>}
  {children}
 </Tag>
}
export function PrismSurface({as:Tag,className='',children,...props}){
 const c=typeof className==='string'?className:'';
 const kind=opticalHostKind(Tag,c,props);
 const interactive=kind==='control';
 if(!kind)return <Tag {...props} className={className}>{children}</Tag>;
 return <OpticalHost as={Tag} className={className} interactive={interactive} {...props}>{children}</OpticalHost>
}
