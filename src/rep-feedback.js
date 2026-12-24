import {Capacitor} from '@capacitor/core';
import {Haptics,ImpactStyle,NotificationType} from '@capacitor/haptics';
let last=0;
export async function testHaptics(enabled=true){
 if(!enabled)return {ok:false,message:'Enable haptic feedback first.'};
 if(!Capacitor.isNativePlatform()||!Capacitor.isPluginAvailable('Haptics'))return {ok:false,message:'Native haptics are unavailable on this device or build.'};
 try{await Haptics.impact({style:ImpactStyle.Medium});return {ok:true,message:'Haptic test sent. If you felt nothing, check Android vibration settings and hardware.'}}catch(e){return {ok:false,message:'Native haptic call failed. Check Android plugin integration.'}}
}
export function feedback(kind='tap',enabled=true){
 if(!enabled||!Capacitor.isNativePlatform()||!Capacitor.isPluginAvailable('Haptics'))return;
 const now=Date.now();if(kind!=='success'&&kind!=='warning'&&now-last<65)return;last=now;
 // A standalone impact is intentional: selectionChanged is normally part of a selection lifecycle.
 try{const task=kind==='success'?Haptics.notification({type:NotificationType.Success}):kind==='warning'?Haptics.notification({type:NotificationType.Warning}):Haptics.impact({style:kind==='milestone'?ImpactStyle.Medium:ImpactStyle.Light});
 void task.catch(()=>{if(kind==='success'||kind==='warning')void Haptics.impact({style:ImpactStyle.Medium}).catch(()=>{})});}catch{}
}
export function announceBeta(text,enabled=false){
 if(!enabled||document.hidden||!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return false;
 try{const voice=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith('en'));if(!voice)return false;const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.rate=.95;window.speechSynthesis.cancel();window.speechSynthesis.speak(u);return true}catch{return false}
}
export function stopAudio(){try{window.speechSynthesis?.cancel()}catch{}}
