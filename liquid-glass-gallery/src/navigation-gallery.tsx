import {useState} from 'react'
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
 <GlassTabBar items={items} value={value} onValueChange={setValue} aria-label="REP CULTURE navigation" surface="liquid" className="rep-expanding-nav" style={{width:'min(100%, 446px)'}}>
 {items.map(item=><GlassTabBarPanel key={item.value} value={item.value}><div className="sample mt-4 min-h-28 p-5"><p className="text-xs opacity-70">Selected section</p><h3 className="text-2xl font-semibold mt-2" data-testid="nav-panel">{item.label}</h3></div></GlassTabBarPanel>)}
 </GlassTabBar></section>
}
