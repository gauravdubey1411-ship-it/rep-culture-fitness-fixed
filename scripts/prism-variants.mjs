// Generate app-owned material variants; leave components/liquid-glass verbatim.
// Derived from MIT Liquid Glass UI sources installed by shadcn.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const source=new URL('../src/components/liquid-glass/',import.meta.url)
const dest=new URL('../src/prism-variants/',import.meta.url)
await mkdir(dest,{recursive:true})
const names=['glass-popup','glass-select','glass-dropdown-menu','glass-popover','glass-menu']
const replace=(s,from,to)=>{
 if(!s.includes(from))throw new Error('Upstream material expression changed: '+from)
 return s.replace(from,to)
}
for(const name of names){
 let s=await readFile(new URL(name+'.tsx',source),'utf8')
 // References to other generated popup variants remain local; shared engine references remain upstream.
 s=s.replace(/(from\s+|import\s*\()(['"])\.\/([^'"]+)\2/g,(whole,prefix,q,path)=>prefix+q+(names.includes(path)?'./':'../components/liquid-glass/')+path+q)
 if(name==='glass-popup'){
  s=replace(s,'const TINT = 0.6','const TINT = 0.24')
  // The registry moved dark tint to its own theme settings. Support both
  // material layouts explicitly; keep a hard failure for unknown layouts.
  const legacyCard='tint: 0.6, darkTint: 0.6, dark: [0, 0, 0] as Rgb, blur: 10.25, frostMix: 0.89, frostEdge: 1.15, saturation: 1.5, bendCurve: 12, bendDepth: 0.7'
  const currentCard='tint: 0.6, blur: 10.25, frostMix: 0.89, frostEdge: 1.15, saturation: 1.5, bendCurve: 12, bendDepth: 0.7'
  if(s.includes(legacyCard)){
   s=replace(s,legacyCard,'tint: 0.28, darkTint: 0.22, dark: [0, 0, 0] as Rgb, blur: 0, frostMix: 0, frostEdge: 1, saturation: 1, bendCurve: 1.6, bendDepth: 1.15')
  }else{
   s=replace(s,currentCard,'tint: 0.28, blur: 0, frostMix: 0, frostEdge: 1, saturation: 1, bendCurve: 1.6, bendDepth: 1.15')
   // The current registry exposes dark tone separately rather than on CARD.
   s=replace(s,'dark: { tintColor: dark.color, tint: dark.tint, borderAlpha: 0 }','dark: { tintColor: dark.color, tint: 0.22, borderAlpha: 0 }')
  }
  s=replace(s,'dispersion: lerp(0.12, 0, card)','dispersion: 0.12')
  s=replace(s,'refract: 44,','refract: 59.4,')
  s=replace(s,'strength: 1 - card,','strength: 1 - 0.15 * card,')
  s=replace(s,'fresnel: 1 - card','fresnel: 1.2 - 0.15 * card')
  s=replace(s,'frame: s.blob || card > 0 ? frameOf(!lightTone, card) : undefined,','frame: undefined,')
  s=replace(s,'frame: true,\n    borderAlpha: 0,','frame: false,\n    light: 1, rim: 1.2, reflection: 1.25, fresnel: 1.2, refraction: 1.35, dispersion: 0.12,\n    borderAlpha: 0,')
 }
 await writeFile(new URL(name+'.tsx',dest),s)
}

// The control engine is shared and unmodified. Adjust only application-owned control call sites.
for(const name of ['Switch','Checkbox']){
 let s=await readFile(new URL('controls/'+name+'.tsx',source),'utf8')
 s=s.replace(/(from\s+)(['"])\.\/([^'"]+)\2/g,(whole,prefix,q,path)=>prefix+q+'../components/liquid-glass/controls/'+path+q)
 if(name==='Switch'){
  s=replace(s,'{ w: KNOB.w * lensScale, h: KNOB.h * lensScale }, 1, o)','{ w: KNOB.w * lensScale, h: KNOB.h * lensScale }, 0, o)')
  s=replace(s,'...scaleOptics(sliderOptics, k), refraction, cornerRadius: 999','...scaleOptics(sliderOptics, k), refraction, rimIntensity: 0.66, cornerRadius: 999')
 }else{
  s=replace(s,'...scaled, restRefraction: scaled.refraction * REST_BEND, cornerRadius:', '...scaled, refraction: scaled.refraction * 1.35, restRefraction: scaled.refraction * REST_BEND * 1.35, rimIntensity: 0.66, cornerRadius:')
 }
 await writeFile(new URL(name+'.tsx',dest),s)
}
// The date picker intentionally had a flat selection band. Add a true GlassLayer,
// retaining the source's reel mechanics and selection text.
let date=await readFile(new URL('glass-date-reel.tsx',source),'utf8')
date=date.replace(/(from\s+)(['"])\.\/([^'"]+)\2/g,(whole,prefix,q,path)=>prefix+q+'../components/liquid-glass/'+path+q)
date=replace(date,"'use client'","'use client'\nimport { GlassLayer } from '../components/liquid-glass/glass-layer'\nimport { panelPrismOptics } from '../prism-optics'")
date=replace(date,'className="pointer-events-none absolute inset-x-0 z-[1] rounded-xl bg-black/[0.05] dark:bg-white/[0.1]"','data-glass-host="" className="pointer-events-none absolute inset-x-0 z-[1] rounded-xl bg-white/20 dark:bg-black/20"')
date=replace(date,'style={{ top: height / 2 - DATE_REEL.row / 2, height: DATE_REEL.row }}\n      />','style={{ top: height / 2 - DATE_REEL.row / 2, height: DATE_REEL.row }}\n      ><GlassLayer surface="liquid" material="clear" tint={0.22} blur={0} swell={false} live optics={panelPrismOptics}/></div>')
await writeFile(new URL('glass-date-reel.tsx',dest),date)
