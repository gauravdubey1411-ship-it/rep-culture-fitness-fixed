import React,{useId,useEffect,useRef,useState} from 'react';
import {workoutScene,scenes} from './photos';
import {Dumbbell,TrendingUp,Flame,Utensils,Zap,CalendarDays,Trophy,ArrowUpRight} from 'lucide-react';

/* Real-time luminous ribbon field. No remote assets, no interaction interception. */
function EnergyField({mobile=false,variant='flow',className=''}) {
  const canvas=useRef(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const el=canvas.current;
    if(!el)return;
    const compact=mobile||window.innerWidth<760;
    const gl=el.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});
    if(!gl)return;
    const vertex='attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}';
    const fragment= `precision mediump float;
      uniform vec2 res; uniform float time,scroll,phone,mode; uniform vec2 pointer;
      float halo(float d,float w){return exp(-pow(abs(d)/max(w,.001),1.65));}
      void main(){
        vec2 uv=gl_FragCoord.xy/res; uv.y=1.-uv.y;
        float y=uv.y, x=uv.x, t=time*.35;
        float phase=y*5.1+scroll*.68;
        float spine=.63+.28*sin(phase+t*.35)+.075*sin(y*11.3-scroll*.37+t*.52);
        spine+=.075*(pointer.x-.5)*exp(-abs(y-pointer.y)*3.);
        float width=.083+.034*sin(y*6.2+scroll*.24+t*.65);
        float taper=.67+.33*sin(y*3.14159);
        if(mode>.5){spine=.5+.39*sin(y*4.7+t*.7)*(abs(y-.5)*1.7);width*=.8;}
        float light=0.,green=0.,needle=0.;
        for(int i=0;i<12;i++){
          float k=float(i), f=(k-5.5)/5.5;
          float path=spine+width*f*(.75+.25*sin(y*7.+k*.31+t*.7))+.012*sin(y*18.+k*.7-t*.95);
          float d=x-path;
          float pulse=.28+.72*pow(.5+.5*sin(y*16.-t*2.8+k*.62+scroll*.45),3.);
          float breath=.67+.33*sin(y*9.+k*.7-t);
          light+=halo(d,.014+.008*abs(f))*pulse*.042;
          green+=halo(d,.0045+.002*abs(f))*breath*.08;
          needle+=halo(d,.0019)*pulse*.095;
        }
        float mist=halo(x-spine,width*1.55)*(.11+.045*sin(y*19.-t*2.));
        vec3 c=vec3(.13,.39,.025)*mist+vec3(.22,.65,.035)*light+vec3(.42,.9,.07)*green+vec3(.83,1.,.36)*needle;
        c*=taper*(1.-phone*.17);
        float a=clamp(max(c.r,max(c.g,c.b))*1.5,0.,.86);
        gl_FragColor=vec4(c/max(a,.001),a);
      }`;
    const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}return s};
    const v=compile(gl.VERTEX_SHADER,vertex),f=compile(gl.FRAGMENT_SHADER,fragment);
    if(!v||!f){if(v)gl.deleteShader(v);if(f)gl.deleteShader(f);return;}
    const program=gl.createProgram();gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);
    gl.deleteShader(v);gl.deleteShader(f);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return;}
    gl.useProgram(program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    const u={};for(const key of ['res','time','scroll','phone','mode','pointer'])u[key]=gl.getUniformLocation(program,key);
    const root=document.documentElement,reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf=0,last=0,elapsed=0,prev=0,scroll=window.scrollY/Math.max(1,window.innerHeight),target=scroll,px=.5,py=.5,tx=.5,ty=.5,disposed=false,lost=false;
    const still=()=>reduced.matches||['off','reduced'].includes(root.dataset.prismMotion)||root.dataset.prismPerformance==='lite';
    const resize=()=>{if(disposed||lost)return;const rect=el.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,compact ? .85 : 1.15,Math.sqrt((compact?270000:850000)/Math.max(1,rect.width*rect.height)));el.width=Math.max(1,Math.round(rect.width*ratio));el.height=Math.max(1,Math.round(rect.height*ratio));gl.viewport(0,0,el.width,el.height);};
    const draw=()=>{gl.uniform2f(u.res,el.width,el.height);gl.uniform1f(u.time,elapsed);gl.uniform1f(u.scroll,scroll);gl.uniform1f(u.phone,compact?1:0);gl.uniform1f(u.mode,variant==='intro'?1:0);gl.uniform2f(u.pointer,px,py);gl.drawArrays(gl.TRIANGLES,0,3)};
    const tick=(now)=>{raf=0;if(disposed||lost||document.hidden)return;const dt=prev?Math.min(.08,(now-prev)/1000):0;prev=now;if(!still()&&now-last>=(compact?32:16)){last=now;elapsed+=dt*(compact?2:1);scroll+=(target-scroll)*.09;px+=(tx-px)*.05;py+=(ty-py)*.05;draw();}if(!still())raf=requestAnimationFrame(tick)};
    const restart=()=>{if(disposed||lost)return;cancelAnimationFrame(raf);raf=0;prev=0;if(document.hidden)return;resize();draw();if(!still())raf=requestAnimationFrame(tick)};
    const onScroll=()=>{target=window.scrollY/Math.max(1,window.innerHeight)};
    const onMove=e=>{if(e.pointerType==='touch')return;tx=e.clientX/Math.max(1,window.innerWidth);ty=e.clientY/Math.max(1,window.innerHeight)};
    const onLost=e=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);setReady(false)};
    window.addEventListener('resize',restart);window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('pointermove',onMove,{passive:true});document.addEventListener('visibilitychange',restart);reduced.addEventListener?.('change',restart);
    el.addEventListener('webglcontextlost',onLost);
    const observer=new MutationObserver(restart);observer.observe(root,{attributes:true,attributeFilter:['data-prism-motion','data-prism-performance']});
    restart();setReady(true);
    return()=>{disposed=true;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('resize',restart);window.removeEventListener('scroll',onScroll);window.removeEventListener('pointermove',onMove);document.removeEventListener('visibilitychange',restart);reduced.removeEventListener?.('change',restart);el.removeEventListener('webglcontextlost',onLost);if(!lost){gl.deleteBuffer(buffer);gl.deleteProgram(program)}};
  },[mobile,variant]);
  return <canvas ref={canvas} aria-hidden="true" className={className} style={{position:variant==='intro'?'absolute':'fixed',inset:0,width:'100%',height:'100%',pointerEvents:'none',zIndex:-1,opacity:ready?1:0}}/>;
}

export function LightStream({variant='flow'}={}){const id=useId().replace(/:/g,'');return <><EnergyField mobile variant={variant}/><svg className="precision-stream" style={{opacity:.16}} aria-hidden="true" viewBox="0 0 400 1200" preserveAspectRatio="none"><defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c6ff2e" stopOpacity=".04"/><stop offset=".36" stopColor="#c6ff2e" stopOpacity=".75"/><stop offset=".72" stopColor="#a8e61d" stopOpacity=".26"/><stop offset="1" stopColor="#c6ff2e" stopOpacity=".04"/></linearGradient></defs><g fill="none" stroke={'url(#'+id+')'}><path className="precision-stream-halo" d="M345 -80 C420 130 56 120 166 330 S470 535 255 710 S-22 930 126 1260" strokeWidth="26"/>{Array.from({length:9},(_,i)=><path key={i} d={'M'+(345+i*4)+' -80 C'+(420+i*8)+' 130 '+(56+i*3)+' 120 '+(166+i*3)+' 330 S'+(470-i*4)+' 535 '+(255+i*5)+' 710 S'+(-22+i*3)+' 930 '+(126+i*4)+' 1260'} strokeWidth={i===3?2:.65} opacity={i===3?.9:.2+i*.04}/>)}</g></svg></>}
export function PrecisionHeading({kicker,first,accent,subtitle}){return <header className="precision-heading">{!kicker.startsWith('01')&&<img className="scene-header" alt="" src={scenes[{'02':3,'05':1,'06':0}[kicker.slice(0,2)]??2]}/>}<p className="precision-kicker">{kicker}</p><h2>{first}{accent==='.'?<span>.</span>:<> <em>{accent}</em></>}</h2><p>{subtitle}</p></header>}
export function WorkoutArtwork({day,index}){return <div className="precision-workout-art cinematic-athlete" aria-hidden="true"><img src={workoutScene(day,index)} alt="" draggable="false"/></div>}
export function RestDial({remaining,total}){const frac=Math.min(1,Math.max(0,remaining/Math.max(1,total)));return <svg className="precision-rest-dial" viewBox="0 0 64 64" aria-label={'Rest: '+remaining+' seconds'} role="img"><circle cx="32" cy="32" r="27" stroke="#ffffff19" strokeWidth="4" fill="none"/><circle cx="32" cy="32" r="27" stroke="#c6ff2e" strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray={2*Math.PI*27} strokeDashoffset={2*Math.PI*27*(1-frac)} transform="rotate(-90 32 32)"/><text x="32" y="36" textAnchor="middle" fill="#f5f5f2" fontSize="13" fontWeight="700">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</text></svg>}
function dateKey(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function ActivityOverview({history}){const now=new Date(),days=Array.from({length:7},(_,i)=>{const d=new Date(now);d.setDate(now.getDate()-6+i);const key=dateKey(d),rows=history.filter(h=>{let t=new Date(h.date);return Number.isFinite(t.getTime())&&dateKey(t)===key});return {label:d.toLocaleDateString('en-IN',{weekday:'short'}),count:rows.length,minutes:rows.reduce((n,h)=>n+Math.max(0,Number(h.durationMin)||0),0)}});const max=Math.max(1,...days.map(d=>d.minutes)),count=days.reduce((n,d)=>n+d.count,0),total=days.reduce((n,d)=>n+d.minutes,0);return <section className="glass-panel precision-activity p-4"><div className="precision-section-line"><h3><TrendingUp size={16}/> Activity / last 7 days</h3><small>{count} sessions · {total} min</small></div>{!count?<p className="precision-empty">Complete a workout to see your real activity here.</p>:<div className="precision-bar-chart" role="img" aria-label={days.map(d=>d.label+' '+d.minutes+' min').join(', ')}>{days.map((d,i)=><div key={i}><span>{d.minutes||'—'}</span><div className="precision-bar-track"><i style={{height:d.minutes/max*100+'%'}}/></div><small>{d.label}</small></div>)}</div>}</section>}

function MacroRing({value,target}){const pct=Number(target)>0?Math.max(0,Math.min(100,Math.round(value/target*100))):null;return <svg viewBox="0 0 54 54" className="precision-macro-ring" role="img" aria-label={pct===null?'Target not set':pct+'% of target'}><circle cx="27" cy="27" r="23" stroke="#ffffff16" fill="none" strokeWidth="4"/><circle cx="27" cy="27" r="23" stroke="#c6ff2e" fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray={2*Math.PI*23} strokeDashoffset={2*Math.PI*23*(1-(pct||0)/100)} transform="rotate(-90 27 27)"/><text x="27" y="31" textAnchor="middle" fill="#f5f5f2" fontSize="10" fontWeight="700">{pct===null?'—':pct+'%'}</text></svg>}
export function DashboardMetrics({totals,profile,streak,history}){const now=new Date(),monday=new Date(now);monday.setHours(0,0,0,0);monday.setDate(now.getDate()-(now.getDay()+6)%7);const week=history.filter(h=>{const t=Date.parse(h.date);return t>=monday.getTime()&&t<=now.getTime()}).length;return <div className="precision-metric-grid">{[['Calories',Flame,totals.calories,profile.calorieTarget,'kcal'],['Protein',Utensils,totals.protein,profile.proteinTarget,'g']].map(([label,Icon,value,target,unit])=><section className="glass-panel precision-metric" key={label}><div className="precision-metric-label"><Icon size={15}/><span>{label}</span></div><div className="precision-metric-main"><div><strong>{Math.round(value||0).toLocaleString()}</strong><small>/ {target||'—'} {unit}</small></div><MacroRing value={value} target={target}/></div></section>)}{[['Streak',Zap,streak,'days'],['This week',CalendarDays,week,profile.trainingDaysPerWeek?' / '+profile.trainingDaysPerWeek+' sessions':'sessions']].map(([label,Icon,value,unit])=><section className="glass-panel precision-metric" key={label}><div className="precision-metric-label"><Icon size={15}/>{label}</div><div className="precision-metric-main"><div><strong>{value}</strong><small>{unit}</small></div></div></section>)}</div>}
export function WeightTrend({logs,profile,onLog}){const values=logs.filter(x=>Number.isFinite(Number(x.weight))&&Number(x.weight)>0).slice().reverse().sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(-12);const latest=values.at(-1),first=values[0];const current=latest?.weight??profile.bodyWeightKg;const low=Math.min(...values.map(x=>Number(x.weight))),high=Math.max(...values.map(x=>Number(x.weight))),span=Math.max(1,high-low);const points=values.map((x,i)=>[14+(i/Math.max(1,values.length-1))*292,100-((Number(x.weight)-low)/span)*82]);const path=points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');return <section className="glass-panel p-4 precision-weight"><div className="precision-section-line"><h3>Body weight trend</h3><button className="precision-link" onClick={onLog}>Log weight <ArrowUpRight size={15}/></button></div><div className="precision-weight-stat"><strong>{Number.isFinite(Number(current))?Number(current).toFixed(1):'—'} <small>kg</small></strong><span>{latest?'Latest measurement':'Profile baseline'}{values.length>1?' · '+(Number(latest.weight)-Number(first.weight)>=0?'+':'')+(Number(latest.weight)-Number(first.weight)).toFixed(1)+' kg':''}</span></div>{values.length<2?<p className="precision-empty">Log two measurements in Body Lab to see a real weight trend.</p>:<><svg viewBox="0 0 320 112" role="img" aria-label="Recorded body weight trend" className="precision-weight-chart">{[18,45,72,100].map(y=><path key={y} d={'M10 '+y+' H310'} stroke="#ffffff18" strokeDasharray="3 6"/>)}<path d={path+' L306 107 L14 107 Z'} fill="#c6ff2e12"/><path d={path} stroke="#c6ff2e" strokeWidth="2.4" fill="none" strokeLinejoin="round"/>{points.map(([x,y],i)=><circle cx={x} cy={y} r={i===points.length-1?4:2.5} key={i} fill="#c6ff2e"/>)}</svg><div className="precision-section-line"><small>{first.date}</small><small>{latest.date}</small></div></>}</section>}
export function RecentMilestones({history,db,unit,onView}){const best=new Map(),records=[];for(const h of history.slice().sort((a,b)=>Date.parse(a.date)-Date.parse(b.date))){for(const ex of h.exercises||[]){const sets=(ex.sets||[]).filter(s=>s.done&&Number.isFinite(s.weightKg)&&s.weightKg>0&&Number.isFinite(s.reps)&&s.reps>0);if(!sets.length)continue;const score=s=>s.weightKg*(1+s.reps/30);const set=sets.reduce((a,b)=>score(b)>score(a)?b:a);const old=best.get(ex.exerciseId);const val=score(set);if(old===undefined||val>old+.5){best.set(ex.exerciseId,val);records.push({id:h.id+'-'+ex.exerciseId,name:db[ex.exerciseId]?.name||ex.exerciseId,date:h.date,weight:set.weightKg,reps:set.reps,baseline:old===undefined})}}}const recent=records.reverse().slice(0,3);const display=w=>Math.round(w*(unit==='lb'?2.20462262:1)*10)/10;return <section className="glass-panel p-4"><div className="precision-section-line"><h3><Trophy size={16}/> Recent records</h3>{onView&&<button className="precision-link" onClick={onView}>View progress <ArrowUpRight size={14}/></button>}</div>{recent.length?recent.map(r=><div className="precision-record" key={r.id}><Dumbbell size={19}/><div><strong>{r.name}</strong><small>{r.baseline?'First recorded lift':'Improved estimated 1RM'}</small></div><strong className="precision-record-value">{display(r.weight)} {unit} × {r.reps}</strong></div>):<p className="precision-empty">Your recorded lifts and milestones will appear here.</p>}</section>}
