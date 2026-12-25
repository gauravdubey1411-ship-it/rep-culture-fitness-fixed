import {tone} from './tone.js';
import {GlassLens} from '@/components/liquid-glass/glass-lens';
import {GlassDial,SlideStart} from './reference-glass.jsx';
import React, { useEffect, useRef, useState } from "react";
import { Geolocation } from "@capacitor/geolocation";
import {
  android,
  permission,
  watch,
  clearWatch,
  settings,
  journal,
} from "./run-location.js";
import { registerPlugin } from "@capacitor/core";
import RunMap from "./RunMap.jsx";
import {
  MapPin, Timer, Gauge, Flame, Mountain, ChevronLeft, MoreHorizontal, Activity,
  Bike,
  Footprints,
  Zap,
  Flag,
  Monitor,
  Play,
  Pause,
  Square,
  Lock,
  Unlock,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
const live = registerPlugin("RepLive");

import {
  readRunDraft,
  writeRunDraft,
  clearRunDraft,
  formatPace,
  marathonProgress,
} from "./run-draft.js";
import { assessFix, distanceMetres, GAP_MS, replayNativeSegment, splitRoute } from "./gps-recovery.js";
import {projectRecordedRoute} from './route-overlay.js';
import { SceneImage } from "./rep-visuals.jsx";
import { runLive } from "./rep-live.jsx";
import { feedback, announceBeta, stopAudio } from "./rep-feedback.js";
export { distanceMetres } from "./gps-recovery.js";
const clock = (s) => {
  s = Math.max(0, Math.floor(s));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
};
export default function RunPanel({
  visible,
  weight,
  weeklyGoal=3, command, chimes,
  name,
  runs = [],
  onSave,
  onClose, onPlan, planName, minimize,
  onShare,
  haptics = true,
  audio = false,
  initialMode = "Outdoor run",
  notifications = false,
  draftKey,
}) {
  const [recovered,setRecovered] = useState(()=>readRunDraft(draftKey));
  const [mode, setMode] = useState(recovered?.mode || initialMode),
    [status, setStatus] = useState(recovered ? "paused" : "idle"),
    [error, setError] = useState(""),
    [metres, setMetres] = useState(recovered?.metres || 0),
    [seconds, setSeconds] = useState(recovered?.elapsed || 0),
    [points, setPoints] = useState(recovered?.points || []),
    [signal, setSignal] = useState("Waiting"),
    [summary, setSummary] = useState(null);
  const runtime = useRef({
    status: recovered ? "paused" : "idle",
    id: null,
    epoch: 0,
    started: 0,
    elapsed: recovered?.elapsed || 0,
    metres: recovered?.metres || 0,
    points: recovered?.points || [],
    last: null,
    lastSignal: 0,
    lastPersist: 0,
    saveId: recovered?.saveId || null,
    nativeSegment: recovered?.nativeSegment || null,
    reconciliation: null,
    finishing: false,
    gaps: recovered?.gaps || 0,
    lastKm: Math.floor((recovered?.metres || 0) / 1000),
    mode: recovered?.mode || initialMode,
  });
  const [position, setPosition] = useState(null),
    [target, setTarget] = useState(recovered?.target || ""),
    [paceGoal, setPaceGoal] = useState(recovered?.paceGoal || ""),
    [durationGoal, setDurationGoal] = useState(recovered?.durationGoal || ""),
    [locked, setLocked] = useState(false),
    [compact, setCompact] = useState(false),
    [reconciling, setReconciling] = useState(false),
    [goalKind,setGoalKind]=useState("distance"),
    [historyFilter,setHistoryFilter]=useState("All"),
    [liveStats,setLiveStats]=useState(false);
  const r = runtime.current;
  const onSaveRef=useRef(onSave);onSaveRef.current=onSave;
 const tokenRef=useRef(0),consumed=useRef(null);
 useEffect(()=>{
  if(!command||consumed.current===command)return;
  consumed.current=command;
  if(locked||!tokenRef.current||command.session!==tokenRef.current||r.finishing||r.reconciliation)return;
  if(command.route==='run_pause'&&r.status==='running')void pause();
  if(command.route==='run_resume'&&r.status==='paused')void start();
 },[command]);
  const stopWatch = async (strict=false) => {
    r.epoch++;
    const id = r.id;
    if(id===null)return true;
    try{await clearWatch(id,true);if(r.id===id)r.id=null;return true}
    catch(e){if(strict)throw e;setError("Could not stop GPS service. Retry.");return false}
  };
  const elapsed = () =>
    r.elapsed + (r.status === "running" ? (Date.now() - r.started) / 1000 : 0);
  useEffect(() => {
    const t = setInterval(() => {
      setSeconds(elapsed());
      if (
        r.status === "running" &&
        r.mode !== "Treadmill" &&
        (r.lastSignal || r.started) &&
        Date.now() - (r.lastSignal || r.started) > GAP_MS
      ) {
        if (r.last) {
          r.last = null;
          r.gaps++;
        }
        setSignal("GPS lost — waiting for recovery");
      }
    }, 500);
    return () => {
      clearInterval(t);
      stopWatch();
      if (android && r.nativeSegment) void journal.end({token:r.nativeSegment.token}).catch(()=>{});
    };
  }, []);
  const persist = () => {
    r.lastPersist = Date.now();
    if (!["running", "paused"].includes(r.status)) return true;
    const ok = writeRunDraft(draftKey, {
        mode: r.mode,
        elapsed: elapsed(),
        metres: r.metres,
        points: r.points,
        gaps: r.gaps,
        target, paceGoal, durationGoal, nativeSegment:r.nativeSegment, saveId:r.saveId,
      });
    if(!ok) setError("Unable to save activity recovery data. Check available storage.");
    return ok;
  };
  useEffect(() => {
    const t = setInterval(persist, 5000);
    return () => clearInterval(t);
  }, [draftKey, target, paceGoal, durationGoal]);

  const reconcile = () => {
    if(!android || !r.nativeSegment) return Promise.resolve(true);
    if(r.reconciliation) return r.reconciliation;
    const segment=r.nativeSegment;
    setReconciling(true);
    r.reconciliation=(async()=>{
      try {
        await journal.end({token:segment.token});
        const {points:raw}=await journal.read({token:segment.token});
        const restored=replayNativeSegment(r.points,segment,raw,r.mode);
        if(restored){r.points=restored.points;r.metres=restored.metres;r.gaps=restored.gaps;r.elapsed=Math.max(r.elapsed,restored.elapsed);r.lastKm=Math.floor(r.metres/1000);setPoints([...r.points]);setMetres(r.metres);setSeconds(r.elapsed);}
        r.nativeSegment=null;
        if(!persist()){r.nativeSegment=segment;return false;}
        await journal.clear({token:segment.token}).catch(()=>{});
        return true;
      }catch(e){setError("Native GPS recovery could not complete. Retry before resuming or saving.");return false;}
      finally{r.reconciliation=null;setReconciling(false);}
    })();
    return r.reconciliation;
  };
  useEffect(()=>{if(android&&r.nativeSegment)void reconcile();},[]);
  const swipe = useRef(),
    pending = useRef(false);
  const locate = async () => {
    if (pending.current || mode === "Treadmill") return;
    const token = r.epoch;
    pending.current = true;
    setError("");
    setSignal("Locating…");
    try {
      await permission();
      const p = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 18000,
        maximumAge: 5000,
      });
      if (token !== r.epoch) return;
      setPosition({ lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy });
      setSignal("GPS ±" + Math.round(p.coords.accuracy) + " m");
    } catch (e) {
      if (token === r.epoch) {
        setError(e.message || "Check location access.");
        setSignal("Enable GPS");
      }
    } finally {
      pending.current = false;
    }
  };
  useEffect(() => {
    if (!visible || mode === "Treadmill" || status !== "idle" || !android)
      return;
    let cancelled = false;
    Geolocation.checkPermissions()
      .then((p) => {
        if (cancelled) return;
        if (p.location === "granted") locate();
        else setSignal("Enable GPS");
      })
      .catch(() => {
        if (!cancelled) setError("Turn on Location and tap Enable GPS.");
      });
    return () => {
      cancelled = true;
    };
  }, [visible, mode, status]);
  const start = async () => {
    if (r.status === "running" || r.status === "starting" || r.finishing || r.reconciliation) return;
    if(r.points.length>=45000){setError("Save this long activity before continuing.");return;}
    if(r.id!==null){try{await stopWatch(true)}catch{setError("Could not stop the prior GPS service.");return;}}
    if (r.nativeSegment && !(await reconcile())) return;
    r.status = "starting";
    setStatus("starting");
    setError("");
    const token = ++r.epoch;
    try {
      if (mode !== "Treadmill") await permission();
      if (token !== r.epoch) return;
      r.status = "running";
      r.saveId ||= globalThis.crypto?.randomUUID?.() || String(Date.now());
      r.started = Date.now();tokenRef.current=r.started;tone("start",chimes);
      r.last = null;
      r.lastSignal = 0;
      r.mode = mode;
      setSignal(mode === "Treadmill" ? "Indoor" : "Acquiring GPS");
      if(android && mode !== "Treadmill") {
        r.nativeSegment={token:globalThis.crypto.randomUUID(),baseCount:r.points.length,baseMetres:r.metres,baseGaps:r.gaps,baseElapsed:r.elapsed,started:r.started};
        const journalToken=r.nativeSegment.token;
        if(!persist())throw Error("Cannot save activity recovery data");
        await journal.begin({token:journalToken});
        if(token!==r.epoch){await journal.end({token:journalToken});return;}
      }else if(!persist())throw Error('Cannot save activity recovery data');
      setStatus("running");
      setRecovered(null);
      feedback("tap", haptics);
      announceBeta("Activity started", audio);
      if (mode === "Treadmill") return true;
      const id = await watch((p, e) => {
        if (token !== r.epoch || r.status !== "running") return;
        if (e?.code === "NOT_AUTHORIZED" || e?.code === 1) {
          pause();
          setError("Allow precise location in App settings, then resume.");
          return;
        }
        if (e || !p) {
          if (r.last) {
            r.last = null;
            r.gaps++;
          }
          setSignal("GPS lost — waiting for recovery");
          return;
        }
        const { latitude: lat, longitude: lon, accuracy } = p.coords;
        const fix = {
          lat,
          lon,
          accuracy,
          t: p.timestamp,
          elapsed: elapsed(),
          alt:
            p.coords.altitudeAccuracy != null && p.coords.altitudeAccuracy <= 15
              ? p.coords.altitude
              : null,
        };
        const result = assessFix(r.last, fix, Date.now(), r.lastSignal, r.mode);
        if (result.kind === "weak" || result.kind === "reject") {
          setSignal("Weak GPS — filtering inaccurate fixes");
          return;
        }
        setPosition(fix);
        r.lastSignal = fix.t;
        setSignal("GPS ±" + Math.round(fix.accuracy) + " m");
        setError("");
        if (result.kind === "still") return;
        r.last = result.point;
        r.metres += result.distance;
        r.points.push(result.point);
        // Bound full-draft serialization on long routes; also persist when pausing or hiding.
        if (Date.now() - r.lastPersist >= 5000&&!persist()){void pause();return;}
        if(r.points.length>=45000){void pause();setError('Long activity paused to protect the recorded route. Save before continuing.');return;}
        setMetres(r.metres);
        setPoints([...r.points]);
        const km = Math.floor(r.metres / 1000);
        if (km > r.lastKm) {
          r.lastKm = km;tone("pace",chimes);
          feedback("milestone", haptics);
          announceBeta(
            km + " kilometre" + (km === 1 ? "" : "s") + " completed",
            audio,
          );
        }
      });
      if (token !== r.epoch) {await clearWatch(id);return false;}
      r.id = id;
      return r.status === "running";
    } catch (e) {
      if (token !== r.epoch) return;
      stopWatch();
      if (r.status === "running") r.elapsed = elapsed();
      r.status = r.elapsed > 0 ? "paused" : "idle";
      setStatus(r.status);
      persist();
      if(r.nativeSegment)void reconcile();
      setSignal("GPS unavailable — retry");
      setError(
        String(e?.message || "Could not start GPS") +
          " — check that Location is on and precise location is allowed.",
      );
    }
  };
  const pause = async () => {
    if (r.status !== "running" && r.status !== "starting") return;
    r.elapsed = elapsed();
    r.status = "paused";tokenRef.current=Date.now();
    const stopping=stopWatch();
    setSeconds(r.elapsed);
    setStatus("paused");
    persist();
    feedback("tap", haptics);
    stopAudio();
    const stopped=await stopping;
    const reconciled=await reconcile();
    return stopped&&reconciled;
  };
  const finish = async () => {
    if (r.finishing || (r.status !== "paused" && r.status !== "running")) return;
    r.finishing=true;
    try{
    if(r.status==="running"&&!(await pause()))return;
    if(r.id!==null){try{await stopWatch(true)}catch{setError("Stop GPS successfully before saving.");return;}}
    if(r.nativeSegment && !(await reconcile()))return;
    if (r.elapsed < 5) {
      setError("Record at least 5 seconds before saving.");
      return;
    }
    if (mode !== "Treadmill" && r.metres === 0) {
      r.finishing=false;
      setError("");
      if(window.confirm("No GPS distance was recorded. Discard this run? Cancel keeps it paused so you can resume.")) await discard(false);
      return;
    }
    if (r.status === "saved") return;
    const entry = {
      target,
      paceGoal,
      durationGoal,
      id: r.saveId ||= globalThis.crypto?.randomUUID?.() || String(Date.now()),
      date: new Date().toISOString(),
      mode,
      seconds: Math.round(r.elapsed),
      metres: Math.round(r.metres),
      points: [...r.points],
      gpsGaps: r.gaps,
    };
    if(onSaveRef.current(entry)!==true){persist();setError("Activity not saved. Your draft is retained. Free storage or export a backup, then retry.");return;}
    r.status = "saved";
    setStatus("saved");
    clearRunDraft(draftKey);
    setSummary(entry);
    feedback("success", haptics);
    tone("finish",chimes);announceBeta("Activity saved", audio);
    }finally{r.finishing=false;}
  };
  const discard = async (confirmDiscard=true) => {
    if(r.finishing || r.status==="starting" || r.reconciliation) return;
    if(confirmDiscard&&!window.confirm("Discard this unfinished activity? Saved run history will be kept."))return;
    r.finishing=true;
    setReconciling(true);
    try{
      await stopWatch(true);
      r.status="paused";
      r.started=0;
      if(android&&r.nativeSegment){
        const token=r.nativeSegment.token;
        await journal.end({token});
        await journal.clear({token});
        r.nativeSegment=null;
      }
      clearRunDraft(draftKey);
      r.status="idle";r.saveId=null;r.elapsed=0;r.metres=0;r.points=[];r.last=null;r.lastSignal=0;r.lastPersist=0;r.gaps=0;r.lastKm=0;
      setStatus("idle");setSeconds(0);setMetres(0);setPoints([]);setRecovered(null);setLocked(false);setCompact(false);setLiveStats(false);setSummary(null);setError("");setSignal("Waiting");stopAudio();
    }catch(e){setStatus("paused");setError("Could not clear native activity recovery. Retry discard; saved history is unchanged.");}
    finally{r.finishing=false;setReconciling(false);}
  };
  const close = async () => {
    if(r.finishing||r.reconciliation||r.status==="starting")return;
    if(r.status!=="idle"&&r.status!=="saved"){minimize?.();return;}
    setReconciling(true);
    try{
      await stopWatch(true);
      if(android&&r.nativeSegment){const token=r.nativeSegment.token;await journal.end({token});await journal.clear({token});r.nativeSegment=null;}
      if(r.status==="saved")clearRunDraft(draftKey);
      onClose();
    }catch{setError("Unable to stop native tracking. Retry before closing.")}
    finally{setReconciling(false);}
  };
  useEffect(() => {
    const visibility = () => {
      if (!document.hidden || r.status !== "running") return;
      if (!android) pause();
      else persist();
    };
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, [draftKey, target, paceGoal, durationGoal]);
  useEffect(() => {
    if (!notifications || !["running", "paused"].includes(status)) {
      void runLive(false, "", "");
      return;
    }
    void runLive(
      true,
      "REP RUN · " + mode,
      (status === "paused" ? "Paused · " : "") +
        (metres / 1000).toFixed(2) +
        " km"+(status==="paused"?" · "+clock(seconds):""),
      {token:tokenRef.current,locked,paused:status==="paused",elapsed:Math.round(seconds*1000)}
    );
  }, [notifications, status, locked, mode, Math.floor(seconds / 15)]);
  useEffect(
    () => () => {
      void runLive(false, "", "");
    },
    [],
  );
  const pace = formatPace(metres, seconds);
  const active = status !== "idle" && !summary;
  const indoor = mode === "Treadmill";
  const goal = mode === "Marathon" ? 42.195 : Number(target);
  const km = metres / 1000;
  const speed = seconds ? (km * 3600) / seconds : 0;
  const calories =
    weight && km
      ? Math.round(weight * km * (mode === "Walking" ? 0.55 : mode === "Cycling" ? 0.35 : 1))
      : null;
  const splits = [],
    history = runs.filter((x) => x.mode === mode && x.id !== summary?.id);
  let prev = 0,
    alt = null,
    gain = 0,
    dist = 0;
  if (summary || (active && liveStats))
    for (let i = 0; i < points.length; i++) {
      const p = points[i],
        before = points[i - 1];
      if (!before || p.segmentStart) {
        alt = p.alt;
        continue;
      }
      if (
        Number.isFinite(p.alt) &&
        (!Number.isFinite(alt) || Math.abs(p.alt - alt) >= 4)
      ) {
        if (Number.isFinite(alt)) gain += Math.max(0, p.alt - alt);
        alt = p.alt;
      }
      const delta = distanceMetres(before, p);
      dist += delta;
      const mark = (splits.length + 1) * 1000;
      if (
        dist >= mark &&
        delta &&
        Number.isFinite(p.elapsed) &&
        Number.isFinite(before.elapsed)
      ) {
        const t =
          p.elapsed - ((dist - mark) / delta) * (p.elapsed - before.elapsed);
        splits.push(t - prev);
        prev = t;
      }
    }
  const latest=points.at(-1), prior=points.length>1?points[points.length-2]:null;
  const recentSpeed=status==="running"&&latest&&prior&&!latest.segmentStart&&Date.now()-latest.t<10000&&latest.t>prior.t?distanceMetres(prior,latest)/((latest.t-prior.t)/1000)*3.6:0;
  const today=new Date(), monday=new Date(today);
  monday.setHours(0,0,0,0);monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
  const logged=runs.filter(x=>!String(x.id).startsWith('seed_')&&Number(x.seconds)>0&&Date.parse(x.date)<=today.getTime());
  const week=logged.filter(x=>Date.parse(x.date)>=monday.getTime());
  const weekDistance=week.reduce((s,x)=>s+(Number(x.metres)||0),0);
  const movingSeconds=week.reduce((s,x)=>s+(x.metres>0?Number(x.seconds):0),0);
  const weeks=new Set(logged.map(x=>{const d=new Date(x.date);return Math.floor((Date.UTC(monday.getFullYear(),monday.getMonth(),monday.getDate())-Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())+6*86400000)/604800000)}));
  let streak=0;const offset=weeks.has(0)?0:1;while(weeks.has(streak+offset))streak++;
  const runGoal=Math.max(1,Number(weeklyGoal)||3);
  const visibleRuns=runs.filter(x=>historyFilter==="All"||x.mode===historyFilter);
  const monthRuns=runs.filter(x=>{const d=new Date(x.date),n=new Date();return d.getMonth()===n.getMonth()&&d.getFullYear()===n.getFullYear()});
  const [seeAll,setSeeAll]=useState(false);
  useEffect(()=>{if(visible)window.scrollTo(0,0)},[visible,active,summary]);
  const ascent=React.useMemo(()=>{
    let total=0,valid=false;
    for(const session of week){
      let last;
      for(const p of session.points||[]){
        if(p.segmentStart)last=undefined;
        if(!Number.isFinite(p.alt))continue;
        if(last==null)last=p.alt;
        else {valid=true;if(Math.abs(p.alt-last)>=4){total+=Math.max(0,p.alt-last);last=p.alt}}
      }
    }
    return valid?Math.round(total):'—';
  },[runs,week.length]);
  const statusBox = (
    <>
      {error && (
        <div role="alert" className="run-warning">
          {error}
          {android && (
            <div>
              <button onClick={() => live.locationSettings()}>
                GPS settings
              </button>
              <button onClick={settings}>App settings</button>
            </div>
          )}
        </div>
      )}
    </>
  );
  const stats = (
    <div className="run-stats">
      {[
        [pace, "Avg pace /km"],
        [clock(seconds), "Active duration"],
        [speed ? speed.toFixed(1) : "—", "Avg km/h"],
      ].map(([v, k]) => (
        <div key={k}>
          <strong>{v}</strong>
          <small>{k}</small>
        </div>
      ))}
    </div>
  );
  const map = (
    <RunMap
      key={summary ? "review" : "track"}
      visible={visible}
      indoor={indoor}
      position={summary ? null : position}
      points={points}
      summary={!!summary}
      locate={locate}
    />
  );
  if (summary)
    return (
      <section className="run-ui review">
        <div className="rc-runbar">
          <button onClick={onClose} aria-label="Back to home"><ChevronLeft/></button>
          <div><strong>Run Summary</strong><small>{new Date(summary.date).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})} · {mode}</small></div>
          <button aria-label="Share activity" onClick={()=>onShare(summary)}><MoreHorizontal/></button>
        </div>
        <h2 className="sr-only">Run Complete!</h2>
        {!indoor && map}
        <div className="rc-result">
          {(indoor?[[Timer,clock(seconds),"Active time"]]:[
          [MapPin,km.toFixed(2)+" km","Distance"],[Timer,clock(seconds),"Time"],
          [Timer,pace,"Avg pace /km"],[Gauge,speed.toFixed(1)+" km/h","Avg speed"],
          [Flame,calories==null?"—":"≈ "+calories+" kcal","Calories"],[Mountain,Number.isFinite(alt)?Math.round(gain)+" m":"—","Elev. gain"]
          ]).map(([Icon,value,label])=><div key={label}><Icon/><div><strong>{value}</strong><small>{label}</small></div></div>)}
        </div>
        {!indoor&&points.length>1&&<RouteReview points={points}/>}
        <section className="rc-previous"><div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><h3>Previous sessions</h3>{history.length>3&&<button onClick={()=>setSeeAll(v=>!v)}>{seeAll?'Less':'See all ›'}</button>}</div>
        {!history.length&&<small>Your first saved session in this mode.</small>}
        {history.slice(0,seeAll?history.length:3).map(x=><details key={x.id}><summary><RouteThumbnail points={x.points||[]}/><span>{indoor?clock(x.seconds):(x.metres/1000).toFixed(2)+' km'}<small>{new Date(x.date).toLocaleDateString()} · {indoor?x.mode:clock(x.seconds)+' · '+formatPace(x.metres,x.seconds)+' /km'}</small></span><ChevronRight/></summary><p>{x.mode} · {new Date(x.date).toLocaleTimeString()}</p>{x.points?.length>0&&<HistoryMap points={x.points}/>}</details>)}</section>
        {history.length>0&&metres>Math.max(...history.map(x=>x.metres))&&<p>Personal record · Longest {mode}</p>}
        {splits.length>=2&&<section className="pro-panel"><strong>Fastest kilometre · {splits.indexOf(Math.min(...splits))+1}</strong><p>{formatPace(1000,Math.min(...splits))} / km · Last vs first {Math.round(splits.at(-1)-splits[0])} s</p></section>}
        {!!splits.length && (
          <div className="run-card">
            <h3>Kilometre splits</h3>
            {splits.map((t, i) => (
              <div className="split" key={i}>
                {i + 1} km <meter max={Math.max(...splits)} value={t} />
                {formatPace(1000, t)}
              </div>
            ))}
          </div>
        )}
        {summary.gpsGaps > 0 && (
          <p>GPS gaps: {summary.gpsGaps}. Missing distance excluded.</p>
        )}
        <button className="run-pill run-primary" aria-label="Done" onClick={onClose}>✓ Done · Activity saved</button>
        <button className="run-pill" onClick={() => onShare(summary)}>
          Create social card
        </button>
        
      </section>
    );
  return (
    <section className={"run-ui approved-run " + (active ? "tracking" : "run-home")}>
      {active?<div className="rc-runbar">
        <button disabled={locked||reconciling} onClick={minimize} aria-label="Minimize activity"><ChevronLeft/></button>
        <div><strong>{mode==='Outdoor run'?'Run':mode}</strong><small><i style={{color:status==='running'?'#12bc65':'#e8ad37'}}>●</i> {status==='running'?'Recording':status==='paused'?'Paused':'Locating'}</small></div>
        <button disabled={locked} aria-label="More activity stats" onClick={()=>setLiveStats(v=>!v)}><MoreHorizontal/></button>
      </div>:<header>
        <div>
          <p className="run-tag">● {active ? status==="running"?"Recording":status==="paused"?"Paused":"Locating" : "REP RUN"}</p>
          <h2>{active ? mode : "Run. Track. Improve."}</h2>
        </div>
        <button disabled={locked || reconciling} onClick={close}>
          Close
        </button>
      </header>}

      {!active&&<section className="rc-preflight">
        <div className="rc-photo" data-activity-art={mode==="Cycling"?"cycle":mode==="Walking"?"walk":mode==="Sprint"?"sprint":"run"}>
         {mode==="Walking"&&<div className="rc-walk-art" aria-hidden="true"><Footprints size={128} strokeWidth={0.75}/><span>WALK / EVERY STEP COUNTS</span></div>}
         <div className="rc-ready"><div>Ready to {mode==='Walking'?'walk':mode==='Cycling'?'ride':mode==='Sprint'?'sprint':'run'},<h2>{String(name||'Athlete').split(' ')[0]}</h2><small>{week.length} / {runGoal} weekly activities</small></div>
          <GlassDial label="WEEKLY ACTIVITY" display={Math.round(week.length*100/runGoal)+'%'} max={runGoal} value={week.length}/></div>
        </div>
        <div className="rep-run-choice-stack">
         <div className="rep-activity-lens relative isolate" role="radiogroup" aria-label="Choose activity" data-glass-host="">
          <GlassLens value={['Outdoor run','Walking','Cycling','Sprint'].includes(mode)?mode:null} surface="liquid"/>
          {[['Outdoor run','Run',Activity],['Walking','Walk',Footprints],['Cycling','Cycle',Bike],['Sprint','Sprint',Zap]].map(([value,label,Icon],i,options)=><button type="button" key={value} role="radio" data-value={value} value={value} aria-checked={mode===value} tabIndex={mode===value||(!['Outdoor run','Walking','Cycling','Sprint'].includes(mode)&&i===0)?0:-1} onClick={()=>{if(value===mode)return;r.epoch++;setMode(value);setError('');setSignal('Waiting');feedback('selection',haptics)}} onKeyDown={e=>{let next=e.key==='ArrowRight'||e.key==='ArrowDown'?(i+1)%4:e.key==='ArrowLeft'||e.key==='ArrowUp'?(i+3)%4:e.key==='Home'?0:e.key==='End'?3:null;if(next===null)return;e.preventDefault();const buttons=e.currentTarget.parentElement.querySelectorAll('[role=radio]');buttons[next]?.focus();buttons[next]?.click()}}>{mode===value&&<span aria-hidden="true" data-glass-highlight="" className="rep-activity-highlight rounded-full [[data-glass-moving]_&]:opacity-0"/>}<Icon aria-hidden="true"/><span className="rep-activity-name">{label}</span></button>)}
         </div>
        <button className="rc-plan" onClick={onPlan}><i/> Training plan · {planName}<ChevronRight size={15}/></button>
        </div>
        <div className="rc-streak"><div><small>WEEKLY STREAK</small><br/><b>{streak}</b> {streak===1?'week':'weeks'} in a row</div><Activity/></div>
        <div className="rc-trio"><div><Footprints/><b>{(weekDistance/1000).toFixed(2)}</b>km this week</div><div><Mountain/><b>{ascent}</b>gain · m</div><div><Zap/><b>{weekDistance?formatPace(weekDistance,movingSeconds):'—'}</b>avg pace /km</div></div>
        <SlideStart onStart={start} disabled={locked||reconciling} label="SLIDE TO START"/>
      </section>}
      {!indoor && (
        <button className="gps" onClick={locate}>
          {signal === "Waiting" ? "Enable GPS" : signal}
          {r.gaps ? " · " + r.gaps + " gaps" : ""}
        </button>
      )}
      {!active&&statusBox}
      {map}
      <div className="run-sheet">
        <button
          aria-label="Toggle run controls"
          className="grip"
          onClick={() => {
            if (!swipe.moved) setCompact(!compact);
            swipe.moved = false;
          }}
          onPointerDown={(e) => {
            swipe.moved = false;
            swipe.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={(e) => {
            if (Math.abs(e.clientY - swipe.current) > 10) {
              swipe.moved = true;
              setCompact(e.clientY > swipe.current);
            }
          }}
        >
          <i />
        </button>
        {active && <><div className="rc-live-clock">{clock(seconds)}</div>{!indoor&&<div className="rc-live-grid">{[[km.toFixed(2)+' km','Distance'],[recentSpeed>0?formatPace(1000,3600/recentSpeed):'—','Current pace /km'],[pace,'Avg pace /km'],[speed?speed.toFixed(1):'—','Avg km/h']].map(([n,l])=><div key={l}><strong>{n}</strong><small>{l}</small></div>)}</div>}<button className="run-pill live-stats-toggle" onClick={()=>setLiveStats(v=>!v)}>{liveStats?"Hide live stats":"Live stats"} <ChevronRight size={16}/></button>{liveStats&&<div className="live-detail"><div className="run-stats"><div><strong>{recentSpeed>0?formatPace(1000,3600/recentSpeed):"—"}</strong><small>Current pace /km</small></div><div><strong>{pace}</strong><small>Average pace /km</small></div><div><strong>{recentSpeed>0?recentSpeed.toFixed(1):"—"}</strong><small>Current km/h</small></div></div><h3>Kilometre splits</h3>{splits.length?splits.map((t,i)=><div className="split" key={i}>{i+1} km <span>{formatPace(1000,t)}</span></div>):<small>Complete one kilometre to see your first split.</small>}</div>}</>}
        {!active && !compact && (
          <>
            <div className="sports">
              {["Sprint", "Marathon", "Treadmill"].map((x) => {
                const Icon = x === "Sprint" ? Zap : x === "Marathon" ? Flag : Monitor;
                return (
                  <button
                    key={x}
                    aria-pressed={mode === x}
                    onClick={() => {
                      r.epoch++;
                      setMode(x);
                      setError("");
                      setSignal("Waiting");
                    }}
                  >
                    <Icon />
                    {x}
                  </button>
                );
              })}
            </div>
            <div className="run-goal-tabs"><strong>Goal (optional)</strong><div>{[["distance","Distance"],["time","Time"],["pace","Pace"]].filter(([k])=>!indoor||k==="time").map(([k,label])=><button key={k} aria-pressed={(indoor?"time":goalKind)===k} onClick={()=>setGoalKind(k)}>{label}</button>)}</div></div>
            <label className="run-card" hidden={!indoor&&goalKind!=="time"}>Duration goal <select value={durationGoal} onChange={(e) => setDurationGoal(e.target.value)}><option value="">Open</option>{[5,10,15,20,30,45,60,90,120].map(m => <option key={m} value={String(m)}>{m} min</option>)}</select></label>
            {!indoor && (
              <div className="targets">
                <label hidden={goalKind!=="distance"}>
                  Distance
                  <select
                    value={goal || ""}
                    disabled={mode === "Marathon"}
                    onChange={(e) => setTarget(e.target.value)}
                  >
                    <option value="">Open</option>
                    {[1, 3, 5, 10, 21.1, 42.195].map((x) => (
                      <option key={x} value={x}>
                        {x} km
                      </option>
                    ))}
                  </select>
                </label>
                <label hidden={goalKind!=="pace"}>
                  Pace /km
                  <select
                    value={paceGoal}
                    onChange={(e) => setPaceGoal(e.target.value)}
                  >
                    <option value="">Open</option>
                    {Array.from({ length: 19 }, (_, i) => 180 + i * 30).map(
                      (x) => (
                        <option key={x} value={x}>
                          {formatPace(1000, x)}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              </div>
            )}
          </>
        )}
        {active && !compact && Number(durationGoal) > 0 && <div className="run-card"><progress aria-label="Duration goal progress" value={Math.min(seconds, Number(durationGoal)*60)} max={Number(durationGoal)*60}/><small>{seconds >= Number(durationGoal)*60 ? "Duration goal reached" : clock(Number(durationGoal)*60-seconds)+" remaining"}</small></div>}
        {active && !compact && !indoor && (
          <div>
            {goal > 0 && (
              <>
                <progress value={km} max={goal} />
                <small>
                  {km >= goal
                    ? "Goal reached"
                    : (goal - km).toFixed(2) + " km left"}
                </small>
              </>
            )}
            {paceGoal && (
              <small>
                Target {formatPace(1000, +paceGoal)} /km ·{" "}
                {km
                  ? Math.abs(Math.round(seconds - km * paceGoal)) +
                    "s " +
                    (seconds > km * paceGoal ? "behind" : "ahead")
                  : "Waiting for distance"}
              </small>
            )}
            {liveStats && calories != null && <small>≈ {calories} kcal</small>}
          </div>
        )}
        {active&&statusBox}
        {reconciling&&<p className="reference-run-notice" role="status">Checking recovered GPS data…</p>}
        {recovered && status === "paused" && (
          <p className="reference-run-notice">Unfinished activity recovered. Resume it or discard it below.</p>
        )}
        {active&&!indoor&&metres===0&&status==="paused"&&<p className="reference-run-notice">No distance recorded. Resume with precise location outdoors or discard this attempt.</p>}
        <div className="run-actions">
          {active && (
            <button
              aria-label={locked ? "Unlock" : "Lock"}
              onClick={() => {setLocked(!locked);feedback("tap",haptics)}}
            >
              {locked ? <Unlock /> : <Lock />}
            </button>
          )}
          {!active?null:(
<button
            className="run-start"
            disabled={locked || reconciling || status === "starting"}
            onClick={status === "running" ? pause : start}
          >
            {status === "running" ? <Pause /> : <Play />}
            {status === "running"
              ? "Pause"
              : status === "paused"
                ? "Resume"
                : status === "starting"
                  ? "Locating…"
                  : indoor
                    ? "Start"
                    : "Start " + (mode === "Outdoor run" ? "Run" : mode)}
          </button>
          )}
          {active && (
            <button
              disabled={locked || reconciling || status === "starting"}
              aria-label="Finish & save"
              onClick={finish}
            >
              <Square />
            </button>
          )}
        </div>
        {active&&!locked&&status==="paused"&&<button type="button" className="reference-discard-run" disabled={reconciling} onClick={()=>discard()}>Discard unfinished activity</button>}
        {!indoor && (
          <small>
            {android ? "Background GPS requires location access. " : ""}Routes saved
            on device · Map tiles require internet.
          </small>
        )}
      </div>
      {!active && (
        <div className="run-card"><h3>Last 7 days</h3><div className="run-stats">{[[runs.filter(x=>Date.now()-new Date(x.date).getTime()>=0&&Date.now()-new Date(x.date).getTime()<7*86400000).length,"Activities"],[(runs.filter(x=>Date.now()-new Date(x.date).getTime()>=0&&Date.now()-new Date(x.date).getTime()<7*86400000).reduce((n,x)=>n+(Number(x.metres)||0),0)/1000).toFixed(1),"Distance km"],[clock(runs.filter(x=>Date.now()-new Date(x.date).getTime()>=0&&Date.now()-new Date(x.date).getTime()<7*86400000).reduce((n,x)=>n+(Number(x.seconds)||0),0)),"Active time"]].map(([v,k])=><div key={k}><strong>{v}</strong><small>{k}</small></div>)}</div></div>
      )}
      {!active && (
        <details>
          <summary>Run History · {runs.length}</summary>
          <div className="history-filters">{[["All","All"],["Outdoor run","Run"],["Cycling","Cycle"],["Walking","Walk"],["Sprint","Sprint"],["Marathon","Marathon"],["Treadmill","Treadmill"]].map(([v,label])=><button key={v} aria-pressed={historyFilter===v} onClick={()=>setHistoryFilter(v)}>{label}</button>)}</div>
          {visibleRuns.length===0&&<small>No activities for this filter yet.</small>}
          {visibleRuns.map((x) => (
            <details key={x.id} className="run-card">
              <summary className="history-row"><RouteThumbnail points={x.points}/><div><strong>{x.mode==="Treadmill"?clock(x.seconds):(x.metres/1000).toFixed(2)+" km"}</strong><small>{x.mode} · {new Date(x.date).toLocaleDateString()} · {formatPace(x.metres,x.seconds)} /km</small></div><ChevronRight size={18}/></summary>
              {x.points?.length > 0 && <><HistoryMap points={x.points} />{x.points.length>1&&<RouteReview points={x.points}/>}</>}
            </details>
          ))}
          <div className="run-card"><h3>This month</h3><div className="run-stats"><div><strong>{monthRuns.length}</strong><small>Activities</small></div><div><strong>{(monthRuns.reduce((n,x)=>n+(Number(x.metres)||0),0)/1000).toFixed(1)}</strong><small>Distance km</small></div><div><strong>{clock(monthRuns.reduce((n,x)=>n+(Number(x.seconds)||0),0))}</strong><small>Active time</small></div></div></div>
        </details>
      )}
    </section>
  );
}
function HistoryMap({ points }) {
  const [open, setOpen] = useState(false);
  return open ? (
    <RunMap summary points={points} />
  ) : (
    <button className="run-pill" onClick={() => setOpen(true)}>
      View route
    </button>
  );
}

function RouteThumbnail({points}){
 if(!Array.isArray(points)||points.length<2)return <Activity size={25}/>;
 const paths=projectRecordedRoute(points,{width:44,height:44,padding:5});
 return <svg className="history-trace" viewBox="0 0 44 44" aria-label="Recorded route outline">{paths.map((s,i)=><polyline key={i} points={s.map(p=>[p.x,p.y].join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>)}</svg>;
}

function RouteReview({points}){
 const [expanded,setExpanded]=useState(false);
 return <details className="hd-review" onToggle={e=>setExpanded(e.currentTarget.open)}>
   <summary>Replay route</summary>
   {expanded&&<RoutePlayback points={points}/>}
 </details>
}
function RoutePlayback({points}){
 const id=React.useId().replace(/:/g,'');
 const [index,seek]=useState(0),[playing,play]=useState(false);
 const route=React.useMemo(()=>{
   const latScale=Math.cos(points[0].lat*Math.PI/180);
   let length=0,minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
   const coords=points.map((p,i)=>{
     const x=p.lon*latScale,y=-p.lat;
     minX=Math.min(x,minX);minY=Math.min(y,minY);maxX=Math.max(x,maxX);maxY=Math.max(y,maxY);
     if(i&&!p.segmentStart)length+=distanceMetres(points[i-1],p);
     return {x,y,length,segmentStart:p.segmentStart,elapsed:p.elapsed};
   });
   const scale=Math.min(292/Math.max(1e-8,maxX-minX),144/Math.max(1e-8,maxY-minY));
   const path=coords.map((p,i)=>{
     p.x=160+(p.x-(minX+maxX)/2)*scale;p.y=85+(p.y-(minY+maxY)/2)*scale;
     return ((!i||p.segmentStart)?'M':'L')+p.x.toFixed(2)+' '+p.y.toFixed(2);
   }).join(' ');
   return {coords,path};
 },[points]);
 const end=points.length-1,p=route.coords[Math.min(index,end)];
 useEffect(()=>{
   if(!playing)return;
   let start=performance.now(),startIndex=index;
   const t=setInterval(()=>{
     const next=Math.min(end,startIndex+Math.floor((performance.now()-start)*end/12000));
     seek(next);if(next>=end)play(false);
   },60);
   return ()=>clearInterval(t);
 },[playing,end]);
 return <div className="hd-track">
   <svg viewBox="0 0 320 170" role="img" aria-label="Recorded GPS trace">
     <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="320" y1="0" y2="170"><stop stopColor="#9da8b3"/><stop offset="1" stopColor="#e6eaf0"/></linearGradient></defs>
     <path d={route.path} fill="none" stroke={'url(#'+id+')'} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
     <circle cx={p.x} cy={p.y} r="12" fill="#aebac642"/><circle cx={p.x} cy={p.y} r="6" stroke="white" strokeWidth="2.5" fill="#8d99a6"/>
   </svg>
   <div><button type="button" onClick={()=>{if(index===end)seek(0);play(!playing)}}>{playing?'Pause replay':'Play route'}</button>
   <output>{(p.length/1000).toFixed(2)} km · {Number.isFinite(p.elapsed)?clock(p.elapsed):'Point '+(index+1)}</output></div>
   <input type="range" aria-label="Route position" value={index} min={0} max={end} onChange={e=>{play(false);seek(Number(e.target.value))}}/>
 </div>
}
