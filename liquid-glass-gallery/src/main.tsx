import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Play, Pause, Square } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button'
import { GlassSurfaceProvider } from '@/components/liquid-glass/glass-surface'
import { NavigationGallery } from './navigation-gallery'
import {AllControls} from './all-controls'
import {PrismExperience} from './prism-experience'
import {usePrismEnvironment} from './prism-environment'
import './index.css'
const wait = (ms:number) => new Promise<void>(resolve=>setTimeout(resolve,ms))
function Gallery(){
 const [dark,setDark]=useState(new URLSearchParams(location.search).get('theme')==='dark')
 const environment=usePrismEnvironment()
 const [run,setRun]=useState(0)
 const [playing,setPlaying]=useState(false)
 document.documentElement.classList.toggle('dark',dark)
 return <GlassSurfaceProvider surface="liquid"><main className="gallery">
 <header className="flex items-center justify-between gap-4"><div><p className="text-xs tracking-[.2em]">REP CULTURE</p><h1 className="text-2xl font-semibold">Liquid Glass</h1></div><GlassButton size="lg" material="clear" onClick={()=>setDark(v=>!v)}>{dark?'Light':'Dark'}</GlassButton></header>
 <nav className="flex flex-wrap gap-4 mt-5 text-sm underline underline-offset-4"><a href={'./?view=experience&theme='+(dark?'dark':'light')}>REP PRISM</a><a href={'./?theme='+(dark?'dark':'light')}>Core + navigation</a><a href={'./?view=all&theme='+(dark?'dark':'light')}>All remaining controls</a></nav>
 {new URLSearchParams(location.search).get('view')==='experience'?<PrismExperience environment={environment}/>:new URLSearchParams(location.search).get('view')==='all'?<AllControls dark={dark}/>:<><p className="text-sm opacity-70 mt-4">Original library compatibility gallery · no live deployment</p>
 <section className="sample mt-8 p-5"><h2 className="font-medium text-lg">Training controls</h2><p className="text-sm opacity-70 mt-2">Clear glass · transport and primary action</p>
 <div className="flex gap-3 items-center flex-wrap mt-8"><GlassButton size="lg" material="clear" aria-label={playing?'Pause':'Play'} className="w-12 !px-0" onClick={()=>setPlaying(v=>!v)}>{playing?<Pause/>:<Play/>}</GlassButton><GlassButton size="lg" material="clear" aria-label="Stop" className="w-12 !px-0" onClick={()=>setPlaying(false)}><Square/></GlassButton><GlassButton size="lg" material="clear" onClick={()=>setPlaying(true)}>Start workout</GlassButton></div>
 <p className="mt-5 text-sm" role="status">{playing?'Playing':'Ready'}</p></section>
 <section className="sample mt-5 p-5"><h2 className="font-medium text-lg">Action button</h2><p className="text-sm opacity-70 mt-2">Preview only — simulated async operation</p><div className="flex justify-center mt-8"><GlassActionButton size="lg" material="clear" resetKey={run} pendingLabel="Deploying…" successLabel="Deployed" errorLabel="Retry" onAction={()=>wait(4500)}>Deploy</GlassActionButton></div><div className="mt-6 flex justify-center"><GlassButton size="md" onClick={()=>setRun(v=>v+1)}>Start over</GlassButton></div></section>
 <NavigationGallery/></>}<p className="mt-6 text-xs opacity-60">Development gallery. No workout, account, GPS or release data is changed.</p></main></GlassSurfaceProvider>
}
createRoot(document.getElementById('root')!).render(<Gallery/>)
