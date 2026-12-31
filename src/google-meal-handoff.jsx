import React,{useState} from 'react';
import {MEAL_PROMPT,parseMealHandoff} from './google-connect.js';

export default function GoogleMealHandoff({onDraft,disabled}){
 const [expanded,setExpanded]=useState(false),[raw,setRaw]=useState(''),[notice,setNotice]=useState('');
 async function copyPrompt(){try{await navigator.clipboard.writeText(MEAL_PROMPT);setNotice('Prompt copied. Open Google AI Mode and attach your meal photo.')}catch{setNotice('Copy the prompt shown below manually.');}}
 function importMeal(){try{const d=parseMealHandoff(raw);onDraft(d);setRaw('');setNotice('Draft imported. Check the estimates below before saving.');setExpanded(false)}catch(e){setNotice(e.message||'Invalid meal response.');}}
 return <section className="space-y-2" aria-label="Google meal import preview">
 <button type="button" className="glass-soft prism-wide" disabled={disabled} onClick={()=>setExpanded(v=>!v)} aria-expanded={expanded}>Google meal import · Preview</button>
 {expanded&&<div className="space-y-2">
 <p className="text-xs">Temporary manual handoff. Open Google AI Mode separately, attach your photo, and use this prompt. Google account connection is not yet available. Only share photos you choose to send.</p>
 <button type="button" className="glass-soft prism-wide" onClick={copyPrompt} disabled={disabled}>Copy nutrition prompt</button>
 <details><summary className="text-xs">Show prompt</summary><textarea readOnly aria-label="Nutrition prompt" className="glass-soft w-full rounded-xl p-2 text-xs" rows={5} value={MEAL_PROMPT}/></details>
 <textarea aria-label="Paste meal analysis JSON" className="glass-soft w-full rounded-xl p-3 text-xs" rows={4} maxLength={12000} value={raw} onChange={e=>setRaw(e.target.value)} placeholder="Paste meal analysis JSON here"/>
 <button type="button" className="btn-accent prism-wide" disabled={disabled||!raw.trim()} onClick={importMeal}>Review imported meal</button>
 </div>}
 {notice&&<p role="status" className="text-xs">{notice}</p>}
 </section>;
}
