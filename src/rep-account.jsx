import React,{useEffect,useRef,useState} from 'react';
import {createClient} from '@supabase/supabase-js';
import {Capacitor} from '@capacitor/core';
import {App as NativeApp} from '@capacitor/app';
import {Browser} from '@capacitor/browser';
const url=import.meta.env.VITE_CONTROL_SUPABASE_URL,key=import.meta.env.VITE_CONTROL_SUPABASE_ANON_KEY;
const native=Capacitor.isNativePlatform();
const callback='com.repculture.app://auth/callback';
const client=url&&key?createClient(url,key,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:!native,storageKey:'rep-account-v1'}}):null;
const version=import.meta.env.VITE_BUILD_ID||'5.1.0-local';
const allowed=new Set(['open','workout','run','meal','coach','studio']);
export function useRepAccount(){
 const [session,setSession]=useState(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[ready,setReady]=useState(false);
 const current=useRef(null),sent=useRef(new Set()),pending=useRef(new Set()),queued=useRef(new Map()),lastOpen=useRef(0),exchanging=useRef(false);
 const report=async(feature='open')=>{
  if(!client||!current.current||!allowed.has(feature))return;
  const uid=current.current.user.id, stamp=uid+':'+new Date().toISOString().slice(0,10)+':'+feature;
  if((feature==='open'?Date.now()-lastOpen.current<300000:sent.current.has(stamp))||pending.current.has(stamp))return;
  if(!navigator.onLine){queued.current.set(stamp,feature);return}
  pending.current.add(stamp);
  try{const {error}=await client.rpc('rep_app_checkin',{p_version:version,p_platform:native?Capacitor.getPlatform():'web',p_feature:feature});if(!error&&current.current?.user.id===uid){sent.current.add(stamp);queued.current.delete(stamp);if(feature==='open')lastOpen.current=Date.now()}else if(feature==='open')setMessage('Account connected; activity sync unavailable. Retry online.')}catch{}finally{pending.current.delete(stamp)}
 };
 useEffect(()=>{
  if(!client){setReady(true);return}
  let live=true,listener;
  const accept=s=>{if(!live)return;if(current.current?.user.id!==s?.user.id){sent.current.clear();queued.current.clear();lastOpen.current=0;}current.current=s;setSession(s);setReady(true);if(s)void Promise.resolve().then(()=>report('open'))};
  const auth=client.auth.onAuthStateChange((_event,s)=>accept(s));
  void client.auth.getSession().then(({data})=>accept(data.session)).catch(()=>{if(live)setReady(true)});
  const receive=async(raw)=>{
   if(!live||exchanging.current)return;
   let u;try{u=new URL(raw)}catch{return}
   if(u.protocol!=='com.repculture.app:'||u.hostname!=='auth'||u.pathname!=='/callback')return;
   const code=u.searchParams.get('code');if(!code){setMessage('Google sign-in cancelled or unavailable.');setBusy(false);return}
   exchanging.current=true;setBusy(true);
   try{const {error}=await client.auth.exchangeCodeForSession(code);if(error)throw error;setMessage('Google account connected.');try{await Browser.close()}catch{}}
   catch{setMessage('Sign-in could not be completed. Please try again.')}finally{exchanging.current=false;setBusy(false)}
  };
  if(native){NativeApp.addListener('appUrlOpen',e=>void receive(e.url)).then(x=>{if(live)listener=x;else void x.remove()});NativeApp.getLaunchUrl().then(x=>{if(x?.url)void receive(x.url)}).catch(()=>{})}
  const refresh=()=>{if(document.hidden)return;void report('open');const prefix=current.current?.user.id+':'+new Date().toISOString().slice(0,10)+':';for(const [stamp,feature] of queued.current){if(stamp.startsWith(prefix))void report(feature);else queued.current.delete(stamp)}};window.addEventListener('online',refresh);document.addEventListener('visibilitychange',refresh);const tick=setInterval(refresh,300000);
  return()=>{live=false;auth.data.subscription.unsubscribe();listener?.remove();window.removeEventListener('online',refresh);document.removeEventListener('visibilitychange',refresh);clearInterval(tick)}
 },[]);
 const deleteReporting=async()=>{if(!client||!current.current||!window.confirm('Remove your REP account activity reporting history? Local training data stays on this device.'))return;setBusy(true);try{const {error}=await client.from('rep_app_accounts').delete().eq('user_id',current.current.user.id);if(error)throw error;await client.auth.signOut({scope:'local'});setMessage('Reporting record removed. Signed out. Your Google identity and local training data are not deleted.')}catch{setMessage('Unable to remove reporting record. Please retry online.')}finally{setBusy(false)}};
 const signIn=async()=>{
  if(!client){setMessage('Account service is unavailable. Your local training is unaffected.');return}
  setBusy(true);setMessage('');
  try{const {data,error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:native?callback:window.location.origin,skipBrowserRedirect:native}});if(error)throw error;if(native&&data.url)await Browser.open({url:data.url})}catch{setMessage('Google sign-in unavailable. Please retry when online.')}finally{setBusy(false)}
 };
 const signOut=async()=>{if(!client)return;setBusy(true);try{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;setMessage('Signed out. Local workouts remain on this device.')}catch{setMessage('Unable to sign out. Retry online.')}finally{setBusy(false)}};
 return {session,busy,message,ready,signIn,signOut,report,deleteReporting};
}
export function AccountPanel({account}){
 const user=account.session?.user;
 return <section className="glass-panel rounded-2xl p-4 space-y-3"><p className="prism-kicker">REP ACCOUNT</p><h3 className="font-bold text-lg">{user?'Google account connected':'Connect your athlete account'}</h3>{user?<><p className="text-sm break-all">{user.email}</p><button className="glass-soft rounded-xl p-3 w-full" disabled={account.busy} onClick={account.signOut}>Sign out</button><button className="glass-soft rounded-xl p-3 w-full text-xs" disabled={account.busy} onClick={account.deleteReporting}>Remove activity reporting record</button></>:<><p className="text-sm text-white/60">Connect your Google account for account identity and online activity reporting. Your workouts, meal details, location routes and AI conversations remain local.</p><button className="btn-accent w-full rounded-xl p-3" disabled={account.busy||!account.ready} onClick={account.signIn}>{account.busy?'Connecting…':'Continue with Google'}</button></>}{account.message&&<p role="status" className="text-xs text-white/70">{account.message}</p>}<p className="text-xs text-white/50">We record your account name, email, app version, last activity and daily feature usage. Sign-in does not upload your personal training records.</p></section>
}
