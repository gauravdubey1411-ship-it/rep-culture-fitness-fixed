import BottomNav from './src/BottomNav.jsx';
import {useWhatsNew,WhatsNew} from './src/whats-new.jsx';
import {scrollRepPage} from './src/rep-scroll.js';
import {GlassButton} from '@/components/liquid-glass/glass-button';
import {GlassTabs} from '@/components/liquid-glass/glass-tabs';
import {Switch as RepSwitch} from '@/components/liquid-glass/controls/Switch';
import {useWorkoutClock} from './src/useWorkoutClock.js';
import {App as SystemApp} from '@capacitor/app';
import {Capacitor as DevicePlatform} from '@capacitor/core';
import {Sun as SunMode,Moon as MoonMode} from 'lucide-react';
import {EXPANDED_EXERCISES, EXTRA_EQUIPMENT, expandedAvailable, exerciseSearchText} from './src/exercise-expansion.js';
import CustomExerciseForm, {normalizeCustomExercises} from './src/custom-exercise.jsx';
import {tone} from './src/tone.js';
import {FocusedSet,WaterSurface,FuelDashboard,DailyHero,ReadinessCheck,ReadinessTrend,PeriodReview} from './src/reference-glass.jsx';
import {Birthday,Baseline,Goals} from './src/Baseline.jsx';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {Capacitor} from '@capacitor/core';
import {Camera as NativeCamera,CameraResultType,CameraSource} from '@capacitor/camera';
import {resizePhoto} from './src/online-ai.js';
import {estimateMealMacrosFromText} from './src/nutrition-engine.js';

import {AthleteHero,AthleteProfileHero,PerformanceRing,SceneImage} from './src/rep-visuals.jsx';
import RepSteps,{selectStepAccount} from './src/rep-steps.jsx';
import {clearLive,useLiveSurfaces,LivePreferences} from './src/rep-live.jsx';
import {NotificationCentre,usePersonalNotifications,clearPersonalNotifications} from './src/notification-centre.jsx';
import {useRepAccount,AccountPanel} from './src/rep-account.jsx';
import {feedback,announceBeta,stopAudio,testHaptics} from './src/rep-feedback.js';
import {splitRoute,privateRoute} from './src/gps-recovery.js';
import {IntelligenceHero,IntelligenceTopics} from './src/rep-intelligence.jsx';
import {LightStream, PrecisionHeading, ActivityOverview, RestDial, WorkoutArtwork, DashboardMetrics, WeightTrend, RecentMilestones} from './src/precision.jsx';
import {CinematicOnboardingArt, MotionSurface, BUILD_LABEL} from './src/cinematic.jsx';
import {progressionAdvice,recoveryAdvice} from './src/local-coach.js';
import {remainingSeconds,validSet,workoutStreak,validateDraft,validateBackup} from './src/reliability.js';
import {storeSnapshot,appendUniqueRecord,splitSwapSets} from './src/save-safety.js';
import {trainingWeek} from './src/training-week.js';
import { Menu, Scan, Footprints, ChartNoAxesColumn, Dumbbell as LiftIcon, Plus as AddIcon } from 'lucide-react';
import { MotionGate, ChromeMark, SideMenu, BodyLab, TrainingCalendar, Hydration, applyPrism, DEFAULT_PRISM, SplitEditor } from './src/prism.jsx';
import {
  Home,
  Dumbbell,
  Sparkles,
  TrendingUp,
  User,
  Play,
  Pause,
  Check,
  Plus,
  Minus,
  Trash2,
  Clock,
  Flame,
  Zap,
  RefreshCw,
  Sliders,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  Search,
  Trophy,
  Award,
  Target,
  Download,
  Upload,
  Share2,
  Layers,
  Utensils,
  Camera,
  Calculator,
  Palette,
  ShieldCheck,
  WifiOff,
  Send,
  CheckCircle2,
  Timer,
  Info,
  Edit3,
  Save,
  ArrowRight,
  AlertTriangle
} from 'lucide-react';

// Load non-startup screens from the packaged local bundle only on demand.
const RunPanel=React.lazy(()=>import('./src/rep-run.jsx'));
const LibraryPanel=React.lazy(()=>import('./src/library.jsx').then(m=>({default:m.LibraryPanel})));
const Briefing=React.lazy(()=>import('./src/library.jsx').then(m=>({default:m.Briefing})));
const CardStudio=React.lazy(()=>import('./src/card.jsx'));
function SecondaryLoading(){return <div role="status" className="glass-panel p-4">Opening…</div>}

// ============================================================================
// CONSTANTS & EXERCISE DATABASE
// ============================================================================

const STORAGE_KEY = 'rep_culture_os_v4_state';

const MUSCLES = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Abs', 'Forearms', 'Adductors', 'Abductors', 'Tibialis'
];

const EQUIPMENT_LIST = [
  'Barbell',
  'Dumbbells',
  'Cables',
  'Machines',
  'Smith',
  'Bodyweight', 'Resistance bands', 'Pull-up bar', 'Dip bars', 'Bench', ...EXTRA_EQUIPMENT
];

const EXERCISE_DB = [
  // CHEST
  { id: 'incline_db_press', name: 'Incline Dumbbell Press', primary: 'Chest', secondary: ['Shoulders', 'Triceps'], equipment: 'Dumbbells', tier: 'compound', defaultSets: 3, repRange: '8–12', restSec: 120, swapGroup: 'incline_press', cue: '30° bench, soft elbow tuck, controlled 2s lower.' },
  { id: 'flat_bb_bench', name: 'Flat Barbell Bench Press', primary: 'Chest', secondary: ['Shoulders', 'Triceps'], equipment: 'Barbell', tier: 'compound', defaultSets: 3, repRange: '6–10', restSec: 150, swapGroup: 'flat_press', cue: 'Pin blades down, steady leg drive, touch mid-chest.' },
  { id: 'flat_db_press', name: 'Flat Dumbbell Press', primary: 'Chest', secondary: ['Shoulders', 'Triceps'], equipment: 'Dumbbells', tier: 'compound', defaultSets: 3, repRange: '8–12', restSec: 120, swapGroup: 'flat_press', cue: 'Full stretch at bottom, press slight arc upward.' },
  { id: 'smith_incline_press', name: 'Smith Incline Press', primary: 'Chest', secondary: ['Shoulders', 'Triceps'], equipment: 'Smith', tier: 'compound', defaultSets: 3, repRange: '8–12', restSec: 120, swapGroup: 'incline_press', cue: 'Upper chest line, slow eccentric to clavicle.' },
  { id: 'machine_chest_press', name: 'Machine Chest Press', primary: 'Chest', secondary: ['Shoulders', 'Triceps'], equipment: 'Machines', tier: 'compound', defaultSets: 3, repRange: '10–12', restSec: 90, swapGroup: 'flat_press', cue: 'Seat height at mid-chest, pause briefly at stretch.' },
  { id: 'cable_fly', name: 'Cable Chest Fly', primary: 'Chest', secondary: ['Shoulders'], equipment: 'Cables', tier: 'isolation', defaultSets: 3, repRange: '12–15', restSec: 75, swapGroup: 'chest_fly', cue: 'Soft elbow lock, squeeze sternum at peak.' },
  { id: 'pec_deck', name: 'Pec Deck Fly', primary: 'Chest', secondary: ['Shoulders'], equipment: 'Machines', tier: 'isolation', defaultSets: 3, repRange: '12–15', restSec: 75, swapGroup: 'chest_fly', cue: 'Open wide without shoulder roll, drive elbows together.' },
  { id: 'pushups', name: 'Push-Ups (optional added load)', primary: 'Chest', secondary: ['Shoulders', 'Triceps', 'Abs'], equipment: 'Bodyweight', tier: 'compound', defaultSets: 3, repRange: '12–20', restSec: 75, swapGroup: 'flat_press', cue: 'Rigid torso, chest just off floor each rep.' },

  // BACK
  { id: 'lat_pulldown', name: 'Lat Pulldown', primary: 'Back', secondary: ['Biceps'], equipment: 'Cables', tier: 'compound', defaultSets: 3, repRange: '8–12', restSec: 105, swapGroup: 'vert_pull', cue: 'Drive elbows toward hips, pause at upper chest.' },
  { id: 'pullups', name: 'Pull-Ups', primary: 'Back', secondary: ['Biceps', 'Abs'], equipment: 'Pull-up bar', tier: 'compound', defaultSets: 3, repRange: '6–12', restSec: 120, swapGroup: 'vert_pull', cue: 'Full dead hang, chest tall toward bar.' },
  { id: 'seated_cable_row', name: 'Seated Cable Row', primary: 'Back', secondary: ['Biceps', 'Shoulders'], equipment: 'Cables', tier: 'compound', defaultSets: 3, repRange: '10–12', restSec: 105, swapGroup: 'horiz_row', cue: 'Neutral spine, pull handle to navel, squeeze lats.' },
  { id: 'chest_supported_row', name: 'Chest-Supported DB Row', primary: 'Back', secondary: ['Biceps', 'Shoulders'], equipment: 'Dumbbells', tier: 'compound', defaultSets: 3, repRange: '10–12', restSec: 105, swapGroup: 'horiz_row', cue: 'No momentum, drive elbows back past ribs.' },
  { id: 'bb_row', name: 'Barbell Bent-Over Row', primary: 'Back', secondary: ['Biceps', 'Hamstrings', 'Glutes'], equipment: 'Barbell', tier: 'compound', defaultSets: 3, repRange: '6–10', restSec: 135, swapGroup: 'horiz_row', cue: 'Brace core, 45° hinge, pull into lower ribs.' },
  { id: 'machine_row', name: 'Plate-Loaded High Row', primary: 'Back', secondary: ['Biceps'], equipment: 'Machines', tier: 'compound', defaultSets: 3, repRange: '10–12', restSec: 90, swapGroup: 'horiz_row', cue: 'Protract at stretch, retract hard at top.' },
  { id: 'straight_arm_pulldown', name: 'Straight-Arm Pulldown', primary: 'Back', secondary: ['Triceps'], equipment: 'Cables', tier: 'isolation', defaultSets: 2, repRange: '12–15', restSec: 60, swapGroup: 'lat_iso', cue: 'Sweep bar down in an arc using lats only.' },

  // SHOULDERS
  { id: 'db_shoulder_press', name: 'Seated DB Shoulder Press', primary: 'Shoulders', secondary: ['Triceps'], equipment: 'Dumbbells', tier: 'compound', defaultSets: 3, repRange: '8–12', restSec: 120, swapGroup: 'ohp', cue: 'Slight scapular plane, control down to ear level.' },
  { id: 'machine_ohp', name: 'Machine Shoulder Press', primary: 'Shoulders', secondary: ['Triceps'], equipment: 'Machines', tier: 'compound', defaultSets: 3, repRange: '8–12', restSec: 105, swapGroup: 'ohp', cue: 'Press straight up, avoid flaring lower ribs.' },
  { id: 'smith_ohp', name: 'Smith Overhead Press', primary: 'Shoulders', secondary: ['Triceps'], equipment: 'Smith', tier: 'compound', defaultSets: 3, repRange: '8–10', restSec: 120, swapGroup: 'ohp', cue: 'High bench, lower bar cleanly to chin height.' },
  { id: 'db_lateral_raise', name: 'Dumbbell Lateral Raise', primary: 'Shoulders', secondary: [], equipment: 'Dumbbells', tier: 'isolation', defaultSets: 3, repRange: '12–20', restSec: 60, swapGroup: 'lat_raise', cue: 'Lead with pinkies slightly down, pause at shoulder line.' },
  { id: 'cable_lateral_raise', name: 'Cable Lateral Raise', primary: 'Shoulders', secondary: [], equipment: 'Cables', tier: 'isolation', defaultSets: 3, repRange: '12–18', restSec: 60, swapGroup: 'lat_raise', cue: 'Wrist-height pulley for peak stretch tension.' },
  { id: 'face_pull', name: 'Rope Face Pull', primary: 'Shoulders', secondary: ['Back'], equipment: 'Cables', tier: 'isolation', defaultSets: 3, repRange: '15–20', restSec: 60, swapGroup: 'rear_delt', cue: 'Pull rope toward forehead and externally rotate.' },
  { id: 'rear_delt_fly', name: 'Rear Delt Dumbbell Fly', primary: 'Shoulders', secondary: ['Back'], equipment: 'Dumbbells', tier: 'isolation', defaultSets: 3, repRange: '15–20', restSec: 60, swapGroup: 'rear_delt', cue: 'Hinge flat, sweep dumbbells wide without shrugging.' },

  // BICEPS
  { id: 'db_curl', name: 'Alternating DB Curl', primary: 'Biceps', secondary: [], equipment: 'Dumbbells', tier: 'isolation', defaultSets: 3, repRange: '10–12', restSec: 75, swapGroup: 'curl', cue: 'Elbows pinned, supinate wrist smoothly.' },
  { id: 'incline_db_curl', name: 'Incline DB Curl', primary: 'Biceps', secondary: [], equipment: 'Dumbbells', tier: 'isolation', defaultSets: 3, repRange: '10–12', restSec: 75, swapGroup: 'curl', cue: '45° bench for long-head stretch, zero torso swing.' },
  { id: 'cable_curl', name: 'EZ-Bar Cable Curl', primary: 'Biceps', secondary: [], equipment: 'Cables', tier: 'isolation', defaultSets: 3, repRange: '10–15', restSec: 60, swapGroup: 'curl', cue: 'Constant tension from bottom to full flex.' },
  { id: 'hammer_curl', name: 'Hammer Curl', primary: 'Biceps', secondary: [], equipment: 'Dumbbells', tier: 'isolation', defaultSets: 2, repRange: '10–12', restSec: 60, swapGroup: 'curl', cue: 'Neutral grip targeting brachialis and forearm.' },
  { id: 'bb_curl', name: 'Barbell Curl', primary: 'Biceps', secondary: [], equipment: 'Barbell', tier: 'isolation', defaultSets: 3, repRange: '8–12', restSec: 75, swapGroup: 'curl', cue: 'Shoulder-width grip, smooth tempo both ways.' },

  // TRICEPS
  { id: 'tricep_pushdown', name: 'Cable Triceps Pushdown', primary: 'Triceps', secondary: [], equipment: 'Cables', tier: 'isolation', defaultSets: 3, repRange: '10–15', restSec: 60, swapGroup: 'tri_push', cue: 'Keep elbows tucked, lock wrists straight.' },
  { id: 'overhead_tri_ext', name: 'Overhead Cable Extension', primary: 'Triceps', secondary: [], equipment: 'Cables', tier: 'isolation', defaultSets: 3, repRange: '10–15', restSec: 75, swapGroup: 'tri_oh', cue: 'Full stretch behind head, flare lightly at peak.' },
  { id: 'db_overhead_ext', name: 'DB Overhead Triceps Ext', primary: 'Triceps', secondary: [], equipment: 'Dumbbells', tier: 'isolation', defaultSets: 3, repRange: '10–12', restSec: 75, swapGroup: 'tri_oh', cue: 'Elbows narrow, smooth stretch on long head.' },
  { id: 'dips', name: 'Parallel Bar Dips', primary: 'Triceps', secondary: ['Chest', 'Shoulders'], equipment: 'Dip bars', tier: 'compound', defaultSets: 3, repRange: '8–12', restSec: 90, swapGroup: 'tri_push', cue: 'Upright torso for triceps bias, steady control.' },

  // LEGS / GLUTES / CALVES / ABS
  { id: 'bb_squat', name: 'Barbell Back Squat', primary: 'Quads', secondary: ['Glutes', 'Hamstrings', 'Abs'], equipment: 'Barbell', tier: 'compound', defaultSets: 3, repRange: '6–10', restSec: 180, swapGroup: 'squat', cue: 'Deep brace, track knees over toes, break parallel.' },
  { id: 'leg_press', name: '45° Leg Press', primary: 'Quads', secondary: ['Glutes'], equipment: 'Machines', tier: 'compound', defaultSets: 3, repRange: '10–12', restSec: 120, swapGroup: 'squat', cue: 'Feet mid-low, lower without rounding tailbone.' },
  { id: 'smith_squat', name: 'Smith Squat', primary: 'Quads', secondary: ['Glutes'], equipment: 'Smith', tier: 'compound', defaultSets: 3, repRange: '8–12', restSec: 120, swapGroup: 'squat', cue: 'Feet slightly forward for quad tension.' },
  { id: 'bulgarian_split_squat', name: 'DB Bulgarian Split Squat', primary: 'Quads', secondary: ['Glutes', 'Hamstrings'], equipment: 'Dumbbells', tier: 'compound', defaultSets: 3, repRange: '8–12', restSec: 105, swapGroup: 'squat', cue: 'Control descent, drive through full front foot.' },
  { id: 'leg_extension', name: 'Leg Extension', primary: 'Quads', secondary: [], equipment: 'Machines', tier: 'isolation', defaultSets: 3, repRange: '12–15', restSec: 75, swapGroup: 'quad_iso', cue: 'Pause 1s at top, lower smoothly over 2s.' },
  { id: 'rdl', name: 'Romanian Deadlift', primary: 'Hamstrings', secondary: ['Glutes', 'Back'], equipment: 'Barbell', tier: 'compound', defaultSets: 3, repRange: '8–10', restSec: 150, swapGroup: 'hinge', cue: 'Push hips back, bar skims thighs, feel hamstring stretch.' },
  { id: 'db_rdl', name: 'Dumbbell RDL', primary: 'Hamstrings', secondary: ['Glutes', 'Back'], equipment: 'Dumbbells', tier: 'compound', defaultSets: 3, repRange: '10–12', restSec: 105, swapGroup: 'hinge', cue: 'Soft knee bend, flat spine throughout.' },
  { id: 'leg_curl', name: 'Seated / Lying Leg Curl', primary: 'Hamstrings', secondary: [], equipment: 'Machines', tier: 'isolation', defaultSets: 3, repRange: '10–15', restSec: 75, swapGroup: 'ham_iso', cue: 'Lock hips down, full squeeze at end range.' },
  { id: 'hip_thrust', name: 'Hip Thrust / Glute Bridge', primary: 'Glutes', secondary: ['Hamstrings'], equipment: 'Barbell', tier: 'compound', defaultSets: 3, repRange: '8–12', restSec: 120, swapGroup: 'glute', cue: 'Tuck chin, hold 1s lockout with posterior pelvic tilt.' },
  { id: 'standing_calf_raise', name: 'Standing Calf Raise', primary: 'Calves', secondary: [], equipment: 'Machines', tier: 'isolation', defaultSets: 3, repRange: '12–20', restSec: 60, swapGroup: 'calf', cue: '2s pause at full bottom stretch every rep.' },
  { id: 'db_calf_raise', name: 'Single-Leg DB Calf Raise', primary: 'Calves', secondary: [], equipment: 'Dumbbells', tier: 'isolation', defaultSets: 3, repRange: '12–18', restSec: 60, swapGroup: 'calf', cue: 'Full range off a step edge, no bouncing.' },
  { id: 'cable_crunch', name: 'Cable Rope Crunch', primary: 'Abs', secondary: [], equipment: 'Cables', tier: 'isolation', defaultSets: 3, repRange: '12–15', restSec: 60, swapGroup: 'abs', cue: 'Flex ribcage toward pelvis, keep hips stationary.' },
  { id: 'hanging_leg_raise', name: 'Hanging Knee / Leg Raise', primary: 'Abs', secondary: [], equipment: 'Pull-up bar', tier: 'isolation', defaultSets: 3, repRange: '10–15', restSec: 60, swapGroup: 'abs', cue: 'Curl tailbone up at top, avoid swinging.' }
];

// Home-friendly options use only the declared equipment; no implicit machines.
const homeMoves=[
['floor_db_press','Dumbbell Floor Press','Chest',['Triceps','Shoulders'],'Dumbbells','compound','flat_press','Keep elbows controlled; stop gently at the floor.'],
['db_row','Bent-Over Dumbbell Row','Back',['Biceps','Shoulders'],'Dumbbells','compound','row','Brace your trunk and pull toward the hip.'],
['db_floor_fly','Dumbbell Floor Fly','Chest',[],'Dumbbells','isolation','chest_fly','Use a light load and soft elbows; stop at floor contact.'],
['goblet_squat','Goblet Squat','Quads',['Glutes'],'Dumbbells','compound','squat','Sit between your hips and keep heels grounded.'],
['db_glute_bridge','Dumbbell Glute Bridge','Glutes',['Hamstrings'],'Dumbbells','compound','glute','Place the weight securely at the hips; avoid arching the back.'],
['db_ham_walkout','Hamstring Bridge Walkout','Hamstrings',['Glutes'],'Bodyweight','isolation','ham_iso','Walk heels out slowly from a bridge; use a small range initially.'],
['air_squat','Bodyweight Squat','Quads',['Glutes'],'Bodyweight','compound','squat','Keep heels down and knees tracking comfortably.'],
['reverse_lunge','Bodyweight Reverse Lunge','Quads',['Glutes'],'Bodyweight','compound','squat','Step back with control; keep front foot stable.'],
['glute_bridge_bw','Floor Glute Bridge','Glutes',['Hamstrings'],'Bodyweight','compound','glute','Lift hips without arching the lower back.'],
['hip_hinge_bw','Bodyweight Hip Hinge','Hamstrings',['Glutes'],'Bodyweight','compound','hinge','Push hips back with a soft knee bend.'],
['calf_bw','Bodyweight Calf Raise','Calves',[],'Bodyweight','isolation','calf','Rise slowly and lower with control.'],
['crunch_bw','Floor Crunch','Abs',[],'Bodyweight','isolation','abs','Curl ribs toward hips; avoid pulling your neck.'],
['reverse_crunch','Reverse Crunch','Abs',[],'Bodyweight','isolation','abs','Curl the pelvis upward without swinging.'],
['close_pushup','Close-Grip Push-Up','Triceps',['Chest','Shoulders'],'Bodyweight','compound','tricep_press','Keep hands comfortably narrow; use knees if needed.'],
['pike_pushup','Pike Push-Up','Shoulders',['Triceps'],'Bodyweight','compound','vertical_press','Use a controlled range and stop if wrists or shoulders hurt.'],
['prone_w','Prone W Raise','Shoulders',['Back'],'Bodyweight','isolation','rear_delt','Lift arms gently from the floor; do not force range.'],
['band_row','Seated Band Row','Back',['Biceps'],'Resistance bands','compound','row','Loop band securely around feet; inspect band first.'],
['band_press','Band Chest Press','Chest',['Triceps','Shoulders'],'Resistance bands','compound','flat_press','Run the band behind your upper back, not around the neck.'],
['band_fly','Band Fly','Chest',[],'Resistance bands','isolation','chest_fly','Use a securely anchored band; control tension.'],
['band_curl','Standing Band Curl','Biceps',[],'Resistance bands','isolation','curl','Stand on the band and keep elbows steady.'],
['band_tri','Band Overhead Triceps Extension','Triceps',[],'Resistance bands','isolation','tricep_overhead','Anchor under a foot; avoid overstretching the band.'],
['band_raise','Band Lateral Raise','Shoulders',[],'Resistance bands','isolation','lateral_raise','Use light tension; lift with control.'],
['band_squat','Band Squat','Quads',['Glutes'],'Resistance bands','compound','squat','Stand securely on band; keep movement controlled.'],
['band_hinge','Band Romanian Deadlift','Hamstrings',['Glutes'],'Resistance bands','compound','hinge','Stand on band and hinge with neutral spine.'],
['band_glute','Band Glute Bridge','Glutes',['Hamstrings'],'Resistance bands','compound','glute','Use a loop above knees and press hips up.'],
['band_calf','Band Calf Raise','Calves',[],'Resistance bands','isolation','calf','Maintain balance and control the band.'],
['band_abs','Band Resisted Crunch','Abs',[],'Resistance bands','isolation','abs','Use secure band placement; curl trunk gently.']
];
for(const [id,name,primary,secondary,equipment,tier,swapGroup,cue] of homeMoves)EXERCISE_DB.push({id,name,primary,secondary,equipment,tier,swapGroup,cue,defaultSets:3,repRange:tier==='compound'?'8–15':'12–20',restSec:tier==='compound'?90:60});
EXERCISE_DB.push(...EXPANDED_EXERCISES);
const benchMoves=new Set(['incline_db_press','flat_db_press','flat_bb_bench','smith_incline_press','chest_supported_row','incline_db_curl','smith_ohp','db_shoulder_press','bulgarian_split_squat']);
function exerciseAvailable(ex,equipment){return !!ex&&expandedAvailable(ex,equipment)&&(!benchMoves.has(ex.id)||equipment.includes('Bench'))}
function bodyweightExercise(ex){return ['Bodyweight','Pull-up bar','Dip bars'].includes(ex?.equipment)}
function unweightedExercise(ex){return bodyweightExercise(ex)||ex?.equipment==='Resistance bands'}
const EXERCISE_MAP = Object.fromEntries(EXERCISE_DB.map((ex) => [ex.id, ex]));
const BUILTIN_COUNT=EXERCISE_DB.length;
function registerCustomExercises(values){
  const custom=normalizeCustomExercises(values,MUSCLES,EQUIPMENT_LIST);
  for(const ex of EXERCISE_DB.slice(BUILTIN_COUNT))delete EXERCISE_MAP[ex.id];
  EXERCISE_DB.splice(BUILTIN_COUNT,EXERCISE_DB.length-BUILTIN_COUNT,...custom);
  for(const ex of custom)EXERCISE_MAP[ex.id]=ex;
  return custom;
}

const SPLIT_PRESETS = {
  bodyweight3:{id:'bodyweight3',name:'REP Athletics · Bodyweight',subtitle:'Zero equipment · Strength foundations',daysPerWeek:3,days:[{id:'bw1',name:'Full Body A',focus:'Push · Legs · Core',exercises:['pushups','air_squat','prone_w','glute_bridge_bw','crunch_bw']},{id:'bw2',name:'Full Body B',focus:'Shoulders · Legs · Stability',exercises:['pike_pushup','reverse_lunge','hip_hinge_bw','calf_bw','reverse_crunch']},{id:'bw3',name:'Full Body C',focus:'Strength · Control',exercises:['close_pushup','air_squat','db_ham_walkout','prone_w','crunch_bw']}]},
  hybrid6: {
    id: 'hybrid6',
    name: '6-Day Hybrid',
    subtitle: 'Push · Pull · Legs · Arms/Delts · Chest/Back · Legs',
    daysPerWeek: 6,
    days: [
      { id: 'd1', name: 'Push', focus: 'Chest · Shoulders · Triceps', exercises: ['incline_db_press', 'flat_db_press', 'cable_fly', 'db_lateral_raise', 'tricep_pushdown'] },
      { id: 'd2', name: 'Pull', focus: 'Back · Rear Delts · Biceps', exercises: ['lat_pulldown', 'seated_cable_row', 'chest_supported_row', 'face_pull', 'incline_db_curl'] },
      { id: 'd3', name: 'Legs A', focus: 'Quads · Hamstrings · Calves', exercises: ['leg_press', 'rdl', 'leg_extension', 'leg_curl', 'standing_calf_raise'] },
      { id: 'd4', name: 'Arms & Shoulders', focus: 'Delts · Biceps · Triceps', exercises: ['db_shoulder_press', 'cable_lateral_raise', 'db_curl', 'overhead_tri_ext', 'hammer_curl'] },
      { id: 'd5', name: 'Chest & Back', focus: 'Upper Torso Volume', exercises: ['flat_bb_bench', 'pullups', 'pec_deck', 'machine_row', 'cable_crunch'] },
      { id: 'd6', name: 'Legs B', focus: 'Glutes · Quads · Hamstrings', exercises: ['bb_squat', 'hip_thrust', 'leg_curl', 'db_calf_raise', 'hanging_leg_raise'] }
    ]
  },

  arnold3: {
    id: 'arnold3',
    name: 'Arnold Split',
    subtitle: 'Chest & Back · Arms · Legs',
    daysPerWeek: 3,
    days: [
      {
        id: 'a1',
        name: 'Chest & Back',
        focus: 'Chest Thickness · Back Width',
        exercises: [
          'flat_bb_bench',
          'incline_db_press',
          'cable_fly',
          'lat_pulldown',
          'seated_cable_row',
          'chest_supported_row'
        ]
      },
      {
        id: 'a2',
        name: 'Arms',
        focus: 'Biceps · Triceps',
        exercises: [
          'bb_curl',
          'incline_db_curl',
          'hammer_curl',
          'tricep_pushdown',
          'overhead_tri_ext',
          'dips'
        ]
      },
      {
        id: 'a3',
        name: 'Legs',
        focus: 'Quads · Hamstrings · Calves · Abs',
        exercises: [
          'bb_squat',
          'leg_press',
          'rdl',
          'leg_extension',
          'leg_curl',
          'standing_calf_raise',
          'cable_crunch'
        ]
      }
    ]
  },

  ppl6: {
    id: 'ppl6',
    name: '6-Day PPL',
    subtitle: 'Push · Pull · Legs × 2',
    daysPerWeek: 6,
    days: [
      { id: 'p1', name: 'Push A', focus: 'Chest Heavy · Triceps', exercises: ['flat_bb_bench', 'incline_db_press', 'db_lateral_raise', 'tricep_pushdown'] },
      { id: 'p2', name: 'Pull A', focus: 'Back Width · Biceps', exercises: ['lat_pulldown', 'bb_row', 'face_pull', 'db_curl'] },
      { id: 'p3', name: 'Legs A', focus: 'Quad Dominant', exercises: ['bb_squat', 'leg_press', 'leg_curl', 'standing_calf_raise'] },
      { id: 'p4', name: 'Push B', focus: 'Upper Chest · Delts', exercises: ['incline_db_press', 'cable_fly', 'db_shoulder_press', 'overhead_tri_ext'] },
      { id: 'p5', name: 'Pull B', focus: 'Back Density · Biceps', exercises: ['seated_cable_row', 'pullups', 'rear_delt_fly', 'incline_db_curl'] },
      { id: 'p6', name: 'Legs B', focus: 'Posterior Chain', exercises: ['rdl', 'bulgarian_split_squat', 'leg_extension', 'cable_crunch'] }
    ]
  },
  ul5: {
    id: 'ul5',
    name: '5-Day UL + Arms',
    subtitle: 'Upper · Lower · Upper · Lower · Arms',
    daysPerWeek: 5,
    days: [
      { id: 'u1', name: 'Upper A', focus: 'Horizontal Focus', exercises: ['flat_bb_bench', 'seated_cable_row', 'incline_db_press', 'lat_pulldown', 'db_lateral_raise'] },
      { id: 'u2', name: 'Lower A', focus: 'Quad + Abs', exercises: ['leg_press', 'rdl', 'leg_extension', 'standing_calf_raise', 'cable_crunch'] },
      { id: 'u3', name: 'Upper B', focus: 'Vertical Focus', exercises: ['db_shoulder_press', 'pullups', 'cable_fly', 'chest_supported_row', 'face_pull'] },
      { id: 'u4', name: 'Lower B', focus: 'Hinge + Glutes', exercises: ['bb_squat', 'hip_thrust', 'leg_curl', 'db_calf_raise'] },
      { id: 'u5', name: 'Arms & Delts', focus: 'Hypertrophy Finisher', exercises: ['cable_lateral_raise', 'incline_db_curl', 'overhead_tri_ext', 'hammer_curl', 'tricep_pushdown'] }
    ]
  },
  ul4: {
    id: 'ul4',
    name: '4-Day Upper/Lower',
    subtitle: 'Balanced Strength & Size',
    daysPerWeek: 4,
    days: [
      { id: 'f1', name: 'Upper A', focus: 'Bench · Row · Delts', exercises: ['flat_bb_bench', 'seated_cable_row', 'db_shoulder_press', 'db_lateral_raise', 'tricep_pushdown'] },
      { id: 'f2', name: 'Lower A', focus: 'Squat · Hamstrings', exercises: ['bb_squat', 'rdl', 'leg_extension', 'standing_calf_raise', 'cable_crunch'] },
      { id: 'f3', name: 'Upper B', focus: 'Incline · Pulldown · Arms', exercises: ['incline_db_press', 'lat_pulldown', 'pec_deck', 'chest_supported_row', 'db_curl'] },
      { id: 'f4', name: 'Lower B', focus: 'Press · Glutes · Abs', exercises: ['leg_press', 'hip_thrust', 'leg_curl', 'db_calf_raise', 'hanging_leg_raise'] }
    ]
  },
  fb3: {
    id: 'fb3',
    name: '3-Day Full Body',
    subtitle: 'High-Efficiency Frequency',
    daysPerWeek: 3,
    days: [
      { id: 'b1', name: 'Full Body A', focus: 'Squat · Bench · Row', exercises: ['bb_squat', 'flat_bb_bench', 'seated_cable_row', 'db_lateral_raise', 'cable_crunch'] },
      { id: 'b2', name: 'Full Body B', focus: 'Hinge · Incline · Pull', exercises: ['rdl', 'incline_db_press', 'lat_pulldown', 'db_curl', 'tricep_pushdown'] },
      { id: 'b3', name: 'Full Body C', focus: 'Press · Delts · Legs', exercises: ['leg_press', 'db_shoulder_press', 'chest_supported_row', 'leg_curl', 'standing_calf_raise'] }
    ]
  }
};

// Additional named split structures; retain the legacy IDs for saved profiles.
const splitDay=(id,name,focus,exercises)=>({id,name,focus,exercises});
const push=splitDay('push','Push','Chest · Shoulders · Triceps',['flat_bb_bench','incline_db_press','db_lateral_raise','tricep_pushdown']);
const pull=splitDay('pull','Pull','Back · Rear Delts · Biceps',['lat_pulldown','seated_cable_row','face_pull','db_curl']);
const legs=splitDay('legs','Legs','Quads · Hamstrings · Calves',['bb_squat','rdl','leg_curl','standing_calf_raise']);
const upper=splitDay('upper','Upper','Chest · Back · Shoulders · Arms',['incline_db_press','lat_pulldown','seated_cable_row','db_shoulder_press','hammer_curl','overhead_tri_ext']);
const lower=splitDay('lower','Lower','Quads · Glutes · Hamstrings',['leg_press','hip_thrust','leg_curl','standing_calf_raise']);
const torso=splitDay('torso','Chest & Back','Chest · Back',['flat_bb_bench','cable_fly','lat_pulldown','chest_supported_row']);
const arms=splitDay('arms','Shoulders & Arms','Delts · Biceps · Triceps',['db_shoulder_press','rear_delt_fly','db_curl','overhead_tri_ext']);
const cloneDay=(d,id,name)=>({...d,id,name,exercises:[...d.exercises]});
function addPreset(id,name,subtitle,days){SPLIT_PRESETS[id]={id,name,subtitle,daysPerWeek:days.length,days:days.map((d,i)=>({...d,id:id+'_'+i}))}}
addPreset('bro5','Bro Split','Five dedicated muscle-group days',[
splitDay('chest','Chest','Chest',['flat_bb_bench','incline_db_press','cable_fly','pec_deck']),
splitDay('back','Back','Back',['lat_pulldown','bb_row','seated_cable_row','straight_arm_pulldown']),
legs,splitDay('delts','Shoulders','Shoulders',['db_shoulder_press','db_lateral_raise','rear_delt_fly']),
splitDay('arms','Arms','Biceps · Triceps',['db_curl','incline_db_curl','tricep_pushdown','overhead_tri_ext'])]);
addPreset('pplarnold','PPL–Arnold Hybrid','Push · Pull · Legs · Chest/Back · Shoulders/Arms · Legs',[push,pull,legs,torso,arms,cloneDay(lower,'leg2','Legs B')]);
addPreset('pplul','PPL–Upper/Lower Hybrid','Push · Pull · Legs · Upper · Lower',[push,pull,legs,upper,lower]);
addPreset('phul','PHUL','Upper power · Lower power · Upper hypertrophy · Lower hypertrophy',[
splitDay('up','Upper Power','Strength focus',['flat_bb_bench','bb_row','db_shoulder_press','lat_pulldown']),
splitDay('lp','Lower Power','Strength focus',['bb_squat','rdl','leg_press','standing_calf_raise']),
cloneDay(upper,'uh','Upper Hypertrophy'),cloneDay(lower,'lh','Lower Hypertrophy')]);
addPreset('phat','PHAT','Upper power · Lower power · Back/shoulders · Legs · Chest/arms',[
splitDay('up','Upper Power','Strength focus',['flat_bb_bench','bb_row','db_shoulder_press','lat_pulldown']),
splitDay('lp','Lower Power','Strength focus',['bb_squat','rdl','leg_press','standing_calf_raise']),
splitDay('bs','Back & Shoulders','Hypertrophy',['seated_cable_row','lat_pulldown','db_shoulder_press','rear_delt_fly','db_lateral_raise']),
cloneDay(lower,'lh','Lower Hypertrophy'),splitDay('ca','Chest & Arms','Hypertrophy',['incline_db_press','flat_db_press','cable_fly','db_curl','tricep_pushdown'])]);
addPreset('custom','Custom','Editable starting template',[cloneDay(upper,'u','Day 1'),cloneDay(lower,'l','Day 2')]);
const canonicalPresets=['fb3','ul4','ppl6','arnold3','bro5','pplarnold','pplul','phul','phat','custom'];
const MEAL_PRESETS = [
  { id: 'mp1', name: 'Protein Oats & Banana', calories: 460, protein: 28, carbs: 64, fat: 10 },
  { id: 'mp2', name: '4 Whole Eggs & Toast', calories: 430, protein: 27, carbs: 28, fat: 22 },
  { id: 'mp3', name: 'Whey Shake (Milk)', calories: 270, protein: 30, carbs: 16, fat: 8 },
  { id: 'mp4', name: 'Rice, Dal & Curd Bowl', calories: 580, protein: 20, carbs: 86, fat: 14 },
  { id: 'mp5', name: 'Chicken & Rice Bowl', calories: 610, protein: 46, carbs: 68, fat: 14 },
  { id: 'mp6', name: 'Peanut Butter Banana Shake (milk)', calories: 520, protein: 16, carbs: 66, fat: 22 },
  { id:'mp7', name:'Rice & dal bowl', calories:420,protein:14,carbs:75,fat:7 },
  { id:'mp8', name:'Roasted chana (50 g)',calories:185,protein:10,carbs:30,fat:3 },
  { id:'mp9', name:'Sattu & water (50 g flour)',calories:190,protein:10,carbs:30,fat:3 },
  { id:'mp10', name:'Soy chunks & rice bowl',calories:410,protein:26,carbs:62,fat:6 }
];
function eligibleMeals(diet,budget){const vegan=['mp7','mp8','mp9','mp10'],veg=[...vegan,'mp1','mp3','mp4','mp6'];let allowed=diet==='Vegan'?vegan:diet==='Vegetarian'?veg:diet==='Eggetarian'?[...veg,'mp2']:MEAL_PRESETS.map(p=>p.id);let meals=MEAL_PRESETS.filter(p=>allowed.includes(p.id));if(Number(budget)>0){meals.sort((a,b)=>Number(!vegan.includes(a.id))-Number(!vegan.includes(b.id)))}return meals;}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const uid = () => Math.random().toString(36).slice(2, 10);

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatDateShort = (iso) => {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return iso;
  }
};

const kgToDisplay = (kg, unit) => {
  if (unit === 'lb') return Math.round(kg * 2.20462 * 2) / 2;
  return Math.round(kg * 2) / 2;
};

const displayToKg = (val, unit) => {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return unit === 'lb' ? num / 2.20462 : num;
};

const formatWeight = (kg, unit) => `${kgToDisplay(kg, unit)} ${unit}`;

const epley1RM = (weightKg, reps) => {
  const w = Number(weightKg) || 0;
  const r = Number(reps) || 0;
  if (w <= 0 || r <= 0) return 0;
  if (r === 1) return w;
  return w * (1 + r / 30);
};

function recommendTrainingSplit(daysAvailable, goal, priority, experience = 'Intermediate', flexibility = 'Flexible', sessionLength = '60', preferredSplit = 'Auto', equipment = EQUIPMENT_LIST) {
  const days = Math.min(6, Math.max(3, Number(daysAvailable) || 4));
  if(equipment.length===1&&equipment[0]==='Bodyweight'){const split=buildSplitFromPreset('bodyweight3',experience==='Beginner'?2:null);return {...adaptEquipment(split,equipment),recommendationReason:'Three equipment-free strength sessions with recovery between them. Loaded pulling is limited without equipment; prone shoulder work is not a full substitute.',priority,flexibility,experience,sessionLength:Number(sessionLength)||60,rirTarget:'2–3 RIR'};}
  let presetId = days <= 3 ? 'fb3' : days === 4 ? 'ul4' : days === 5 ? 'ul5' : 'ppl6';
  if (days === 6 && (goal === 'Aesthetic physique' || priority === 'Arms' || priority === 'Chest' || priority === 'Shoulders')) presetId = 'hybrid6';
  if (preferredSplit !== 'Auto') {
    const requested = { 'Push / Pull / Legs': days === 3 ? 'fb3' : 'ppl6', 'Upper / Lower': days === 4 ? 'ul4' : 'ul5', 'Arnold-style': 'hybrid6', 'Full Body': 'fb3' }[preferredSplit];
    if (requested) presetId = requested;
  }
  if (experience === 'Beginner' && days >= 5 && preferredSplit === 'Auto') presetId = days >= 6 ? 'ul5' : 'ul4';
  const reasons = {
    fb3: 'Three full-body sessions provide frequent practice while leaving recovery days between sessions.',
    ul4: 'Upper/Lower gives each major region two weekly exposures with four manageable sessions.',
    ul5: 'Upper/Lower plus an arms and delts day adds focused accessory work without making every day long.',
    ppl6: 'Push/Pull/Legs repeated twice gives a clear six-day structure with each movement pattern trained twice.',
    hybrid6: 'The hybrid structure adds dedicated arms and torso work while retaining two lower-body sessions.'
  };
  const split = buildSplitFromPreset(presetId);
  if (priority && priority !== 'Balanced') {
    const candidates = {
      Chest: ['incline_db_press', 'cable_fly'],
      Back: ['lat_pulldown', 'chest_supported_row'],
      Shoulders: ['rear_delt_fly', 'db_lateral_raise'],
      Arms: ['incline_db_curl', 'overhead_tri_ext'],
      Legs: ['leg_press', 'rdl']
    }[priority] || [];
    if (candidates.length) {
      const day = split.days.find((d) => d.items.some((item) => EXERCISE_MAP[item.exerciseId]?.primary === priority)) || split.days[0];
      candidates.forEach((exerciseId) => {
        if (!day.items.some((item) => item.exerciseId === exerciseId)) {
          const ex = EXERCISE_MAP[exerciseId];
          day.items.push({ id: `${day.id}_${exerciseId}_focus`, exerciseId, sets: 2, repRange: ex.repRange, restSec: ex.restSec });
        }
      });
    }
  }
  const sessionCap = Number(sessionLength) || 60;
  const maxExercises = sessionCap <= 30 ? 4 : sessionCap <= 45 ? 5 : 7;
  split.days = split.days.slice(0,days).map(day=>({...day,items:day.items.slice(0,maxExercises).map(item=>({...item,sets:experience==='Beginner'?Math.min(2,item.sets):item.sets}))}));
  const flexibilityNote = flexibility === 'Unpredictable' ? 'Use a rolling workout order: complete the next session when you can, rather than tying sessions to weekdays.' : flexibility === 'Fixed' ? 'Keep these sessions on consistent weekdays and protect the planned rest days.' : 'Move sessions within the week as needed while avoiding hard training for the same muscles on consecutive days.';
  const experienceNote = experience === 'Beginner' ? 'Start conservatively and focus on technique; leave about 2–3 reps in reserve.' : experience === 'Advanced' ? 'Use logged performance to manage volume and progression; avoid adding sets automatically.' : 'Start with controlled volume and progress when reps and technique are consistent.';
  return { ...adaptEquipment(split,equipment), recommendationReason: `${reasons[presetId]} ${flexibilityNote} ${experienceNote} Session target: ${sessionCap} minutes.`, priority, flexibility, experience, sessionLength: sessionCap, rirTarget: experience === 'Beginner' ? '2–3 RIR' : '1–3 RIR' };
}

// Preserve the intended routine so equipment changes are reversible.
function adaptEquipment(split,equipment){
  const allowed=[...new Set(equipment)];
  const source=split.equipmentSource||split.days;
  let substitutions=0,omitted=0;
  const days=source.map(day=>{
    const reserved=new Set(day.items.filter(it=>exerciseAvailable(EXERCISE_MAP[it.exerciseId],allowed)).map(it=>it.exerciseId)),used=new Set(),missing=[];
    const items=day.items.flatMap(item=>{
      const base=EXERCISE_MAP[item.exerciseId];if(!base){omitted++;return []}
      let ex=exerciseAvailable(base,allowed)&&!used.has(base.id)?base:null;
      if(!ex){
        const options=EXERCISE_DB.filter(x=>exerciseAvailable(x,allowed)&&x.primary===base.primary&&!x.personal&&(!x.reviewRequired||x.swapGroup===base.swapGroup)&&!used.has(x.id)&&!reserved.has(x.id));
        const score=x=>(x.swapGroup===base.swapGroup?100:0)+(x.tier===base.tier?10:0)+x.secondary.filter(m=>base.secondary.includes(m)).length;
        options.sort((x,y)=>score(y)-score(x));
        ex=options[0];
      }
      if(!ex){omitted++;missing.push(base.name+' ('+base.primary+')');return []}
      used.add(ex.id);if(ex.id!==base.id)substitutions++;
      return [{...item,exerciseId:ex.id,repRange:ex.id===base.id?item.repRange:ex.repRange,restSec:ex.id===base.id?item.restSec:ex.restSec}];
    });
    return {...day,items,missing,focus:[...new Set(items.map(it=>EXERCISE_MAP[it.exerciseId].primary))].join(' · ')||'No compatible exercises'};
  });
  return {...split,days,equipmentSource:source,equipmentKey:[...allowed].sort().join('|'),equipmentRevision:2,substitutions,omitted};
}
function buildSplitFromPreset(presetId, defaultSetsOverride = null) {
  const preset = SPLIT_PRESETS[presetId] || SPLIT_PRESETS.hybrid6;
  return {
    id: preset.id,
    name: preset.name,
    days: preset.days.map((d) => ({
      id: d.id,
      name: d.name,
      focus: d.focus,
      items: d.exercises
        .filter((exId) => EXERCISE_MAP[exId])
        .map((exId) => ({
          id: `${d.id}_${exId}`,
          exerciseId: exId,
          sets: defaultSetsOverride || EXERCISE_MAP[exId].defaultSets,
          repRange: ['phul','phat'].includes(presetId)&&d.name.includes('Power')&&EXERCISE_MAP[exId].tier==='compound'?'4–6':EXERCISE_MAP[exId].repRange,
          restSec: ['phul','phat'].includes(presetId)&&d.name.includes('Power')&&EXERCISE_MAP[exId].tier==='compound'?180:EXERCISE_MAP[exId].restSec
        }))
    }))
  };
}

function calcFractionalVolume(splitDays) {
  const tally = {};
  MUSCLES.forEach((m) => {
    tally[m] = { direct: 0, secondary: 0, total: 0 };
  });
  (splitDays || []).forEach((day) => {
    (day.items || []).forEach((item) => {
      const ex = EXERCISE_MAP[item.exerciseId];
      if (!ex) return;
      const sets = Number(item.sets) || 0;
      if (tally[ex.primary]) {
        tally[ex.primary].direct += sets;
        tally[ex.primary].total += sets;
      }
      (ex.secondary || []).forEach((sec) => {
        if (tally[sec]) {
          tally[sec].secondary += sets * 0.5;
          tally[sec].total += sets * 0.5;
        }
      });
    });
  });
  return tally;
}

function compressSessionItems(items, modeMinutes) {
  const raw = items.map((it, idx) => ({
    ...it,
    meta: EXERCISE_MAP[it.exerciseId],
    originalIndex: idx,
    supersetGroup: null
  })).filter((x) => x.meta);

  if (modeMinutes === 'full') {
    const sets = raw.reduce((s, x) => s + x.sets, 0);
    const est = Math.round(sets * 2.5 + raw.length * 2.5);
    return { items: raw, totalSets: sets, estMinutes: est, droppedCount: 0, supersetCount: 0 };
  }

  const compounds = raw.filter((x) => x.meta.tier === 'compound');
  const isolations = raw.filter((x) => x.meta.tier === 'isolation');

  let kept = [];
  let droppedCount = 0;
  let supersetCount = 0;

  if (modeMinutes === 60) {
    kept = raw.map((x) => ({
      ...x,
      sets: x.meta.tier === 'isolation' ? Math.min(x.sets, 3) : x.sets,
      restSec: Math.min(x.restSec, 120)
    }));
  } else if (modeMinutes === 45) {
    const keepIso = isolations.slice(0, 2);
    droppedCount = Math.max(0, isolations.length - keepIso.length);
    kept = [
      ...compounds.map((x) => ({ ...x, sets: Math.min(x.sets, 3), restSec: Math.min(x.restSec, 105) })),
      ...keepIso.map((x, i) => ({
        ...x,
        sets: Math.min(x.sets,2),
        restSec: 60,
        supersetGroup: keepIso.length === 2 ? 'A' : null
      }))
    ];
    if (keepIso.length === 2) supersetCount = 1;
  } else {
    // 30-minute rapid session
    const keepComp = compounds.slice(0, 3);
    const keepIso = isolations.slice(0, 2);
    droppedCount = Math.max(0, raw.length - (keepComp.length + keepIso.length));
    kept = [
      ...keepComp.map((x) => ({ ...x, sets: Math.min(x.sets, 2), restSec: 75 })),
      ...keepIso.map((x) => ({
        ...x,
        sets: Math.min(x.sets,2),
        restSec: 45,
        supersetGroup: keepIso.length === 2 ? 'A' : null
      }))
    ];
    if (keepIso.length === 2) supersetCount = 1;
  }

  kept.sort((a, b) => a.originalIndex - b.originalIndex);
  const totalSets = kept.reduce((s, x) => s + x.sets, 0);
  const estBase = kept.reduce((s, x) => s + x.sets * (modeMinutes === 30 ? 1.55 : modeMinutes === 45 ? 1.85 : 2.2), 0);
  const estMinutes = kept.length?Math.max(1,Math.round(estBase + 4)):0;

  return { items: kept, totalSets, estMinutes, droppedCount, supersetCount };
}

function getPackedSwaps(exerciseId, availableEquipment) {
  const base = EXERCISE_MAP[exerciseId];
  if (!base) return [];
  return EXERCISE_DB
    .filter(cand=>cand.id!==base.id&&exerciseAvailable(cand,availableEquipment)&&cand.primary===base.primary&&!cand.personal&&(!cand.reviewRequired||cand.swapGroup===base.swapGroup))
    .map((cand) => {
      const sameGroup = cand.swapGroup === base.swapGroup;
      const inEquip = true;
      const sameTier = cand.tier === base.tier;
      const baseSecondary=new Set(base.secondary||[]), candidateSecondary=new Set(cand.secondary||[]);
      const union=new Set([...baseSecondary,...candidateSecondary]);
      const overlap=[...baseSecondary].filter(m=>candidateSecondary.has(m)).length;
      const score=(sameGroup?60:0)+(sameTier?20:0)+(union.size?20*overlap/union.size:20);
      return { ...cand, match: score, inEquip, sameGroup };
    })
    .sort((a, b) => {
      if (a.inEquip !== b.inEquip) return a.inEquip ? -1 : 1;
      if (a.sameGroup !== b.sameGroup) return a.sameGroup ? -1 : 1;
      return b.match - a.match;
    })
    .slice(0, 6);
}

function calcPlatesPerSide(targetDisplay, barDisplay, unit) {
  const denoms = unit === 'lb' ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25];
  const target = Number(targetDisplay);
  const bar = Number(barDisplay);
  if(String(targetDisplay).trim()===''||!Number.isFinite(target)||!Number.isFinite(bar)||bar<=0||target<bar||target>1000){return {plates:[],perSide:0,achieved:0,remainder:0,exact:false,invalid:true};}
  if (target === bar) return {plates:[],perSide:0,achieved:bar,remainder:0,exact:true};
  const perSide = (target - bar) / 2;
  let rem = perSide;
  const plates = [];
  for (const p of denoms) {
    while (rem + 0.001 >= p) {
      plates.push(p);
      rem = Math.round((rem - p) * 1000) / 1000;
    }
  }
  const usedSide = plates.reduce((s, x) => s + x, 0);
  const achieved = Math.round((bar + usedSide * 2) * 100) / 100;
  return {
    plates,
    perSide: Math.round(perSide * 100) / 100,
    achieved,
    remainder: Math.round(rem * 100) / 100,
    exact: rem < 0.01
  };
}

function playTimerChime() {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([90, 60, 90]);
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.38);
  } catch {
    // Silent fallback when WebView blocks audio before gesture
  }
}

function autoCapSplit(split, cap) {
  const cloned = JSON.parse(JSON.stringify(split));
  let guard = 0;
  while (guard < 40) {
    guard += 1;
    const vol = calcFractionalVolume(cloned.days);
    const overMuscles = MUSCLES.filter((m) => vol[m].total > cap + 0.01)
      .sort((a, b) => vol[b].total - vol[a].total);
    if (overMuscles.length === 0) break;
    const target = overMuscles[0];
    let trimmed = false;
    // Prefer trimming isolation sets before compounds
    for (const tier of ['isolation', 'compound']) {
      for (const day of cloned.days) {
        for (let i = day.items.length - 1; i >= 0; i -= 1) {
          const item = day.items[i];
          const ex = EXERCISE_MAP[item.exerciseId];
          if (ex && ex.primary === target && ex.tier === tier && item.sets > 2) {
            item.sets -= 1;
            trimmed = true;
            break;
          }
        }
        if (trimmed) break;
      }
      if (trimmed) break;
    }
    if (!trimmed) break;
  }
  const counts=new Map(cloned.days.flatMap(d=>d.items.map(i=>[i.id,i.sets])));return {...cloned,equipmentSource:(split.equipmentSource||split.days).map(d=>({...d,items:d.items.map(i=>counts.has(i.id)?{...i,sets:counts.get(i.id)}:i)}))};
}

function getLastExerciseLog(history, exerciseId) {
  for (const h of history) {
    const found = (h.exercises || []).find((e) => e.exerciseId === exerciseId && e.sets.some((s) => s.done));
    if (found) return found;
  }
  return null;
}

function getExercisePR(history, exerciseId) {
  let best1RM = 0;
  let bestWeight = 0;
  let bestReps = 0;
  history.forEach((h) => {
    const ex = (h.exercises || []).find((e) => e.exerciseId === exerciseId);
    if (!ex) return;
    ex.sets.forEach((s) => {
      if (!s.done) return;
      const est = epley1RM(s.weightKg, s.reps);
      if (est > best1RM) {
        best1RM = est;
        bestWeight = s.weightKg;
      }
      if (s.reps > bestReps) bestReps = s.reps;
    });
  });
  return { best1RM, bestWeight, bestReps };
}

function generateCoachReply(prompt, state) {
  const q = (prompt || '').toLowerCase();
  const vol = calcFractionalVolume(state.split.days);
  const cap = state.volumeCap || 16;
  const over = MUSCLES.filter((m) => vol[m].total > cap + 0.01);
  const under = MUSCLES.filter((m) => vol[m].total < 6);
  const todayMeals = state.meals.filter((m) => m.date === todayISO());
  const eatenCals = todayMeals.reduce((s, m) => s + m.calories, 0);
  const eatenPro = todayMeals.reduce((s, m) => s + m.protein, 0);
  const proGap = Math.max(0, state.profile.proteinTarget - eatenPro);
  const calGap = Math.max(0, state.profile.calorieTarget - eatenCals);
  if(/chest pain|faint|dizzy|dizziness|sharp pain|injur|severe pain/.test(q))return {title:'Put safety first',body:'The local coach cannot assess an injury or diagnose symptoms. Stop the exercise if you feel pain or unwell. Seek medical help for severe or persistent symptoms.'};
  if(/recovery|sleep|sore|fatigue|tired|rest day/.test(q))return {title:'Recovery guidance',body:recoveryAdvice(state)};

  if (q.includes('volume') || q.includes('cap') || q.includes('split') || q.includes('balance')) {
    const top = MUSCLES.slice()
      .sort((a, b) => vol[b].total - vol[a].total)
      .slice(0, 4)
      .map((m) => `${m}: ${vol[m].total.toFixed(1)}`)
      .join(' · ');
    return {
      title: 'Weekly Fractional Volume Audit',
      body:
        `Using direct = 1.0 and secondary = 0.5 against your ${cap}-set cap:\n` +
        `• Highest load: ${top}\n` +
        `• Over cap: ${over.length ? over.join(', ') : 'None — well balanced.'}\n` +
        `• Under 6 sets: ${under.length ? under.join(', ') : 'None — every group is stimulated.'}\n\n` +
        `Switch to "Build My Split" and tap Auto-Cap to trim excess sets automatically.`
    };
  }

  if (/protein|calorie|macro|meal|nutrition|food|diet|budget/.test(q)) {
    if(Number(state.profile.age)<18)return {title:'Fuel for training',body:'Focus on regular balanced meals, a variety of foods and hydration. For individual nutrition targets, work with a qualified professional.'};
    return {
      title: 'Today’s Fuel Check',
      body:
        `Logged so far: ${eatenCals} / ${state.profile.calorieTarget} kcal and ${eatenPro} / ${state.profile.proteinTarget} g protein.\n` +
        `• Remaining protein: ${proGap} g\n` +
        `• Remaining calories: ${calGap} kcal\n\n` +
        (proGap > 20
          ? `Consider a protein-containing meal that fits your ${state.profile.diet||'diet'} preference, such as ${eligibleMeals(state.profile.diet,state.profile.budget).filter(p=>p.protein>=10).slice(0,3).map(p=>p.name).join(', ')}. Portion estimates vary.`
          : `Solid protein pacing today — keep hydration steady and prioritize carbs before lifting.`)
    };
  }

  if (q.includes('packed') || q.includes('busy') || q.includes('swap') || q.includes('push') || q.includes('machine')) {
    const day = state.split.days[state.activeDayIndex] || state.split.days[0];
    const lines = day.items.slice(0, 3).map((it) => {
      const swaps = getPackedSwaps(it.exerciseId, state.equipment);
      const ex = EXERCISE_MAP[it.exerciseId];
      const topSwap = swaps[0];
      return `• ${ex?.name} → ${topSwap ? `${topSwap.name} (${topSwap.sameGroup?'same movement pattern':'same primary muscle'})` : 'No swap found'}`;
    });
    return {
      title: `Gym Is Packed — ${day.name} Backup`,
      body:
        `Quick swaps filtered to your active equipment profile:\n${lines.join('\n')}\n\n` +
        `Tap the swap icon directly inside the Workout tab to replace any occupied station live.`
    };
  }

  if (q.includes('30') || q.includes('time') || q.includes('crunch') || q.includes('short') || q.includes('quick')) {
    const day = state.split.days[state.activeDayIndex] || state.split.days[0];
    const comp = compressSessionItems(day.items, 30);
    return {
      title: `30-Min Time Crunch Preview (${day.name})`,
      body:
        `Compressed from ${day.items.length} moves down to ${comp.items.length} (${comp.totalSets} sets, ~${comp.estMinutes} min).\n` +
        `• Keeps: ${comp.items.map((x) => x.meta.name).join(', ')}\n` +
        `• Trimmed: ${comp.droppedCount} lower-priority isolation(s).\n` +
        `Open the Workout tab and tap "Time Crunch" to apply this live.`
    };
  }

  if(/overload|progress|add weight|increase weight|personal record|plateau/.test(q))return {title:'Your progression',body:progressionAdvice(state,EXERCISE_MAP)};

  return {
    title: 'Choose a coaching topic',
    body:
      `I’m a local fitness coach, not a general-purpose chatbot. Choose training, nutrition, progress, recovery, exercise swaps or Time Crunch.\n\nActive split: ${state.split.name} (${state.split.days.length} days/wk) · Streak: ${workoutStreak(state.history)} days · Level ${Math.floor(state.xp / 250) + 1}.\n` +
      `• Nutrition today: ${eatenCals} kcal, ${eatenPro} g protein logged.\n` +
      `• Over-cap muscles: ${over.length ? over.join(', ') : 'None'}.\n\n` +
      `Ask me about your weekly volume, protein gap, packed-gym swaps, 30-minute crunch plan, or when to increase weight.`
  };
}

function getDefaultState() {
  return {
    onboardingCompleted: false,
    profile: {
      name: 'Athlete',
      goal: 'Hypertrophy & V-Taper',
      unit: 'kg',
      bodyWeightKg: 55,
      heightCm: 170,
      barWeightKg: 20,
      calorieTarget: 2600,
      proteinTarget: 120,
      carbTarget: 320,
      fatTarget: 80
    },
    theme: 'obsidian',
    blurLevel: 'standard',
    equipment: ['Barbell', 'Dumbbells', 'Cables', 'Machines', 'Bodyweight'],
    volumeCap: 16,
    xp: 0,
    streak: 0,
    activeDayIndex: 0,
    split: buildSplitFromPreset('hybrid6'),
    activeSessionDraft: null,
    sampleSeeded: false,
    prism: {...DEFAULT_PRISM}, hydration: {}, bodyLogs: [], calendarPlan: {}, readinessEntries: {},
    history: [], meals: [], runs: [], customExercises: [],
    chat: [{id:'welcome',role:'ai',title:'Your local coach',body:'Ask about training, exercise substitutions or nutrition. Coaching uses local rules and your logged information.'}]

  };
}

function loadState(storageKey=STORAGE_KEY) {
  registerCustomExercises([]);
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    parsed.customExercises=registerCustomExercises(parsed.customExercises);
    const def = getDefaultState();
    if(parsed.sampleSeeded===true){parsed.history=(parsed.history||[]).filter(h=>!['seed_1','seed_2','seed_3','seed_4'].includes(h.id));parsed.meals=(parsed.meals||[]).filter(m=>!['m1','m2'].includes(m.id));parsed.chat=(parsed.chat||[]).filter(c=>c.id!=='c1');parsed.xp=Math.max(0,(parsed.xp||0)-640);parsed.streak=Math.max(0,(parsed.streak||0)-4);parsed.sampleSeeded=false;}
    return {
      ...def,
      ...parsed,
      profile: { ...def.profile, ...(parsed.profile || {}) },
      split: parsed.split && Array.isArray(parsed.split.days) && parsed.split.days.length ? parsed.split : def.split,
      equipment: Array.isArray(parsed.equipment) && parsed.equipment.length ? parsed.equipment : def.equipment,
      history: Array.isArray(parsed.history) ? parsed.history : def.history,
      meals: Array.isArray(parsed.meals) ? parsed.meals : def.meals,
      chat: Array.isArray(parsed.chat) && parsed.chat.length ? parsed.chat : def.chat
    };
  } catch {
    registerCustomExercises([]);
    return {...getDefaultState(),storageReadError:true};
  }
}

// ============================================================================
// REUSABLE UI COMPONENTS
// ============================================================================

function BottomSheet(props){return <MotionGate open={props.open}><SheetContent {...props}/></MotionGate>}
function SheetContent({ open, title, subtitle, onClose, children, variant='' }) {
  const personal=variant==='personal';
  const [viewportHeight,setViewportHeight]=useState(null);
  useEffect(()=>{if(!open||!personal)return;const vv=window.visualViewport;const measure=()=>setViewportHeight(Math.floor(vv?.height||window.innerHeight));measure();vv?.addEventListener('resize',measure);window.addEventListener('resize',measure);return()=>{vv?.removeEventListener('resize',measure);window.removeEventListener('resize',measure)}},[open,personal]);
  if (!open) return null;
  return (
    <div
      className={"rep-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4"+(personal?" rep-personal-backdrop":"")}
      style={personal&&viewportHeight?{height:viewportHeight,bottom:"auto"}:undefined}
      onClick={onClose}
    >
      <div
        className={"glass-panel-strong animate-sheet w-full max-w-[460px] max-h-[86dvh] overflow-y-auto no-scrollbar rounded-[28px] p-5 pb-7 "+(variant==="calendar"?"reference-calendar-sheet":variant==="studio"?"reference-studio-sheet":variant==="readiness"?"rep-readiness-sheet":personal?"rep-personal-sheet":"")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={"mx-auto mb-3 h-1 w-10 rounded-full bg-white/25"+(personal?" shrink-0":"")} />
        <div className={"flex items-start justify-between gap-3 mb-4"+(personal?" shrink-0":"")}>
          <div>
            <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
            {subtitle && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="glass-soft h-9 w-9 rounded-full flex items-center justify-center shrink-0 active:scale-95 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {personal?<><style>{"html[data-finish] #root#root#root .rep-personal-backdrop{box-sizing:border-box;overflow:hidden!important;overscroll-behavior:contain;padding-top:max(8px,env(safe-area-inset-top,0px));padding-bottom:max(8px,env(safe-area-inset-bottom,0px));}\nhtml[data-finish] #root#root#root .rep-personal-sheet{display:flex!important;flex-direction:column;min-height:0;max-height:100%!important;height:min(94dvh,100%);overflow:hidden!important;box-sizing:border-box;padding-bottom:10px!important;touch-action:pan-y;}\nhtml[data-finish] #root#root#root .rep-personal-scroll{position:relative;z-index:1;flex:1 1 0;min-height:0;min-width:0;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior-y:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scroll-padding-block:12px;padding:0 2px calc(24px + env(safe-area-inset-bottom,0px));}\nhtml[data-finish] #root#root#root .rep-personal-scroll fieldset>div{max-height:none!important;overflow:visible!important;min-width:0;}\nhtml[data-finish] #root#root#root .rep-personal-scroll fieldset .grid label{display:flex;align-items:flex-start;gap:5px;min-width:0;overflow-wrap:anywhere;}\nhtml[data-finish] #root#root#root .rep-personal-scroll fieldset input{flex:none;}\nhtml[data-finish] #root#root#root .rep-personal-sheet fieldset{min-width:0;}"}</style><div className="rep-personal-scroll" tabIndex={0} aria-label="Scroll exercise form">{children}</div></>:children}
      </div>
    </div>
  );
}

function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] max-w-[92vw]">
      <div className="glass-panel-strong rounded-full px-4 py-2 text-xs font-medium flex items-center gap-2 shadow-2xl animate-enter">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>{message}</span>
      </div>
    </div>
  );
}

function OnboardingFlow({ initialProfile, initialEquipment, onComplete, saved, onStep }) {
  const [step, setStep] = useState(()=>Math.max(0,Math.min(4,saved?.schema===2?(saved.step||0):saved?.step===1?2:saved?.step===2?3:(saved?.step||0)>=3?4:0)));
  const [error, setError] = useState('');

  const [draft, setDraft] = useState(() => ({
    name: saved?.draft?.name ?? (initialProfile.name === 'Athlete' ? '' : initialProfile.name || ''),
    age: saved?.draft?.age ?? initialProfile.age ?? '',
    dob: saved?.draft?.dob || '',
    gender: saved?.draft?.gender ?? initialProfile.gender ?? '',
    heightCm: saved?.draft?.heightCm ?? (initialProfile.name==='Athlete'?'':initialProfile.heightCm??''),
    bodyWeightKg: saved?.draft?.bodyWeightKg ?? (initialProfile.name==='Athlete'?'':initialProfile.bodyWeightKg??''),
    targetBodyWeightKg: saved?.draft?.targetBodyWeightKg ?? initialProfile.targetBodyWeightKg ?? '',
    goal: saved?.draft?.goal || 'Aesthetic physique',
    experienceLevel: saved?.draft?.experienceLevel || 'Beginner',
    trainingDaysPerWeek: saved?.draft?.trainingDaysPerWeek || '4',
    trainingLocation: saved?.draft?.trainingLocation || 'Gym',
    priority: saved?.draft?.priority || 'Balanced', diet: saved?.draft?.diet || 'No preference', budget: saved?.draft?.budget || '', sleepHours: saved?.draft?.sleepHours || '', preferredSplit: saved?.draft?.preferredSplit || 'Auto', sessionMinutes: saved?.draft?.sessionMinutes || '60'
  }));

  const [equipment, setEquipment] = useState(
    saved?.equipment?.length ? saved.equipment : initialEquipment?.length ? initialEquipment : ['Dumbbells']
  );

  const update = (key, value) =>
    setDraft(prev => ({ ...prev, [key]: value }));
  useEffect(()=>{onStep({schema:2,step,draft,equipment})},[step,draft,equipment]);

  const toggleEquipment = (item) => {
    setEquipment(prev =>
      prev.includes(item)
        ? prev.filter(x => x !== item)
        : [...prev, item]
    );
  };

  const next = () => {
    setError('');

    if (step === 0 && !draft.name.trim()) {setError('Enter your name.');return;}
    if (step === 1 && (!Number.isInteger(Number(draft.age)) || Number(draft.age) < 13 || Number(draft.age)>120)) {
      setError('Enter your name and a valid age (13 or above).');
      return;
    }

    if (step === 2 && (
      ![draft.heightCm,draft.bodyWeightKg,draft.targetBodyWeightKg].every(v=>String(v).trim()!==''&&Number.isFinite(Number(v))&&Number(v)>0) || Number(draft.heightCm)>260 || Number(draft.bodyWeightKg)>500 || Number(draft.targetBodyWeightKg)>500
    )) {
      setError('Please enter your height and both weight values.');
      return;
    }

    if (step === 4 && !EXERCISE_DB.some(ex=>exerciseAvailable(ex,equipment))) {
      setError('Select at least one equipment option.');
      return;
    }

    if (step < 4) {
      onStep({schema:2,step:step+1,draft,equipment});
      setStep(s => s + 1);
      return;
    }

    if(step===4&&((draft.budget!==''&&(!Number.isFinite(Number(draft.budget))||Number(draft.budget)<0))||(draft.sleepHours!==''&&(!Number.isFinite(Number(draft.sleepHours))||Number(draft.sleepHours)<0||Number(draft.sleepHours)>24)))){setError('Check your optional budget and sleep values.');return;}
    onComplete({
      profile: {
        ...draft,
        dob: undefined,
        age: Number(draft.age),
        heightCm: Number(draft.heightCm),
        bodyWeightKg: Number(draft.bodyWeightKg),
        targetBodyWeightKg: Number(draft.targetBodyWeightKg),
        trainingDaysPerWeek: Number(draft.trainingDaysPerWeek)
      },
      equipment
    });
  };

  const fieldClass = 'precision-field';

  const labelClass = 'precision-label';

  return (
    <div className="precision-onboarding approved-onboarding" data-stage={step}><LightStream/><div className="precision-onboarding-inner">

        <header className="precision-onboard-brand"><ChromeMark/><div><strong>REP CULTURE</strong><small>ATHLETE ONBOARDING</small></div><span className="precision-step-number">0{step+1} / 05</span></header>

        <div className="precision-steps" role="progressbar" aria-label="Setup progress" aria-valuemin={1} aria-valuemax={5} aria-valuenow={step+1}>
          {[0, 1, 2, 3, 4].map(n => (
            <div
              key={n}
              className={`h-1.5 flex-1 rounded-full ${
                n <= step ? 'precision-step-active' : 'precision-step-inactive'
              }`}
            />
          ))}
        </div>

        {step===0&&<CinematicOnboardingArt step={0}/>}
        <div className="precision-onboard-form" key={step}>

          {step === 0 && (
            <>
              <div>
                <p className="text-xs text-white/40">01 / IDENTITY</p>
                <h1 className="text-2xl font-bold mt-2">What should we call you, <em>Athlete?</em></h1>
                <p className="text-sm text-white/50 mt-1">
                  {draft.name.trim()?`Welcome, ${draft.name.trim()}. Your journey starts here.`:"Let's start with the basics."}
                </p>
              </div>

              <label className={labelClass}>
                YOUR NAME
                <input className={fieldClass} value={draft.name}
                  onChange={e => update('name', e.target.value)}
                  placeholder="Enter your name" />
              </label>

              <div className={labelClass}>GENDER (OPTIONAL)</div>
              <div className="goal-grid identity-options">{[['Male','Male','♂'],['Female','Female','♀'],['Other','Other','···']].map(([v,label,icon])=><button key={label} type="button" aria-pressed={draft.gender===v} onClick={()=>update('gender',v)}><span aria-hidden="true">{icon}</span>{label}</button>)}</div><button type="button" className="identity-skip" aria-pressed={!draft.gender} onClick={()=>update('gender','')}>Prefer not to say</button>
            </>
          )}

          {step === 1 && <><p className="text-xs text-white/40">02 / DATE OF BIRTH</p><Birthday age={draft.age} change={v=>update('age',v)} dob={draft.dob} changeDob={v=>update('dob',v)}/></>}
          {step === 2 && (
            <>
              <div>
                <p className="text-xs text-white/40">03 / BODY METRICS</p>
                <h1 className="text-2xl font-bold mt-2">Your Body <em>Metrics</em></h1>
                <p className="text-sm text-white/50 mt-1">
                  Drag the scales or tap a number to enter your measurements.
                </p>
              </div>

              <Baseline draft={draft} update={update}/>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <p className="text-xs text-white/40">04 / YOUR GOALS</p>
                <h1 className="text-2xl font-bold mt-2">What’s your <em>goal?</em></h1>
              </div>

              <Goals value={draft.goal} change={v=>update('goal',v)}/>
              <label className={labelClass}>
                TRAINING EXPERIENCE
                <select className={fieldClass}
                  value={draft.experienceLevel}
                  onChange={e => update('experienceLevel', e.target.value)}>
                  {['Beginner', 'Intermediate', 'Advanced'].map(x =>
                    <option key={x}>{x}</option>
                  )}
                </select>
              </label>

              <label className={labelClass}>
                TRAINING DAYS PER WEEK
                <select className={fieldClass}
                  value={draft.trainingDaysPerWeek}
                  onChange={e => update('trainingDaysPerWeek', e.target.value)}>
                  {[3, 4, 5, 6].map(x =>
                    <option key={x} value={x}>{x} days</option>
                  )}
                </select>
              </label>

              <label className={labelClass}>
                TRAINING LOCATION
                <select className={fieldClass}
                  value={draft.trainingLocation}
                  onChange={e => update('trainingLocation', e.target.value)}>
                  <option>Gym</option>
                  <option>Home</option>
                  <option>Both</option>
                </select>
              </label>
            </>
          )}

          {step === 4 && (
            <>
              <div>
                <p className="text-xs text-white/40">05 / EQUIPMENT & LIFESTYLE</p>
                <h1 className="text-2xl font-bold mt-2">Your Setup <em>&amp; Lifestyle</em></h1>
                <p className="text-sm text-white/50 mt-1">
                  Select everything you can access.
                </p>
              </div>

              <button type="button" className="glass-soft w-full rounded-xl p-3 text-sm" onClick={()=>setEquipment(['Bodyweight'])}>No equipment — bodyweight only</button>
              <details className="setup-equipment"><summary>Equipment available · {equipment.length} selected</summary><p role="status">{EXERCISE_DB.filter(ex=>exerciseAvailable(ex,equipment)).length} exercises available</p><div className="goal-grid">
                {EQUIPMENT_LIST.map(item => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={equipment.includes(item)} onClick={() => toggleEquipment(item)}
                    className={`rounded-xl px-3 py-3 text-xs border ${
                      equipment.includes(item)
                        ? 'precision-equipment-selected'
                        : 'precision-equipment-unselected'
                    }`}
                  >
                    {equipment.includes(item) ? '✓ ' : '+ '}
                    {item}
                  </button>
                ))}
              </div></details>
            </>
          )}

          {step === 4 && <div className="space-y-4 setup-lifestyle">{[['priority','Priority muscle',['Balanced','Chest','Back','Shoulders','Arms','Legs']],['preferredSplit','Preferred split',['Auto','Push / Pull / Legs','Upper / Lower','Arnold-style','Full Body']],['sessionMinutes','Minutes per session',['30','45','60','75']],['diet','Diet',['No preference','Vegetarian','Vegan','Eggetarian','Non-vegetarian']]].map(([k,label,opts])=><label className={labelClass} key={k}>{label}<select className={fieldClass} value={draft[k]} onChange={e=>update(k,e.target.value)}>{opts.map(o=><option key={o}>{o}</option>)}</select></label>)}{[['budget','Daily food budget (₹, optional)'],['sleepHours','Typical sleep hours (optional)']].map(([k,l])=><label key={k} className={labelClass}>{l}<input className={fieldClass} type="number" min="0" value={draft[k]} onChange={e=>update(k,e.target.value)}/></label>)}</div>}
          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}

          <div className="approved-onboard-actions"><button
            onClick={next}
            className="btn-accent precision-continue"
          >
            {step === 4 ? 'Complete Setup' : 'Continue'}
            <ArrowRight className="inline w-4 h-4 ml-2" />
          </button>

          {step > 0 && (
            <button
              onClick={() => {
                setError('');
                onStep({schema:2,step:step-1,draft,equipment});
                setStep(s => s - 1);
              }}
              className="approved-back"
              aria-label="Go Back"
            >
              ←
            </button>
          )}</div>
        </div>

        <p className="precision-onboard-foot">YOUR BODY. YOUR DISCIPLINE. YOUR CULTURE.<br/><span className="rc-build-label">{BUILD_LABEL}</span></p>
      </div>
    </div>
  );
}
function ProgressBar({ value, max, tone = 'accent' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  let barColor = 'var(--accent)';
  if (tone === 'warn') barColor = '#f59e0b';
  if (tone === 'danger') barColor = '#ef4444';
  if (tone === 'ok') barColor = '#c6ff2e';
  if (tone === 'silver') barColor = 'var(--silver)';
  return (
    <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: 'var(--surface-soft)' }}>
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{ width: `${pct}%`, background: barColor }}
      />
    </div>
  );
}

function VolumeLineChart({ history, unit }) {
  const data = useMemo(() => {
    const items = history.slice(0, 8).reverse();
    return items.map((h) => ({
      id: h.id,
      label: formatDateShort(h.date),
      value: Math.round(kgToDisplay(h.volumeKg || 0, unit)),
      dayName: h.dayName
    }));
  }, [history, unit]);

  if (data.length < 2) {
    return (
      <div className="h-36 flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
        Complete at least 2 workouts to chart volume trend.
      </div>
    );
  }

  const w = 320;
  const h = 132;
  const padX = 16;
  const padY = 18;
  const maxVal = Math.max(...data.map((d) => d.value), 100);
  const minVal = Math.max(0, Math.min(...data.map((d) => d.value)) * 0.8);
  const span = Math.max(maxVal - minVal, 1);

  const pts = data.map((d, i) => ({
    ...d,
    x: padX + (i / (data.length - 1)) * (w - padX * 2),
    y: h - padY - ((d.value - minVal) / span) * (h - padY * 2)
  }));

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${h - padY} L ${pts[0].x.toFixed(1)} ${h - padY} Z`;

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-36 overflow-visible">
        <defs>
          <linearGradient id="rcVolFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#rcVolFill)" />
        <path d={linePath} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p) => (
          <g key={p.id}>
            <circle cx={p.x} cy={p.y} r="4" fill="var(--bg-base)" stroke="currentColor" strokeWidth="2" />
          </g>
        ))}
      </svg>
      <div className="flex justify-between text-[10px] tabular-nums mt-1 px-1" style={{ color: 'var(--text-muted)' }}>
        <span>{pts[0].label}</span>
        <span>Peak: {maxVal.toLocaleString()} {unit}</span>
        <span>{pts[pts.length - 1].label}</span>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN APP
// ============================================================================

export default function App() {
  React.useLayoutEffect(()=>{try{document.documentElement.dataset.finish=localStorage.getItem('rep.finish')==='oled'?'oled':'pearl'}catch{document.documentElement.dataset.finish='pearl'}},[]);
  const account=useRepAccount();
  const uid=account.session?.user?.id;
  React.useLayoutEffect(()=>{try{if(!performance.getEntriesByName('rep:auth-ready').length&&account.ready)performance.mark('rep:auth-ready');if(uid&&account.registered&&!performance.getEntriesByName('rep:account-unlocked').length)performance.mark('rep:account-unlocked')}catch{}},[account.ready,account.registered,uid]);
  useEffect(()=>{if(account.ready){void selectStepAccount(account.registered?uid:'');if(!account.registered||!uid){void clearLive();void clearPersonalNotifications()}}},[account.ready,account.registered,uid]);
  if(!account.ready)return <div className="rep-launch-screen" role="status" aria-label="Restoring your secure session"><ChromeMark/><p>REP CULTURE</p></div>;
  if(!uid||!account.registered)return <div className="rc-shell rep-auth-shell"><LightStream/><main className="rep-auth-content approved-auth"><div className="rep-auth-mark"><ChromeMark/></div><p className="prism-kicker">REP CULTURE / ATHLETE ACCESS</p><div className="approved-auth-art" aria-hidden="true"><SceneImage scene="identity" allowFallback={true}/></div><h1>More than<br/><span>a workout.</span></h1><p className="rep-auth-intro">Your training. Your progress. Your identity.</p>{!account.ready?<p role="status">Restoring your secure session…</p>:uid?<section className="glass-panel rounded-3xl p-5 space-y-3"><h2>Complete account registration</h2><p>Connect to the internet to register your athlete account before unlocking training.</p><button className="btn-accent w-full rounded-xl p-3" onClick={account.retry}>Retry connection</button><button className="glass-soft w-full rounded-xl p-3" onClick={account.signOut}>Use another account</button>{account.message&&<p role="status">{account.message}</p>}</section>:<AccountPanel account={account}/>}</main></div>;
  return <AthleteApp key={uid} account={account} storageKey={STORAGE_KEY+':'+uid}/>;
}
// Leave the dock and workout state mounted if an individual screen fails.
class ScreenRecovery extends React.Component {
  state={failed:false,route:this.props.route};
  static getDerivedStateFromError(){return {failed:true}}
  static getDerivedStateFromProps(props,state){
    return props.route!==state.route?{failed:false,route:props.route}:null;
  }
  render(){
    if(!this.state.failed)return this.props.children;
    return <section hidden={this.props.hidden} role="alert" className="glass-panel p-5 space-y-3">
      <h2>This screen couldn’t open</h2>
      <p>Try again or choose another tab below.</p>
      <button className="glass-soft rounded-full px-5 py-3" onClick={()=>this.setState({failed:false})}>Try again</button>
    </section>;
  }
}

function AthleteApp({account,storageKey}) {
  const [state, setState] = useState(() => {try{performance.mark('rep:local-state-start')}catch{};const value=loadState(storageKey);try{performance.mark('rep:local-state-end');performance.measure('rep:local-state','rep:local-state-start','rep:local-state-end')}catch{};return value});
  const haptics=state.feedback?.haptics!==false,audioBeta=state.feedback?.audioBeta===true;
  const restAlerted=useRef(0);
  useEffect(()=>{if(!audioBeta)stopAudio()},[audioBeta]);
  const [finishUI,chooseFinish]=useState(()=>{try{return localStorage.getItem('rep.finish')==='oled'?'oled':'pearl'}catch{return 'pearl'}});const [tab, switchPage] = useState('home');
  // Local timing marks for WebView profiling; no analytics or user data sent.
  useEffect(()=>{if(!state.onboardingCompleted||state.storageReadError)return;let frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{try{if(!performance.getEntriesByName('rep:home-painted').length)performance.mark('rep:home-painted')}catch{}})});return()=>cancelAnimationFrame(frame)},[state.onboardingCompleted,state.storageReadError]);
  const setTab=React.useCallback(id=>switchPage(id),[]);
  const activeRoute=useRef(tab);
  React.useLayoutEffect(()=>{
    activeRoute.current=tab;
    // A WebView can return a Promise from scrollTo. Never return it as React cleanup.
    try {
      const scrolling=scrollRepPage({top:0,left:0,behavior:'auto'});
      scrolling?.catch?.(()=>{});
    } catch {
      const page=document.querySelector('.rep-page-scroll')||document.scrollingElement;if(page)page.scrollTop=0;
    }
  },[tab]);
  const applyFinish=v=>{chooseFinish(v);document.documentElement.dataset.finish=v;feedback('selection',haptics);try{localStorage.setItem('rep.finish',v)}catch{showToast('Theme applied for this session')}};
  useEffect(()=>{
    if(!DevicePlatform.isNativePlatform())return;
    let live=true;
    const sub=SystemApp.addListener('backButton',async()=>{
      if(!live)return;
      const modals=document.querySelectorAll('.rep-modal-backdrop,.prism-menu-overlay');
      if(modals.length){modals[modals.length-1].click();return}
      if(activeRoute.current!=='home'){setTab('home');return}
      const root=document.getElementById('root');
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.prismMotion!=='full';
      const exit=!reduced&&root?.animate?.([{opacity:1,transform:'scale(1)'},{opacity:.05,transform:'scale(.93)'}],{duration:185,easing:'ease-in',fill:'forwards'});
      if(exit)await exit.finished.catch(()=>{});
      try{await SystemApp.minimizeApp()}finally{exit?.cancel?.()}
    });
    return ()=>{live=false;sub.then(v=>v.remove()).catch(()=>{})}
  },[setTab]);
  const [pendingSplit,setPendingSplit]=useState(null);
  const [checkOpen,setCheckOpen]=useState(false);
  const [menuOpen,setMenuOpen]=useState(false),[calendarOpen,setCalendarOpen]=useState(false),[splitEditorOpen,setSplitEditorOpen]=useState(false);
  useEffect(()=>applyPrism({...DEFAULT_PRISM,...state.prism}),[state.prism]);
  useEffect(()=>{const close=e=>{if(e.key==='Escape'){setMenuOpen(false);setCalendarOpen(false);setSplitEditorOpen(false)}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[]);
  const [aiSubTab, setAiSubTab] = useState('coach');
  const [recommendDays, setRecommendDays] = useState(String(state.split.days.length||state.profile.trainingDaysPerWeek||4));
  const [recommendGoal, setRecommendGoal] = useState(state.profile.goal||'Muscle gain');
  const [recommendPriority, setRecommendPriority] = useState(state.profile.priority||'Balanced');
  const [recommendExperience, setRecommendExperience] = useState(state.profile.experienceLevel||'Intermediate');
  const [recommendFlexibility, setRecommendFlexibility] = useState('Flexible');
  const [recommendSessionLength, setRecommendSessionLength] = useState(String(state.profile.sessionMinutes||60));
  const [recommendPreferredSplit, setRecommendPreferredSplit] = useState(({ppl6:'Push / Pull / Legs',ul4:'Upper / Lower',arnold3:'Arnold-style',fb3:'Full Body'})[state.split.id]||'Auto');
  const [recommendation, setRecommendation] = useState(null);
  const [toast, setToast] = useState('');

  // Workout runtime state
  // Validate the recovered workout once per account mount, not on every UI render.
  const [recovered]=useState(()=>validateDraft(state.activeSessionDraft,EXERCISE_MAP)&&state.activeSessionDraft.unit===state.profile.unit?state.activeSessionDraft:null);
  const [sessionActive, setSessionActive] = useState(!!recovered);
  const sessionActiveRef=useRef(sessionActive);
  React.useLayoutEffect(()=>{sessionActiveRef.current=sessionActive},[sessionActive]);
  const [sessionStartMs, setSessionStartMs] = useState(recovered?.startedAt||recovered?.startMs||null);
  const elapsedSec=useWorkoutClock(sessionActive?sessionStartMs:null);
  const [timeCrunchMode, setTimeCrunchMode] = useState(recovered?.mode||'full');
  const [sessionRows, setSessionRows] = useState(recovered?.rows||[]);
  const [storageError,setStorageError]=useState(false);
  const finishing=useRef(false);
  // Absolute deadline survives a suspended WebView. A native alarm is separate.
  const [restDeadline,setRestDeadline]=useState(recovered?.restDeadline||0);
  const [restRemaining,setRestRemaining]=useState(recovered?.restDeadline?remainingSeconds(recovered.restDeadline):recovered?.restPaused||0);
  const [restTotal,setRestTotal]=useState(recovered?.restTotal||90);
  const restRunning=restDeadline>0;
  const stopRest=()=>{setRestDeadline(0);setRestRemaining(0)};
  const adjustRest=n=>{const sec=Math.min(1800,Math.max(5,(restRunning?remainingSeconds(restDeadline):restRemaining)+n));setRestRemaining(sec);if(restRunning)setRestDeadline(Date.now()+sec*1000)};
  const toggleRest=()=>{if(restRunning){setRestRemaining(remainingSeconds(restDeadline));setRestDeadline(0)}else if(restRemaining>0)setRestDeadline(Date.now()+restRemaining*1000)};
  const snapshot=()=>({...state,activeSessionDraft:sessionActive?{startedAt:sessionStartMs,startMs:sessionStartMs,unit:state.profile.unit,mode:timeCrunchMode,rows:sessionRows,restDeadline,restPaused:restRunning?0:restRemaining,restTotal}:null});
  const persistConfirmed=next=>{let ok=false;try{ok=!state.storageReadError&&storeSnapshot(localStorage,storageKey,next)}catch{}setStorageError(!ok);return ok;};
  const saveRunEntry=entry=>{const next=appendUniqueRecord(snapshot(),'runs',entry);if(!persistConfirmed(next))return false;setState(next);void account.report('run');return true;};


  // Modals / drawers
  const [showCrunchModal, setShowCrunchModal] = useState(false);
  // Retain the last opened sheet for its existing exit animation, but never
  // calculate its four previews before the user has opened it.
  const crunchOpened=useRef(false);
  if(showCrunchModal)crunchOpened.current=true;
  const [swapTargetRowId, setSwapTargetRowId] = useState(null);
  const [showPlateModal, setShowPlateModal] = useState(false);
  const [plateWeightInput, setPlateWeightInput] = useState('60');
  const [showAddExerciseModal, setShowAddExerciseModal] = useState(false);
  const [customEditor,setCustomEditor]=useState(null);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [showMealModal, setShowMealModal] = useState(false);
  const [mealText, setMealText] = useState('');
  const [mealPhotoName, setMealPhotoName] = useState('');
  const [mealPhotoUrl, setMealPhotoUrl] = useState('');
  const [mealDraft, setMealDraft] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '', note: '' });
  const [finishSummary, setFinishSummary] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showRun,setShowRun]=useState(false),[runInitialMode,setRunInitialMode]=useState('Outdoor run');
  const startBodyweight=()=>{if(sessionActive){showToast('Finish the current workout first');return}if(!window.confirm('Switch to the zero-equipment routine? Your current plan will be replaced, but workout history is retained.'))return;setState(p=>({...p,equipment:[...new Set([...p.equipment,'Bodyweight'])],split:adaptEquipment(buildSplitFromPreset('bodyweight3'),[...new Set([...p.equipment,'Bodyweight'])]),activeDayIndex:0}));setTab('workout');showToast('Bodyweight plan applied')};
  const [shareEdition,setShareEdition]=useState('lift');
  const [runCommand,command]=useState(null);
  const [resetConfirm, setResetConfirm] = useState(false);

  // AI chat input
  const [chatInput, setChatInput] = useState('');
  const [photoBusy,setPhotoBusy]=useState(false),[photoError,setPhotoError]=useState('');
  const photoLock=useRef(false),mealSaveLock=useRef(false),cameraInputRef=useRef(null);
  const chatEndRef = useRef(null);
  const fileImportRef = useRef(null);
  const photoInputRef = useRef(null);

  // Progress selections
  const [selectedExId, setSelectedExId] = useState('incline_db_press');
  const [expandedHistoryId, setExpandedHistoryId] = useState(null);

  // Profile edit state
  const [profileForm, setProfileForm] = useState(state.profile);
  useEffect(()=>{setRecommendDays(String(state.split.days.length||state.profile.trainingDaysPerWeek||4));setRecommendGoal(state.profile.goal||'Muscle gain');setRecommendPriority(state.profile.priority||'Balanced');setRecommendExperience(state.profile.experienceLevel||'Intermediate');setRecommendSessionLength(String(state.profile.sessionMinutes||60));setRecommendPreferredSplit(({ppl6:'Push / Pull / Legs',ul4:'Upper / Lower',arnold3:'Arnold-style',fb3:'Full Body'})[state.split.id]||'Auto');setRecommendation(null)},[state.profile,state.equipment,state.split]);

  // Sync theme attributes to <html>
  useEffect(() => {
    document.documentElement.dataset.finish=finishUI;
    document.documentElement.setAttribute('data-theme', 'obsidian');
    document.documentElement.setAttribute('data-blur', 'standard');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', finishUI==='oled'?'#000000':'#F6F7FA');
    }
  }, [state.theme, state.blurLevel,finishUI]);

  // Persist offline state
  useEffect(() => {
    if(state.storageReadError)return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(snapshot()));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [state,sessionActive,sessionStartMs,sessionActive?sessionRows:null,timeCrunchMode,restDeadline,restRunning?0:restRemaining,restTotal]);

  // Keep profile form synced when imported/reset
  useEffect(() => {
    setProfileForm(state.profile);
  }, [state.profile]);

  // Build session rows when switching active split day (unless mid-session)
  useEffect(()=>{if(!sessionActive&&(state.split.equipmentRevision!==2||state.split.equipmentKey!==[...state.equipment].sort().join('|')))setState(p=>({...p,split:adaptEquipment(p.split,p.equipment)}))},[state.equipment,state.split,sessionActive]);
  const activeDay = state.split.days[state.activeDayIndex] || state.split.days[0];

  const buildRowsForDay = (day, crunchMode) => {
    if (!day) return [];
    const comp = compressSessionItems(day.items, crunchMode);
    return comp.items.map((item) => {
      const prev = getLastExerciseLog(state.history, item.exerciseId);
      const prevDoneSets = prev ? prev.sets.filter((s) => s.done) : [];
      const fallbackKg = unweightedExercise(item.meta) ? 0 : null;
      return {
        rowId: `${item.id}_${uid()}`,
        exerciseId: item.exerciseId,
        repRange: item.repRange,
        restSec: item.restSec,
        supersetGroup: item.supersetGroup || null,
        sets: Array.from({ length: item.sets }).map((_, idx) => {
          const prevSet = prevDoneSets[idx] || prevDoneSets[prevDoneSets.length - 1];
          const wKg = prevSet ? prevSet.weightKg : fallbackKg;
          const rVal = prevSet ? prevSet.reps : 10;
          return {
            id: uid(),
            weightDisplay: wKg===null?'':String(kgToDisplay(wKg, state.profile.unit)),
            reps: String(rVal),
            rir: '2',
            done: false,
            prevLabel: prevSet ? `${kgToDisplay(prevSet.weightKg, state.profile.unit)}×${prevSet.reps}` : '—'
          };
        })
      };
    });
  };

  useEffect(() => {
    if (!sessionActive) {
      setSessionRows(buildRowsForDay(activeDay, timeCrunchMode));
    }
  }, [state.activeDayIndex, state.split, state.profile.unit, timeCrunchMode,sessionActive]);

  // Repair stale/future persisted stopwatch timestamps once, without blocking
  // Android WebView startup with a native confirm dialog. Keep the logged sets.
  const reviewedStart=useRef(null);
  useEffect(()=>{
    if(!sessionActive||!sessionStartMs||reviewedStart.current===sessionStartMs)return;
    if(sessionStartMs<=Date.now() && elapsedSec<14400)return;
    reviewedStart.current=sessionStartMs;
    setSessionStartMs(Date.now());
    stopRest();
  },[sessionStartMs,sessionActive,elapsedSec]);

  // Rest timer countdown using real elapsed time, not interval counts.
  useEffect(()=>{
    if(!restDeadline)return;
    const tick=()=>{let n=remainingSeconds(restDeadline);setRestRemaining(n);if(n===0){setRestDeadline(0);if(restAlerted.current!==restDeadline){restAlerted.current=restDeadline;playTimerChime();feedback('milestone',haptics);tone('rest',state.feedback?.chimes);announceBeta('Rest complete. Ready for the next set.',audioBeta)}}};
    tick();const t=setInterval(tick,250);document.addEventListener('visibilitychange',tick);
    return()=>{clearInterval(t);document.removeEventListener('visibilitychange',tick)};
  },[restDeadline,haptics,audioBeta,state.feedback?.chimes]);
  const [bodyStart,setBodyStart]=useState('load');
  const [localDay,setLocalDay]=useState(todayISO);
  const recordWater=(ml,delta)=>{
    const day=todayISO(),at=new Date().toISOString();
    setState(p=>{
      const before=Number(p.hydration?.[day])||0;
      const total=Math.max(0,before+delta);
      if(total===before)return p;
      return {...p,hydration:{...p.hydration,[day]:total},waterEntries:{...p.waterEntries,[day]:[{at,ml:total-before},...(p.waterEntries?.[day]||[])]}};
    });
  };
  useEffect(()=>{const sync=()=>setLocalDay(todayISO());const t=setInterval(sync,30000);document.addEventListener('visibilitychange',sync);return()=>{clearInterval(t);document.removeEventListener('visibilitychange',sync)}},[]);
  // Scroll chat to end
  useEffect(() => {
    if (tab === 'ai' && aiSubTab === 'coach' && state.chat.length>1) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state.chat.length]);

  // Show subtle toast helper
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((cur) => (cur === msg ? '' : cur));
    }, 2400);
  };

  // Derived metrics
  const fractionalVol = useMemo(() => calcFractionalVolume(state.split.days), [state.split.days]);
  const todayMeals = useMemo(() => state.meals.filter((m) => m.date === localDay), [state.meals,localDay]);
  const macroTotals = useMemo(() => todayMeals.reduce((acc, m) => ({
    calories: acc.calories + (Number(m.calories) || 0),
    protein: acc.protein + (Number(m.protein) || 0),
    carbs: acc.carbs + (Number(m.carbs) || 0),
    fat: acc.fat + (Number(m.fat) || 0)
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 }), [todayMeals]);

  const currentStreak=useMemo(()=>workoutStreak(state.history,new Date(localDay+'T12:00:00')),[state.history,localDay]);
  const level = Math.floor(state.xp / 250) + 1;
  const xpInLevel = state.xp % 250;
  const totalHistoryVolumeKg = useMemo(
    () => state.history.reduce((sum, h) => sum + (h.volumeKg || 0), 0),
    [state.history]
  );
  const totalPRs = useMemo(
    () => state.history.reduce((sum, h) => sum + (h.prs || 0), 0),
    [state.history]
  );

  const crunchMeta = useMemo(
    () => compressSessionItems(activeDay?.items || [], timeCrunchMode),
    [activeDay, timeCrunchMode]
  );

  const formatTimer = (sec) => {
    if(sec>=3600)return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(v=>String(v).padStart(2,'0')).join(':');
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Start workout
  const handleStartWorkout = () => {
    if (!activeDay?.items?.length){showToast('No compatible exercises. Update equipment or choose another training day.');return;}
    if (!sessionActive) {
      finishing.current=false;
      setSessionActive(true);
      setSessionStartMs(Date.now());
      
      if (sessionRows.length === 0) {
        setSessionRows(buildRowsForDay(activeDay, timeCrunchMode));
      }
      showToast(`${activeDay.name} started`);feedback('tap',haptics);tone('start',state.feedback?.chimes);announceBeta('Workout started',audioBeta);
    }
    setTab('workout');
  };

  // Update a set cell
  const updateSetField = (rowId, setId, field, value) => {
    setSessionRows((prev) =>
      prev.map((row) => {
        if (row.rowId !== rowId) return row;
        return {
          ...row,
          sets: row.sets.map((s) => (s.id === setId && !s.done ? { ...s, [field]: value } : s))
        };
      })
    );
  };

  // Toggle set done + launch rest timer
  const toggleSetDone = (rowId,setId) => {
    const row=sessionRows.find(r=>r.rowId===rowId),s=row?.sets.find(x=>x.id===setId);
    if(!s)return;
    const ex=EXERCISE_MAP[row.exerciseId];
    if(!s.done&&!validSet(s,unweightedExercise(ex))){showToast('Enter a valid weight and whole number of reps before completing the set');feedback('warning',haptics);return;}
    setSessionRows(rows=>rows.map(r=>r.rowId===rowId?{...r,sets:r.sets.map(x=>x.id===setId?{...x,done:!x.done}:x)}:r));
    if(!s.done){
      feedback('success',haptics);
      if(!sessionActive){finishing.current=false;setSessionActive(true);setSessionStartMs(Date.now())}
      const sec=row.restSec||90;setRestTotal(sec);setRestRemaining(sec);setRestDeadline(Date.now()+sec*1000);
    }
  };

  const addSetToRow = (rowId) => {
    setSessionRows((prev) =>
      prev.map((row) => {
        if (row.rowId !== rowId) return row;
        const last = row.sets[row.sets.length - 1];
        return {
          ...row,
          sets: [
            ...row.sets,
            {
              id: uid(),
              weightDisplay: last ? last.weightDisplay : '',
              reps: last ? last.reps : '10',
              rir: '2',
              done: false,
              prevLabel: last ? last.prevLabel : '—'
            }
          ]
        };
      })
    );
  };

  const removeSetFromRow = (rowId, setId) => {
    setSessionRows((prev) =>
      prev.map((row) => {
        if (row.rowId !== rowId || row.sets.length <= 1 || row.sets.find(s=>s.id===setId)?.done) return row;
        return { ...row, sets: row.sets.filter((s) => s.id !== setId) };
      })
    );
  };

  const handleSwapExercise = (rowId, newExerciseId) => {
    const meta = EXERCISE_MAP[newExerciseId];
    if (!meta||!exerciseAvailable(meta,state.equipment)) return;
    if(!sessionRows.find(r=>r.rowId===rowId)?.sets.some(s=>!s.done)){showToast('All sets are completed. Add another exercise instead.');return;}
    const prev = getLastExerciseLog(state.history, newExerciseId);
    const prevDone = prev ? prev.sets.filter((s) => s.done) : [];
    setSessionRows(rows=>splitSwapSets(rows,rowId,{
      exerciseId:newExerciseId,repRange:meta.repRange,restSec:meta.restSec
    },uid(),(s,idx)=>{
      const ps=prevDone[idx]||prevDone[prevDone.length-1];
      return {...s,weightDisplay:ps?String(kgToDisplay(ps.weightKg,state.profile.unit)):unweightedExercise(meta)?'0':'',reps:ps?String(ps.reps):'10',prevLabel:ps?`${kgToDisplay(ps.weightKg,state.profile.unit)}×${ps.reps}`:'—',done:false};
    }));
    setSwapTargetRowId(null);
    showToast(`Swapped to ${meta.name}`);
  };

  const handleAddExerciseToSession = (exId) => {
    const meta = EXERCISE_MAP[exId];
    if (!meta||!exerciseAvailable(meta,state.equipment)) return;
    const prev = getLastExerciseLog(state.history, exId);
    const prevDone = prev ? prev.sets.filter((s) => s.done) : [];
    const newRow = {
      rowId: `custom_${uid()}`,
      exerciseId: exId,
      repRange: meta.repRange,
      restSec: meta.restSec,
      supersetGroup: null,
      sets: Array.from({ length: meta.defaultSets }).map((_, idx) => {
        const ps = prevDone[idx];
        return {
          id: uid(),
          weightDisplay: ps ? String(kgToDisplay(ps.weightKg, state.profile.unit)) : unweightedExercise(meta)?'0':'',
          reps: ps ? String(ps.reps) : '10',
          rir: '2',
          done: false,
          prevLabel: ps ? `${kgToDisplay(ps.weightKg, state.profile.unit)}×${ps.reps}` : '—'
        };
      })
    };
    setSessionRows((rows) => [...rows, newRow]);
    setShowAddExerciseModal(false);
    setExerciseSearch('');
    showToast(`Added ${meta.name}`);
  };

  const saveCustomExercise=(ex,add)=>{
    const custom=[...(state.customExercises||[]).filter(x=>x.id!==ex.id),ex];
    const next={...snapshot(),customExercises:custom};
    if(!persistConfirmed(next))return false;
    registerCustomExercises(custom);
    setState(next);setCustomEditor(null);
    if(add&&sessionActive)handleAddExerciseToSession(ex.id);else showToast('Personal exercise saved');
    return true;
  };

  const discardWorkout=()=>{
    if(!window.confirm('Discard this workout and its unsaved sets?'))return;
    setSessionActive(false);
    setSessionStartMs(null);
    setSessionRows(buildRowsForDay(activeDay,'full'));
    setState(prev=>({...prev,activeSessionDraft:null}));
    stopRest();
    setTimeCrunchMode('full');
  };
  const handleFinishWorkout = () => {
    if(finishing.current)return;
    if(sessionRows.some(row=>row.sets.some(s=>s.done&&!validSet(s,unweightedExercise(EXERCISE_MAP[row.exerciseId]))))){showToast('Correct invalid completed sets before finishing');return;}
    const completedExercises = [];
    let totalSets = 0;
    let volumeKg = 0;
    let prs = 0;

    sessionRows.forEach((row) => {
      const doneSets = row.sets.filter((s) => s.done);
      if (doneSets.length === 0) return;
      const prior = getExercisePR(state.history, row.exerciseId);
      const bestPrior = prior.best1RM;
      let hitPr = false;
      const mapped = doneSets.map((s) => {
        const wKg = displayToKg(s.weightDisplay, state.profile.unit);
        const r = Math.max(1, parseInt(s.reps, 10) || 1);
        volumeKg += wKg * r;
        totalSets += 1;
        if (unweightedExercise(EXERCISE_MAP[row.exerciseId]) && wKg === 0) { if (prior.bestReps > 0 && r > prior.bestReps) hitPr = true; } else if (bestPrior > 0 && epley1RM(wKg, r) > bestPrior + 0.5) hitPr = true;
        return { weightKg: wKg, reps: r, rir: s.rir, done: true };
      });
      if (hitPr) prs += 1;
      completedExercises.push({ exerciseId: row.exerciseId, sets: mapped });
    });

    if (totalSets === 0) {
      showToast('Check off at least 1 set before finishing');
      return;
    }

    finishing.current=true;
    const durationMin = Math.max(1, Math.round(Math.max(0,Date.now()-(sessionStartMs||Date.now()))/60000));
    const xpEarned = totalSets * 10 + prs * 45 + 30;
    const entry = {
      id: `w_${uid()}`,
      date: new Date().toISOString(),
      dayName: activeDay.name,
      splitDayId: activeDay.id,
      durationMin,
      totalSets,
      volumeKg: Math.round(volumeKg),
      prs,
      exercises: completedExercises
    };

    const nextDayIdx = (state.activeDayIndex + 1) % state.split.days.length;
    const next={...snapshot(),history:[entry,...state.history],xp:state.xp+xpEarned,streak:workoutStreak([entry,...state.history]),activeSessionDraft:null,activeDayIndex:nextDayIdx};
    if(!persistConfirmed(next)){finishing.current=false;showToast('Workout not saved. Your completed sets remain open. Free storage and retry.');return;}
    setState(next);

    setSessionActive(false);
    setSessionStartMs(null);
    
    stopRest();
    setTimeCrunchMode('full');
    setFinishSummary({ ...entry, xpEarned });void account.report('workout');feedback(prs>0?'milestone':'success',haptics);tone('finish',state.feedback?.chimes);announceBeta('Workout complete',audioBeta);
  };

  // Coach send
  const sendCoachPrompt=(overrideText=null)=>{
    const text=(overrideText??chatInput).trim();if(!text)return;
    const reply=generateCoachReply(text,state);void account.report('coach');
    setState(p=>({...p,chat:[...p.chat,{id:uid(),role:'user',body:text,mode:'local'},{id:uid(),role:'ai',title:reply.title,body:reply.body,mode:'local'}]}));setChatInput('');
  };

  // Meal helpers
  const quickAddMealPreset = (preset) => {
    void account.report('meal');
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setState((prev) => ({
      ...prev,
      xp: prev.xp + 10,
      meals: [
        { ...preset, id: uid(), presetId:preset.id, date: todayISO(), time: timeStr },
        ...prev.meals
      ]
    }));
    feedback('success',haptics);showToast(`Logged ${preset.name} (+10 XP)`);
  };

  const handleEstimateMeal = () => {
    if(!mealText.trim()){showToast('Describe the meal and portions first. Photos are not analyzed automatically.');return;}
    const est = estimateMealMacrosFromText(mealText);
    setMealDraft({
      name: mealText.trim() || (mealPhotoName ? mealPhotoName.replace(/\.[^.]+$/, '') : 'Estimated Meal'),
      calories: String(est.calories),
      protein: String(est.protein),
      carbs: String(est.carbs),
      fat: String(est.fat),
      note: est.note
    });
  };

  const handleSaveCustomMeal = () => {
    if(photoLock.current||mealSaveLock.current)return;
    if(String(mealDraft.calories).trim()===''||['calories','protein','carbs','fat'].some(k=>!Number.isFinite(Number(mealDraft[k]))||Number(mealDraft[k])<0||Number(mealDraft[k])>10000)){showToast('Enter valid, non-negative nutrition values');return;}
    const cals = Number(mealDraft.calories)||0;
    const pro = Number(mealDraft.protein)||0;
    if (!mealDraft.name.trim() && cals === 0) {
      showToast('Enter a meal name or calories');
      return;
    }
    mealSaveLock.current=true;void account.report('meal');
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setState((prev) => ({
      ...prev,
      xp: prev.xp + 15,
      meals: [
        {
          id: uid(),
          date: todayISO(),
          name: mealDraft.name.trim() || 'Logged Meal',
          calories: cals,
          protein: pro,
          carbs: Number(mealDraft.carbs)||0,
          fat: Number(mealDraft.fat)||0,
          source:'manual-or-text-estimate',
          time: timeStr
        },
        ...prev.meals
      ]
    }));
    setMealText('');
    setMealPhotoName('');
    if(mealPhotoUrl)URL.revokeObjectURL(mealPhotoUrl);
    setMealPhotoUrl('');setPhotoError('');
    setMealDraft({ name: '', calories: '', protein: '', carbs: '', fat: '', note: '' });
    setShowMealModal(false);
    feedback('success',haptics);showToast('Meal saved (+15 XP)');setTimeout(()=>{mealSaveLock.current=false},500);
  };

  const loadMealPhoto=async(blob,name)=>{
    if(photoLock.current)return;photoLock.current=true;setPhotoBusy(true);setPhotoError('');
    try{const data=await resizePhoto(blob);if(mealPhotoUrl)URL.revokeObjectURL(mealPhotoUrl);setMealPhotoName(name||'Meal photo');setMealPhotoUrl(data);setMealDraft({name:'',calories:'',protein:'',carbs:'',fat:'',note:''})}catch(err){setPhotoError(err.message||'Photo could not be opened.')}finally{photoLock.current=false;setPhotoBusy(false)}
  };
  const handleMealPhotoPick=async e=>{const file=e.target.files?.[0];e.target.value='';if(file)await loadMealPhoto(file,file.name)};
  const takeMealPhoto=async()=>{if(photoLock.current)return;if(!Capacitor.isNativePlatform()){cameraInputRef.current?.click();return}try{const p=await NativeCamera.getPhoto({quality:80,width:1280,height:1280,resultType:CameraResultType.DataUrl,source:CameraSource.Camera,saveToGallery:false,correctOrientation:true});if(p.dataUrl){const b=await (await fetch(p.dataUrl)).blob();await loadMealPhoto(b,'Camera photo')}}catch(err){setPhotoError('Camera cancelled or unavailable. You can choose a photo instead.')}};
  const clearPhoto=()=>{setMealPhotoUrl('');setMealPhotoName('');setPhotoError('');setMealDraft({name:'',calories:'',protein:'',carbs:'',fat:'',note:''})};
  // Backup export / import
  const exportBackupJSON = () => {
    const blob = new Blob([JSON.stringify(snapshot(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rep-culture-backup-${todayISO()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Backup exported');
  };

  const importBackupJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if(sessionActive){showToast('Finish the active workout before restoring');e.target.value='';return;}
    const reader = new FileReader();
    reader.onload = () => {
      if(sessionActiveRef.current){showToast('Finish the active workout before restoring');return;}
      try {
        const parsed = JSON.parse(String(reader.result));
        const custom=normalizeCustomExercises(parsed.customExercises,MUSCLES,EQUIPMENT_LIST);
        if(Array.isArray(parsed.customExercises)&&custom.length!==parsed.customExercises.length)throw new Error('Invalid custom exercise definitions');
        const candidateMap=Object.fromEntries([...EXERCISE_DB.slice(0,BUILTIN_COUNT),...custom].map(ex=>[ex.id,ex]));
        if (!validateBackup(parsed,candidateMap)) throw new Error('Invalid');
        if(!confirm('Replace local records with this backup?'))return;
        parsed.customExercises=registerCustomExercises(custom);
        const draft=validateDraft(parsed.activeSessionDraft,EXERCISE_MAP)&&parsed.activeSessionDraft.unit===parsed.profile.unit?parsed.activeSessionDraft:null;
        setState({...getDefaultState(),...parsed,storageReadError:false,activeSessionDraft:draft});
        finishing.current=false;setSessionActive(!!draft);setSessionStartMs(draft?.startedAt||draft?.startMs||null);setTimeCrunchMode(draft?.mode||'full');setSessionRows(draft?.rows||[]);setRestDeadline(draft?.restDeadline||0);setRestRemaining(draft?.restDeadline?remainingSeconds(draft.restDeadline):draft?.restPaused||0);setRestTotal(draft?.restTotal||90);
        showToast('Backup restored');
      } catch {
        showToast('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
  };

  // Progress exercise stats
  const selectedExHistory = useMemo(() => {
    // The history graph is only mounted on Progress. Do not scan it on Home.
    if(tab!=='progress')return [];
    const entries = [];
    state.history
      .slice()
      .reverse()
      .forEach((h) => {
        const matching = (h.exercises || []).filter((e) => e.exerciseId === selectedExId);
        if (!matching.length) return;
        let maxEst = 0;
        let bestW = 0;
        let bestR = 0;
        matching.flatMap(e=>e.sets||[]).forEach((s) => {
          if (!s.done) return;
          const est = epley1RM(s.weightKg, s.reps);
          if (est > maxEst) {
            maxEst = est;
            bestW = s.weightKg;
            bestR = s.reps;
          }
        });
        if (maxEst > 0) {
          entries.push({ date: formatDateShort(h.date), est1RM: maxEst, bestW, bestR });
        }
      });
    return entries;
  }, [state.history, selectedExId,tab]);

  const plateCalcResult = useMemo(() => {
    const barDisplay = kgToDisplay(state.profile.barWeightKg || 20, state.profile.unit);
    return calcPlatesPerSide(plateWeightInput, barDisplay, state.profile.unit);
  }, [plateWeightInput, state.profile.barWeightKg, state.profile.unit]);

  const swapSourceRow = sessionRows.find((r) => r.rowId === swapTargetRowId);
  const swapCandidates = swapSourceRow ? getPackedSwaps(swapSourceRow.exerciseId, state.equipment) : [];

  const filteredExercises = useMemo(() => {
    // Exercise filtering is needed only when the add-exercise picker opens.
    if(!showAddExerciseModal)return [];
    const q = exerciseSearch.trim().toLowerCase();
    const available=EXERCISE_DB.filter(ex=>exerciseAvailable(ex,state.equipment));
    if (!q) return available;
    return available.filter(
      (ex) =>
        exerciseSearchText(ex).includes(q)
    );
  }, [exerciseSearch,state.equipment,state.customExercises,showAddExerciseModal]);

  const handleOnboardingComplete = ({ profile, equipment }) => {
    const rec=recommendTrainingSplit(Number(profile.trainingDaysPerWeek),profile.goal,profile.priority,profile.experienceLevel,'Flexible',profile.sessionMinutes,profile.preferredSplit,equipment);
    setState(prev => ({
      ...prev,
      onboardingCompleted: true, onboardingDraft:null,
      prism:{...DEFAULT_PRISM,motion:prev.prism?.motion||'full',performance:prev.prism?.performance||'balanced'},
      activeDayIndex:0,
      split:rec?.days?.length?rec:prev.split,
      profile: {
        ...prev.profile,
        ...profile
      },
      equipment
    }));
  };

  const whatsNew=useWhatsNew({enabled:state.onboardingCompleted&&!state.storageReadError,existing:state.onboardingCompleted});
  const openReleaseFeature=id=>{whatsNew.close();if(id==='coach'){setAiSubTab('coach');setTab('ai')}else if(id==='calendar'){setCalendarOpen(true)}else if(id==='run'){setShowRun(true);setTab('run')}else if(id==='body'){setBodyStart('load');setTab('body')}else setTab(id)};
  const [notificationOpen,setNotificationOpen]=useState(false);
  const personalNotifications=usePersonalNotifications({uid:account.session.user.id,enabled:state.onboardingCompleted&&!state.storageReadError,history:state.history,calendar:state.calendarPlan,protein:macroTotals.protein,proteinTarget:state.profile.proteinTarget,calories:macroTotals.calories,calorieTarget:state.profile.calorieTarget,water:state.hydration?.[localDay]||0,waterGoal:state.waterGoal||2000,profile:state.profile,bodyLogs:state.bodyLogs,mealCount:todayMeals.length,active:sessionActive,onRoute:id=>{setNotificationOpen(false);if(id==='workout'){setCalendarOpen(true)}else if(id==='coach'){setAiSubTab('coach');setTab('ai')}else if(id==='update'){setTab('home');window.dispatchEvent(new Event('rep:update-open'))}else if(id==='body'){setBodyStart('recovery');setTab('body')}else setTab(id)}});
  const liveOptions=state.liveOptions||{};
  const currentRow=sessionRows.find(r=>r.sets.some(s=>!s.done));
  const completedSetCount=sessionRows.reduce((n,r)=>n+r.sets.filter(s=>s.done).length,0);
  const week=useMemo(()=>trainingWeek(state.history,localDay,state.split.days.length),[state.history,localDay,state.split.days.length]);
  const metadata=account.session.user.user_metadata;
  const athleteName=(state.profile.name?.trim()!=='Athlete' && state.profile.name?.trim()) || metadata?.full_name || metadata?.name || 'Athlete';

  useLiveSurfaces({uid:account.session.user.id,widgets:!!liveOptions.widgets&&state.onboardingCompleted,notifications:!!liveOptions.notifications,session:sessionActive?sessionStartMs:0,deadline:restDeadline,title:'REP LIFT · '+activeDay.name,detail:(EXERCISE_MAP[currentRow?.exerciseId]?.name||'Workout')+' · '+completedSetCount+' sets logged',training:activeDay.name,trainingDetail:activeDay.items.length+' exercises · Next session',nutrition:Math.round(macroTotals.calories)+' / '+state.profile.calorieTarget+' kcal',nutritionDetail:Math.round(macroTotals.protein)+' g protein · Last saved',week:week.completed+' sessions',onRoute:action=>{if(!state.onboardingCompleted)return;const route=action.route;if(['workout','rest_add','rest_skip'].includes(route)){setTab('workout');if(sessionActive&&action.session===sessionStartMs&&action.deadline===restDeadline&&restDeadline>Date.now()){if(route==='rest_add')adjustRest(15);if(route==='rest_skip')stopRest()}}else if(['run_pause','run_resume'].includes(route)){setShowRun(true);setTab('run');command(action)}else if(['run','walk','sprint'].includes(route)){setTab('run');if(!showRun){setRunInitialMode(route==='walk'?'Walking':route==='sprint'?'Sprint':'Outdoor run');setShowRun(true);setTab('run')}}else if(route==='nutrition'){setTab('fuel');setShowMealModal(true)}else if(route==='progress')setTab('progress')}});
  if(state.storageReadError)return <div className="rc-shell p-5"><section className="glass-panel p-5 rounded-2xl max-w-lg mx-auto"><h1 className="text-xl font-bold">Local data could not be read</h1><p className="text-sm mt-3">Your stored record has not been overwritten. Save a copy before resetting.</p><button className="btn-accent prism-wide" onClick={()=>{try{const raw=localStorage.getItem(storageKey);if(raw===null){showToast('No readable record');return}const u=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const l=document.createElement('a');l.href=u;l.download='rep-culture-recovery.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}catch{showToast('Storage access failed')}}}>Export recovery copy</button><button className="glass-soft prism-wide" onClick={()=>location.reload()}>Retry reading data</button><button className="glass-soft prism-wide" onClick={()=>{if(confirm('Erase the unreadable local record? This cannot be undone.')){registerCustomExercises([]);setState(getDefaultState())}}}>Reset local data</button><Toast message={toast}/></section></div>;
  if (!state.onboardingCompleted) {
    return (
      <OnboardingFlow
        initialProfile={state.profile}
        initialEquipment={state.equipment}
        saved={state.onboardingDraft}
        onStep={draft=>setState(p=>({...p,onboardingDraft:draft}))}
        onComplete={handleOnboardingComplete}
      />
    );
}
      
  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="rc-shell cinematic-shell reference-shell flex justify-center" data-page={tab} data-build={BUILD_LABEL}><LightStream/><MotionSurface/>
      <Toast message={toast} />
      <WhatsNew model={whatsNew} onContinue={()=>{whatsNew.close();setTab('home')}} onTry={openReleaseFeature}/>
      {storageError&&<div className="rc-storage-warning" role="alert">Unable to save locally. Keep the app open and export a backup before closing.</div>}

      <div className="rep-page-scroll w-full max-w-[460px] relative px-5 pt-4 pb-36">
        {/* Top Bar */}
        <header className="prism-header"><GlassButton surface="liquid" material="clear" size="md" tint={0.16} blur={0} pull={true} className="rep-header-control" aria-label="Open menu" onClick={()=>setMenuOpen(true)}><Menu size={22}/></GlassButton><div className="prism-brand"><ChromeMark/><div><h1>REP CULTURE</h1><small>More than a workout.</small></div></div><GlassButton surface="liquid" material="clear" size="md" tint={0.16} blur={0} pull={true} className="rep-header-control" role="switch" aria-label="OLED dark theme" aria-checked={finishUI==='oled'} onClick={()=>applyFinish(finishUI==='oled'?'pearl':'oled')}>{finishUI==='oled'?<SunMode size={18}/>:<MoonMode size={18}/>}</GlassButton><GlassButton surface="liquid" material="clear" size="md" tint={0.16} blur={0} pull={true} className="rep-header-control" aria-label="Edit athlete profile"  onClick={()=>setTab('profile')}>{String(athleteName).trim().slice(0,1).toUpperCase()}</GlassButton></header>
        <SideMenu tab={tab} open={menuOpen} onClose={()=>setMenuOpen(false)} onNavigate={id=>{setMenuOpen(false);if(id==="body")setBodyStart("load");if(id==='ai'){setAiSubTab('coach');setTab('ai')}else if(id==='calendar')setCalendarOpen(true);else if(id==='split'){setAiSubTab('split');setTab('ai')}else if(id==='crunch'){setTab('workout');setShowCrunchModal(true)}else if(id==='plates')setShowPlateModal(true);else if(id==='fuel'){setTab('fuel')}else if(id==='creator')setShowShareModal(true);else if(id==='run'){setShowRun(true);setTab('run')}else if(id==='athletics')startBodyweight();else setTab(id)}}/>

        <BottomSheet open={notificationOpen} title="Notifications" onClose={()=>setNotificationOpen(false)}>{notificationOpen&&<NotificationCentre model={personalNotifications}/>}</BottomSheet>
        <BottomSheet variant="readiness" open={checkOpen} title="Daily readiness" onClose={()=>setCheckOpen(false)}><ReadinessCheck key={localDay} entry={state.readinessEntries?.[localDay]} onTick={()=>feedback('selection',haptics)} onSave={entry=>{setState(p=>({...p,readinessEntries:{...p.readinessEntries,[localDay]:entry}}));setCheckOpen(false);feedback('success',haptics);showToast('Readiness check-in saved')}}/></BottomSheet>
        <BottomSheet variant="calendar" open={calendarOpen} title="Training calendar" onClose={()=>setCalendarOpen(false)}><TrainingCalendar onTick={()=>feedback("selection",haptics)} history={state.history} split={state.split} activeIndex={state.activeDayIndex} plan={state.calendarPlan||{}} onPlan={(d,entry)=>setState(p=>{let next={...p.calendarPlan};if(entry)next[d]=entry;else delete next[d];return {...p,calendarPlan:next}})} onSelectDay={id=>{if(sessionActive){showToast('Finish your active workout first');return}let idx=state.split.days.findIndex(d=>d.id===id);if(idx<0){showToast('That split day no longer exists');return}setState(p=>({...p,activeDayIndex:idx}));setCalendarOpen(false);setTab('workout')}}/></BottomSheet>
        <BottomSheet open={splitEditorOpen} title="Edit Split" onClose={()=>{setPendingSplit(null);setSplitEditorOpen(false)}}>{splitEditorOpen&&<SplitEditor split={pendingSplit||state.split} exercises={EXERCISE_DB.filter(ex=>exerciseAvailable(ex,state.equipment))} onSave={split=>{if(sessionActive){showToast('Finish the current workout first');return}setState(p=>({...p,split:adaptEquipment({...split,equipmentSource:split.days},p.equipment),activeDayIndex:0}));setPendingSplit(null);setSplitEditorOpen(false);showToast('Split saved')}}/>}</BottomSheet>


        <ScreenRecovery route="run" hidden={tab!=='run'}>
        <main className="rep-run-page"  style={{display:tab==='run'?'block':'none'}}>{(tab==='run'||showRun)&&<React.Suspense fallback={<SecondaryLoading/>}><RunPanel command={runCommand} chimes={!!state.feedback?.chimes} onPlan={()=>{setAiSubTab('split');setTab('ai');scrollRepPage({top:0,left:0,behavior:'auto'})}} planName={state.split.name} minimize={()=>{setShowRun(true);setTab("home");scrollRepPage({top:0,left:0,behavior:'auto'})}} weeklyGoal={state.profile.trainingDaysPerWeek} visible={tab==="run"} weight={state.profile.bodyWeightKg} name={athleteName} draftKey={storageKey+':active-run'} initialMode={runInitialMode} notifications={!!liveOptions.notifications} haptics={haptics} audio={audioBeta} onShare={()=>{setShowRun(false);setTab("home");setShareEdition('run');setShowShareModal(true)}} runs={Array.isArray(state.runs)?state.runs:[]} onSave={saveRunEntry} onClose={()=>{setShowRun(false);setTab("home")}}/></React.Suspense>}{tab==='run'&&<RepSteps uid={account.session.user.id} goal={state.stepGoal||8000} onGoal={stepGoal=>setState(p=>({...p,stepGoal}))}/>}</main>
        </ScreenRecovery>
        <ScreenRecovery route={tab}>
        {/* ===================== TAB 1: HOME ===================== */}
        {tab === 'home' && (
          <main className="space-y-4 animate-enter approved-dashboard">
            <button type="button" className="glass-soft rounded-full px-4 py-2 text-sm flex items-center gap-2 ml-auto" onClick={()=>setNotificationOpen(true)} aria-label={"Notifications, "+personalNotifications.unread+" unread"}>Notifications {personalNotifications.unread>0&&<span className="font-semibold">{personalNotifications.unread}</span>}<ChevronRight size={16}/></button>
            <DailyHero name={athleteName} entry={state.readinessEntries?.[localDay]} week={week} streak={currentStreak} onCheck={()=>setCheckOpen(true)} onProgress={()=>setTab('progress')}/>
            <section className="glass-panel rounded-[28px] p-5 prism-mission cinematic-mission"><WorkoutArtwork/><p className="precision-ready"><span/> {sessionActive?"IN SESSION":"NEXT SESSION"}</p>
              <div className="flex items-center justify-between text-[11px] font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                <span className="uppercase tracking-[0.12em]">Up Next · {state.split.name}</span>
                <span className="tabular-nums">
                  {week.completed}/{week.goal} this week
                </span>
              </div>

              {activeDay.missing?.length>0&&<p className="rc-equipment-help" role="status">{activeDay.missing.length} original exercises unavailable. Plan adjusted to your equipment.</p>}
              <h2 className="text-[28px] font-bold tracking-tight leading-tight">
                {activeDay.name}
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                {activeDay.focus}
              </p>

              <div className="grid grid-cols-3 gap-2 my-4">
                <div className="rc-workout-fact text-center">
                  <div className="text-sm font-semibold tabular-nums">{crunchMeta.items.length}</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Exercises</div>
                </div>
                <div className="rc-workout-fact text-center">
                  <div className="text-sm font-semibold tabular-nums">{crunchMeta.totalSets}</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Sets</div>
                </div>
                <div className="rc-workout-fact text-center">
                  <div className="text-sm font-semibold tabular-nums">~{crunchMeta.estMinutes}m</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Est. Time</div>
                </div>
              </div>

              <button
                onClick={handleStartWorkout}
                className="btn-accent w-full h-12 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{sessionActive ? 'Resume Live Session' : `Start ${activeDay.name}`}</span>
              </button>

              <div className="grid grid-cols-2 gap-2 mt-2.5">
                <button
                  onClick={() => {
                    setTab('workout');
                    setShowCrunchModal(true);
                  }}
                  className="glass-soft h-10 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 active:scale-95 transition"
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>Time Crunch</span>
                </button>
                <button
                  onClick={() => {
                    setTab('workout');
                    if (sessionRows[0]) setSwapTargetRowId(sessionRows[0].rowId);
                  }}
                  className="glass-soft h-10 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 active:scale-95 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Gym Is Packed</span>
                </button>
              </div>
            </section>
            <section className="approved-quick-grid" aria-label="Quick actions"><button onClick={()=>setTab('workout')}><LiftIcon/>Workout</button><button onClick={()=>{setShowRun(true);setTab('run')}}><Footprints/>Run</button><button onClick={()=>setShowMealModal(true)}><AddIcon/>Nutrition</button><button onClick={()=>setTab('progress')}><ChartNoAxesColumn/>Progress</button></section>

            <section className="rc-flow rounded-3xl p-3 grid grid-cols-2 gap-2"><button className="glass-soft rounded-xl p-3 text-left" onClick={()=>{setRunInitialMode('Outdoor run');setShowRun(true);setTab('run')}}><strong>REP RUN</strong><p className="text-xs text-white/60">Track a run or walk</p></button><button className="glass-soft rounded-xl p-3 text-left" onClick={startBodyweight}><strong>REP ATHLETICS</strong><p className="text-xs text-white/60">Zero-equipment plan</p></button></section>
            <RepSteps uid={account.session.user.id} goal={state.stepGoal||8000} onGoal={stepGoal=>setState(p=>({...p,stepGoal}))}/>
            

            <DashboardMetrics totals={macroTotals} profile={state.profile} streak={currentStreak} history={state.history}/>
            <ActivityOverview history={state.history}/>
            <RecentMilestones history={state.history} db={EXERCISE_MAP} unit={state.profile.unit} onView={()=>setTab('progress')}/>
            {/* XP & Gamification Strip */}
            <section className="rc-flow rounded-[24px] p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  <span className="text-xs font-semibold">Level {level} · Discipline Tier</span>
                </div>
                <span className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  {xpInLevel} / 250 XP
                </span>
              </div>
              <ProgressBar value={xpInLevel} max={250} />
              <div className="flex items-center justify-between mt-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                <span>{state.history.length} logged sessions</span>
                <span>{totalPRs} PRs earned</span>
              </div>
            </section>

            {/* Quick Nutrition Glass Card */}
            <section className="rc-flow rounded-[24px] p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Utensils className="w-4 h-4" />
                  <h3 className="text-sm font-semibold">Today’s Fuel</h3>
                </div>
                <button
                  onClick={() => setShowMealModal(true)}
                  className="glass-soft rounded-full px-3 py-1 text-[11px] font-medium flex items-center gap-1 active:scale-95 transition"
                >
                  <Plus className="w-3 h-3" />
                  <span>Log Meal</span>
                </button>
              </div>

              <div className="rep-nutrition-ring"><PerformanceRing value={macroTotals.calories} target={state.profile.calorieTarget} label="KCAL LOGGED" labelValue={Math.round(macroTotals.calories).toLocaleString()} sub={"OF "+state.profile.calorieTarget}/></div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <div className="flex justify-between text-[11px] mb-1 tabular-nums">
                    <span style={{ color: 'var(--text-secondary)' }}>Calories</span>
                    <span className="font-semibold">{macroTotals.calories} / {state.profile.calorieTarget}</span>
                  </div>
                  <ProgressBar value={macroTotals.calories} max={state.profile.calorieTarget} />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1 tabular-nums">
                    <span style={{ color: 'var(--text-secondary)' }}>Protein</span>
                    <span className="font-semibold">{macroTotals.protein}g / {state.profile.proteinTarget}g</span>
                  </div>
                  <ProgressBar value={macroTotals.protein} max={state.profile.proteinTarget} tone="ok" />
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {eligibleMeals(state.profile.diet,state.profile.budget).slice(0,6).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => quickAddMealPreset(p)}
                    className="glass-soft shrink-0 rounded-xl px-3 py-2 text-left active:scale-95 transition"
                  >
                    <div className="text-[11px] font-medium whitespace-nowrap">{p.name}</div>
                    <div className="text-[10px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      {p.calories} kcal · {p.protein}g P
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <WaterSurface goal={state.waterGoal||2000} value={state.hydration?.[todayISO()]||0} onChange={recordWater} onTick={()=>feedback("success",haptics)}/>
            {/* Weekly Fractional Volume Snapshot */}
            <section className="rc-flow rounded-[24px] p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  <h3 className="text-sm font-semibold">Fractional Volume</h3>
                </div>
                <button
                  onClick={() => {
                    setTab('ai');
                    setAiSubTab('split');
                  }}
                  className="text-[11px] flex items-center gap-0.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span>Cap: {state.volumeCap}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-2.5">
                {['Chest', 'Back', 'Shoulders', 'Quads', 'Hamstrings', 'Biceps', 'Triceps'].map((m) => {
                  const total = fractionalVol[m]?.total || 0;
                  const tone = total > state.volumeCap + 0.01 ? 'danger' : total >= 10 ? 'ok' : 'silver';
                  return (
                    <div key={m}>
                      <div className="flex justify-between text-[11px] mb-1 tabular-nums">
                        <span>{m}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {total.toFixed(1)} / {state.volumeCap} sets
                        </span>
                      </div>
                      <ProgressBar value={total} max={state.volumeCap} tone={tone} />
                    </div>
                  );
                })}
              </div>
            </section>
          </main>
        )}

        {tab==='fuel'&&<FuelDashboard goal={state.waterGoal||2000} onGoal={v=>setState(p=>({...p,waterGoal:v}))} totals={macroTotals} profile={state.profile} meals={todayMeals} hydration={state.hydration||{}} date={localDay} onWater={recordWater} waterEntries={state.waterEntries||{}} onTick={()=>feedback('success',haptics)} onLog={()=>setShowMealModal(true)} onQuick={quickAddMealPreset} quick={eligibleMeals(state.profile.diet,state.profile.budget).slice(0,6)}/>}
        {/* ===================== TAB 2: WORKOUT ===================== */}
        {tab === 'workout' && (
          <main className="space-y-3.5 animate-enter precision-workout"><PrecisionHeading kicker="02 / TRAINING" first="Train with" accent="intent." subtitle="Every set counts."/>
            <React.Suspense fallback={<SecondaryLoading/>}><LibraryPanel db={EXERCISE_DB} storageKey={storageKey} history={state.history} ids={activeDay.items.map(i=>i.exerciseId)} onCreate={()=>setCustomEditor({})} onEdit={ex=>{if(sessionActive){showToast('Finish the workout before editing a personal exercise');return}setCustomEditor(ex)}}/></React.Suspense>
            <div className="rc-days flex gap-2 overflow-x-auto no-scrollbar pb-1 pr-4">
              {state.split.days.map((d, idx) => {
                const active = idx === state.activeDayIndex;
                return (
                  <button
                    key={d.id}
                    onClick={() => {
                      if (sessionActive) {
                        showToast('Finish current session before switching days');
                        return;
                      }
                      setState((prev) => ({ ...prev, activeDayIndex: idx }));
                    }}
                    aria-pressed={active} data-prism-static="day-selector"
                    className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-medium transition ${
                      active ? 'btn-accent' : 'glass-soft'
                    }`}
                  >
                    {d.name}
                  </button>
                );
              })}
            </div>

            {activeDay.missing?.length>0&&<section className="glass-soft p-3 rounded-xl"><details><summary className="text-xs">Equipment adjustment · {activeDay.missing.length} omitted</summary><p className="text-xs mt-2">{activeDay.missing.join(' · ')}</p></details></section>}
            {/* Session status & action controls */}
            <section className="rc-flow rep-session-actions rounded-[24px] p-4">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-xl font-bold tracking-tight">{activeDay.name}</h2>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {activeDay.focus} · ~{crunchMeta.estMinutes} min
                    {timeCrunchMode !== 'full' && ` · ${timeCrunchMode}m Crunch`}
                  </p>
                </div>
                {sessionActive && (
                  <div className="glass-soft rounded-full px-3 py-1 text-xs font-semibold tabular-nums flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full rep-session-dot animate-pulse" aria-hidden="true" />
                    <span>{formatTimer(elapsedSec)}</span>
                  </div>
                )}
              </div>

              <div className="rep-session-action-grid">
                {!sessionActive ? (
                  <button
                    onClick={handleStartWorkout}
                    data-prism-static="session-action" className="btn-accent rep-session-primary rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start Timer</span>
                  </button>
                ) : (
                  <button
                    onClick={handleFinishWorkout}
                    data-prism-static="session-action" className="btn-accent rep-session-primary rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Finish & Save</span>
                  </button>
                )}

                {sessionActive&&<button type="button" data-prism-static="session-action" className="glass-soft rep-discard-action rounded-xl" onClick={discardWorkout}>Discard workout</button>}
                <button
                  onClick={() => setShowCrunchModal(true)} data-prism-static="session-action"
                  className={`glass-soft h-10 px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                    timeCrunchMode !== 'full' ? 'ring-1 ring-amber-400/60' : ''
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>{timeCrunchMode === 'full' ? 'Crunch' : `${timeCrunchMode}m`}</span>
                </button>

                <button
                  onClick={() => setShowPlateModal(true)} data-prism-static="session-action"
                  className="glass-soft h-10 px-3 rounded-xl text-xs font-medium flex items-center gap-1.5"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Plates</span>
                </button>
              </div>
            </section>

            <div className="precision-run-summary"><div><small>ELAPSED</small><strong>{formatTimer(elapsedSec)}</strong></div><div><small>EXERCISES</small><strong>{sessionRows.length}</strong></div><div><small>SETS COMPLETE</small><strong>{sessionRows.reduce((n,r)=>n+r.sets.filter(s=>s.done).length,0)} / {sessionRows.reduce((n,r)=>n+r.sets.length,0)}</strong></div></div>
            {sessionActive&&currentRow&&<FocusedSet history={state.history} convertWeight={kgToDisplay} adjustRest={adjustRest} row={currentRow} exercise={EXERCISE_MAP[currentRow.exerciseId]} unit={state.profile.unit} elapsed={formatTimer(elapsedSec)} onChange={updateSetField} onComplete={toggleSetDone} onTick={()=>feedback("selection",haptics)} restRemaining={restRemaining} restTotal={restTotal} onSkipRest={stopRest}/>}
            {/* Exercise logging cards */}
            {sessionRows.map((row) => {
              const ex = EXERCISE_MAP[row.exerciseId];
              if (!ex) return null;
              return (
                <section key={row.rowId} className="rc-flow precision-exercise p-4">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-[15px] font-semibold leading-snug">{ex.name}</h3>
                        {row.supersetGroup && (
                          <span className="glass-soft rounded-full px-2 py-0.5 text-[10px] font-semibold">
                            Superset {row.supersetGroup}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {ex.primary} · {ex.equipment} · {row.repRange} reps · {row.restSec}s rest
                      </p>
                    </div>
                    <button
                      onClick={() => setSwapTargetRowId(row.rowId)}
                      className="glass-soft rounded-full px-2.5 py-1.5 text-[11px] font-medium flex items-center gap-1 shrink-0 active:scale-95 transition"
                      title="Gym Is Packed — swap movement"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Swap</span>
                    </button>
                  </div>

                  <p className="text-[11px] mb-3" style={{ color: 'var(--text-muted)' }}>
                    {ex.cue}
                  </p>

                  {/* Table Header */}
                  <div
                    className="grid grid-cols-[26px_1fr_62px_50px_48px_36px] gap-1.5 text-[10px] uppercase tracking-wider px-1 mb-1.5"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <span>#</span>
                    <span>Prev</span>
                    <span className="text-center">{state.profile.unit}</span>
                    <span className="text-center">Reps</span>
                    <span className="text-center">RIR</span>
                    <span className="text-center">OK</span>
                  </div>

                  <div className="space-y-1.5">
                    {row.sets.map((s, idx) => (
                      <div
                        key={s.id}
                        className={`grid grid-cols-[26px_1fr_62px_50px_48px_36px] gap-1.5 items-center rounded-xl p-1 transition ${
                          s.done ? 'precision-set-complete' : 'precision-set-pending'
                        }`}
                      >
                        <button
                          onClick={() => removeSetFromRow(row.rowId, s.id)}
                          className="text-[11px] font-semibold tabular-nums text-center opacity-75 hover:opacity-100"
                          aria-label={"Remove set "+(idx+1)} title="Tap to remove set"
                        >
                          {idx + 1}
                        </button>
                        <span className="text-[11px] tabular-nums truncate" style={{ color: 'var(--text-muted)' }}>
                          {s.prevLabel}
                        </span>
                        <input
                          type="number"
                          step="0.5"
                          inputMode="decimal"
                          value={s.weightDisplay} disabled={s.done} min="0" aria-label={'Weight for set '+(idx+1)} placeholder="—"
                          onChange={(e) => updateSetField(row.rowId, s.id, 'weightDisplay', e.target.value)}
                          className="glass-soft h-9 w-full rounded-lg text-center text-xs font-semibold tabular-nums bg-transparent outline-none focus:ring-1 focus:ring-white/40"
                        />
                        <input
                          type="number"
                          inputMode="numeric"
                          value={s.reps} disabled={s.done} min="1" max="500" aria-label={'Reps for set '+(idx+1)}
                          onChange={(e) => updateSetField(row.rowId, s.id, 'reps', e.target.value)}
                          className="glass-soft h-9 w-full rounded-lg text-center text-xs font-semibold tabular-nums bg-transparent outline-none focus:ring-1 focus:ring-white/40"
                        />
                        <select
                          value={s.rir} disabled={s.done} aria-label={'Reps in reserve for set '+(idx+1)}
                          onChange={(e) => updateSetField(row.rowId, s.id, 'rir', e.target.value)}
                          className="glass-soft h-9 w-full rounded-lg text-center text-[11px] font-medium bg-transparent outline-none"
                        >
                          <option value="0" className="text-black">0</option>
                          <option value="1" className="text-black">1</option>
                          <option value="2" className="text-black">2</option>
                          <option value="3+" className="text-black">3+</option>
                        </select>
                        <button
                          onClick={() => toggleSetDone(row.rowId, s.id)}
                          className={`h-9 w-9 rounded-lg flex items-center justify-center transition active:scale-90 ${
                            s.done ? 'precision-check-complete' : 'glass-soft'
                          }`}
                          aria-label={s.done?"Undo completed set":"Complete set"} aria-pressed={s.done}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center mt-2.5">
                    <button
                      onClick={() => addSetToRow(row.rowId)}
                      className="text-[11px] font-medium flex items-center gap-1 opacity-80 hover:opacity-100"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Set</span>
                    </button>
                    <button
                      onClick={() => {
                        const w = row.sets[0]?.weightDisplay || '60';
                        setPlateWeightInput(w);
                        setShowPlateModal(true);
                      }}
                      className="text-[11px] flex items-center gap-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Calculator className="w-3 h-3" />
                      <span>Plate math</span>
                    </button>
                  </div>
                </section>
              );
            })}

            <button
              onClick={() => setShowAddExerciseModal(true)}
              className="glass-soft w-full h-11 rounded-2xl text-xs font-medium flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Exercise to Session</span>
            </button>
          </main>
        )}

        {/* ===================== TAB 3: REP AI ===================== */}
        {tab === 'ai' && (
          <main className="space-y-3.5 animate-enter">
            {aiSubTab==="coach"&&<><IntelligenceHero state={state} db={EXERCISE_MAP}/><React.Suspense fallback={<SecondaryLoading/>}><Briefing state={state} day={activeDay} db={EXERCISE_MAP} totals={macroTotals} navigate={setTab}/></React.Suspense></>}
            {/* Segmented switch */}
            <div className="glass-panel rounded-full p-1 grid grid-cols-2 gap-1">
              <button
                onClick={() => setAiSubTab('coach')}
                className={`h-9 rounded-full text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                  aiSubTab === 'coach' ? 'btn-accent' : ''
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>REP AI Coach</span>
              </button>
              <button
                onClick={() => setAiSubTab('split')}
                className={`h-9 rounded-full text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                  aiSubTab === 'split' ? 'btn-accent' : ''
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Build My Split</span>
              </button>
            </div>

            {aiSubTab === 'coach' ? (
              <section className="space-y-3">
                <IntelligenceTopics onPrompt={sendCoachPrompt}/>
                <div className="rep-intelligence-eyebrow">03 / YOUR COACH</div>
                {/* Messages */}
                <div className="space-y-2.5 max-h-[52dvh] overflow-y-auto no-scrollbar pr-0.5">
                  {state.chat.filter(msg=>msg.mode!=='online').map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-[20px] px-4 py-3 text-xs leading-relaxed whitespace-pre-line ${
                          msg.role === 'user' ? 'btn-accent font-medium' : 'glass-panel'
                        }`}
                      >
                        {msg.title && (
                          <div className="font-semibold mb-1 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{msg.title}</span>
                          </div>
                        )}
                        {msg.body}
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                {/* Input bar */}
                <div className="glass-panel rounded-full p-1.5 pl-4 flex items-center gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendCoachPrompt()}
                    maxLength={3500} placeholder="Ask about your training…" aria-label="Ask local fitness coach"
                    className="flex-1 bg-transparent text-xs outline-none"
                  />
                  <button
                    onClick={() => sendCoachPrompt()}
                    className="btn-accent h-9 w-9 rounded-full flex items-center justify-center shrink-0"
                    disabled={!chatInput.trim()} aria-label="Send message"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            ) : (
              <section className="space-y-3.5">
                <TemplatePicker key={state.split.id} current={state.split} storageKey={storageKey} equipment={state.equipment} onEdit={draft=>{if(sessionActive){showToast('Finish your workout before editing');return}setPendingSplit(draft);setSplitEditorOpen(true)}} onApply={split=>{if(sessionActive){showToast('Finish your workout first');return}setState(p=>({...p,split,activeDayIndex:0}));showToast('Applied '+split.name)}}/>
 <details className="glass-panel rounded-3xl p-4"><summary>Recommend a split</summary>
 {/* Adaptive split recommender */}
                <div className="glass-panel rounded-[24px] p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="h-9 w-9 rounded-xl btn-accent flex items-center justify-center"><Sparkles className="w-4 h-4" /></div>
                    <div>
                      <h3 className="text-sm font-semibold">AI Split Recommendation</h3>
                      <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Offline logic · personalized to your availability</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-[10px] space-y-1" style={{ color: 'var(--text-secondary)' }}>Days available
                      <select value={recommendDays} onChange={(e) => setRecommendDays(e.target.value)} className="input w-full h-10 rounded-xl px-2 text-xs">
                        {[3,4,5,6].map((n) => <option key={n} value={n}>{n} days / week</option>)}
                      </select>
                    </label>
                    <label className="text-[10px] space-y-1" style={{ color: 'var(--text-secondary)' }}>Main goal
                      <select value={recommendGoal} onChange={(e) => setRecommendGoal(e.target.value)} className="input w-full h-10 rounded-xl px-2 text-xs">
                        {['Muscle gain','Strength','Aesthetic physique','General fitness'].map((v) => <option key={v}>{v}</option>)}
                      </select>
                    </label>
                    <label className="text-[10px] space-y-1 col-span-2" style={{ color: 'var(--text-secondary)' }}>Priority muscle group
                      <select value={recommendPriority} onChange={(e) => setRecommendPriority(e.target.value)} className="input w-full h-10 rounded-xl px-2 text-xs">
                        {['Balanced','Chest','Back','Shoulders','Arms','Legs'].map((v) => <option key={v}>{v}</option>)}
                      </select>
                    </label>
                    <label className="text-[10px] space-y-1" style={{ color: 'var(--text-secondary)' }}>Experience
                      <div className="rc-choices">{['Beginner','Intermediate','Advanced'].map(v=><button key={v} type="button" aria-pressed={recommendExperience===v} onClick={()=>setRecommendExperience(v)}>{v}</button>)}</div>
                    </label>
                    <label className="text-[10px] space-y-1" style={{ color: 'var(--text-secondary)' }}>Schedule flexibility
                      <select value={recommendFlexibility} onChange={(e) => setRecommendFlexibility(e.target.value)} className="input w-full h-10 rounded-xl px-2 text-xs">
                        {['Fixed','Flexible','Unpredictable'].map((v) => <option key={v}>{v}</option>)}
                      </select>
                    </label>
                    <label className="text-[10px] space-y-1" style={{ color: 'var(--text-secondary)' }}>Session duration
                      <select value={recommendSessionLength} onChange={(e) => setRecommendSessionLength(e.target.value)} className="input w-full h-10 rounded-xl px-2 text-xs">
                        {['30','45','60','75'].map((v) => <option key={v} value={v}>{v} minutes</option>)}
                      </select>
                    </label>
                    <label className="text-[10px] space-y-1" style={{ color: 'var(--text-secondary)' }}>Preferred split
                      <div className="rc-choices">{['Auto','Push / Pull / Legs','Upper / Lower','Arnold-style','Full Body'].map(v=><button key={v} type="button" aria-pressed={recommendPreferredSplit===v} onClick={()=>setRecommendPreferredSplit(v)}>{v}</button>)}</div>
                    </label>
                  </div>
                  <button onClick={() => setRecommendation(recommendTrainingSplit(recommendDays, recommendGoal, recommendPriority, recommendExperience, recommendFlexibility, recommendSessionLength, recommendPreferredSplit,state.equipment))} className="btn-accent w-full h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-2">
                    <Sparkles className="w-3.5 h-3.5" /> Generate my split
                  </button>
                  {recommendation && <div className="glass-soft rounded-2xl p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2"><div><p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>YOUR RECOMMENDED SPLIT</p><p className="text-sm font-bold">{recommendation.name}</p></div><span className="text-[10px] rounded-full px-2 py-1" style={{ background: 'var(--accent-soft)' }}>{recommendation.days.length} days/week</span></div>
                    <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{recommendation.recommendationReason} Goal: {recommendGoal}. Priority: {recommendPriority}. Target effort: {recommendation.rirTarget}.</p>
                    <div className="glass-soft rounded-xl p-2 text-[10px]" style={{ color: 'var(--text-secondary)' }}>Workout guidance: use controlled technique, stop sets with the target reps in reserve, and add reps before load. If the session runs short, use Time Crunch rather than rushing rest periods.</div>
                    <div className="space-y-1">{recommendation.days.map((day, i) => <div key={day.id} className="flex justify-between text-[10px]"><span>{i+1}. {day.name}</span><span style={{ color: 'var(--text-muted)' }}>{day.items.length} exercises</span></div>)}</div>
                    <button onClick={() => { if(sessionActive){showToast('Finish the current workout first');return;} setState((prev) => ({ ...prev, activeDayIndex: 0, split: adaptEquipment(recommendation,prev.equipment) })); setRecommendation(null); showToast(`Applied ${recommendation.name}`); }} className="btn-accent w-full h-9 rounded-xl text-xs font-semibold">Apply this split</button>
                  </div>}
                </div>

                </details>{/* Fractional Volume Cap Engine */}
                <div className="glass-panel rounded-[24px] p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="text-sm font-semibold">Fractional Volume Cap</h3>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Direct = 1.0 set · Secondary = 0.5 set
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setState((p) => ({ ...p, volumeCap: Math.max(8, p.volumeCap - 2) }))}
                        className="glass-soft h-8 w-8 rounded-full flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-bold tabular-nums w-8 text-center">{state.volumeCap}</span>
                      <button
                        onClick={() => setState((p) => ({ ...p, volumeCap: Math.min(24, p.volumeCap + 2) }))}
                        className="glass-soft h-8 w-8 rounded-full flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if(sessionActive){showToast('Finish your active workout first');return;}
                      setState((prev) => ({
                        ...prev,
                        split: autoCapSplit(prev.split, prev.volumeCap)
                      }));
                      showToast('Volume reduced where possible; check remaining over-cap groups');
                    }}
                    className="btn-accent w-full h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 my-3"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Auto-Cap Overloaded Muscles</span>
                  </button>

                  <div className="space-y-2.5">
                    {MUSCLES.map((m) => {
                      const entry = fractionalVol[m];
                      const over = entry.total > state.volumeCap + 0.01;
                      const optimal = !over && entry.total >= 10;
                      return (
                        <div key={m}>
                          <div className="flex items-center justify-between text-[11px] mb-1 tabular-nums">
                            <span className="font-medium flex items-center gap-1.5">
                              {m}
                              {over && <AlertTriangle className="w-3 h-3 text-red-400" />}
                            </span>
                            <span style={{ color: 'var(--text-secondary)' }}>
                              {entry.direct}d + {entry.secondary.toFixed(1)}s = <strong>{entry.total.toFixed(1)}</strong>
                            </span>
                          </div>
                          <ProgressBar
                            value={entry.total}
                            max={state.volumeCap}
                            tone={over ? 'danger' : optimal ? 'ok' : 'silver'}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}
          </main>
        )}

        {tab==='body'&&<main className="animate-enter"><BodyLab initialMode={bodyStart} profile={state.profile} history={state.history} db={EXERCISE_MAP} onTick={()=>feedback('selection',haptics)} logs={state.bodyLogs||[]} onSave={log=>setState(p=>({...p,bodyLogs:p.bodyLogs?.some(l=>l.id===log.id)?p.bodyLogs.map(l=>l.id===log.id?log:l):[log,...(p.bodyLogs||[])]}))}/></main>}
        {/* ===================== TAB 4: PROGRESS ===================== */}
        {tab === 'progress' && (
          <main className="space-y-4 animate-enter pearl-progress"><PeriodReview coach={()=>{setAiSubTab("coach");setTab("ai");scrollRepPage({top:0,left:0,behavior:'auto'})}} check={()=>setCheckOpen(true)} date={localDay} history={state.history} meals={state.meals} entries={state.readinessEntries} hydration={state.hydration}/>
            
            <WeightTrend logs={state.bodyLogs||[]} profile={state.profile} onLog={()=>{setBodyStart("measurements");setTab("body")}}/>
            <RecentMilestones history={state.history} db={EXERCISE_MAP} unit={state.profile.unit}/>
            {/* KPI cards */}
            <section className="grid grid-cols-2 gap-2.5">
              <div className="rc-stat">
                <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Workouts</div>
                <div className="text-2xl font-bold tabular-nums mt-1">{state.history.length}</div>
              </div>
              <div className="rc-stat">
                <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Total PRs</div>
                <div className="text-2xl font-bold tabular-nums mt-1">{totalPRs}</div>
              </div>
              <div className="rc-stat">
                <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Total Volume</div>
                <div className="text-xl font-bold tabular-nums mt-1">
                  {Math.round(kgToDisplay(totalHistoryVolumeKg, state.profile.unit)).toLocaleString()} {state.profile.unit}
                </div>
              </div>
              <div className="rc-stat flex flex-col justify-between">
                <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Social Card</div>
                <button
                  onClick={() => setShowShareModal(true)}
                  className="btn-accent h-8 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 mt-1"
                >
                  <Share2 className="w-3 h-3" />
                  <span>Create Card</span>
                </button>
              </div>
            </section>

            {/* Volume trend SVG */}
            <section className="rc-flow rounded-[24px] p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  <h3 className="text-sm font-semibold">Session Volume Trend</h3>
                </div>
                <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Last 8 sessions</span>
              </div>
              <VolumeLineChart history={state.history} unit={state.profile.unit} />
            </section>

            {/* Exercise 1RM tracker */}
            <section className="rc-flow rounded-[24px] p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-semibold">Estimated 1RM</h3>
                <select
                  value={selectedExId}
                  onChange={(e) => setSelectedExId(e.target.value)}
                  className="glass-soft rounded-xl px-2.5 py-1.5 text-[11px] max-w-[190px] bg-transparent outline-none"
                >
                  {EXERCISE_DB.filter(ex=>!ex.tracking||ex.tracking==='reps').map((ex) => (
                    <option key={ex.id} value={ex.id} className="text-black">
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>
              {selectedExHistory.length === 0 ? (
                <p className="text-xs py-3" style={{ color: 'var(--text-muted)' }}>
                  No logged sets for this movement yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedExHistory.map((item, i) => {
                    const max = Math.max(...selectedExHistory.map((x) => x.est1RM), 1);
                    return (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between text-[11px] tabular-nums">
                          <span style={{ color: 'var(--text-secondary)' }}>{item.date}</span>
                          <span>
                            {kgToDisplay(item.bestW, state.profile.unit)}×{item.bestR} · est.{' '}
                            <strong>{kgToDisplay(item.est1RM, state.profile.unit)} {state.profile.unit}</strong>
                          </span>
                        </div>
                        <ProgressBar value={item.est1RM} max={max} />
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Workout History Log */}
            <section className="rc-flow rounded-[24px] p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold">Session History</h3>
                {state.sampleSeeded && (
                  <span className="glass-soft rounded-full px-2 py-0.5 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    Includes sample logs
                  </span>
                )}
              </div>
              <div className="space-y-2">
                {state.history.length === 0 ? (
                  <p className="text-xs py-2" style={{ color: 'var(--text-muted)' }}>No sessions yet.</p>
                ) : (
                  state.history.map((h) => {
                    const open = expandedHistoryId === h.id;
                    return (
                      <div key={h.id} className="rc-list-row rounded-2xl p-3">
                        <button
                          onClick={() => setExpandedHistoryId(open ? null : h.id)}
                          className="w-full flex items-center justify-between text-left"
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold">{h.dayName}</span>
                              {h.prs > 0 && (
                                <span className="rounded-full bg-amber-400/20 text-amber-300 px-1.5 py-0.5 text-[10px] font-semibold">
                                  {h.prs} PR
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] tabular-nums mt-0.5" style={{ color: 'var(--text-muted)' }}>
                              {formatDateShort(h.date)} · {h.durationMin}m · {h.totalSets} sets · {Math.round(kgToDisplay(h.volumeKg, state.profile.unit))} {state.profile.unit}
                            </div>
                          </div>
                          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                        {open && (
                          <div className="mt-3 pt-2.5 border-t border-white/10 space-y-2">
                            {(h.exercises || []).map((ex) => (
                              <div key={ex.exerciseId} className="text-[11px] flex justify-between gap-2">
                                <span className="font-medium">{EXERCISE_MAP[ex.exerciseId]?.name || ex.exerciseId}</span>
                                <span className="tabular-nums text-right" style={{ color: 'var(--text-secondary)' }}>
                                  {ex.sets.map((s) => `${kgToDisplay(s.weightKg, state.profile.unit)}×${s.reps}`).join(', ')}
                                </span>
                              </div>
                            ))}
                            <button
                              onClick={() =>
                                setState((prev) => ({
                                  ...prev,
                                  history: prev.history.filter((item) => item.id !== h.id)
                                }))
                              }
                              className="text-[11px] text-red-400 flex items-center gap-1 pt-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete log</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </main>
        )}

        {/* ===================== TAB 5: PROFILE ===================== */}
        {tab === 'profile' && (
          <main className="space-y-4 animate-enter">
            <AthleteProfileHero profile={{...state.profile,name:athleteName}} history={state.history} runs={state.runs||[]} onBody={()=>{setBodyStart("measurements");setTab("body")}}/>
            <section className="rc-flow p-4"><h3>Appearance</h3><GlassTabs surface="liquid" size="lg" aria-label="Appearance" className="rep-optical-segments" value={finishUI} options={[{value:'pearl',label:'Pearl'},{value:'oled',label:'OLED'}]} highlightClassName="rep-rest-lens" onValueChange={v=>{applyFinish(v);feedback('selection',haptics)}}/></section><AccountPanel account={account}/>
            <button type="button" className="rc-flow rounded-2xl p-4 w-full flex justify-between items-center text-left" onClick={()=>setNotificationOpen(true)}><span>Notification Centre &amp; preferences</span><ChevronRight size={18}/></button>
            <button type="button" className="rc-flow rounded-2xl p-4 w-full flex justify-between items-center text-left" onClick={()=>window.dispatchEvent(new Event('rep:update-open'))}><span>App updates</span><ChevronRight size={18}/></button>
            <button type="button" className="rc-flow rounded-2xl p-4 w-full flex justify-between items-center text-left" onClick={whatsNew.show}><span>What’s New in REP CULTURE</span><ChevronRight size={18}/></button>
            <LivePreferences settings={liveOptions} onChange={liveOptions=>setState(p=>({...p,liveOptions}))}/>
            <section className="rc-flow rounded-2xl p-4 space-y-3"><h3 className="font-semibold">Training feedback</h3><div className="rep-native-switch-row"><RepSwitch label="Haptic feedback" description="Set completion, session milestones and timer alerts" labelSide="left" size="md" color="#85858a" theme={finishUI==='oled'?'dark':'light'} checked={haptics} onChange={enabled=>{setState(p=>({...p,feedback:{...p.feedback,haptics:enabled}}));feedback('tap',enabled)}}/></div><button type="button" className="glass-soft prism-wide" disabled={!haptics} onClick={async()=>{const result=await testHaptics(haptics);showToast(result.message)}}>Test haptic feedback</button><div className="rep-native-switch-row"><RepSwitch label="Workout sounds" description="Offline start, kilometre, rest and finish tones" labelSide="left" size="md" color="#85858a" theme={finishUI==='oled'?'dark':'light'} checked={!!state.feedback?.chimes} onChange={chimes=>{setState(p=>({...p,feedback:{...p.feedback,chimes}}));tone('start',chimes)}}/></div><div className="rep-native-switch-row"><RepSwitch label="Audio coaching · BETA" description="Optional local English voice prompts on supported devices. Off by default." labelSide="left" size="md" color="#85858a" theme={finishUI==='oled'?'dark':'light'} checked={audioBeta} onChange={enabled=>{setState(p=>({...p,feedback:{...p.feedback,audioBeta:enabled}}));if(enabled&&!announceBeta('REP audio coaching enabled',true))showToast('Local voice unavailable on this device. Audio may not play.')}}/></div></section>
            <section className="rc-flow p-4"><p className="rc-build-label">{BUILD_LABEL}</p><h3 className="text-base font-semibold">Motion & accessibility</h3><p className="text-sm mt-2 text-[var(--text-secondary)]">One signature design. Adjust motion and rendering for your device.</p><div className="grid grid-cols-2 gap-3 mt-3">{[['motion','Motion',['full','reduced','off']],['performance','Performance',['full','balanced','lite']]].map(([key,label,opts])=><label key={key} className="prism-field">{label}<select value={state.prism?.[key]||DEFAULT_PRISM[key]} onChange={e=>setState(v=>({...v,prism:{...DEFAULT_PRISM,...v.prism,[key]:e.target.value}}))}>{opts.map(o=><option key={o}>{o}</option>)}</select></label>)}</div></section>
            {/* Athlete Settings */}
            <section className="rc-flow rounded-[24px] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Edit3 className="w-4 h-4" />
                  <h3 id="edit-athlete" className="text-sm font-semibold">Athlete Profile</h3>
                </div>
                <div className="flex gap-1">
                  {['kg', 'lb'].map((u) => (
                    <button
                      key={u}
                      disabled={sessionActive} onClick={() => setState((prev) => ({ ...prev, profile: { ...prev.profile, unit: u } }))}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase ${
                        state.profile.unit === u ? 'btn-accent' : 'glass-soft'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  Display Name
                  <input
                    value={profileForm.name}
                    onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                    className="glass-soft mt-1 w-full h-9 rounded-xl px-3 text-xs bg-transparent outline-none"
                  />
                </label>
                <label className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  Goal
                  <input
                    value={profileForm.goal}
                    onChange={(e) => setProfileForm((f) => ({ ...f, goal: e.target.value }))}
                    className="glass-soft mt-1 w-full h-9 rounded-xl px-3 text-xs bg-transparent outline-none"
                  />
                </label>
                <label className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  Daily Calories
                  <input
                    type="number"
                    value={profileForm.calorieTarget}
                    onChange={(e) => setProfileForm((f) => ({ ...f, calorieTarget: Number(e.target.value) || 0 }))}
                    className="glass-soft mt-1 w-full h-9 rounded-xl px-3 text-xs tabular-nums bg-transparent outline-none"
                  />
                </label>
                <label className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  Protein Target (g)
                  <input
                    type="number"
                    value={profileForm.proteinTarget}
                    onChange={(e) => setProfileForm((f) => ({ ...f, proteinTarget: Number(e.target.value) || 0 }))}
                    className="glass-soft mt-1 w-full h-9 rounded-xl px-3 text-xs tabular-nums bg-transparent outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 rc-profile-fields">{[['heightCm','Height (cm)'],['bodyWeightKg','Current weight (kg)'],['targetBodyWeightKg','Target weight (kg)'],['budget','Daily food budget (₹)'],['sleepHours','Sleep hours']].map(([k,l])=><label key={k} className="prism-field">{l}<input type="number" min="0" step="any" value={profileForm[k]??''} onChange={e=>setProfileForm(f=>({...f,[k]:e.target.value}))}/></label>)}{[['trainingDaysPerWeek','Days per week',['3','4','5','6']],['experienceLevel','Experience',['Beginner','Intermediate','Advanced']],['priority','Priority',['Balanced','Chest','Back','Shoulders','Arms','Legs']],['sessionMinutes','Session minutes',['30','45','60','75']],['preferredSplit','Preferred split',['Auto','Push / Pull / Legs','Upper / Lower','Arnold-style','Full Body']],['diet','Diet',['No preference','Vegetarian','Vegan','Eggetarian','Non-vegetarian']]].map(([k,l,opts])=><label key={k} className="prism-field">{l}<select className="glass-soft p-2 rounded-xl" value={profileForm[k]??opts[0]} onChange={e=>setProfileForm(f=>({...f,[k]:e.target.value}))}>{opts.map(o=><option key={o}>{o}</option>)}</select></label>)}</div>
              <p className="rc-equipment-help">Nutrition targets are user-set; food portions are estimates. Save your preferences, then rebuild your routine to apply training changes.</p>
              <button
                onClick={() => {
                  if(!profileForm.name.trim()||['calorieTarget','proteinTarget'].some(k=>!Number.isFinite(Number(profileForm[k]))||Number(profileForm[k])<=0)||['heightCm','bodyWeightKg','targetBodyWeightKg'].some(k=>profileForm[k]!==undefined&&(!Number.isFinite(Number(profileForm[k]))||Number(profileForm[k])<=0))){showToast('Enter valid name, measurements and nutrition targets');return;}
                  setState((prev) => ({ ...prev, profile: { ...prev.profile, ...profileForm, unit:prev.profile.unit } }));
                  showToast('Profile updated');
                }}
                className="btn-accent w-full h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Profile</span>
              </button>
              <button className="glass-soft prism-wide" disabled={sessionActive} onClick={()=>{if(!confirm('Build a new routine from saved training preferences? Your existing custom plan will be replaced, not your workout history.'))return;setState(p=>({...p,split:recommendTrainingSplit(p.profile.trainingDaysPerWeek,p.profile.goal,p.profile.priority,p.profile.experienceLevel,'Flexible',p.profile.sessionMinutes,p.profile.preferredSplit,p.equipment),activeDayIndex:0}));showToast('Personalized routine rebuilt')}}>Rebuild from saved preferences</button>
            </section>

            {/* Equipment Profile */}
            <section className="rc-flow rounded-[24px] p-4">
              <h3 className="text-sm font-semibold mb-1">Equipment Access</h3>
              <p className="rc-equipment-help">
                Select available equipment. Live Swap updates immediately, even during a workout. Existing rows and logged sets stay intact; use Swap for unavailable movements. Future routines adapt automatically. Select Bench, Pull-up bar or Dip bars separately.
              </p>
              <div className="rc-equipment-grid" role="group" aria-label="Available equipment">
                {EQUIPMENT_LIST.map((eq) => {
                  const active = state.equipment.includes(eq);
                  return (
                    <button
                      key={eq}
                      aria-pressed={active}
                      onClick={() => {
                        const proposed=active?state.equipment.filter(x=>x!==eq):[...state.equipment,eq];
                        if(!EXERCISE_DB.some(ex=>exerciseAvailable(ex,proposed))){showToast('Keep at least one usable equipment combination');return;}
                        setState((prev) => {
                          const exists = prev.equipment.includes(eq);
                          const next = exists
                            ? prev.equipment.filter((x) => x !== eq)
                            : [...prev.equipment, eq];
                          if(!EXERCISE_DB.some(ex=>exerciseAvailable(ex,next)))return prev;
                          return { ...prev, equipment: next, split:adaptEquipment(prev.split,next) };
                        });
                      }}
                      className="rc-equipment-choice"
                    >
                      <span className="rc-equipment-check" aria-hidden="true">{active ? '✓' : '+'}</span><span>{eq}</span>
                    </button>
                  );
                })}
              </div>
              <p className="rc-equipment-help" role="status">{state.equipment.length} selected · At least one equipment type is required.</p>
            </section>

            {/* Today's Meals Log */}
            <section className="rc-flow rounded-[24px] p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold">Today’s Meals</h3>
                <button
                  onClick={() => setShowMealModal(true)}
                  className="glass-soft rounded-full px-3 py-1 text-[11px] font-medium flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add</span>
                </button>
              </div>
              {todayMeals.length === 0 ? (
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Nothing logged today yet.</p>
              ) : (
                <div className="space-y-2">
                  {todayMeals.map((m) => (
                    <div key={m.id} className="rc-list-row rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-medium">{m.name}</div>
                        <div className="text-[10px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                          {m.time} · {m.calories} kcal · {m.protein}g P · {m.carbs}g C · {m.fat}g F
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            meals: prev.meals.filter((x) => x.id !== m.id)
                          }))
                        }
                        className="opacity-60 hover:opacity-100"
                        aria-label="Delete meal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Offline Backup & Reset */}
            <section className="rc-flow rounded-[24px] p-4 space-y-2.5">
              <h3 className="text-sm font-semibold">Offline Data & Backup</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={exportBackupJSON}
                  className="glass-soft h-10 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export JSON</span>
                </button>
                <button
                  onClick={() => fileImportRef.current?.click()}
                  className="glass-soft h-10 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Import JSON</span>
                </button>
              </div>
              <input
                ref={fileImportRef}
                type="file"
                accept="application/json"
                onChange={importBackupJSON}
                className="hidden"
              />
              {!resetConfirm ? (
                <button
                  onClick={() => setResetConfirm(true)}
                  className="w-full h-9 rounded-xl text-[11px] text-red-400 glass-soft"
                >
                  Clear Sample / Reset All Data
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      if(sessionActive){showToast('Finish the active workout before resetting');return;}
                      const clean = getDefaultState();
                      clean.history = [];
                      clean.meals = [];
                      clean.xp = 0;
                      clean.streak = 0;
                      clean.sampleSeeded = false;
                      setState(clean);
                      setResetConfirm(false);
                      showToast('Reset to clean empty state');
                    }}
                    className="h-9 rounded-xl text-[11px] font-semibold bg-red-500 text-white"
                  >
                    Confirm Wipe
                  </button>
                  <button
                    onClick={() => setResetConfirm(false)}
                    className="h-9 rounded-xl text-[11px] glass-soft"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </section>
          </main>
        )}

        {/* ===================== FLOATING REST TIMER ===================== */}
        {(restRemaining > 0 || restRunning) && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-32px)] max-w-[428px]">
            <div className="glass-dock rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <RestDial remaining={restRemaining} total={restTotal}/>
                <div>
                  <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Rest Timer</div>
                  <div className="text-sm font-bold tabular-nums leading-tight">{formatTimer(restRemaining)}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => adjustRest(-15)}
                  className="glass-soft h-8 px-2 rounded-lg text-[10px] font-semibold tabular-nums"
                >
                  −15s
                </button>
                <button
                  onClick={() => adjustRest(15)}
                  className="glass-soft h-8 px-2 rounded-lg text-[10px] font-semibold tabular-nums"
                >
                  +15s
                </button>
                <button
                  onClick={toggleRest} aria-label={restRunning?'Pause rest timer':'Resume rest timer'}
                  className="btn-accent h-8 w-8 rounded-lg flex items-center justify-center"
                >
                  {restRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => {
                    stopRest();
                  }}
                  className="glass-soft h-8 w-8 rounded-lg flex items-center justify-center"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        </ScreenRecovery>
      </div>
      <BottomNav {...{tab,setTab,setShowRun,feedback,haptics}}/>

      {/* ===================== MODALS / SHEETS ===================== */}

      {/* Time Crunch Sheet */}
      <BottomSheet
        open={showCrunchModal}
        title="Time Crunch Compressor"
        subtitle="Dynamically trims low-priority isolations and pairs finishers into supersets."
        onClose={() => setShowCrunchModal(false)}
      >
        <div className="space-y-2.5">
          {crunchOpened.current&&['full', 60, 45, 30].map((mode) => {
            const preview = compressSessionItems(activeDay?.items || [], mode);
            const selected = timeCrunchMode === mode;
            return (
              <button
                key={String(mode)}
                onClick={() => {
                  if(sessionActive){showToast('Finish the active workout before changing Time Crunch');return;}
                  setTimeCrunchMode(mode);
                  setSessionRows(buildRowsForDay(activeDay, mode));
                  setShowCrunchModal(false);
                  showToast(mode === 'full' ? 'Restored full session' : `Compressed to ~${preview.estMinutes} min`);
                }}
                className={`w-full rounded-2xl p-3.5 text-left flex items-center justify-between transition ${
                  selected ? 'btn-accent' : 'glass-soft'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">
                    {mode === 'full' ? 'Full Session' : `${mode}-Minute Target`}
                  </div>
                  <div className="text-[11px] opacity-80 mt-0.5 tabular-nums">
                    {preview.items.length} moves · {preview.totalSets} sets · ~{preview.estMinutes} min
                    {preview.droppedCount > 0 ? ` · −${preview.droppedCount} trimmed` : ''}
                    {preview.supersetCount > 0 ? ' · Superset paired' : ''}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            );
          })}
        </div>
      </BottomSheet>

      {/* Gym Is Packed Live Swap Sheet */}
      <BottomSheet
        open={Boolean(swapTargetRowId)}
        title="Gym Is Packed — Live Swap"
        subtitle={
          swapSourceRow
            ? `Replacing ${EXERCISE_MAP[swapSourceRow.exerciseId]?.name} with a compatible movement`
            : ''
        }
        onClose={() => setSwapTargetRowId(null)}
      >
        <div className="space-y-2">
          {!swapCandidates.length&&<p className="text-sm">No compatible alternative for your equipment. You can skip this exercise or update equipment in Profile.</p>}{swapCandidates.map((cand) => (
            <button
              key={cand.id}
              onClick={() => handleSwapExercise(swapTargetRowId, cand.id)}
              className="glass-soft w-full rounded-2xl p-3 text-left flex items-center justify-between gap-2 active:scale-[0.98] transition"
            >
              <div>
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <span>{cand.name}</span>
                  {!cand.inEquip && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300">
                      Other gear
                    </span>
                  )}
                </div>
                <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {cand.equipment} · {cand.primary} · {cand.repRange} reps
                </div>
              </div>
              <span className="btn-accent rounded-full px-2.5 py-1 text-[10px] font-bold tabular-nums shrink-0">
                {cand.sameGroup?'Same pattern':cand.tier===EXERCISE_MAP[swapSourceRow?.exerciseId]?.tier?'Similar type':'Same muscle'}
              </span>
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* Plate Math Calculator Sheet */}
      <BottomSheet
        open={showPlateModal}
        title="Plate Math Calculator"
        subtitle={`Exact per-side plates for a ${kgToDisplay(state.profile.barWeightKg || 20, state.profile.unit)} ${state.profile.unit} barbell.`}
        onClose={() => setShowPlateModal(false)}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="2.5"
              value={plateWeightInput}
              onChange={(e) => setPlateWeightInput(e.target.value)}
              className="glass-soft flex-1 h-12 rounded-2xl px-4 text-lg font-bold tabular-nums bg-transparent outline-none"
              placeholder="Target total weight"
            />
            <span className="text-sm font-semibold uppercase">{state.profile.unit}</span>
          </div>

          <div className="flex gap-1.5 flex-wrap">
            {(state.profile.unit === 'lb' ? [95, 135, 155, 185, 225] : [40, 50, 60, 80, 100]).map((w) => (
              <button
                key={w}
                onClick={() => setPlateWeightInput(String(w))}
                className="glass-soft rounded-full px-3 py-1.5 text-xs font-semibold tabular-nums"
              >
                {w}
              </button>
            ))}
          </div>

          <div className="glass-soft rounded-2xl p-4">
            <div className="flex justify-between text-xs mb-3 tabular-nums">
              <span style={{ color: 'var(--text-secondary)' }}>Per Side Load</span>
              <span className="font-bold">{plateCalcResult.perSide} {state.profile.unit}</span>
            </div>

            {plateCalcResult.invalid?<p className="text-sm text-center">Enter a valid total weight at least equal to the bar (maximum 1000).</p>:plateCalcResult.plates.length === 0 ? (
              <div className="text-center text-xs py-4" style={{ color: 'var(--text-muted)' }}>
                Empty bar ({kgToDisplay(state.profile.barWeightKg || 20, state.profile.unit)} {state.profile.unit})
              </div>
            ) : (
              <div className="flex items-center justify-center gap-1.5 py-2 min-h-[78px]">
                <div className="h-3 w-8 rounded-l-full bg-white/30" />
                {plateCalcResult.plates.map((p, idx) => {
                  const tall = p >= 20 ? 74 : p >= 10 ? 58 : p >= 5 ? 44 : 34;
                  return (
                    <div
                      key={idx}
                      className="rounded-md btn-accent flex items-center justify-center text-[10px] font-bold tabular-nums px-1.5"
                      style={{ height: `${tall}px`, minWidth: '30px' }}
                    >
                      {p}
                    </div>
                  );
                })}
                <div className="h-3 w-5 rounded-r-full bg-white/30" />
              </div>
            )}

            <div className="text-[11px] text-center mt-2 tabular-nums" hidden={plateCalcResult.invalid} style={{ color: 'var(--text-muted)' }}>
              Total achieved: <strong>{plateCalcResult.achieved} {state.profile.unit}</strong>
              {!plateCalcResult.exact && ` (remainder ${plateCalcResult.remainder}/side)`}
            </div>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet variant="personal" open={customEditor!==null&&!showAddExerciseModal} title={customEditor?.id?'Edit personal exercise':'Create personal exercise'} onClose={()=>setCustomEditor(null)}>{customEditor!==null&&!showAddExerciseModal&&<CustomExerciseForm key={customEditor.id||'new'} muscles={MUSCLES} gear={EQUIPMENT_LIST} available={state.equipment} db={EXERCISE_DB} initial={customEditor.id?customEditor:undefined} active={sessionActive} onSave={saveCustomExercise} onCancel={()=>setCustomEditor(null)}/>}</BottomSheet>
      {/* Add Exercise Sheet */}
      <BottomSheet
        open={showAddExerciseModal}
        variant={customEditor!==null?"personal":""}
        title={customEditor!==null?"Create personal exercise":"Add Exercise"}
        subtitle="Filter by name, muscle group, or equipment."
        onClose={() => {setShowAddExerciseModal(false);setCustomEditor(null)}}
      >
        {customEditor!==null?<CustomExerciseForm muscles={MUSCLES} gear={EQUIPMENT_LIST} available={state.equipment} db={EXERCISE_DB} active={sessionActive} onSave={saveCustomExercise} onCancel={()=>setCustomEditor(null)}/>:<>
        <button className="glass-soft w-full rounded-xl p-3 mb-3" onClick={()=>setCustomEditor({})}>+ Create personal exercise</button>
        <div className="glass-soft rounded-xl px-3 h-10 flex items-center gap-2 mb-3">
          <Search className="w-4 h-4 opacity-60" />
          <input
            value={exerciseSearch}
            onChange={(e) => setExerciseSearch(e.target.value)}
            placeholder="Search chest, cable, curl..."
            className="flex-1 bg-transparent text-xs outline-none"
          />
        </div>
        <div className="space-y-1.5 max-h-[50dvh] overflow-y-auto no-scrollbar">
          {!filteredExercises.length&&<p className="text-sm">No compatible exercise matches this search.</p>}{filteredExercises.map((ex) => (
            <button
              key={ex.id}
              onClick={() => handleAddExerciseToSession(ex.id)}
              className="glass-soft w-full rounded-xl p-3 text-left flex items-center justify-between active:scale-[0.98] transition"
            >
              <div>
                <div className="text-xs font-semibold">{ex.name}</div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  {ex.primary} · {ex.equipment} · {ex.tier}
                </div>
              </div>
              <Plus className="w-4 h-4 shrink-0" />
            </button>
          ))}
        </div>
        </>}
      </BottomSheet>

      {/* Nutrition Logger & Local Photo Estimator Sheet */}
      <BottomSheet
        open={showMealModal}
        title="Log Meal & Macro Estimate"
        subtitle="Capture a reference photo, describe foods and portions, then review your local nutrition estimate."
        onClose={() => {if(!photoBusy)setShowMealModal(false)}}
      >
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              value={mealText}
              onChange={(e) => setMealText(e.target.value)}
              placeholder="e.g. 3 eggs, 2 toast, 1 banana, milk"
              className="glass-soft flex-1 h-10 rounded-xl px-3 text-xs bg-transparent outline-none"
            />
            <button
              onClick={()=>{handleEstimateMeal()}} disabled={photoBusy}
              className="btn-accent h-10 px-3 rounded-xl text-xs font-semibold shrink-0"
            >
              Estimate
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2"><button disabled={photoBusy} className="glass-soft rc-mode" onClick={takeMealPhoto}><Camera className="w-4 h-4"/> Take photo</button><button disabled={photoBusy} className="glass-soft rc-mode" onClick={()=>photoInputRef.current?.click()}>Choose photo</button><input ref={photoInputRef} type="file" accept="image/*" onChange={handleMealPhotoPick} className="hidden"/><input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleMealPhotoPick} className="hidden"/></div>
          {mealPhotoUrl&&<div className="space-y-2"><img src={mealPhotoUrl} alt="Selected meal" className="w-full max-h-72 object-contain rounded-3xl"/><button type="button" className="glass-soft px-4 py-3" onClick={takeMealPhoto} disabled={photoBusy}>Retake</button><p className="text-xs">Photo is a private visual reference. The local coach cannot recognize ingredients from an image. Describe the meal and tap Estimate, then adjust the values.</p><button className="glass-soft prism-wide" disabled={photoBusy} onClick={clearPhoto}>Remove photo</button></div>}
          {photoError&&<p role="alert" className="rc-ai-error">{photoError}</p>}
          {mealDraft.note && (
            <div className="glass-soft rounded-xl p-2.5 text-[11px] flex items-start gap-1.5" style={{ color: 'var(--text-secondary)' }}>
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{mealDraft.note}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] col-span-2" style={{ color: 'var(--text-muted)' }}>
              Meal Name
              <input
                value={mealDraft.name}
                onChange={(e) => setMealDraft((d) => ({ ...d, name: e.target.value }))}
                className="glass-soft mt-1 w-full h-9 rounded-xl px-3 text-xs bg-transparent outline-none"
              />
            </label>
            <label className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
              Calories (kcal)
              <input
                type="number"
                value={mealDraft.calories}
                onChange={(e) => setMealDraft((d) => ({ ...d, calories: e.target.value }))}
                className="glass-soft mt-1 w-full h-9 rounded-xl px-3 text-xs tabular-nums bg-transparent outline-none"
              />
            </label>
            <label className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
              Protein (g)
              <input
                type="number"
                value={mealDraft.protein}
                onChange={(e) => setMealDraft((d) => ({ ...d, protein: e.target.value }))}
                className="glass-soft mt-1 w-full h-9 rounded-xl px-3 text-xs tabular-nums bg-transparent outline-none"
              />
            </label>
            <label className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
              Carbs (g)
              <input
                type="number"
                value={mealDraft.carbs}
                onChange={(e) => setMealDraft((d) => ({ ...d, carbs: e.target.value }))}
                className="glass-soft mt-1 w-full h-9 rounded-xl px-3 text-xs tabular-nums bg-transparent outline-none"
              />
            </label>
            <label className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
              Fat (g)
              <input
                type="number"
                value={mealDraft.fat}
                onChange={(e) => setMealDraft((d) => ({ ...d, fat: e.target.value }))}
                className="glass-soft mt-1 w-full h-9 rounded-xl px-3 text-xs tabular-nums bg-transparent outline-none"
              />
            </label>
          </div>

          <MealBreakdown meal={mealDraft} remaining={Number(state.profile.calorieTarget)>0?Number(state.profile.calorieTarget)-macroTotals.calories:NaN}/>
          <button
            onClick={handleSaveCustomMeal} disabled={photoBusy}
            className="btn-accent w-full h-11 rounded-2xl text-xs font-semibold"
          >
            Save Meal to Today
          </button>
        </div>
      </BottomSheet>

      {/* Workout Complete Summary Sheet */}
      <BottomSheet
        open={Boolean(finishSummary)}
        title="Session Logged"
        subtitle="Progress persisted locally on this device."
        onClose={() => setFinishSummary(null)}
      >
        {finishSummary && (
          <div className="space-y-4">
            <div className="text-center py-2">
              <div className="inline-flex h-14 w-14 rounded-full btn-accent items-center justify-center mb-2">
                <Trophy className="w-7 h-7" />
              </div>
              <h4 className="text-xl font-bold">{finishSummary.dayName}</h4>
              <p className="text-xs mt-1 text-emerald-400 font-semibold tabular-nums">
                +{finishSummary.xpEarned} XP Earned
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="glass-soft rounded-2xl p-3 text-center">
                <div className="text-sm font-bold tabular-nums">{finishSummary.durationMin}m</div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Duration</div>
              </div>
              <div className="glass-soft rounded-2xl p-3 text-center">
                <div className="text-sm font-bold tabular-nums">{finishSummary.totalSets}</div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Sets</div>
              </div>
              <div className="glass-soft rounded-2xl p-3 text-center">
                <div className="text-sm font-bold tabular-nums">{finishSummary.prs}</div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>PRs</div>
              </div>
            </div>
            <button
              onClick={() => {
                setFinishSummary(null);
                setShowShareModal(true);
              }}
              className="btn-accent w-full h-11 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              <span>Create social card (optional)</span>
            </button>
          </div>
        )}
      </BottomSheet>

      <BottomSheet variant="studio" title="Social Card" open={showShareModal} onClose={()=>{setShowShareModal(false);setShareEdition('lift')}}>
      {showShareModal&&<React.Suspense fallback={<SecondaryLoading/>}><CardStudio state={state} initial={shareEdition} timer={formatTimer} convert={kgToDisplay} report={()=>void account.report('studio')}/></React.Suspense>}
      </BottomSheet>
    </div>
  );
}

function MealBreakdown({meal,remaining}){
 const data=[['Protein','protein',4,'#ade4ae'],['Carbs','carbs',4,'#f7dc77'],['Fat','fat',9,'#8ccce4']];
 const grams=data.map(([,k])=>Math.max(0,Number(meal[k])||0)),energy=data.map(([,k,c],i)=>grams[i]*c);
 const total=energy.reduce((a,b)=>a+b,0),pct=energy.map(v=>total?v*100/total:0);
 const left=Math.round(remaining-(Number(meal.calories)||0));
 return <div className="meal-review">
 <div style={{background:total?'conic-gradient(#ade4ae 0 '+pct[0]+'%,#f7dc77 0 '+(pct[0]+pct[1])+'%,#8ccce4 0)':'var(--quiet)'}}><strong>{meal.calories||'—'}<small>kcal</small></strong></div>
 <section>{data.map(([label,key,c,color],i)=><p key={key}><i style={{background:color}}/>{label}<b>{meal[key]===''?'—':grams[i]+' g'}</b><small>{total?Math.round(pct[i])+'%':'—'}</small></p>)}
 {Number.isFinite(remaining)&&<small>{Math.abs(left)} kcal {left<0?'above goal':'left today'} after logging</small>}</section></div>
}

function TemplatePicker({current,equipment,storageKey,onApply,onEdit}){
 const ids=[...new Set(['ppl6','arnold3','ul4','custom',...canonicalPresets,'hybrid6',current.id])];
 const cache=storageKey+':template-order';
 const [order,reorder]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem(cache));if(Array.isArray(saved))return [...new Set([...saved.filter(id=>ids.includes(id)),...ids])]}catch{}return ids});
 const [selected,select]=useState(current.id),[pool,toggle]=useState(false),[search,query]=useState(''),[all,more]=useState(false),[moving,drag]=useState(null);
 const chosen=selected==='custom'||selected===current.id?current:adaptEquipment(buildSplitFromPreset(selected),equipment);
 const available=EXERCISE_DB.filter(ex=>exerciseAvailable(ex,equipment)&&exerciseSearchText(ex).includes(search.toLowerCase()));
 const move=(id,to)=>{if(to<0||to>=order.length)return;const next=order.filter(x=>x!==id);next.splice(to,0,id);reorder(next);try{localStorage.setItem(cache,JSON.stringify(next))}catch{}};
 return <section className="rc-picker"><h2>Split Editor</h2><div className="rep-range">{['Training Structure','Exercise Pool'].map((title,i)=><button key={title} aria-pressed={pool===!!i} onClick={()=>toggle(!!i)}>{title}</button>)}</div>
 {pool?<><input type="search" placeholder="Search exercise, muscle or equipment" aria-label="Search exercises" value={search} onChange={e=>query(e.target.value)}/><p>{available.length} exercises for your equipment</p>{available.map(ex=><details key={ex.id}><summary>{ex.name}</summary><p>{ex.primary} · {ex.equipment}</p><p>{ex.cue}</p></details>)}</>:<>
 <h3>Choose or build your split</h3><p>Current plan · {current.name}</p>
 {(all?order:order.filter((id,i)=>i<4||id===selected||id===current.id)).map((id,index)=>{
 const p=id===current.id?{...SPLIT_PRESETS[id],name:current.name,daysPerWeek:current.days.length}:SPLIT_PRESETS[id],art=({ppl6:0,arnold3:1,ul4:2,custom:3})[id]??index%4;
 return <div key={id} data-order={id} className={'rc-template '+(moving===id?'moving':'')} style={{'--art':art}}>
 <button className="rc-grip" aria-label={'Reorder '+p.name} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag(id)}} onPointerMove={e=>{if(!e.currentTarget.hasPointerCapture(e.pointerId))return;const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-order]')?.dataset.order;if(over&&over!==id)move(id,order.indexOf(over))}} onPointerUp={()=>drag(null)} onPointerCancel={()=>drag(null)} onKeyDown={e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();move(id,index+(e.key==='ArrowDown'?1:-1))}}}>⠿</button>
 <button data-template={id} aria-pressed={selected===id} onClick={()=>select(id)}><div><b>{({ppl6:'PPL',arnold3:'Arnold',ul4:'Upper – Lower',custom:'Custom Split'})[id]||p.name}</b><small>{id==='custom'?'Customize your current routine':p.subtitle}</small>{id!=='custom'&&<small>{p.daysPerWeek} days / week</small>}</div><span>{selected===id?'✓':'○'}</span></button>
 </div>})}
 <p>Drag the handle to reorder · Tap to select</p><button className="rc-more" onClick={()=>more(!all)}>{all?'Show fewer':'All '+order.length+' templates'}</button>
 </>}
 <div className="rep-split-actions"><button className="reference-primary" onClick={()=>onEdit(chosen)}>Edit Split</button>
 {!pool&&selected!=='custom'&&selected!==current.id&&<button className="rc-more" onClick={()=>onApply(chosen)}>Apply {chosen.name}</button>}</div></section>
}
