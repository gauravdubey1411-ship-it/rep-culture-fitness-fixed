import {useState,useRef} from 'react'
import {GlassLayer,followGlass} from '@/components/liquid-glass/glass-layer'
import {GlassButton} from '@/components/liquid-glass/glass-button'
import {GlassActionButton} from '@/components/liquid-glass/glass-action-button'
import {GlassAccordion,GlassAccordionList,GlassAccordionItem,GlassAccordionTrigger,GlassAccordionContent} from '@/components/liquid-glass/glass-accordion'
import {ArrowRight,Play,Pause,Plus,Minus} from 'lucide-react'
import {panelPrismOptics} from './prism-optics'
import {usePrismEnvironment} from './prism-environment'
import {NavigationGallery} from './navigation-gallery'
const palette=['#606068','#9b9ba4','#d0d0d8','#f4f3f6']
export function PrismExperience({environment}:{environment:ReturnType<typeof usePrismEnvironment>}){
 const [active,setActive]=useState(false)
 const [saved,setSaved]=useState(false)
 const [count,setCount]=useState(0)
 const [water,setWater]=useState(500)
 const [joined,setJoined]=useState(false)
 const stage=useRef<HTMLDivElement>(null)
 const {tilt,status,enableTilt,haptics,setHaptics}=environment
 return <div className="prism-experience">
 <header className="mt-8 mb-5"><p className="text-xs tracking-[.22em] opacity-70">REP PRISM / MATERIAL STUDY</p><h2 className="text-4xl font-semibold mt-2 tracking-tight">Made of light.</h2><p className="text-sm mt-3 opacity-75">Live optics, connected motion and tactile feedback. Sample fitness data only.</p></header>
 <div className="prism-stage relative isolate rounded-[32px] px-5 py-7">
  <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[32px] -z-10 pointer-events-none">
  <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" className="w-full h-full opacity-45"><g stroke="currentColor" fill="none">{Array.from({length:24},(_,i)=><path key={i} d={'M -100 '+(i*27)+' Q 200 '+(i*27-160)+' 500 '+(i*27+85)} strokeWidth={i%4===0?2:0.65}/>)}</g></svg>
  </div>
  <div data-glass-host="" className="relative rounded-[28px] p-5 bg-white/10 dark:bg-black/10">
   <GlassLayer surface="liquid" material="clear" tint={.16} blur={0} live swell={false} optics={panelPrismOptics}/>
   <p className="text-xs uppercase tracking-widest">Today's training</p><p className="text-5xl font-semibold tabular-nums mt-3">{count}<span className="text-lg"> sets</span></p>
   <div className="flex gap-2 mt-5"><GlassButton size="lg" material="clear" tint={.19} icon={active?<Pause/>:<Play/>} iconPosition="start" onClick={()=>setActive(v=>!v)}>{active?'Pause':'Start'}</GlassButton><GlassButton size="lg" tint={.19} onClick={()=>setCount(v=>v+1)}>Log set</GlassButton></div>
  </div>
  <p className="text-xs mt-8 mb-3 uppercase tracking-widest">Surface tension</p>
  <div ref={stage} className="flex items-center justify-center gap-2">
   <GlassButton size="lg" tint={.18} aria-label="Remove water" onClick={()=>setWater(v=>Math.max(0,v-250))}><Minus/></GlassButton>
   <div data-glass-host="" className="relative rounded-full p-4 text-center tabular-nums bg-white/10 dark:bg-black/10" style={{marginInline:joined?-7:8,transition:'margin 380ms cubic-bezier(.2,.8,.2,1)'}}>
    <GlassLayer surface="liquid" material="clear" tint={.18} blur={0} live optics={panelPrismOptics}/>{water} ml
   </div>
   <GlassButton size="lg" tint={.18} aria-label="Add water" onClick={()=>setWater(v=>v+250)}><Plus/></GlassButton>
  </div>
  <div className="flex justify-center mt-4"><GlassButton size="sm" onClick={()=>{setJoined(v=>!v);if(stage.current)followGlass(stage.current)}}>{joined?'Separate surfaces':'Bring surfaces together'}</GlassButton></div>
  <p className="text-xs mt-8 mb-3 uppercase tracking-widest">Expanding material</p>
  <GlassAccordion tint={.23} blur={0} optics={panelPrismOptics} className="min-h-48 relative"><GlassAccordionList aria-label="Training overview"><GlassAccordionItem value="session"><GlassAccordionTrigger>Session details</GlassAccordionTrigger><GlassAccordionContent><p>{count} logged sets · {water} ml water. {active?'Session running':'Session paused'}.</p></GlassAccordionContent></GlassAccordionItem></GlassAccordionList></GlassAccordion>
  <div className="mt-6"><GlassActionButton tint={.23} resetKey={saved} icon={<ArrowRight/>} pendingLabel="Saving…" successLabel="Saved" onAction={()=>new Promise<void>(r=>setTimeout(r,900))} sweep={{from:'center',colors:palette,change:()=>setSaved(true)}}>Save session</GlassActionButton><p className="mt-3 text-sm" data-testid="experience-state">{saved?'Sample session saved':'Sample session not saved'}</p></div>
 </div>
 <NavigationGallery/>
 <div className="sample mt-6 p-5"><h3 className="font-medium">Material settings</h3><p className="text-sm opacity-70 my-3">Motion lighting is optional and respects reduced motion. Browser vibration is not native Android haptics.</p><div className="flex flex-wrap gap-2"><GlassButton onClick={enableTilt}>{tilt?'Disable tilt lighting':'Enable tilt lighting'}</GlassButton><GlassButton onClick={()=>setHaptics(v=>!v)}>{haptics?'Vibration off':'Vibration on'}</GlassButton></div><p className="text-xs mt-3" role="status">Tilt: {status}</p></div>
 </div>
}
