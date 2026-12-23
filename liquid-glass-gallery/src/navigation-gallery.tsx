import {useState} from 'react'
import { prismOptics } from './prism-optics'
import {Home,Dumbbell,Footprints,Utensils,TrendingUp} from 'lucide-react'
import {GlassTabBar,GlassTabBarPanel} from '@/components/liquid-glass/glass-tab-bar'
const items=[
 {value:'home',label:'Home',icon:<Home strokeWidth={1.8}/>},
 {value:'workout',label:'Train',icon:<Dumbbell strokeWidth={1.8}/>},
 {value:'run',label:'Run',icon:<Footprints strokeWidth={1.8}/>},
 {value:'fuel',label:'Fuel',icon:<Utensils strokeWidth={1.8}/>},
 {value:'progress',label:'Progress',icon:<TrendingUp strokeWidth={1.8}/>}
] as const
export function NavigationGallery(){
 const [value,setValue]=useState<string>('home')
 return <section className="mt-5 pb-24"><h2 className="font-medium text-lg">Floating navigation</h2><p className="text-sm opacity-70 mt-2">Press or drag the original glass lens. The selected label opens beneath its icon.</p>
 <GlassTabBar items={items} value={value} onValueChange={setValue} aria-label="REP CULTURE navigation" surface="liquid" tint={0.22} blur={0} optics={prismOptics} className="rep-expanding-nav" style={{width:'min(100%, 446px)'}}>
 {items.map(item=><GlassTabBarPanel key={item.value} value={item.value}><div className="sample rep-nav-backdrop mt-4 min-h-40 p-5 pb-16"><p className="text-xs opacity-70">Selected section</p><h3 className="text-2xl font-semibold mt-2" data-testid="nav-panel">{item.label}</h3><svg aria-hidden="true" viewBox="0 0 340 60" className="w-full mt-4 opacity-55" fill="none"><path d="M0 15H340M0 35H340M0 55H340" stroke="currentColor" strokeOpacity=".2"/><path d="M0 50L32 38L62 43L90 14L120 31L150 20L178 35L210 10L240 26L270 12L300 23L340 4" stroke="currentColor" strokeWidth="2"/></svg></div></GlassTabBarPanel>)}
 </GlassTabBar></section>
}
