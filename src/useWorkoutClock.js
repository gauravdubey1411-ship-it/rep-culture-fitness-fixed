import {useEffect,useState} from 'react';
import {App} from '@capacitor/app';

// The interval only requests a repaint. The persisted wall clock is authoritative.
export function useWorkoutClock(startedAt) {
  const [,refresh]=useState(0);
  useEffect(()=>{
    if(!startedAt)return;
    let stopped=false;
    const paint=()=>{if(!stopped)refresh(t=>t+1)};
    const timer=setInterval(paint,1000);
    document.addEventListener('visibilitychange',paint);
    window.addEventListener('pageshow',paint);
    const listener=App.addListener('appStateChange',({isActive})=>{if(isActive)paint()});
    return ()=>{
      stopped=true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange',paint);
      window.removeEventListener('pageshow',paint);
      listener.then(handle=>handle.remove()).catch(()=>{});
    };
  },[startedAt]);
  return startedAt?Math.max(0,Math.floor((Date.now()-startedAt)/1000)):0;
}
