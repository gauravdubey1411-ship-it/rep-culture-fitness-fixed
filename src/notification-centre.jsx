import React,{useState,useEffect,useRef} from 'react';
import {Capacitor,registerPlugin} from '@capacitor/core';
import {App as NativeApp} from '@capacitor/app';
import {LocalNotifications} from '@capacitor/local-notifications';
import {Bell,ChevronRight,Settings2} from 'lucide-react';
import {AVAILABLE,CATEGORIES,prefs,deriveInbox,scheduledNotifications,dayKey,isQuiet} from './notification-engine.js';
import {useProduct} from './control-center.jsx';
import {officialApkUrl,releaseIsNewer} from './release-version.js';
const Update=registerPlugin('RepUpdate');
const native=Capacitor.getPlatform()==='android', LEGACY=183726491, BASE=183730000, LIMIT=1000000;
const own=n=>!!n&&(n.id===LEGACY||(n.id>=BASE&&n.id<BASE+LIMIT));
const notificationId=key=>{let h=2166136261;for(const c of key){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return BASE+((h>>>0)%LIMIT)};
let queue=Promise.resolve();
const serial=fn=>{queue=queue.catch(()=>{}).then(fn);return queue};
export function clearPersonalNotifications(){return native?serial(async()=>{await Update.configure({enabled:false}).catch(()=>{});const pending=(await LocalNotifications.getPending()).notifications.filter(own);if(pending.length)await LocalNotifications.cancel({notifications:pending.map(n=>({id:n.id}))});const delivered=(await LocalNotifications.getDeliveredNotifications()).notifications.filter(own);if(delivered.length)await LocalNotifications.removeDeliveredNotifications({notifications:delivered.map(n=>({id:n.id}))})}).catch(()=>{}):Promise.resolve()}
async function channel(category){const id='rep-personal-'+category+'-v2';await LocalNotifications.createChannel({id,name:CATEGORIES[category]||'REP CULTURE',description:'Personal REP CULTURE notifications',importance:3,visibility:0});return id}
function synchronize(reminders,uid,items,settings){if(!native)return Promise.resolve();return serial(async()=>{
 const allowed=(await LocalNotifications.checkPermissions()).display==='granted';
 const pending=(await LocalNotifications.getPending()).notifications.filter(own);
 if(!allowed){if(pending.length)await LocalNotifications.cancel({notifications:pending.map(n=>({id:n.id}))});return}
 const desired=new Map(reminders.filter(n=>n.at>Date.now()).map(n=>[notificationId(uid+':'+n.key),n]));
 const stale=pending.filter(n=>{if(n.extra?.uid===uid&&n.extra?.at<=Date.now()&&n.extra?.at>Date.now()-120000&&settings.categories[n.extra?.category])return false;const wanted=desired.get(n.id);return !wanted||n.extra?.uid!==uid||n.extra?.key!==wanted.key||n.extra?.at!==wanted.at});
 if(stale.length)await LocalNotifications.cancel({notifications:stale.map(n=>({id:n.id}))});
 const retained=new Set(pending.filter(n=>!stale.includes(n)).map(n=>n.id));
 const ledgerKey='rep.notifications.delivered.v2:'+uid;let ledger={};try{ledger=JSON.parse(localStorage.getItem(ledgerKey)||'{}')}catch{}
 const mark=(key,at)=>{ledger[key]=at;localStorage.setItem(ledgerKey,JSON.stringify(Object.fromEntries(Object.entries(ledger).sort((a,b)=>b[1]-a[1]).slice(0,600))))};
 for(const [id,n] of desired){if(retained.has(id))continue;const channelId=await channel(n.category);await LocalNotifications.schedule({notifications:[{id,title:n.title,body:n.body,channelId,schedule:{at:new Date(n.at),allowWhileIdle:true},extra:{...n,uid}}]});mark(n.key,n.at)}
 if(isQuiet(new Date(),settings))return;
 for(const n of items.filter(n=>!n.read&&settings.categories[n.category]&&['pr','goal','ai'].includes(n.category)&&Date.now()-n.createdAt<86400000)){if(ledger[n.key])continue;const id=notificationId(uid+':'+n.key),channelId=await channel(n.category);await LocalNotifications.schedule({notifications:[{id,title:n.title,body:n.body,channelId,extra:{...n,uid}}]});mark(n.key,Date.now())}
})}
function read(key){try{const v=JSON.parse(localStorage.getItem(key)||'{}');return {settings:prefs(v.settings),items:Array.isArray(v.items)?v.items.filter(n=>n&&typeof n.key==='string'&&typeof n.category==='string'&&typeof n.route==='string'&&Number.isFinite(n.createdAt)):[]}}catch{return {settings:prefs(),items:[]}}}
export function usePersonalNotifications({uid,enabled,history,calendar,protein,proteinTarget,mealCount,active,onRoute,profile,bodyLogs,calories,calorieTarget,water,waterGoal}){
 const key='rep.notifications.v1:'+uid;
 const release=useProduct('rep-web');const apk=officialApkUrl(release?.release_url);const releaseBuild=apk&&releaseIsNewer(release,import.meta.env.VITE_BUILD_ID)?Number(apk.match(/-(\d+)\.apk$/)?.[1]):null;
 const [data,setData]=useState(()=>read(key)),[now,setNow]=useState(()=>new Date()),[error,setError]=useState(''),[ready,setReady]=useState(false);
 // Keep nonessential native work out of the initial athlete render. Cancel on unmount.
 useEffect(()=>{if(!enabled){setReady(false);return}let timer=setTimeout(()=>setReady(true),5000);return()=>clearTimeout(timer)},[enabled,uid]);
 const route=useRef(onRoute);route.current=onRoute;
 useEffect(()=>{const refresh=()=>setNow(new Date());const t=setInterval(refresh,30000);let listener,disposed=false;document.addEventListener('visibilitychange',refresh);if(native)NativeApp.addListener('appStateChange',e=>{if(e.isActive)refresh()}).then(l=>{if(disposed)void l.remove();else listener=l}).catch(()=>{});return()=>{disposed=true;clearInterval(t);document.removeEventListener('visibilitychange',refresh);listener?.remove()}},[]);
 useEffect(()=>{if(!enabled||!ready)return;setData(prev=>{try{const items=deriveInbox({now,history,calendar,protein,proteinTarget,mealCount,settings:prev.settings,existing:prev.items,active,profile,bodyLogs,calories,calorieTarget,water,waterGoal,releaseBuild});return items.length===prev.items.length&&items.every((x,i)=>x===prev.items[i])?prev:{...prev,items}}catch(e){console.warn('REP notification calculation skipped',e);return prev}})},[enabled,ready,now,history,calendar,protein,proteinTarget,mealCount,active,data.settings,profile,bodyLogs,calories,calorieTarget,water,waterGoal,releaseBuild]);
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{setError('Notification preferences could not be saved.')}},[key,data]);
 useEffect(()=>{if(!native||!enabled||!ready)return;let disposed=false;void (async()=>{const permission=await LocalNotifications.checkPermissions();if(disposed)return;await Update.configure({enabled:permission.display==='granted'&&!!data.settings.categories.update,endpoint:import.meta.env.VITE_CONTROL_SUPABASE_URL||'',key:import.meta.env.VITE_CONTROL_SUPABASE_ANON_KEY||'',quiet:data.settings.quiet,start:data.settings.quietStart,end:data.settings.quietEnd})})().catch(()=>{if(!disposed)setError('Background update checks could not be scheduled.')});return()=>{disposed=true}},[enabled,ready,data.settings,now]);
 useEffect(()=>{if(!enabled){void clearPersonalNotifications();return}if(!ready)return;
 try{const reminders=scheduledNotifications({now,calendar,history,settings:data.settings,active,existing:data.items});
 void synchronize(reminders,uid,data.items,data.settings).catch(()=>setError('Android reminder scheduling failed. Check notification permissions and reopen REP CULTURE.'))}catch(e){console.warn('REP reminder calculation skipped',e);setError('Unable to schedule reminders from saved data.')}
 },[enabled,ready,uid,now,calendar,history,active,data.settings,data.items]);
 useEffect(()=>{if(!native||!enabled||!ready)return;let disposed=false,listener,received;
 const record=(n,open)=>{if(!own(n)||n.extra?.uid!==uid||!n.extra?.key)return;const x=n.extra;setData(p=>({...p,items:p.items.some(v=>v.key===x.key)?p.items.map(v=>v.key===x.key&&open?{...v,read:true}:v):[{key:x.key,category:x.category,title:n.title,body:n.body,route:x.route,createdAt:x.at||Date.now(),read:open},...p.items].slice(0,200)}));if(open)route.current(x.route)};
 LocalNotifications.addListener('localNotificationActionPerformed',e=>record(e?.notification,true)).then(l=>{if(disposed)void l.remove();else listener=l}).catch(()=>{});
 LocalNotifications.addListener('localNotificationReceived',n=>record(n,false)).then(l=>{if(disposed)void l.remove();else received=l}).catch(()=>{});
 LocalNotifications.getDeliveredNotifications().then(v=>{if(!disposed)for(const n of v?.notifications||[])record(n,false)}).catch(()=>{});
 return()=>{disposed=true;listener?.remove();received?.remove()}},[uid,enabled,ready]);
 const enable=async()=>{if(!native)return;try{const p=await LocalNotifications.requestPermissions();if(p.display!=='granted'){setError('Android notifications are disabled. Enable permission in system settings.');return}setError('Android notification permission granted.');setNow(new Date())}catch{setError('Unable to request Android notification permission.')}};
 const test=async()=>{if(!native){setError('Test available on Android.');return}try{const p=await LocalNotifications.requestPermissions();if(p.display!=='granted'){setError('Android notifications are disabled.');return}const channelId=await channel('workout');await LocalNotifications.schedule({notifications:[{id:BASE-1,title:'REP CULTURE notification test',body:'Android notification delivery is enabled.',channelId,schedule:{at:new Date(Date.now()+5000),allowWhileIdle:true}}]});setError('Test scheduled. You can close the app.');setNow(new Date())}catch{setError('Could not schedule test notification.')}};
 const change=async patch=>{setError('');if(Object.entries(patch.categories||{}).some(([k,v])=>v&&!data.settings.categories[k])&&native){try{const permission=await LocalNotifications.requestPermissions();if(permission.display!=='granted'){setError('Android notifications are disabled. Enable permission in system settings.');return}}catch{setError('Unable to request Android notification permission.');return}}
 setData(p=>({...p,settings:{...p.settings,...patch,categories:{...p.settings.categories,...patch.categories}}}));};
 return {enable,test,settings:data.settings,items:data.items,error,change,unread:data.items.filter(n=>!n.read).length,markAll:()=>setData(p=>({...p,items:p.items.map(n=>({...n,read:true}))})),open:n=>{setData(p=>({...p,items:p.items.map(x=>x.key===n.key?{...x,read:true}:x)}));route.current(n.route)}};
}
export function NotificationCentre({model}){
 const [settings,showSettings]=useState(false),[filter,setFilter]=useState('all');
 const p=model.settings,visible=model.items.filter(n=>filter==='all'||n.category===filter);
 return <section className="space-y-4" style={{color:'var(--text-primary)'}}>
 <div className="flex items-center justify-between gap-3"><div><p className="prism-kicker">REP INTELLIGENCE</p><h3 className="text-xl font-semibold">{settings?'Your preferences.':'Your updates.'}</h3></div><button type="button" className="glass-soft rounded-full p-3" aria-label={settings?'Back to notifications':'Notification settings'} onClick={()=>showSettings(!settings)}>{settings?<Bell size={20}/>:<Settings2 size={20}/>}</button></div>
 {model.error&&<p role="status" className="text-sm">{model.error}</p>}
 {settings?<div className="space-y-3"><p className="text-sm">Only useful, opted-in reminders. Live activity controls remain in your profile.</p>{Object.entries(CATEGORIES).map(([id,label])=><label key={id} className="rep-setting-row"><span>{label}{!AVAILABLE.includes(id)&&<small>{id==='live'?'Managed in REP LIVE':'Not yet available'}</small>}</span><input type="checkbox" disabled={!AVAILABLE.includes(id)} checked={!!p.categories[id]&&AVAILABLE.includes(id)} onChange={e=>void model.change({categories:{[id]:e.target.checked}})}/></label>)}
 <label className="prism-field">Frequency<select value={p.frequency} onChange={e=>void model.change({frequency:e.target.value})}><option value="essential">Achievements and updates only</option><option value="smart">Smart (one discretionary update daily)</option><option value="all">All enabled updates</option></select></label>
 {['workoutTime','nutritionTime'].map((k,i)=><label className="prism-field" key={k}>{i?'Nutrition check-in time':'Planned workout reminder time'}<input type="time" value={p[k]} onChange={e=>void model.change({[k]:e.target.value})}/></label>)}
 <label className="rep-setting-row"><span>Quiet hours</span><input type="checkbox" checked={p.quiet} onChange={e=>void model.change({quiet:e.target.checked})}/></label>
 {p.quiet&&['quietStart','quietEnd'].map((k,i)=><label className="prism-field" key={k}>{i?'Until':'From'}<input type="time" value={p[k]} onChange={e=>void model.change({[k]:e.target.value})}/></label>)}
 <div className="flex gap-2"><button type="button" className="glass-soft p-3 rounded-xl" onClick={model.enable}>Enable Android notifications</button><button type="button" className="glass-soft p-3 rounded-xl" onClick={model.test}>Send test</button></div><p className="text-xs">Android schedules opted-in reminders for the next 14 days. Open the app to refresh plans. Achievements and new releases are detected from saved data and online checks while the app runs. Android also checks for approved app updates periodically in the background. Remote social push is not available.</p></div>:<>
 <div className="flex gap-2 items-center justify-between"><label className="prism-field">Category<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All</option>{AVAILABLE.map(k=><option key={k} value={k}>{CATEGORIES[k]}</option>)}</select></label><button type="button" className="glass-soft rounded-full px-3 py-2 text-xs" onClick={model.markAll}>Mark all read</button></div>
 {visible.length===0?<p className="py-8 text-center text-sm">You’re all caught up. Meaningful updates will appear here.</p>:visible.map(n=><button type="button" key={n.key} className="w-full text-left flex gap-3 items-center py-3" style={{borderBottom:'1px solid var(--line,rgba(128,128,128,.25))'}} onClick={()=>model.open(n)}><Bell size={19}/><span className="flex-1"><strong className="block text-sm">{!n.read?'• ':''}{n.title}</strong><small className="block text-xs opacity-70">{n.body}</small><small className="text-xs opacity-60">{new Date(n.createdAt).toLocaleString()}</small></span><ChevronRight size={16}/></button>)}</>}
 </section>;
}
