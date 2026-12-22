import React,{useEffect,useRef,useState} from 'react';
import {Capacitor,registerPlugin} from '@capacitor/core';
import {App as NativeApp} from '@capacitor/app';
const native=Capacitor.getPlatform()==='android';
const Live=registerPlugin('RepLive');
const safe=(name,args={})=>native?Live[name](args).catch(()=>null):Promise.resolve(null);
export const clearLive=()=>safe('clear');
export const runLive=(active,title,detail,opts={})=>safe('running',{active,title,detail,...opts});
export function useLiveSurfaces({uid,widgets,notifications,session,deadline,title,detail,training,trainingDetail,nutrition,nutritionDetail,week,onRoute}){
 const handler=useRef(onRoute);handler.current=onRoute;
 useEffect(()=>{if(!native||!uid)return;let live=true,listener;const consume=async()=>{const a=await safe('consume');if(live&&a?.route)handler.current(a)};void consume();NativeApp.addListener('appStateChange',({isActive})=>{if(isActive)void consume()}).then(l=>{if(live)listener=l;else void l.remove()}).catch(()=>{});const t=setInterval(()=>{if(!document.hidden)void consume()},1500);return()=>{live=false;clearInterval(t);listener?.remove()}},[uid]);
 useEffect(()=>{if(uid)void safe('snapshot',{uid,widgets,training,trainingDetail,nutrition,nutritionDetail,week})},[uid,widgets,training,trainingDetail,nutrition,nutritionDetail,week]);
 useEffect(()=>{void safe('workout',{enabled:notifications,session:session||0,deadline:deadline||0,title,detail})},[notifications,session,deadline,title,detail]);
}
export function LivePreferences({settings,onChange}){
 const [message,M]=useState('');
 const enable=async()=>{if(settings.notifications){onChange({...settings,notifications:false});return}const p=await safe('permit');if(p?.allowed){onChange({...settings,notifications:true});M('Activity notifications enabled.')}else M('Allow notifications in Android settings to enable REP LIVE.')};
 const pin=async kind=>{const p=await safe('pin',{kind});M(p?.requested?'Confirm the widget on your launcher.':'Add the widget from your launcher widget picker.')};
 return <section className="glass-panel rep-live-settings p-5 space-y-3"><p className="prism-kicker">REP LIVE / WIDGETS</p><h3 className="text-lg font-semibold">Your activity, at a glance.</h3><p className="text-sm text-white/60">Optional Android notifications and home-screen shortcuts. Widgets display only your last saved data, not invented statistics.</p>{native?<><label className="rep-setting-row"><span>Live activity notifications<small>Workout rest countdown and activity shortcuts</small></span><input type="checkbox" checked={!!settings.notifications} onChange={enable}/></label><label className="rep-setting-row"><span>Home-screen widget data<small>Show training, nutrition and weekly summaries on your launcher</small></span><input type="checkbox" checked={!!settings.widgets} onChange={e=>onChange({...settings,widgets:e.target.checked})}/></label>{settings.widgets&&<div className="grid grid-cols-2 gap-2">{[['training','Training'],['nutrition','Nutrition'],['week','Weekly progress'],['quick','Quick activity']].map(([kind,label])=><button className="glass-soft rounded-xl p-3 text-sm" key={kind} onClick={()=>pin(kind)}>Add {label}</button>)}</div>}<p className="text-xs text-white/60">Step tracking and its notification are managed in REP STEPS. Workout notification actions open the app to apply changes safely.</p></>:<p className="text-xs">Available in the Android application.</p>}{message&&<p role="status" className="text-xs">{message}</p>}</section>
}
