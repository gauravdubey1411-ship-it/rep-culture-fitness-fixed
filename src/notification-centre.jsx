import React,{useState,useEffect,useRef} from 'react';
import {Capacitor} from '@capacitor/core';
import {App as NativeApp} from '@capacitor/app';
import {LocalNotifications} from '@capacitor/local-notifications';
import {Bell,ChevronRight,Settings2} from 'lucide-react';
import {AVAILABLE,CATEGORIES,prefs,deriveInbox,plannedReminder,dayKey} from './notification-engine.js';
const native=Capacitor.getPlatform()==='android', ID=183726491, CHANNEL='rep-planned-workouts-v1';
let queue=Promise.resolve();
const serial=fn=>{queue=queue.catch(()=>{}).then(fn);return queue};
export function clearPersonalNotifications(){return native?serial(()=>LocalNotifications.cancel({notifications:[{id:ID}]})).catch(()=>{}):Promise.resolve()}
function synchronize(reminder,uid){if(!native)return Promise.resolve();return serial(async()=>{
 const allowed=(await LocalNotifications.checkPermissions()).display==='granted';
 const pending=(await LocalNotifications.getPending()).notifications.find(n=>n.id===ID);
 if(!allowed||!reminder||reminder.at<=Date.now()){if(pending)await LocalNotifications.cancel({notifications:[{id:ID}]});return}
 if(pending?.extra?.key===reminder.key&&pending.extra.at===reminder.at&&pending.extra.uid===uid)return;
 if(pending)await LocalNotifications.cancel({notifications:[{id:ID}]});
 await LocalNotifications.createChannel({id:CHANNEL,name:'Planned workouts',description:'Opt-in reminders for workouts on your training calendar',importance:3,visibility:0});
 await LocalNotifications.schedule({notifications:[{id:ID,title:reminder.title,body:reminder.body,channelId:CHANNEL,schedule:{at:new Date(reminder.at),allowWhileIdle:true},extra:{key:reminder.key,at:reminder.at,uid}}]});
})}
function read(key){try{const v=JSON.parse(localStorage.getItem(key)||'{}');return {settings:prefs(v.settings),items:Array.isArray(v.items)?v.items:[]}}catch{return {settings:prefs(),items:[]}}}
export function usePersonalNotifications({uid,enabled,history,calendar,protein,proteinTarget,mealCount,active,onRoute}){
 const key='rep.notifications.v1:'+uid;
 const [data,setData]=useState(()=>read(key)),[now,setNow]=useState(()=>new Date()),[error,setError]=useState('');
 const route=useRef(onRoute);route.current=onRoute;
 useEffect(()=>{const refresh=()=>setNow(new Date());const t=setInterval(refresh,30000);let listener,disposed=false;document.addEventListener('visibilitychange',refresh);if(native)NativeApp.addListener('appStateChange',e=>{if(e.isActive)refresh()}).then(l=>{if(disposed)void l.remove();else listener=l}).catch(()=>{});return()=>{disposed=true;clearInterval(t);document.removeEventListener('visibilitychange',refresh);listener?.remove()}},[]);
 useEffect(()=>{if(!enabled)return;setData(prev=>{const items=deriveInbox({now,history,calendar,protein,proteinTarget,mealCount,settings:prev.settings,existing:prev.items,active});return items.length===prev.items.length&&items.every((x,i)=>x===prev.items[i])?prev:{...prev,items}})},[enabled,now,history,calendar,protein,proteinTarget,mealCount,active,data.settings]);
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{setError('Notification preferences could not be saved.')}},[key,data]);
 useEffect(()=>{if(!enabled){void clearPersonalNotifications();return}const discretionary=data.items.some(n=>['workout','nutrition','weekly'].includes(n.category)&&dayKey(new Date(n.createdAt))===dayKey(now));
 const reminder=data.settings.frequency==='smart'&&discretionary?null:plannedReminder({now,calendar,history,settings:data.settings,active});
 void synchronize(reminder,uid).catch(()=>setError('Android reminder scheduling failed. Check notification permissions and reopen REP CULTURE.'));
 },[enabled,uid,now,calendar,history,active,data.settings,data.items]);
 useEffect(()=>{if(!native||!enabled)return;let disposed=false,listener;LocalNotifications.addListener('localNotificationActionPerformed',event=>{const n=event.notification;if(n.id!==ID||n.extra?.uid!==uid)return;setData(p=>({...p,items:p.items.map(x=>x.key===n.extra.key?{...x,read:true}:x)}));route.current('workout')}).then(l=>{if(disposed)void l.remove();else listener=l}).catch(()=>{});return()=>{disposed=true;listener?.remove()}},[uid,enabled]);
 const change=async patch=>{setError('');if(patch.categories?.workout&&!data.settings.categories.workout&&native){try{const permission=await LocalNotifications.requestPermissions();if(permission.display!=='granted'){setError('Android notifications are disabled. Enable permission in system settings.');return}}catch{setError('Unable to request Android notification permission.');return}}
 setData(p=>({...p,settings:{...p.settings,...patch,categories:{...p.settings.categories,...patch.categories}}}));};
 return {settings:data.settings,items:data.items,error,change,unread:data.items.filter(n=>!n.read).length,markAll:()=>setData(p=>({...p,items:p.items.map(n=>({...n,read:true}))})),open:n=>{setData(p=>({...p,items:p.items.map(x=>x.key===n.key?{...x,read:true}:x)}));route.current(n.route)}};
}
export function NotificationCentre({model}){
 const [settings,showSettings]=useState(false),[filter,setFilter]=useState('all');
 const p=model.settings,visible=model.items.filter(n=>filter==='all'||n.category===filter);
 return <section className="space-y-4" style={{color:'var(--text-primary)'}}>
 <div className="flex items-center justify-between gap-3"><div><p className="prism-kicker">REP INTELLIGENCE</p><h3 className="text-xl font-semibold">{settings?'Your preferences.':'Your updates.'}</h3></div><button type="button" className="glass-soft rounded-full p-3" aria-label={settings?'Back to notifications':'Notification settings'} onClick={()=>showSettings(!settings)}>{settings?<Bell size={20}/>:<Settings2 size={20}/>}</button></div>
 {model.error&&<p role="status" className="text-sm">{model.error}</p>}
 {settings?<div className="space-y-3"><p className="text-sm">Only useful, opted-in reminders. Live activity controls remain in your profile.</p>{Object.entries(CATEGORIES).map(([id,label])=><label key={id} className="rep-setting-row"><span>{label}{!AVAILABLE.includes(id)&&<small>{id==='live'?'Managed in REP LIVE':'Not yet available'}</small>}</span><input type="checkbox" disabled={!AVAILABLE.includes(id)} checked={!!p.categories[id]&&AVAILABLE.includes(id)} onChange={e=>void model.change({categories:{[id]:e.target.checked}})}/></label>)}
 <label className="prism-field">Frequency<select value={p.frequency} onChange={e=>void model.change({frequency:e.target.value})}><option value="essential">Personal records only</option><option value="smart">Smart (one discretionary update daily)</option><option value="all">All enabled updates</option></select></label>
 {['workoutTime','nutritionTime'].map((k,i)=><label className="prism-field" key={k}>{i?'Nutrition check-in time':'Planned workout reminder time'}<input type="time" value={p[k]} onChange={e=>void model.change({[k]:e.target.value})}/></label>)}
 <label className="rep-setting-row"><span>Quiet hours</span><input type="checkbox" checked={p.quiet} onChange={e=>void model.change({quiet:e.target.checked})}/></label>
 {p.quiet&&['quietStart','quietEnd'].map((k,i)=><label className="prism-field" key={k}>{i?'Until':'From'}<input type="time" value={p[k]} onChange={e=>void model.change({[k]:e.target.value})}/></label>)}
 <p className="text-xs">Android schedules explicitly planned workouts for today. Other supported updates are generated from saved data when the app is active; no cloud push yet.</p></div>:<>
 <div className="flex gap-2 items-center justify-between"><label className="prism-field">Category<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All</option>{AVAILABLE.map(k=><option key={k} value={k}>{CATEGORIES[k]}</option>)}</select></label><button type="button" className="glass-soft rounded-full px-3 py-2 text-xs" onClick={model.markAll}>Mark all read</button></div>
 {visible.length===0?<p className="py-8 text-center text-sm">You’re all caught up. Meaningful updates will appear here.</p>:visible.map(n=><button type="button" key={n.key} className="w-full text-left flex gap-3 items-center py-3" style={{borderBottom:'1px solid var(--line,rgba(128,128,128,.25))'}} onClick={()=>model.open(n)}><Bell size={19}/><span className="flex-1"><strong className="block text-sm">{!n.read?'• ':''}{n.title}</strong><small className="block text-xs opacity-70">{n.body}</small><small className="text-xs opacity-60">{new Date(n.createdAt).toLocaleString()}</small></span><ChevronRight size={16}/></button>)}</>}
 </section>;
}
