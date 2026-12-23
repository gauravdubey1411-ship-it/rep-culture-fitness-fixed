import {useEffect,useState,useRef} from 'react'
import {getGlassEngine} from '@/components/liquid-glass/engine'
export function usePrismEnvironment(){
 const [tilt,setTilt]=useState(false)
 const [haptics,setHaptics]=useState(false)
 const [status,setStatus]=useState('Off')
 const last=useRef(0)
 const enableTilt=async()=>{
  if(tilt){setTilt(false);setStatus('Off');return}
  if(typeof DeviceOrientationEvent==='undefined'){setStatus('Unavailable');return}
  try{
   const request=(DeviceOrientationEvent as unknown as {requestPermission?:()=>Promise<string>}).requestPermission
   if(request&&await request.call(DeviceOrientationEvent)!=='granted'){setStatus('Permission denied');return}
   setTilt(true);setStatus('Waiting for sensor')
  }catch{setStatus('Permission unavailable')}
 }
 useEffect(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const emit=(x:number,y:number)=>{
   if(reduced.matches||document.hidden)return
   // Forward coordinates only to the upstream renderer's pointer-light listener.
   window.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:x,clientY:y,bubbles:false}))
  }
  let lastTouch=0
  const touch=(e:PointerEvent)=>{
   if(e.pointerType==='mouse'||performance.now()-lastTouch<32)return
   lastTouch=performance.now();emit(e.clientX,e.clientY)
  }
  window.addEventListener('pointerdown',touch,{passive:true})
  window.addEventListener('pointermove',touch,{passive:true})
  let seen=false,prevX=0,prevY=0,initialized=false
  const orient=(e:DeviceOrientationEvent)=>{
   if(!tilt||e.beta===null||e.gamma===null||performance.now()-last.current<80||performance.now()-lastTouch<1000)return
   last.current=performance.now()
   const x=innerWidth*(0.5+Math.max(-0.45,Math.min(.45,e.gamma/90)))
   const y=innerHeight*(0.5+Math.max(-0.45,Math.min(.45,(e.beta-35)/120)))
   if(!initialized){prevX=x;prevY=y;initialized=true}
   if(Math.abs(x-prevX)+Math.abs(y-prevY)<2&&seen)return
   prevX+=(x-prevX)*.25;prevY+=(y-prevY)*.25;emit(prevX,prevY)
   if(!seen){seen=true;setStatus('Sensor active')}
  }
  if(tilt)window.addEventListener('deviceorientation',orient,{passive:true})
  return()=>{window.removeEventListener('pointerdown',touch);window.removeEventListener('pointermove',touch);window.removeEventListener('deviceorientation',orient)}
 },[tilt])
 useEffect(()=>{
  if(!haptics)return
  let lastPulse=0
  const pulse=(e:MouseEvent)=>{
   if(!e.isTrusted||document.hidden||!(e.target instanceof Element)||!e.target.closest('button,[role=button],[role=tab],[role=switch],[role=checkbox],[role=menuitem]'))return
   if(e.target.closest(':disabled,[aria-disabled=true]')||performance.now()-lastPulse<65)return
   lastPulse=performance.now()
   // Browser fallback only. Production Android must use native Capacitor Haptics.
   if(typeof navigator.vibrate==='function')navigator.vibrate(8)
  }
  document.addEventListener('click',pulse,{capture:true,passive:true})
  return()=>document.removeEventListener('click',pulse,true)
 },[haptics])
 return {tilt,status,enableTilt,haptics,setHaptics}
}
