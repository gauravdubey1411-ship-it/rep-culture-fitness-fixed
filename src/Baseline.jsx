import React, { useState, useRef } from "react";
import {GlassDateReel} from "@/prism-variants/glass-date-reel";
import {GlassButton} from "@/components/liquid-glass/glass-button";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Target,
  UserRound,
  Dumbbell,
  Activity,
  Zap,
  Footprints,
  Heart,
  Flame,
} from "lucide-react";
import "./sport.css";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
const rulerTick = () => { if (Capacitor.isNativePlatform()) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}); };
export function Birthday({ age, change, dob, changeDob }) {
  const now = new Date(),
    year = now.getFullYear();
  const initial = dob && /^\d{4}-\d{2}-\d{2}$/.test(dob) ? new Date(dob+'T00:00:00') : null;
  const [view, set] = useState(initial ? new Date(initial.getFullYear(),initial.getMonth(),1) : new Date(year - (Number(age)||20), now.getMonth(), 1)),
    [date, pick] = useState(initial),
    [manual, toggle] = useState(false), [reel,setReel]=useState(false);
  const calendarTouch = useRef(null);
  const y = view.getFullYear(),
    m = view.getMonth();
  const jump = (yr, mo) => {
    const next = new Date(yr, mo, 1);
    if (next.getFullYear() >= year - 121 && next.getFullYear() <= year - 13)
      set(next);
  };
  return (
    <div className="birth">
      <h3>
        Select your <span>Date of Birth.</span>
      </h3>
      <small>Your selected date stays in your setup draft; only your age is retained after setup.</small>
      {!manual && <GlassButton type="button" onClick={()=>setReel(v=>!v)}>{reel?"Use calendar":"Use glass date reel"}</GlassButton>}
      {!manual && reel && <div className="fit-panel"><GlassDateReel mode="date" aria-label="Date of birth" min={`${year-120}-01-01`} max={`${year-13}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`} defaultValue={dob||`${y}-${String(m+1).padStart(2,"0")}-01`} onValueChange={v=>{if(!v||!/^\d{4}-\d{2}-\d{2}$/.test(v))return;const d=new Date(v+"T00:00:00"),a=year-d.getFullYear()-Number(new Date(year,d.getMonth(),d.getDate())>now);if(a<13||a>120)return;pick(d);jump(d.getFullYear(),d.getMonth());changeDob?.(v);change(a)}}/></div>}
      {!manual && !reel && (
        <div className="fit-panel"
          onTouchStart={(e) => { const t = e.changedTouches[0]; calendarTouch.current = { x: t.clientX, y: t.clientY }; }}
          onTouchCancel={() => { calendarTouch.current = null; }}
          onTouchEnd={(e) => {
            const start = calendarTouch.current, end = e.changedTouches[0];
            calendarTouch.current = null;
            if (!start || !end) return;
            const dx = end.clientX - start.x, dy = end.clientY - start.y;
            if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) jump(y, m + (dx < 0 ? 1 : -1));
          }}>
          <div className="month">
            <button aria-label="Previous month" onClick={() => jump(y, m - 1)}>
              <ChevronLeft />
            </button>
            <select
              aria-label="Month"
              value={m}
              onChange={(e) => jump(y, +e.target.value)}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i}>
                  {new Date(y, i, 1).toLocaleString("en", { month: "long" })}
                </option>
              ))}
            </select>
            <select
              aria-label="Year"
              value={y}
              onChange={(e) => jump(+e.target.value, m)}
            >
              {Array.from({ length: 109 }, (_, i) => (
                <option key={i}>{year - 13 - i}</option>
              ))}
            </select>
            <button aria-label="Next month" onClick={() => jump(y, m + 1)}>
              <ChevronRight />
            </button>
          </div>
          <div className="days">
            {"SUN MON TUE WED THU FRI SAT".split(" ").map((x) => (
              <small key={x}>{x}</small>
            ))}
            {Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
              const d = new Date(y, m, i + 1),
                a = year - y - Number(new Date(year, m, i + 1) > now);
              return (
                <button
                  key={i}
                  style={i ? {} : { gridColumnStart: view.getDay() + 1 }}
                  disabled={a < 13 || a > 120}
                  aria-pressed={date?.getTime() === d.getTime()}
                  onClick={() => {
                    pick(d);
                    changeDob?.([y,String(m+1).padStart(2,'0'),String(i+1).padStart(2,'0')].join('-'));
                    change(a);
                  }}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="dob-summary">
            <CalendarDays />
            {date?.toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }) || "Select date"}
            <UserRound />
            {age ? age + " years" : "Age"}
          </div>
        </div>
      )}
      {manual && (
        <input
          className="precision-field"
          type="number"
          min="13"
          max="120"
          value={age}
          placeholder="Your age"
          onChange={(e) => {
            pick(null);
            changeDob?.('');
            change(e.target.value);
          }}
        />
      )}
      <button onClick={() => toggle(!manual)}>
        {manual ? "Use calendar" : "Enter age instead"}
      </button>
    </div>
  );
}
function Scale({
  title,
  value,
  change,
  height = false,
  imperial,
  toggle,
  placeholder,
}) {
  const [edit, setEdit] = useState(null);
  const drag = useRef(),
    ratio = imperial ? (height ? 1 / 2.54 : 2.20462262) : 1;
  const display = Number(value) * ratio,
    step = 0.1,
    max = height ? 260 : 500;
  const put = (n) => change(+Math.max(1, Math.min(max, n / ratio)).toFixed(2));
  const n = +display.toFixed(1);
  return (
    <div className={"scale fit-panel " + (height ? "height-scale" : "weight-scale")}>
      <b>{title}</b>
      <div className="units scale-unit-options">
        {(height ? ["cm", "ft"] : ["kg", "lb"]).map((u, i) => (
          <button
            key={u}
            aria-pressed={!!i === imperial}
            onClick={() => toggle(!!i)}
          >
            {u}
          </button>
        ))}
      </div>
      <div className="measure">
        <input
          type="number"
          inputMode="decimal"
          aria-label={title}
          placeholder={placeholder}
          step={step}
          onFocus={(e) => {
            setEdit(e.target.value);
            e.target.select();
          }}
          onBlur={() => setEdit(null)}
          value={
            edit !== null ? edit : value === "" ? "" : height ? n : n.toFixed(1)
          }
          onChange={(e) => {
            setEdit(e.target.value);
            if (e.target.value === "") change("");
            else put(+e.target.value);
          }}
        />
        {height ? (imperial ? "in" : "cm") : imperial ? "lb" : "kg"}
      </div>
      {height && value!=="" && <small className="measure-conversion">{Math.floor(Math.round(Number(value)/2.54)/12)}′ {Math.round(Number(value)/2.54)%12}″{imperial?` · ${Number(value).toFixed(1)} cm`:""}</small>}
      <div
        className="ticks"
        role="slider"
        tabIndex={0}
        aria-label={title + " ruler"}
        aria-valuenow={n}
        aria-valuemin={0}
        aria-valuemax={max * ratio}
        onKeyDown={(e) => {
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            put(n + (["ArrowUp", "ArrowRight"].includes(e.key) ? step : -step));
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            origin: e.clientX,
            n: n || Number(placeholder) * ratio,
            ticks: 0,
            lastHaptic: 0,
          };
        }}
        onPointerMove={(e) => {
          if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId))
            return;
          const diff = drag.current.origin - (e.clientX);
          const ticks = Math.round(diff / 6);
          if (ticks === drag.current.ticks) return;
          drag.current.ticks = ticks;
          put(drag.current.n + ticks * step);
          const now = Date.now();
          if (now - drag.current.lastHaptic > 70) {
            drag.current.lastHaptic = now;
            rulerTick();
          }
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onLostPointerCapture={() => (drag.current = null)}
      >
        {Array.from({ length: 5 }, (_, i) => {
          const val = Math.round(n) + i - 2;
          return (
            <span key={i}>{val > 0 && val <= max * ratio ? val : "·"}</span>
          );
        })}
      </div>
      <div className="nudges">
        {[-1, 1].map((d) => (
          <button
            key={d}
            aria-label={(d < 0 ? "Decrease " : "Increase ") + title}
            onClick={() => put((n || Number(placeholder) * ratio) + d * step)}
          >
            {d < 0 ? "−" : "+"}
          </button>
        ))}
      </div>
    </div>
  );
}
export function Baseline({ draft, update }) {
  const [imperial, setImperial] = useState(false);
  const feet=imperial, lb=imperial, setFeet=setImperial, setLb=setImperial;
  const delta =
    (draft.targetBodyWeightKg - draft.bodyWeightKg) * (lb ? 2.20462262 : 1);
  return (
    <>
      <div className="units baseline-units"><button aria-pressed={!imperial} onClick={()=>setImperial(false)}>Metric (cm / kg)</button><button aria-pressed={imperial} onClick={()=>setImperial(true)}>Imperial (ft/in / lb)</button></div>
      <div className="baseline">
        {["heightCm", "bodyWeightKg", "targetBodyWeightKg"].map((k, i) => (
          <Scale
            key={k}
            height={!i}
            title={["Height", "Current weight", "Target weight"][i]}
            value={draft[k]}
            change={(v) => update(k, v)}
            imperial={i ? lb : feet}
            toggle={i ? setLb : setFeet}
            placeholder={["170", "55", "60"][i]}
          />
        ))}
      </div>
      <div className="goal-strip fit-panel" aria-live="polite">
        <small>YOUR TARGET</small>
        <strong>
          {draft.bodyWeightKg && draft.targetBodyWeightKg
            ? delta === 0
              ? "Maintain weight"
              : Math.abs(delta).toFixed(1) +
                (lb ? " lb" : " kg") +
                (delta > 0 ? " to gain" : " to lose")
            : "Drag a ruler or tap a value"}
        </strong>
      </div>
    </>
  );
}
export function Goals({ value, change }) {
  return (
    <div className="goal-grid">
      {[
        "Muscle gain",
        "Fat loss",
        "Strength",
        "Aesthetic physique",
        "Athletic performance",
        "General fitness",
      ].map((x, i) => {
        const Icon = [Dumbbell, Flame, Zap, Target, Footprints, Heart][i];
        return (
          <button key={x} aria-pressed={value === x} onClick={() => change(x)}>
            <Icon />
            {x}
          </button>
        );
      })}
    </div>
  );
}
