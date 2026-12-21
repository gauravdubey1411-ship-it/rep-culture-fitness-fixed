import {Capacitor} from '@capacitor/core';
import {Haptics,ImpactStyle,NotificationType} from '@capacitor/haptics';
let last=0;
export function feedback(kind='tap',enabled=true){
 if(!enabled||!Capacitor.isNativePlatform())return;
 const now=Date.now();if(now-last<100)return;last=now;
 const task=kind==='success'?Haptics.notification({type:NotificationType.Success}):kind==='warning'?Haptics.notification({type:NotificationType.Warning}):kind==='selection'?Haptics.selectionChanged():Haptics.impact({style:kind==='milestone'?ImpactStyle.Medium:ImpactStyle.Light});
 void task.catch(()=>{});
}
export function announceBeta(text,enabled=false){
 if(!enabled||document.hidden||!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return false;
 try{const voice=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith('en'));if(!voice)return false;const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.rate=.95;window.speechSynthesis.cancel();window.speechSynthesis.speak(u);return true}catch{return false}
}
export function stopAudio(){try{window.speechSynthesis?.cancel()}catch{}}
