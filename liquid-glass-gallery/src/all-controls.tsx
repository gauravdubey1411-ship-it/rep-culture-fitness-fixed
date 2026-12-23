import {useState,useId,type ReactNode} from 'react'
import { prismOptics, panelPrismOptics } from './prism-optics'
import {Minus,Plus,ChevronDown,Ellipsis,Info,ArrowRight} from 'lucide-react'
import {GlassButton} from '@/components/liquid-glass/glass-button'
import {GlassActionButton} from '@/components/liquid-glass/glass-action-button'
import {GlassTabs} from '@/components/liquid-glass/glass-tabs'
import {GlassBadge} from '@/components/liquid-glass/glass-badge'
import {GlassSlideToConfirm} from '@/components/liquid-glass/glass-slide-to-confirm'
import {RangeSlider} from '@/components/liquid-glass/controls/RangeSlider'
import {Switch} from '@/prism-variants/Switch'
import {Checkbox} from '@/prism-variants/Checkbox'
import {GlassSelect} from '@/prism-variants/glass-select'
import {GlassButtonGroup,GlassButtonGroupItem} from '@/components/liquid-glass/glass-button-group'
import {GlassDropdownMenu,GlassDropdownMenuTrigger,GlassDropdownMenuContent,GlassDropdownMenuItem} from '@/prism-variants/glass-dropdown-menu'
import {GlassPopover,GlassPopoverTrigger,GlassPopoverContent,GlassPopoverTitle,GlassPopoverDescription,GlassPopoverClose} from '@/prism-variants/glass-popover'
import {GlassMenu,GlassMenuTrigger,GlassMenuContent,GlassMenuItem} from '@/prism-variants/glass-menu'
import {GlassInput} from '@/components/liquid-glass/glass-input'
import {GlassAccordion,GlassAccordionList,GlassAccordionItem,GlassAccordionTrigger,GlassAccordionContent,GlassAccordionClose} from '@/components/liquid-glass/glass-accordion'
import {createToaster,GlassToaster} from '@/components/liquid-glass/glass-toast'
import {GlassDateReel} from '@/prism-variants/glass-date-reel'
function Sample({id,title,children}:{id:string,title:string,children:ReactNode}){
 return <section data-testid={id} className="sample prism-sample relative isolate mt-5 p-5"><div aria-hidden="true" className="prism-grid absolute inset-0 -z-10 overflow-hidden rounded-3xl pointer-events-none">{Array.from({length:11},(_,i)=><span key={i} className="absolute inset-y-0 w-px bg-current opacity-[.10]" style={{left:(i+1)*8.33+"%"}}/>)}{Array.from({length:7},(_,i)=><span key={i} className="absolute inset-x-0 h-px bg-current opacity-[.09]" style={{top:(i+1)*12.5+"%"}}/>)}</div><h2 className="text-lg font-semibold mb-5">{title}</h2>{children}</section>
}
export function AllControls({dark}:{dark:boolean}){
 const [mode,setMode]=useState('run')
 const [finished,setFinished]=useState(false)
 const [target,setTarget]=useState(60)
 const [enabled,setEnabled]=useState(true)
 const [checked,setChecked]=useState(false)
 const [split,setSplit]=useState<string|null>('ppl')
 const [water,setWater]=useState(500)
 const [chosen,setChosen]=useState('No action selected')
 const [name,setName]=useState('')
 const [date,setDate]=useState<string|null>('2000-01-01')
 const [toast]=useState(()=>createToaster())
 const [swept,setSwept]=useState(false)
 const dateLabel=useId()
 const accent=dark?'#e5e5e5':'#52525b'
 return <div>
 <p className="text-sm opacity-70 mt-4">Original controls · all sample data is local to this gallery.</p>
 <Sample id="tabs-demo" title="03 / Activity modes"><GlassTabs aria-label="Activity mode" value={mode} onValueChange={setMode} size="md" options={[{value:'run',label:'Run'},{value:'walk',label:'Walk'},{value:'cycle',label:'Cycle'}]}/><p className="mt-3 text-sm" data-testid="mode-value">{mode}</p></Sample>
 <Sample id="badge-demo" title="05 / Personal record"><div className="relative rounded-2xl border border-current/15 p-4"><p className="text-3xl font-semibold">5.2 km</p><p className="text-sm opacity-70">Sample personal best</p><GlassBadge tint={0.32} className="absolute -top-2 -right-1 bg-neutral-600 text-white">Personal record</GlassBadge></div></Sample>
 <Sample id="slide-demo" title="06 / Finish workout"><GlassSlideToConfirm size="md" fill={false} mirror successLabel="Finished" resetAfter={2500} onConfirm={()=>setFinished(true)}>Slide to finish</GlassSlideToConfirm><p className="mt-3 text-sm" data-testid="finish-value">{finished?'Workout finished':'Session active'}</p></Sample>
 <Sample id="slider-demo" title="07 / Daily target"><RangeSlider restFrost={0} refraction={49.95} dispersion={0.12} rimIntensity={0.66} label="Training minutes" value={target} onChange={setTarget} color={accent}/><p className="mt-3 text-sm" data-testid="target-value">{target} min</p></Sample>
 <Sample id="switch-demo" title="08 / Settings"><Switch refraction={35.1} label="Workout reminders" checked={enabled} onChange={setEnabled} color={accent}/><p className="mt-2 text-sm" data-testid="switch-value">{enabled?'On':'Off'}</p></Sample>
 <Sample id="checkbox-demo" title="09 / Set completion"><Checkbox label="Set 1 completed" checked={checked} onChange={setChecked} color={accent}/><p className="mt-2 text-sm" data-testid="checkbox-value">{checked?'Completed':'Pending'}</p></Sample>
 <Sample id="select-demo" title="10 / Training split"><GlassSelect label="Choose a split" value={split} onValueChange={setSplit} options={[{value:'ppl',label:'Push Pull Legs'},{value:'upper',label:'Upper / Lower'},{value:'full',label:'Full body'}]}/><p className="mt-3 text-sm" data-testid="split-value">{split}</p></Sample>
 <Sample id="group-demo" title="11 / Hydration"><GlassButtonGroup surface="liquid" tint={0.25} aria-label="Hydration controls"><GlassButtonGroupItem aria-label="Remove water" onClick={()=>setWater(v=>Math.max(0,v-250))}><Minus/></GlassButtonGroupItem><GlassButtonGroupItem aria-label="Add water" onClick={()=>setWater(v=>v+250)}><Plus/></GlassButtonGroupItem></GlassButtonGroup><p className="mt-3 text-sm" data-testid="water-value">{water} ml</p></Sample>
 <Sample id="dropdown-demo" title="12 / Exercise options"><GlassDropdownMenu over="center"><GlassDropdownMenuTrigger>Exercise options <ChevronDown/></GlassDropdownMenuTrigger><GlassDropdownMenuContent><GlassDropdownMenuItem onClick={()=>setChosen('Edit exercise')}>Edit exercise</GlassDropdownMenuItem><GlassDropdownMenuItem onClick={()=>setChosen('Duplicate exercise')}>Duplicate exercise</GlassDropdownMenuItem></GlassDropdownMenuContent></GlassDropdownMenu><p data-testid="menu-value" className="mt-3 text-sm">{chosen}</p></Sample>
 <Sample id="popover-demo" title="13 / Metric details"><GlassPopover><GlassPopoverTrigger><Info/> Readiness details</GlassPopoverTrigger><GlassPopoverContent><GlassPopoverTitle>Readiness</GlassPopoverTitle><GlassPopoverDescription>Sample recovery information based on rest and training load.</GlassPopoverDescription><GlassPopoverClose>Close details</GlassPopoverClose></GlassPopoverContent></GlassPopover></Sample>
 <Sample id="menu-demo" title="14 / More actions"><GlassMenu><GlassMenuTrigger aria-label="More actions"><Ellipsis/></GlassMenuTrigger><GlassMenuContent align="center"><GlassMenuItem onClick={()=>setChosen('History')}>History</GlassMenuItem><GlassMenuItem onClick={()=>setChosen('Settings')}>Settings</GlassMenuItem></GlassMenuContent></GlassMenu></Sample>
 <Sample id="input-demo" title="15 / Workout entry"><GlassInput surface="liquid" tint={0.24} blur={0} optics={panelPrismOptics} aria-label="Workout name" placeholder="Workout name" value={name} onValueChange={setName} className="w-full"/><p className="mt-3 text-sm" data-testid="input-value">{name||'No name entered'}</p></Sample>
 <Sample id="accordion-demo" title="16 / Workout history"><GlassAccordion tint={0.23} blur={0} optics={panelPrismOptics} className="relative flex min-h-64 items-center"><GlassAccordionList aria-label="Workout history"><GlassAccordionItem value="chest"><GlassAccordionTrigger>Chest and back</GlassAccordionTrigger><GlassAccordionContent><p>Bench press · 3 sets. Lat pulldown · 3 sets.</p></GlassAccordionContent></GlassAccordionItem><GlassAccordionItem value="legs"><GlassAccordionTrigger>Leg day</GlassAccordionTrigger><GlassAccordionContent><p>Squat · 3 sets. Leg curl · 3 sets.</p></GlassAccordionContent></GlassAccordionItem></GlassAccordionList><GlassAccordionClose aria-label="Close history" className="absolute end-0 top-0"/></GlassAccordion></Sample>
 <Sample id="toast-demo" title="17 / Notifications"><GlassButton onClick={()=>toast('Workout saved',{description:'Sample session recorded'})}>Show notification</GlassButton><GlassToaster tint={0.28} blur={0} optics={panelPrismOptics} toaster={toast} title="Notifications"/></Sample>
 <Sample id="date-demo" title="18 / Date of birth"><p id={dateLabel} className="text-sm mb-3">Choose date</p><div className="max-w-full overflow-x-auto"><GlassDateReel mode="date" aria-labelledby={dateLabel} defaultValue="2000-01-01" onValueChange={setDate}/></div><p className="mt-3 text-sm tabular-nums" data-testid="date-value">{date}</p></Sample>
 <Sample id="sweep-demo" title="19 / Sweep transition"><p className="mb-4 text-lg" data-testid="sweep-value">{swept?'Session ready':'Prepare session'}</p><GlassActionButton material="clear" icon={<ArrowRight/>} pendingLabel="Preparing…" successLabel="Ready" onAction={()=>new Promise<void>(resolve=>setTimeout(resolve,900))} sweep={{from:'center',colors:['#62626b','#9999a2','#d5d5dc','#f4f3f6'],change:()=>setSwept(true)}}>Prepare</GlassActionButton></Sample>
 </div>
}
