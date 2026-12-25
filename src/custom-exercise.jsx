import React,{useState} from 'react';
import {exerciseSearchText} from './exercise-expansion.js';

const patterns=['flat_press','incline_press','chest_fly','vert_pull','horiz_row','lat_iso','ohp','lat_raise','front_raise','rear_delt','curl','tri_push','tri_oh','wrist_flex','wrist_extend','squat','lunge','hinge','quad_iso','ham_iso','glute','hip_abduct','hip_adduct','calf','tibialis','abs','core_stability','other'];
const positions=['Standing','Seated','Lying','Incline','Decline','Kneeling','Other'];
const grips=['Underhand','Overhand','Neutral','Mixed','Other','Not applicable'];
export function makeCustomExercise(raw, muscles, gear){
 if(!raw||typeof raw.id!=='string'||!/^personal_[a-zA-Z0-9_-]{8,80}$/.test(raw.id))return null;
 const name=typeof raw.name==='string'?raw.name.trim():'';
 const required=Array.isArray(raw.requiredEquipment)?[...new Set(raw.requiredEquipment)]:[];
 if(!name||name.length>100||!muscles.includes(raw.primary)||!required.length||required.length>20||!required.every(x=>gear.includes(x)))return null;
 const secondary=Array.isArray(raw.secondary)?[...new Set(raw.secondary.filter(x=>muscles.includes(x)&&x!==raw.primary))]:[];
 const tier=raw.tier==='compound'?'compound':'isolation';
 const sets=Number(raw.defaultSets),rest=Number(raw.restSec);
 if(!Number.isInteger(sets)||sets<1||sets>20||!Number.isInteger(rest)||rest<5||rest>1800)return null;
 const range=typeof raw.repRange==='string'?raw.repRange.trim():'';
 if(!/^\d{1,3}(?:[–-]\d{1,3})?$/.test(range)||range.split(/[–-]/).some(x=>Number(x)<1||Number(x)>500)|| (range.includes('–')||range.includes('-'))&&Number(range.split(/[–-]/)[0])>Number(range.split(/[–-]/)[1]))return null;
 const cue=typeof raw.cue==='string'?raw.cue.slice(0,1000):'';
 const image=typeof raw.photo==='string'&&raw.photo.length<=720000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(raw.photo)?raw.photo:'';
 const equipment=raw.equipment&&required.includes(raw.equipment)?raw.equipment:required[0];
 return {id:raw.id,name,primary:raw.primary,secondary,equipment,requiredEquipment:required,tier,swapGroup:patterns.includes(raw.swapGroup)?raw.swapGroup:'other',defaultSets:sets,repRange:range,restSec:rest,tracking:'reps',position:positions.includes(raw.position)?raw.position:'Other',grip:grips.includes(raw.grip)?raw.grip:'Other',cue,photo:image,personal:true,demoAvailable:false,reviewRequired:false};
}
export function normalizeCustomExercises(values,muscles,gear){
 if(!Array.isArray(values))return [];
 const ids=new Set(),result=[];
 for(const raw of values){const ex=makeCustomExercise(raw,muscles,gear);if(ex&&!ids.has(ex.id)){ids.add(ex.id);result.push(ex)}}
 return result;
}
export default function CustomExerciseForm({muscles,gear,available,db,onSave,onCancel,initial,active}){
 const [draft,D]=useState(()=>initial||{name:'',primary:'Biceps',secondary:[],requiredEquipment:[],equipment:'',position:'Standing',grip:'Underhand',tier:'isolation',swapGroup:'curl',defaultSets:3,repRange:'8–12',restSec:60,cue:'',photo:''});
 const [error,E]=useState(''),[busy,B]=useState(false);
 const patch=(key,value)=>D(p=>({...p,[key]:value}));
 const toggle=(key,value)=>D(p=>({...p,[key]:p[key].includes(value)?p[key].filter(x=>x!==value):[...p[key],value]}));
 const submit=(add)=>{
  const ex=makeCustomExercise({...draft,id:initial?.id||'personal_'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2))},muscles,gear);
  if(!ex){E('Enter a name, muscle, equipment and valid sets, reps and rest.');return}
  if(db.some(x=>x.id!==ex.id&&x.name.trim().toLowerCase()===ex.name.toLowerCase())){E('This exercise name already exists. Use a distinct name for your variation.');return}
  if(add&&!ex.requiredEquipment.every(x=>available.includes(x))){E('Select the required equipment in your profile before adding this movement to a session.');return}
  if(!onSave(ex,add))E('Unable to save. Check available device storage.');
 };
 const field='glass-soft w-full rounded-xl p-3 text-sm bg-transparent';
 return <div className="space-y-3" aria-label="Create personal exercise">
 <p className="text-xs">Create your own movement. Stored privately on this device, in your account's local workout records.</p>
 <label className="block text-xs">Exercise name<input className={field} value={draft.name} maxLength={100} onChange={e=>patch('name',e.target.value)} placeholder="e.g. Coach's lying cable curl"/></label>
 <label className="block text-xs">Primary muscle<select className={field} value={draft.primary} onChange={e=>patch('primary',e.target.value)}>{muscles.map(x=><option key={x} value={x}>{x}</option>)}</select></label>
 <fieldset className="glass-soft rounded-xl p-3"><legend>Secondary muscles (optional)</legend><div className="flex flex-wrap gap-2">{muscles.filter(x=>x!==draft.primary).map(x=><label key={x} className="text-xs"><input type="checkbox" checked={draft.secondary.includes(x)} onChange={()=>toggle('secondary',x)}/> {x}</label>)}</div></fieldset>
 <fieldset className="glass-soft rounded-xl p-3"><legend>Required equipment · select all</legend><div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">{gear.map(x=><label key={x} className="text-xs"><input type="checkbox" checked={draft.requiredEquipment.includes(x)} onChange={()=>toggle('requiredEquipment',x)}/> {x}</label>)}</div><p className="text-xs mt-2">{draft.requiredEquipment.join(' + ')||'Select equipment, including bench and attachments.'}</p></fieldset>
 {draft.requiredEquipment.length>0&&<label className="block text-xs">Main loading equipment<select className={field} value={draft.requiredEquipment.includes(draft.equipment)?draft.equipment:draft.requiredEquipment[0]} onChange={e=>patch('equipment',e.target.value)}>{draft.requiredEquipment.map(x=><option key={x}>{x}</option>)}</select></label>}
 <div className="grid grid-cols-2 gap-2"><label className="text-xs">Position<select className={field} value={draft.position} onChange={e=>patch('position',e.target.value)}>{positions.map(x=><option key={x}>{x}</option>)}</select></label><label className="text-xs">Grip<select className={field} value={draft.grip} onChange={e=>patch('grip',e.target.value)}>{grips.map(x=><option key={x}>{x}</option>)}</select></label></div>
 <label className="block text-xs">Movement pattern<select className={field} value={draft.swapGroup} onChange={e=>patch('swapGroup',e.target.value)}>{patterns.map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}</select></label>
 <label className="block text-xs">Exercise type<select className={field} value={draft.tier} onChange={e=>patch('tier',e.target.value)}><option value="isolation">Isolation</option><option value="compound">Compound</option></select></label>
 <div className="grid grid-cols-3 gap-2"><label className="text-xs">Sets<input className={field} type="number" min="1" max="20" value={draft.defaultSets} onChange={e=>patch('defaultSets',e.target.value)}/></label><label className="text-xs">Reps<input className={field} value={draft.repRange} onChange={e=>patch('repRange',e.target.value)}/></label><label className="text-xs">Rest (s)<input className={field} type="number" min="5" max="1800" value={draft.restSec} onChange={e=>patch('restSec',e.target.value)}/></label></div>
 <label className="block text-xs">Coach's instructions<textarea className={field} rows={3} value={draft.cue} maxLength={1000} onChange={e=>patch('cue',e.target.value)} placeholder="Bench angle, pulley height, technique..."/></label>
 <label className="block text-xs">Optional photo · JPEG, PNG or WebP, up to 512 KB<input className={field} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>524288){E('Choose a supported image up to 512 KB.');return}B(true);const reader=new FileReader();reader.onload=()=>{patch('photo',String(reader.result));B(false)};reader.onerror=()=>{E('Unable to read photo.');B(false)};reader.readAsDataURL(f)}}/></label>
 {draft.photo&&<div><img src={draft.photo} alt="Your exercise reference" className="rounded-xl max-h-40 object-contain"/><button className="glass-soft rounded-xl p-2" onClick={()=>patch('photo','')}>Remove photo</button></div>}
 {error&&<p role="alert" className="text-xs">{error}</p>}
 <button className="reference-primary w-full" disabled={busy} onClick={()=>submit(false)}>{initial?'Save changes':'Save to My Exercises'}</button>
 {active&&!initial&&<button className="glass-soft w-full rounded-xl p-3" disabled={busy} onClick={()=>submit(true)}>Save and add to current workout</button>}
 <button className="glass-soft w-full rounded-xl p-3" onClick={onCancel}>Cancel</button>
 </div>;
}
