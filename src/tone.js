const files=import.meta.glob('./*.wav',{eager:true,query:'?url',import:'default'});
let audio;
export function tone(kind,enabled){
 audio?.pause();
 if(!enabled||document.hidden)return;
 audio=new Audio(files['./'+kind+'.wav']);audio.volume=.62;audio.play().catch(()=>{});
}
