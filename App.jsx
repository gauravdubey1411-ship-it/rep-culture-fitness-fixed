import React, { useState, useEffect, useMemo, useRef } from 'react';
import {Capacitor,registerPlugin} from '@capacitor/core';
import {parseCommand,resolveRow,validNumber,localInsights,estimateVoiceMeal} from './src/rep-agent.js';
import {DEFAULT_COACH,recoverySnapshot,digitalTwin,duplicateAction,isSafetyQuestion,localQuestion} from './src/rep-intelligence.js';
import {IntelligencePanel} from './src/rep-intelligence-panel.jsx';
import {PremiumFuel,PremiumHeading,PremiumSessionMeter,PremiumVoiceWave} from './src/rep-signature.jsx';
import {PhysiqueJournal,FuelPlanner,RewindPanel} from './src/rep-lifestyle.jsx';
import {Mic,AudioLines} from 'lucide-react';
const RepSpeech=registerPlugin('RepSpeech');
import {Camera as NativeCamera,CameraResultType,CameraSource} from '@capacitor/camera';
import {endpointURL,contextFor,conversation,requestAI,resizePhoto,validMeal,clearAISession} from './src/online-ai.js';
import {remainingSeconds,validSet,workoutStreak,validateDraft,validateBackup} from './src/reliability.js';
import { Menu, Scan } from 'lucide-react';
import { PrismStudio, ChromeMark, PrismSplash, SideMenu, BodyLab, TrainingCalendar, Hydration, applyPrism, DEFAULT_PRISM, SplitEditor } from './src/prism.jsx';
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

// ============================================================================
// CONSTANTS & EXERCISE DATABASE
// ============================================================================

const BUILD_LABEL='Signature 4.4 · build '+(import.meta.env.VITE_REP_BUILD_NUMBER||'local');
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
  'Abs'
];

const EQUIPMENT_LIST = [
  'Barbell',
  'Dumbbells',
  'Cables',
  'Machines',
  'Smith',
  'Bodyweight', 'Resistance bands', 'Pull-up bar', 'Dip bars', 'Bench'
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
const benchMoves=new Set(['incline_db_press','flat_db_press','flat_bb_bench','smith_incline_press','chest_supported_row','incline_db_curl']);
function exerciseAvailable(ex,equipment){return !!ex&&equipment.includes(ex.equipment)&&(!benchMoves.has(ex.id)||equipment.includes('Bench'))}
function bodyweightExercise(ex){return ['Bodyweight','Pull-up bar','Dip bars'].includes(ex?.equipment)}
function unweightedExercise(ex){return bodyweightExercise(ex)||ex?.equipment==='Resistance bands'}
const EXERCISE_MAP = Object.fromEntries(EXERCISE_DB.map((ex) => [ex.id, ex]));

const SPLIT_PRESETS = {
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
        const options=EXERCISE_DB.filter(x=>exerciseAvailable(x,allowed)&&x.primary===base.primary&&!used.has(x.id)&&!reserved.has(x.id));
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
    .filter(cand=>cand.id!==base.id&&exerciseAvailable(cand,availableEquipment)&&cand.primary===base.primary)
    .map((cand) => {
      const sameGroup = cand.swapGroup === base.swapGroup;
      const inEquip = true;
      const sameTier = cand.tier === base.tier;
      let score = 74;
      if (sameGroup) score += 16;
      if (sameTier) score += 6;
      if (inEquip) score += 2;
      return { ...cand, match: Math.min(99, score), inEquip, sameGroup };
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

function estimateMealMacrosFromText(text) {
  const q = (text || '').toLowerCase();
  let cals = 0;
  let pro = 0;
  let carbs = 0;
  let fat = 0;
  const matched = [];
  const rules = [
    { k: ['egg'], c: 72, p: 6.3, cb: 0.4, f: 4.8, multDefault: 2, label: 'eggs' },
    { k: ['banana'], c: 105, p: 1.3, cb: 27, f: 0.4, multDefault: 1, label: 'banana' },
    { k: ['oats'], c: 190, p: 7, cb: 33, f: 3.5, multDefault: 1, label: 'oats (50g)' },
    { k: ['whey', 'protein shake', 'scoop'], c: 120, p: 24, cb: 3, f: 1.5, multDefault: 1, label: 'protein scoop' },
    { k: ['milk'], c: 150, p: 8, cb: 12, f: 8, multDefault: 1, label: 'milk (250ml)' },
    { k: ['rice'], c: 240, p: 4.5, cb: 53, f: 0.5, multDefault: 1, label: 'cooked rice bowl' },
    { k: ['dal', 'lentil', 'sambar'], c: 180, p: 10, cb: 28, f: 3, multDefault: 1, label: 'dal bowl' },
    { k: ['chicken'], c: 220, p: 36, cb: 0, f: 7, multDefault: 1, label: 'chicken (120g)' },
    { k: ['paneer'], c: 265, p: 18, cb: 4, f: 20, multDefault: 1, label: 'paneer (100g)' },
    { k: ['peanut butter', 'pb'], c: 190, p: 7, cb: 7, f: 16, multDefault: 1, label: 'peanut butter (2 tbsp)' },
    { k: ['curd', 'yogurt'], c: 110, p: 7, cb: 8, f: 5, multDefault: 1, label: 'curd/yogurt' },
    { k: ['toast', 'bread', 'roti', 'chapati'], c: 110, p: 3.5, cb: 21, f: 1.5, multDefault: 2, label: 'bread/roti' },
    { k: ['sattu'], c: 160, p: 8.5, cb: 25, f: 2.5, multDefault: 1, label: 'sattu scoop' }
  ];
  rules.forEach((r) => {
    const hit = r.k.find((kw) => q.includes(kw));
    if (hit) {
      const re = new RegExp(`(\\d+)\\s*(?:whole\\s+|scoops?\\s+|x\\s+)?${hit}`);
      const m = q.match(re);
      const mult = m ? Math.min(8, Math.max(1, parseInt(m[1], 10))) : r.multDefault;
      cals += r.c * mult;
      pro += r.p * mult;
      carbs += r.cb * mult;
      fat += r.f * mult;
      matched.push(`${mult}× ${r.label}`);
    }
  });
  if (matched.length === 0) {
    return { calories: 350, protein: 20, carbs: 40, fat: 12, note: 'Generic balanced meal fallback — adjust before saving.' };
  }
  return {
    calories: Math.round(cals),
    protein: Math.round(pro),
    carbs: Math.round(carbs),
    fat: Math.round(fat),
    note: `Matched: ${matched.join(', ')}`
  };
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
        bestReps = s.reps;
      }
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
  const lastW = state.history[0];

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

  if (q.includes('protein') || q.includes('calorie') || q.includes('macro') || q.includes('meal') || q.includes('eat')) {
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
      return `• ${ex?.name} → ${topSwap ? `${topSwap.name} (${topSwap.match}% match)` : 'No swap found'}`;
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

  if (q.includes('weight') || q.includes('overload') || q.includes('progress') || q.includes('pr') || q.includes('ready')) {
    const hint = lastW
      ? `Your latest session (${lastW.dayName}) logged ${lastW.totalSets} sets at ${formatWeight(lastW.volumeKg, state.profile.unit)} total volume.`
      : `Log your first session to unlock personalized progression targets.`;
    return {
      title: 'Progressive Overload Rule',
      body:
        `${hint}\n\n` +
        `Double-progression cue:\n` +
        `1. Hit the top of your rep range on every set with RIR 1–2.\n` +
        `2. Add +${state.profile.unit === 'lb' ? '5 lb' : '2.5 kg'} next session on compounds (+1–2 reps on isolations).\n` +
        `3. Drop back only if reps fall 2+ below the target floor.`
    };
  }

  return {
    title: 'REP OS Coach Snapshot',
    body:
      `Active split: ${state.split.name} (${state.split.days.length} days/wk) · Streak: ${workoutStreak(state.history)} days · Level ${Math.floor(state.xp / 250) + 1}.\n` +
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
    prism: {...DEFAULT_PRISM}, hydration: {}, bodyLogs: [], calendarPlan: {}, recoveryLogs:{}, coachSettings:{...DEFAULT_COACH},
    history: [], meals: [],
    chat: [{id:'welcome',role:'ai',title:'Your local coach',body:'Ask about training, exercise substitutions or nutrition. Coaching uses local rules and your logged information.'}]

  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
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
    return {...getDefaultState(),storageReadError:true};
  }
}

// ============================================================================
// REUSABLE UI COMPONENTS
// ============================================================================

function BottomSheet({ open, title, subtitle, onClose, children }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="glass-panel-strong rc-sheet animate-sheet w-full max-w-[460px] max-h-[86dvh] overflow-y-auto no-scrollbar rounded-[28px] p-5 pb-7" role="dialog" aria-modal="true" aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" />
        <div className="flex items-start justify-between gap-3 mb-4">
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
        {children}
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
  const [step, setStep] = useState(saved?.step || 0);
  const [error, setError] = useState('');

  const [draft, setDraft] = useState(() => ({
    name: saved?.draft?.name ?? (initialProfile.name === 'Athlete' ? '' : initialProfile.name || ''),
    age: saved?.draft?.age ?? initialProfile.age ?? '',
    gender: saved?.draft?.gender ?? initialProfile.gender ?? '',
    heightCm: saved?.draft?.heightCm ?? (initialProfile.name==='Athlete'?'':initialProfile.heightCm??''),
    bodyWeightKg: saved?.draft?.bodyWeightKg ?? (initialProfile.name==='Athlete'?'':initialProfile.bodyWeightKg??''),
    targetBodyWeightKg: saved?.draft?.targetBodyWeightKg ?? initialProfile.targetBodyWeightKg ?? '',
    goal: saved?.draft?.goal || 'Aesthetic physique',
    experienceLevel: saved?.draft?.experienceLevel || 'Beginner',
    trainingDaysPerWeek: saved?.draft?.trainingDaysPerWeek || '4',
    trainingLocation: saved?.draft?.trainingLocation || 'Gym',
    priority: saved?.draft?.priority || 'Balanced', diet: saved?.draft?.diet || 'No preference', budget: saved?.draft?.budget || '', sleepHours: saved?.draft?.sleepHours || '', preferredSplit: saved?.draft?.preferredSplit || 'Auto', sessionMinutes: saved?.draft?.sessionMinutes || '60', designLanguage:saved?.draft?.designLanguage||'glass'
  }));

  const [equipment, setEquipment] = useState(
    saved?.equipment?.length ? saved.equipment : initialEquipment?.length ? initialEquipment : ['Dumbbells']
  );

  const update = (key, value) =>
    setDraft(prev => ({ ...prev, [key]: value }));

  const toggleEquipment = (item) => {
    setEquipment(prev =>
      prev.includes(item)
        ? prev.filter(x => x !== item)
        : [...prev, item]
    );
  };

  const next = () => {
    setError('');

    if (step === 0 && (!draft.name.trim() || !Number.isInteger(Number(draft.age)) || Number(draft.age) < 13 || Number(draft.age)>120)) {
      setError('Enter your name and a valid age (13 or above).');
      return;
    }

    if (step === 1 && (
      ![draft.heightCm,draft.bodyWeightKg,draft.targetBodyWeightKg].every(v=>String(v).trim()!==''&&Number.isFinite(Number(v))&&Number(v)>0) || Number(draft.heightCm)>260 || Number(draft.bodyWeightKg)>500 || Number(draft.targetBodyWeightKg)>500
    )) {
      setError('Please enter your height and both weight values.');
      return;
    }

    if (step === 3 && !EXERCISE_DB.some(ex=>exerciseAvailable(ex,equipment))) {
      setError('Select at least one equipment option.');
      return;
    }

    if (step < 4) {
      onStep({step:step+1,draft,equipment});
      setStep(s => s + 1);
      return;
    }

    if(step===4&&((draft.budget!==''&&(!Number.isFinite(Number(draft.budget))||Number(draft.budget)<0))||(draft.sleepHours!==''&&(!Number.isFinite(Number(draft.sleepHours))||Number(draft.sleepHours)<0||Number(draft.sleepHours)>24)))){setError('Check your optional budget and sleep values.');return;}
    onComplete({
      profile: {
        ...draft,
        age: Number(draft.age),
        heightCm: Number(draft.heightCm),
        bodyWeightKg: Number(draft.bodyWeightKg),
        targetBodyWeightKg: Number(draft.targetBodyWeightKg),
        trainingDaysPerWeek: Number(draft.trainingDaysPerWeek)
      },
      equipment
    });
  };

  const fieldClass =
    'w-full h-12 rounded-xl px-3 text-sm bg-white/5 border border-white/10 outline-none focus:border-white/40';

  const labelClass = 'block text-xs text-white/60 mb-2';

  return (
    <div className="rc-onboard min-h-[100dvh] w-full flex items-center justify-center bg-[#08090b] text-white px-4 py-8">
      <div className="w-full max-w-[460px] space-y-6">

        <div className="flex items-center gap-2">
          <div className="rc-onboard-logo"><ChromeMark/></div>
          <div>
            <p className="text-sm font-bold tracking-widest">REP CULTURE</p>
            <p className="text-[10px] text-white/40">ATHLETE ONBOARDING</p>
          </div>
        </div>

        <div className="rc-onboard-step"><span>ATHLETE SETUP</span><strong>0{step+1} / 05</strong></div><div className="flex gap-2">
          {[0, 1, 2, 3, 4].map(n => (
            <div
              key={n}
              className={`h-1.5 flex-1 rounded-full ${
                n <= step ? 'bg-white' : 'bg-white/15'
              }`}
            />
          ))}
        </div>

        <div key={step} className="rc-onboard-card glass-panel rounded-[28px] p-5 space-y-5">

          {step === 0 && (
            <>
              <div>
                <p className="text-xs text-white/40">01 / IDENTITY</p>
                <h1 className="text-2xl font-bold mt-2">Meet your athlete.</h1>
                <p className="text-sm text-white/50 mt-1">
                  Let's start with the basics.
                </p>
              </div>

              <label className={labelClass}>
                YOUR NAME
                <input className={fieldClass} value={draft.name}
                  onChange={e => update('name', e.target.value)}
                  placeholder="Enter your name" />
              </label>

              <label className={labelClass}>
                AGE
                <input className={fieldClass} type="number" min="13"
                  value={draft.age}
                  onChange={e => update('age', e.target.value)}
                  placeholder="Your age" />
              </label>

              <label className={labelClass}>
                GENDER (OPTIONAL)
                <select className={fieldClass} value={draft.gender}
                  onChange={e => update('gender', e.target.value)}>
                  <option value="">Prefer not to say</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </label>
            </>
          )}

          {step === 1 && (
            <>
              <div>
                <p className="text-xs text-white/40">02 / BODY METRICS</p>
                <h1 className="text-2xl font-bold mt-2">Know your baseline.</h1>
                <p className="text-sm text-white/50 mt-1">
                  These values help track your progress.
                </p>
              </div>

              {[
                ['heightCm', 'HEIGHT (CM)', '170'],
                ['bodyWeightKg', 'CURRENT WEIGHT (KG)', '55'],
                ['targetBodyWeightKg', 'TARGET WEIGHT (KG)', '60']
              ].map(([key, title, placeholder]) => (
                <label className={labelClass} key={key}>
                  {title}
                  <input className={fieldClass} type="number" min="1"
                    value={draft[key]}
                    onChange={e => update(key, e.target.value)}
                    placeholder={placeholder} />
                </label>
              ))}
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <p className="text-xs text-white/40">03 / YOUR GOALS</p>
                <h1 className="text-2xl font-bold mt-2">Build your direction.</h1>
              </div>

              <label className={labelClass}>
                PRIMARY GOAL
                <select className={fieldClass} value={draft.goal}
                  onChange={e => update('goal', e.target.value)}>
                  {[
                    'Muscle gain',
                    'Fat loss',
                    'Strength',
                    'Aesthetic physique',
                    'Athletic performance',
                    'General fitness'
                  ].map(x => <option key={x}>{x}</option>)}
                </select>
              </label>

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

          {step === 3 && (
            <>
              <div>
                <p className="text-xs text-white/40">04 / EQUIPMENT</p>
                <h1 className="text-2xl font-bold mt-2">Your training setup.</h1>
                <p className="text-sm text-white/50 mt-1">
                  Select everything you can access.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_LIST.map(item => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleEquipment(item)}
                    className={`rounded-xl px-3 py-3 text-xs border ${
                      equipment.includes(item)
                        ? 'bg-white text-black border-white'
                        : 'bg-white/5 text-white border-white/10'
                    }`}
                  >
                    {equipment.includes(item) ? '✓ ' : '+ '}
                    {item}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 4 && <div className="space-y-4"><p className="prism-kicker">05 / YOUR LIFESTYLE</p><h1 className="text-2xl font-bold">Make it yours.</h1>{[['priority','Priority muscle',['Balanced','Chest','Back','Shoulders','Arms','Legs']],['preferredSplit','Preferred split',['Auto','Push / Pull / Legs','Upper / Lower','Arnold-style','Full Body']],['sessionMinutes','Minutes per session',['30','45','60','75']],['diet','Diet',['No preference','Vegetarian','Vegan','Eggetarian','Non-vegetarian']],['designLanguage','Visual language',['glass','flat','neumo','skeuo','minimal','brutal','drawn']]].map(([k,label,opts])=><label className={labelClass} key={k}>{label}<select className={fieldClass} value={draft[k]} onChange={e=>update(k,e.target.value)}>{opts.map(o=><option key={o}>{o}</option>)}</select></label>)}{[['budget','Daily food budget (₹, optional)'],['sleepHours','Typical sleep hours (optional)']].map(([k,l])=><label key={k} className={labelClass}>{l}<input className={fieldClass} type="number" min="0" value={draft[k]} onChange={e=>update(k,e.target.value)}/></label>)}</div>}
          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}

          <button
            onClick={next}
            className="btn-accent w-full h-12 rounded-xl font-semibold text-sm"
          >
            {step === 4 ? 'Complete Setup' : 'Continue'}
            <ArrowRight className="inline w-4 h-4 ml-2" />
          </button>

          {step > 0 && (
            <button
              onClick={() => {
                setError('');
                onStep({step:step-1,draft,equipment});
                setStep(s => s - 1);
              }}
              className="w-full text-xs text-white/50 py-2"
            >
              Go Back
            </button>
          )}
        </div>

        <p className="text-center text-[10px] text-white/35">
          YOUR BODY. YOUR DISCIPLINE. YOUR CULTURE.
        </p>
      </div>
    </div>
  );
}
function ProgressBar({ value, max, tone = 'accent' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  let barColor = 'var(--accent)';
  if (tone === 'warn') barColor = '#f59e0b';
  if (tone === 'danger') barColor = '#ef4444';
  if (tone === 'ok') barColor = '#22c55e';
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
  const [state, setState] = useState(() => loadState());
  const [tab, setTab] = useState('home');
  const [permissionState,setPermissionState]=useState(null),[permissionError,setPermissionError]=useState(''),[permissionBusy,setPermissionBusy]=useState(false);
  const refreshPermissions=async()=>{if(!Capacitor.isNativePlatform())return;try{setPermissionState(await RepSpeech.permissionStatus())}catch(e){setPermissionError('Native permission bridge unavailable. Verify the installed build.')}};
  useEffect(()=>{refreshPermissions();const fn=()=>{if(!document.hidden)refreshPermissions()};document.addEventListener('visibilitychange',fn);return()=>document.removeEventListener('visibilitychange',fn)},[]);
  const grantPermission=async(kind)=>{if(permissionBusy)return;setPermissionBusy(true);setPermissionError('');try{if(!Capacitor.isNativePlatform())throw Error('Browser permission is requested when you start the camera or voice feature.');await (kind==='camera'?RepSpeech.cameraPermission():RepSpeech.microphonePermission());}catch(e){setPermissionError(e.message||'Permission request failed. Check Android app settings.')}finally{await refreshPermissions();setPermissionBusy(false)}};
  const [menuOpen,setMenuOpen]=useState(false),[splash,setSplash]=useState(true),[studioOpen,setStudioOpen]=useState(false),[calendarOpen,setCalendarOpen]=useState(false),[splitEditorOpen,setSplitEditorOpen]=useState(false);
  useEffect(()=>{const t=setTimeout(()=>setSplash(false),1350);return()=>clearTimeout(t)},[]);
  useEffect(()=>applyPrism({...DEFAULT_PRISM,...state.prism}),[state.prism]);
  useEffect(()=>{const close=e=>{if(e.key==='Escape'){setMenuOpen(false);setStudioOpen(false);setCalendarOpen(false);setSplitEditorOpen(false)}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[]);
  const [aiSubTab, setAiSubTab] = useState('coach');
  const [recommendDays, setRecommendDays] = useState(String(state.profile.trainingDaysPerWeek||4));
  const [recommendGoal, setRecommendGoal] = useState(state.profile.goal||'Muscle gain');
  const [recommendPriority, setRecommendPriority] = useState(state.profile.priority||'Balanced');
  const [recommendExperience, setRecommendExperience] = useState(state.profile.experienceLevel||'Intermediate');
  const [recommendFlexibility, setRecommendFlexibility] = useState('Flexible');
  const [recommendSessionLength, setRecommendSessionLength] = useState(String(state.profile.sessionMinutes||60));
  const [recommendPreferredSplit, setRecommendPreferredSplit] = useState(state.profile.preferredSplit||'Auto');
  const [recommendation, setRecommendation] = useState(null);
  const [toast, setToast] = useState('');

  // Workout runtime state
  const recovered=useRef(validateDraft(state.activeSessionDraft,EXERCISE_MAP)&&state.activeSessionDraft.unit===state.profile.unit?state.activeSessionDraft:null).current;
  const [sessionActive, setSessionActive] = useState(!!recovered);
  const [sessionStartMs, setSessionStartMs] = useState(recovered?.startMs||null);
  const [elapsedSec, setElapsedSec] = useState(recovered?Math.max(0,Math.floor((Date.now()-recovered.startMs)/1000)):0);
  const [timeCrunchMode, setTimeCrunchMode] = useState(recovered?.mode||'full');
  const [sessionRows, setSessionRows] = useState(recovered?.rows||[]);
  const [storageError,setStorageError]=useState(false);
  const finishing=useRef(false);
  // Absolute deadline survives a suspended WebView. A native alarm is separate.
  const [restDeadline,setRestDeadline]=useState(recovered?.restDeadline||0);
  const [restRemaining,setRestRemaining]=useState(recovered?.restDeadline?remainingSeconds(recovered.restDeadline):recovered?.restPaused||0);
  const [restTotal,setRestTotal]=useState(recovered?.restTotal||90);
  const restRunning=restDeadline>0;
  const [nativeAlerts,setNativeAlerts]=useState(state.nativeAlerts===true),[nativeAlertError,setNativeAlertError]=useState('');
  const nativeHaptic=()=>{if(state.haptics!==false&&Capacitor.isNativePlatform())RepSpeech.haptic().catch(()=>{})};
  useEffect(()=>{if(!Capacitor.isNativePlatform())return;let mounted=true;const task=nativeAlerts&&restDeadline>Date.now()?RepSpeech.scheduleRest({deadline:restDeadline}):RepSpeech.cancelRest();task.catch(e=>{if(mounted)setNativeAlertError(e.message||'Background alert unavailable.')});return()=>{mounted=false}},[restDeadline,nativeAlerts]);
  const enableNativeAlerts=async()=>{try{setNativeAlertError('');if(!Capacitor.isNativePlatform())throw Error('Android app required.');await RepSpeech.notificationPermission();setState(p=>({...p,nativeAlerts:true}));setNativeAlerts(true)}catch(e){setNativeAlertError(e.message||'Notifications unavailable.')}};
  const stopRest=()=>{setRestDeadline(0);setRestRemaining(0)};
  const adjustRest=n=>{const sec=Math.min(1800,Math.max(5,(restRunning?remainingSeconds(restDeadline):restRemaining)+n));setRestRemaining(sec);if(restRunning)setRestDeadline(Date.now()+sec*1000)};
  const toggleRest=()=>{if(restRunning){setRestRemaining(remainingSeconds(restDeadline));setRestDeadline(0)}else if(restRemaining>0)setRestDeadline(Date.now()+restRemaining*1000)};
  const snapshot=()=>({...state,chat:state.coachSettings?.memory===false?[]:state.chat,activeSessionDraft:sessionActive?{startMs:sessionStartMs,unit:state.profile.unit,mode:timeCrunchMode,rows:sessionRows,restDeadline,restPaused:restRunning?0:restRemaining,restTotal}:null});


  // Modals / drawers
  const [showCrunchModal, setShowCrunchModal] = useState(false);
  const [swapTargetRowId, setSwapTargetRowId] = useState(null);
  const [showPlateModal, setShowPlateModal] = useState(false);
  const [plateWeightInput, setPlateWeightInput] = useState('60');
  const [showAddExerciseModal, setShowAddExerciseModal] = useState(false);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [showMealModal, setShowMealModal] = useState(false);
  const [mealText, setMealText] = useState('');
  const [mealPhotoName, setMealPhotoName] = useState('');
  const [mealPhotoUrl, setMealPhotoUrl] = useState('');
  const [mealDraft, setMealDraft] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '', note: '' });
  const [finishSummary, setFinishSummary] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  // AI chat input
  const [chatInput, setChatInput] = useState('');
  const [voiceBusy,setVoiceBusy]=useState(false),[voiceLanguage,setVoiceLanguage]=useState(state.coachSettings?.language||'en-IN'),[voiceReply,setVoiceReply]=useState(state.coachSettings?.spoken??false),[voiceAuto,setVoiceAuto]=useState(false),[pendingVoiceMeal,setPendingVoiceMeal]=useState(null);
  const [liveEnabled,setLiveEnabled]=useState(false);const liveRef=useRef(false),liveTimer=useRef(null),listenRef=useRef(null);
  const voiceLock=useRef(false),lastVoiceRow=useRef(null),lastVoiceUndo=useRef(null),latestSend=useRef(null),lastAction=useRef(null),voiceRecognition=useRef(null);
  const speakReply=async text=>{if(!voiceReply||liveRef.current)return;try{if(Capacitor.isNativePlatform())await RepSpeech.speak({text,language:voiceLanguage});else if(window.speechSynthesis){const u=new SpeechSynthesisUtterance(text);u.lang=voiceLanguage;window.speechSynthesis.speak(u)}}catch{/* speech output optional */}};
  const listenVoice=async()=>{if(voiceLock.current||aiLock.current)return;voiceLock.current=true;setVoiceBusy(true);setAiError('');try{
    let text;
    if(Capacitor.isNativePlatform()){const r=await RepSpeech.listen({language:voiceLanguage,offline:!navigator.onLine});text=r.text}
    else {const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Speech)throw Error('Speech recognition is not supported here. Use the Android app or type your command.');if(!navigator.onLine)throw Error('Offline speech is available only on supported Android devices.');text=await new Promise((resolve,reject)=>{const r=new Speech();voiceRecognition.current=r;r.lang=voiceLanguage;r.interimResults=false;r.maxAlternatives=1;r.onresult=e=>resolve(e.results[0][0].transcript);r.onerror=e=>reject(Error('Voice recognition: '+e.error));r.onend=()=>reject(Error('No speech detected.'));r.start()})}
    if(!text?.trim())throw Error('No speech detected.');setChatInput(text);if(voiceAuto||liveRef.current){voiceLock.current=false;await latestSend.current?.(text)} // Opt-in hands-free mode; meal estimates still require confirmation.
  }catch(e){setAiError(e.message||'Microphone unavailable.');liveRef.current=false;setLiveEnabled(false)}finally{voiceRecognition.current=null;voiceLock.current=false;setVoiceBusy(false);if(liveRef.current&&!document.hidden){clearTimeout(liveTimer.current);liveTimer.current=setTimeout(()=>{if(liveRef.current&&!document.hidden)listenRef.current?.()},1200)}}};
  listenRef.current=listenVoice;
  const stopVoice=async()=>{liveRef.current=false;setLiveEnabled(false);clearTimeout(liveTimer.current);try{if(Capacitor.isNativePlatform())await RepSpeech.stop();else{voiceRecognition.current?.abort();window.speechSynthesis?.cancel()}}catch{}};
  const startLive=()=>{if(voiceLock.current||aiLock.current||document.hidden)return;liveRef.current=true;setLiveEnabled(true);listenRef.current?.()};
  useEffect(()=>{const pause=()=>{if(document.hidden&&liveRef.current)stopVoice()};document.addEventListener('visibilitychange',pause);return()=>{document.removeEventListener('visibilitychange',pause);clearTimeout(liveTimer.current);if(liveRef.current){liveRef.current=false;if(Capacitor.isNativePlatform())RepSpeech.stop().catch(()=>{})}}},[]);
  const saveCoachState=next=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify({...snapshot(),...next,chat:next.coachSettings?.memory===false?[]:next.chat??snapshot().chat}));setState(p=>({...p,...next}));setStorageError(false)}catch{setStorageError(true);throw Error('Local storage failed. Changes were not saved.')}};

  const [network,setNetwork]=useState(navigator.onLine),[aiMode,setAiMode]=useState(state.cloudAI===false?'local':'auto'),[aiConfig]=useState({url:import.meta.env.VITE_REP_AI_URL||''}),[shareContext,setShareContext]=useState(false),[connected,setConnected]=useState(false),[aiBusy,setAiBusy]=useState(false),[aiError,setAiError]=useState(''),[photoData,setPhotoData]=useState(''),[photoBusy,setPhotoBusy]=useState(false),[photoResult,setPhotoResult]=useState(null),[photoError,setPhotoError]=useState('');
  const aiLock=useRef(false),photoLock=useRef(false),mealSaveLock=useRef(false),cameraInputRef=useRef(null);
  useEffect(()=>{const sync=()=>{setNetwork(navigator.onLine);};window.addEventListener('online',sync);window.addEventListener('offline',sync);return()=>{window.removeEventListener('online',sync);window.removeEventListener('offline',sync)}},[]);
  
  const [researchMode,setResearchMode]=useState(false);
  const cloudConsent=()=>{if(state.cloudConsent===true)return true;if(!confirm('Allow REP AI to send your questions to its online AI service? Workout logging remains on your device. You can disable cloud AI in privacy settings.'))return false;setState(p=>({...p,cloudConsent:true}));return true};
  const cloudAvailable=network&&!!aiConfig.url&&aiMode!=='local';
  useEffect(()=>{if(!network||aiMode==='local')setConnected(false)},[network,aiMode]);

  const chatEndRef = useRef(null);
  const fileImportRef = useRef(null);
  const photoInputRef = useRef(null);
  const shareCanvasRef = useRef(null);

  // Progress selections
  const [selectedExId, setSelectedExId] = useState('incline_db_press');
  const [expandedHistoryId, setExpandedHistoryId] = useState(null);

  // Profile edit state
  const [profileForm, setProfileForm] = useState(state.profile);
  useEffect(()=>{setRecommendDays(String(state.profile.trainingDaysPerWeek||4));setRecommendGoal(state.profile.goal||'Muscle gain');setRecommendPriority(state.profile.priority||'Balanced');setRecommendExperience(state.profile.experienceLevel||'Intermediate');setRecommendSessionLength(String(state.profile.sessionMinutes||60));setRecommendPreferredSplit(state.profile.preferredSplit||'Auto');setRecommendation(null)},[state.profile,state.equipment]);

  // Sync theme attributes to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme || 'obsidian');
    document.documentElement.setAttribute('data-blur', state.blurLevel || 'standard');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'ivory' ? '#f0ede6' : state.theme === 'graphite' ? '#111318' : '#070709');
    }
  }, [state.theme, state.blurLevel]);

  // Persist offline state
  useEffect(() => {
    if(state.storageReadError)return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot()));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [state,sessionActive,sessionStartMs,sessionRows,timeCrunchMode,restDeadline,restRunning?0:restRemaining,restTotal]);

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

  // Session stopwatch
  useEffect(() => {
    if (!sessionActive || !sessionStartMs) return;
    const t = setInterval(() => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - sessionStartMs) / 1000)));
    }, 1000);
    return () => clearInterval(t);
  }, [sessionActive, sessionStartMs]);

  // Rest timer countdown using real elapsed time, not interval counts.
  useEffect(()=>{
    if(!restDeadline)return;
    const tick=()=>{let n=remainingSeconds(restDeadline);setRestRemaining(n);if(n===0){setRestDeadline(0);playTimerChime()}};
    tick();const t=setInterval(tick,250);document.addEventListener('visibilitychange',tick);
    return()=>{clearInterval(t);document.removeEventListener('visibilitychange',tick)};
  },[restDeadline]);
  const [localDay,setLocalDay]=useState(todayISO);
  useEffect(()=>{if(Capacitor.isNativePlatform()){const enabled=state.widgetTraining===true;RepSpeech.updateWidget({enabled,status:enabled?(sessionActive?'Workout in progress':('Next: '+(activeDay?.name||'Open REP CULTURE'))):''}).catch(()=>{})}},[state.widgetTraining,sessionActive,activeDay?.name]);
  useEffect(()=>{const sync=()=>setLocalDay(todayISO());const t=setInterval(sync,30000);document.addEventListener('visibilitychange',sync);return()=>{clearInterval(t);document.removeEventListener('visibilitychange',sync)}},[]);
  // Scroll chat to end
  useEffect(() => {
    if (tab === 'ai' && aiSubTab === 'coach') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state.chat.length, tab, aiSubTab]);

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

  const currentStreak=workoutStreak(state.history,new Date(localDay+'T12:00:00'));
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
      setElapsedSec(0);
      if (sessionRows.length === 0) {
        setSessionRows(buildRowsForDay(activeDay, timeCrunchMode));
      }
      nativeHaptic();showToast(`${activeDay.name} started`);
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
    if(!s.done&&!validSet(s,unweightedExercise(ex))){showToast('Enter a valid weight and whole number of reps before completing the set');return;}
    setSessionRows(rows=>rows.map(r=>r.rowId===rowId?{...r,sets:r.sets.map(x=>x.id===setId?{...x,done:!x.done}:x)}:r));
    if(!s.done){
      nativeHaptic();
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
    if(sessionRows.find(r=>r.rowId===rowId)?.sets.some(s=>s.done)){showToast('Completed sets are protected. Add a different exercise instead.');return;}
    const prev = getLastExerciseLog(state.history, newExerciseId);
    const prevDone = prev ? prev.sets.filter((s) => s.done) : [];
    setSessionRows((rows) =>
      rows.map((r) => {
        if (r.rowId !== rowId) return r;
        return {
          ...r,
          exerciseId: newExerciseId,
          repRange: meta.repRange,
          restSec: meta.restSec,
          sets: r.sets.map((s, idx) => {
            const ps = prevDone[idx] || prevDone[prevDone.length - 1];
            return {
              ...s,
              weightDisplay:ps?String(kgToDisplay(ps.weightKg,state.profile.unit)):unweightedExercise(meta)?'0':'',
              reps:ps?String(ps.reps):'10',
              prevLabel: ps ? `${kgToDisplay(ps.weightKg, state.profile.unit)}×${ps.reps}` : '—',
              done: false
            };
          })
        };
      })
    );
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
      const bestPrior = getExercisePR(state.history, row.exerciseId).best1RM;
      let hitPr = false;
      const mapped = doneSets.map((s) => {
        const wKg = displayToKg(s.weightDisplay, state.profile.unit);
        const r = Math.max(1, parseInt(s.reps, 10) || 1);
        volumeKg += wKg * r;
        totalSets += 1;
        if (bestPrior > 0 && epley1RM(wKg, r) > bestPrior + 0.5) hitPr = true;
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
    const finished={history:[entry,...state.history],xp:state.xp+xpEarned,streak:workoutStreak([entry,...state.history]),activeSessionDraft:null,activeDayIndex:nextDayIdx};
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify({...snapshot(),...finished}));setStorageError(false)}catch{finishing.current=false;setStorageError(true);showToast('Workout could not be saved. Retry before leaving.');return false;}
    setState(prev=>({...prev,...finished}));nativeHaptic();

    setSessionActive(false);
    setSessionStartMs(null);
    setElapsedSec(0);
    stopRest();
    setTimeCrunchMode('full');
    setFinishSummary({ ...entry, xpEarned });
    return true;
  };

  // REP Action: write the same state used by the workout, nutrition and progress screens.
  const executeRepAction=(cmd)=>{
    const day=todayISO();
    const commit=(next,patch={})=>{const saved={...snapshot(),...next};if('draft' in patch)saved.activeSessionDraft=patch.draft;
      try{localStorage.setItem(STORAGE_KEY,JSON.stringify(saved));setStorageError(false)}catch{setStorageError(true);throw Error('Could not save data. No entry was committed.')}
      if(next)setState(p=>({...p,...next}));
      if(patch.rows)setSessionRows(patch.rows);
      if('deadline' in patch){setRestDeadline(patch.deadline);setRestRemaining(patch.seconds||0);if(patch.seconds)setRestTotal(patch.seconds)}
    };
    if(cmd.type==='navigate'){const d=cmd.destination;if(d==='calendar')setCalendarOpen(true);else if(d==='camera')setShowMealModal(true);else setTab(d==='history'?'progress':d==='nutrition'?'home':d);return 'Opened '+d+'.'}
    if(cmd.type==='recovery')return recoverySnapshot(state,day).guidance;
    if(cmd.type==='progress'){const t=digitalTwin(state,day,selectedExId);return t.strength.message+(Number(state.profile.age)>=18?' '+t.weight.message:'');}
    if(cmd.type==='soreness'||cmd.type==='energy'){if(!validNumber(cmd.value,cmd.type==='soreness'?0:1,cmd.type==='soreness'?4:5,true))return 'Enter soreness 0–4 or energy 1–5.';commit({recoveryLogs:{...state.recoveryLogs,[day]:{...state.recoveryLogs?.[day],[cmd.type]:cmd.value}}});return 'Saved '+cmd.type+' check-in.'}
    if(cmd.type==='today')return activeDay?.name+': '+(activeDay?.items||[]).map(i=>EXERCISE_MAP[i.exerciseId]?.name).filter(Boolean).join(', ');
    if(cmd.type==='nutrition')return localInsights(state,day).join(' ');
    if(cmd.type==='start'){if(!activeDay?.items?.length)return 'No compatible exercises. Update your equipment first.';if(sessionActive)return 'Your workout is already active.';const rows=sessionRows.length?sessionRows:buildRowsForDay(activeDay,timeCrunchMode),start=Date.now();commit({}, {draft:{startMs:start,unit:state.profile.unit,mode:timeCrunchMode,rows,restDeadline:0,restPaused:0,restTotal},rows});finishing.current=false;setSessionStartMs(start);setElapsedSec(0);setSessionActive(true);return activeDay.name+' started.'}
    if(cmd.type==='finish'){if(!sessionActive)return 'No active workout.';if(!sessionRows.some(r=>r.sets.some(x=>x.done)))return 'Complete at least one set first.';return handleFinishWorkout()?'Workout completed and saved to your history.':'Workout was not saved. Check completed sets or storage and retry.'}
    if(cmd.type==='timer'||cmd.type==='stopTimer'){const seconds=cmd.type==='stopTimer'?0:cmd.seconds;if(!validNumber(seconds,cmd.type==='stopTimer'?0:5,1800,true))return 'Choose a rest timer from 5 seconds to 30 minutes.';const deadline=seconds?Date.now()+seconds*1000:0;const draft=sessionActive?{...snapshot().activeSessionDraft,restDeadline:deadline,restPaused:0,restTotal:seconds||restTotal}:null;commit({}, {draft,deadline,seconds});return seconds?'Rest timer started for '+seconds+' seconds.':'Rest timer stopped.'}
    if(cmd.type==='weight'||cmd.type==='measurement'){const weight=cmd.type==='weight';const value=weight?cmd.kg:cmd.cm;if(!validNumber(value,weight?15:5,weight?500:300))return 'That measurement is outside the supported range. Check your units.';const log={id:uid(),date:day,[weight?'weight':cmd.field]:Math.round(value*100)/100};commit({bodyLogs:[log,...(state.bodyLogs||[])],...(weight?{profile:{...state.profile,bodyWeightKg:log.weight}}:{})});return 'Saved '+(weight?'body weight: '+log.weight+' kg':cmd.field+': '+log[cmd.field]+' cm')+'.'}
    if(cmd.type==='water'){if(!validNumber(cmd.ml,1,3000))return 'Enter the water amount between 1 and 3000 ml.';const total=(Number(state.hydration?.[day])||0)+cmd.ml;commit({hydration:{...state.hydration,[day]:total}});return 'Logged '+cmd.ml+' ml water. Today: '+total+' ml.'}
    if(cmd.type==='sleep'){if(!validNumber(cmd.hours,0,24))return 'Enter sleep hours from 0 to 24.';commit({recoveryLogs:{...state.recoveryLogs,[day]:{...state.recoveryLogs?.[day],sleepHours:cmd.hours}},profile:{...state.profile,sleepHours:cmd.hours}});return 'Logged '+cmd.hours+' hours of sleep for today.'}
    if(cmd.type==='confirmMeal'){if(!pendingVoiceMeal)return 'There is no pending meal estimate.';const m=pendingVoiceMeal;const now=new Date();commit({meals:[{...m,id:uid(),date:day,time:now.toTimeString().slice(0,5),source:'voice-estimate-reviewed'},...state.meals],xp:state.xp+15});setPendingVoiceMeal(null);return 'Meal saved: '+m.name+', estimated '+m.calories+' calories and '+m.protein+' grams protein.'}
    if(cmd.type==='cancelMeal'){setPendingVoiceMeal(null);return 'Meal estimate discarded.'}
    if(cmd.type==='meal'){setPendingVoiceMeal(null);const estimate=estimateVoiceMeal(cmd.description);if(estimate){setPendingVoiceMeal(estimate);return 'Estimated '+estimate.calories+' calories, '+estimate.protein+' g protein, '+estimate.carbs+' g carbs and '+estimate.fat+' g fat. '+estimate.note+' Say confirm meal or cancel meal.'}setMealText(cmd.description);setMealDraft({name:cmd.description,calories:'',protein:'',carbs:'',fat:'',note:'Review portions and nutrition before saving.'});setPhotoResult(null);setPhotoData('');setMealPhotoUrl('');setMealPhotoName('');setShowMealModal(true);return 'Opened your meal for review. Estimate or enter its nutrition, then save.'}
    if(cmd.type==='undo'){const last=lastVoiceUndo.current;if(!sessionActive||!last)return 'No voice-logged set to undo in this session.';const row=sessionRows.find(r=>r.rowId===last.rowId);if(!row||last.sets.some(x=>!row.sets.some(y=>y.id===x.id&&y.done&&y.weightDisplay===x.after.weightDisplay&&y.reps===x.after.reps)))return 'The set has changed. Edit it in Workout instead.';const rows=sessionRows.map(r=>r.rowId!==row.rowId?r:{...r,sets:r.sets.map(x=>last.sets.find(y=>y.id===x.id)?.before||x)});commit({}, {rows,draft:{...snapshot().activeSessionDraft,rows}});lastVoiceUndo.current=null;return 'Undid the last voice-logged set entry.'}
    if(cmd.type==='set'){
      if(!sessionActive)return 'Start your workout first, then tell me the exercise, weight and reps.';
      if(!validNumber(cmd.reps,1,300,true)||!validNumber(cmd.count,1,20,true))return 'Tell me a valid whole number of reps and sets.';
      const row=resolveRow(sessionRows,cmd.exercise,EXERCISE_MAP,lastVoiceRow.current);
      if(!row)return 'Which exercise? Use the full name from your active workout.';
      const targets=row.sets.filter(x=>!x.done).slice(0,cmd.count);if(targets.length!==cmd.count)return 'Not enough open sets. Add sets in Workout first.';
      const ex=EXERCISE_MAP[row.exerciseId];const prior=row.sets.filter(x=>x.done).at(-1);
      const kg=cmd.kg===null?(cmd.same&&prior?displayToKg(prior.weightDisplay,state.profile.unit):unweightedExercise(ex)?0:null):cmd.kg;
      if(!validNumber(kg,0,1000))return 'Tell me the weight in kg or lb, or say same weight after a completed set.';
      const weightDisplay=String(kgToDisplay(kg,state.profile.unit));const updated=targets.map(x=>({...x,weightDisplay,reps:String(cmd.reps),done:true}));
      if(updated.some(x=>!validSet(x,unweightedExercise(ex))))return 'Invalid set. Check load and repetitions.';
      const rows=sessionRows.map(r=>r.rowId!==row.rowId?r:{...r,sets:r.sets.map(x=>updated.find(y=>y.id===x.id)||x)});
      const seconds=row.restSec||90,deadline=Date.now()+seconds*1000;commit({}, {rows,draft:{...snapshot().activeSessionDraft,rows,restDeadline:deadline,restPaused:0,restTotal:seconds},deadline,seconds});
      nativeHaptic();lastVoiceRow.current=row.rowId;lastVoiceUndo.current={rowId:row.rowId,sets:targets.map((before,i)=>({id:before.id,before,after:updated[i]}))};
      return 'Logged '+cmd.count+' set(s) of '+ex.name+', '+weightDisplay+' '+state.profile.unit+' × '+cmd.reps+' reps. Rest timer started.';
    }
    return 'This action is not supported yet.';
  };
  const sendCoachPrompt = async (overrideText = null) => {
    const text = (overrideText ?? chatInput).trim();
    if(!text||aiLock.current||voiceLock.current)return;
    if(text.length>3500){setAiError('Keep each message under 3500 characters.');return}
    setAiError('');
    const append=(title,body,mode='local',sources=[])=>{setState(p=>({...p,chat:[...p.chat,{id:uid(),role:'user',body:text,mode},{id:uid(),role:'ai',title,body,mode,sources}]}));setChatInput('');if(voiceReply)speakReply(body)};
    const command=parseCommand(text);
    if(command){if(duplicateAction(lastAction.current,text)){setAiError('Repeated command ignored. Try again if you intended a new entry.');return;}lastAction.current={text:text.toLowerCase(),at:Date.now()};try{append('REP Action',executeRepAction(command))}catch(e){lastAction.current=null;setAiError(e.message||'Action failed. No success was recorded.')}return}
    if(isSafetyQuestion(text)){append('REP Guardian','Stop exercise if you have concerning symptoms. I cannot diagnose injuries. Seek urgent medical help for chest pain, fainting, difficulty breathing or severe symptoms; for persistent pain, consult a qualified clinician.');return;}
    const offlineReply=()=>{if(!localQuestion(text))return {title:'Local mode',body:'I can handle supported logging commands, training volume, exercise swaps, nutrition and recovery offline. This question needs an active online AI connection.'};if(Number(state.profile.age)<18&&/calorie|protein|macro|meal|weight loss|diet/i.test(text))return {title:'Fuel for training',body:'Eat regular balanced meals, stay hydrated and speak with a qualified health professional for personalized nutrition advice.'};if(/recovery|sleep|soreness/i.test(text))return {title:'Recovery',body:recoverySnapshot(state,todayISO()).guidance};return generateCoachReply(text,state)};
    if(!cloudAvailable||!cloudConsent()){if(researchMode){append('REP Research','Live research needs an available online service and permission to send your question.');return}const reply=offlineReply();append('REP Core · '+reply.title,reply.body);return}
    aiLock.current=true;setAiBusy(true);
    try{
      const messages=[...(researchMode||state.coachSettings?.memory===false?[]:conversation(state.chat)),{role:'user',content:text}];
      const data=await requestAI(aiConfig,'chat',{messages,research:researchMode,context:researchMode?{under18:!(Number(state.profile.age)>=18)}:{...(shareContext?contextFor(state):{under18:!(Number(state.profile.age)>=18)}),coachStyle:state.coachSettings?.style||'Professional'}});setConnected(true);
      if(typeof data.answer!=='string'||!data.answer.trim())throw Error('No answer returned.');
      append(researchMode?'REP Research · Online':'REP Neural · Online',data.answer,'online',Array.isArray(data.sources)?data.sources.filter(x=>typeof x.url==='string'&&x.url.startsWith('https://')).slice(0,20):[]);
    }catch(e){setConnected(false);if(researchMode)append('REP Research','Live search is unavailable. No sources were retrieved.');else{const reply=offlineReply();append('REP Core · '+reply.title,reply.body)}setAiError('Online AI unavailable. Local logging remains available.');}
    finally{aiLock.current=false;setAiBusy(false)}
  };

  latestSend.current=sendCoachPrompt;

  // Meal helpers
  const quickAddMealPreset = (preset) => {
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
    showToast(`Logged ${preset.name} (+10 XP)`);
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
    if(photoResult&&!photoResult.isMeal){showToast('No identifiable meal. Enter nutrition manually or choose another photo.');return;}
    if(['calories','protein','carbs','fat'].some(k=>!Number.isFinite(Number(mealDraft[k]))||Number(mealDraft[k])<0||Number(mealDraft[k])>10000)){showToast('Enter valid, non-negative nutrition values');return;}
    const cals = Number(mealDraft.calories)||0;
    const pro = Number(mealDraft.protein)||0;
    if (!mealDraft.name.trim() && cals === 0) {
      showToast('Enter a meal name or calories');
      return;
    }
    mealSaveLock.current=true;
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
          source:photoResult?.isMeal?'ai-photo-estimate-reviewed':'manual-or-text-estimate',
          time: timeStr
        },
        ...prev.meals
      ]
    }));
    setMealText('');
    setMealPhotoName('');
    if(mealPhotoUrl)URL.revokeObjectURL(mealPhotoUrl);
    setMealPhotoUrl('');setPhotoData('');setPhotoResult(null);setPhotoError('');
    setMealDraft({ name: '', calories: '', protein: '', carbs: '', fat: '', note: '' });
    setShowMealModal(false);
    showToast('Meal saved (+15 XP)');setTimeout(()=>{mealSaveLock.current=false},500);
  };

  const loadMealPhoto=async(blob,name)=>{
    if(photoLock.current)return;photoLock.current=true;setPhotoBusy(true);setPhotoError('');
    try{const data=await resizePhoto(blob);if(mealPhotoUrl)URL.revokeObjectURL(mealPhotoUrl);setMealPhotoName(name||'Meal photo');setMealPhotoUrl(data);setPhotoData(data);setPhotoResult(null);setMealDraft({name:'',calories:'',protein:'',carbs:'',fat:'',note:''})}catch(err){setPhotoError(err.message||'Photo could not be opened.')}finally{photoLock.current=false;setPhotoBusy(false)}
  };
  const handleMealPhotoPick=async e=>{const file=e.target.files?.[0];e.target.value='';if(file)await loadMealPhoto(file,file.name)};
  const takeMealPhoto=async()=>{if(photoLock.current)return;if(!Capacitor.isNativePlatform()){cameraInputRef.current?.click();return}try{await RepSpeech.cameraPermission();await refreshPermissions();const p=await NativeCamera.getPhoto({quality:80,width:1280,height:1280,resultType:CameraResultType.DataUrl,source:CameraSource.Camera,saveToGallery:false,correctOrientation:true});if(p.dataUrl){const b=await (await fetch(p.dataUrl)).blob();await loadMealPhoto(b,'Camera photo')}}catch(err){setPhotoError(err?.message||'Camera cancelled or unavailable. You can choose a photo instead.');await refreshPermissions()}};
  const clearPhoto=()=>{setPhotoData('');setMealPhotoUrl('');setMealPhotoName('');setPhotoResult(null);setPhotoError('');setMealDraft({name:'',calories:'',protein:'',carbs:'',fat:'',note:''})};
  const analyzeMealPhoto=async()=>{if(photoLock.current||!photoData)return;if(!cloudAvailable){setPhotoError('Online meal analysis is unavailable. You can enter meal nutrition manually.');return}
    if(!confirm('Send this meal photo and portion notes to the REP AI service for analysis? Nutrition will be estimated, not measured.'))return;
    photoLock.current=true;setPhotoBusy(true);setPhotoError('');setPhotoResult(null);
    try{const result=await requestAI(aiConfig,'meal',{image:photoData,description:mealText.trim().slice(0,600)});setConnected(true);if(!validMeal(result))throw Error('The nutrition response was invalid.');setPhotoResult(result);if(!result.isMeal){setMealDraft({name:'',calories:'',protein:'',carbs:'',fat:'',note:result.note});setPhotoError('No identifiable meal. Try another photo.');return}setMealDraft({name:result.name,calories:String(Math.round(result.calories)),protein:String(Math.round(result.protein*10)/10),carbs:String(Math.round(result.carbs*10)/10),fat:String(Math.round(result.fat*10)/10),note:result.note})}catch(err){setPhotoError(err.message||'Meal analysis failed. Try again or enter nutrition manually.')}finally{photoLock.current=false;setPhotoBusy(false)}
  };

  // Share Card Canvas rendering
  const drawShareCard = () => {
    const canvas = shareCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = 720;
    const H = 900;
    canvas.width = W;
    canvas.height = H;

    // Background obsidian gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#171920');
    bg.addColorStop(0.5, '#090a0d');
    bg.addColorStop(1, '#040406');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle light orbs
    const g1 = ctx.createRadialGradient(140, 120, 10, 140, 120, 320);
    g1.addColorStop(0, 'rgba(200,205,214,0.22)');
    g1.addColorStop(1, 'rgba(200,205,214,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(580, 740, 10, 580, 740, 340);
    g2.addColorStop(0, 'rgba(245,242,235,0.14)');
    g2.addColorStop(1, 'rgba(245,242,235,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // Glass card border
    const drawRoundRect = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    drawRoundRect(56, 66, W - 112, H - 132, 44);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,242,235,0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Header
    ctx.fillStyle = '#c8cdd6';
    ctx.font = '600 22px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('REP CULTURE · FITNESS OS 4.0', 102, 146);

    ctx.fillStyle = '#f5f2eb';
    ctx.font = '700 54px -apple-system, BlinkMacSystemFont, sans-serif';
    const latest = state.history[0];
    ctx.fillText(latest ? latest.dayName : state.split.name, 102, 232);

    ctx.fillStyle = 'rgba(200,205,214,0.75)';
    ctx.font = '500 24px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(`${state.profile.name}  ·  ${latest ? formatDateShort(latest.date) : todayISO()}`, 102, 276);

    // 2x2 stat grid
    const stats = [
      { label: 'STREAK', value: `${currentStreak} DAYS` },
      { label: 'LEVEL', value: `LVL ${level}` },
      { label: 'LATEST VOL', value: latest ? `${Math.round(kgToDisplay(latest.volumeKg, state.profile.unit))} ${state.profile.unit}` : '0' },
      { label: 'TOTAL PRs', value: `${totalPRs}` }
    ];
    stats.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = 102 + col * 268;
      const sy = 342 + row * 158;
      drawRoundRect(sx, sy, 248, 134, 24);
      ctx.fillStyle = 'rgba(255,255,255,0.065)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = 'rgba(200,205,214,0.68)';
      ctx.font = '600 18px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(st.label, sx + 26, sy + 48);

      ctx.fillStyle = '#f5f2eb';
      ctx.font = '700 38px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(st.value, sx + 26, sy + 100);
    });

    // XP progress bar
    ctx.fillStyle = 'rgba(200,205,214,0.7)';
    ctx.font = '600 20px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(`XP PROGRESS · ${xpInLevel} / 250`, 102, 704);

    drawRoundRect(102, 722, 516, 16, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fill();

    drawRoundRect(102, 722, Math.max(24, (xpInLevel / 250) * 516), 16, 8);
    ctx.fillStyle = '#f5f2eb';
    ctx.fill();

    ctx.fillStyle = 'rgba(200,205,214,0.55)';
    ctx.font = '500 18px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Disciplined · Offline-First · Zero Noise', 102, 788);
  };

  useEffect(() => {
    if (showShareModal) {
      setTimeout(drawShareCard, 60);
    }
  }, [showShareModal, state.streak, state.xp, state.history.length, state.profile.unit]);

  const downloadShareCard = async () => {
    const canvas = shareCanvasRef.current;
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], 'rep-culture-card.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ title: 'REP CULTURE', files: [file] });
          return;
        } catch {
          // Fallback to download
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'rep-culture-card.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Share card saved as PNG');
    }, 'image/png');
  };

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
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!validateBackup(parsed,EXERCISE_MAP)) throw new Error('Invalid');
        if(!confirm('Replace local records with this backup?'))return;
        const draft=validateDraft(parsed.activeSessionDraft,EXERCISE_MAP)&&parsed.activeSessionDraft.unit===parsed.profile.unit?parsed.activeSessionDraft:null;
        setState({...getDefaultState(),...parsed,storageReadError:false,activeSessionDraft:draft});
        finishing.current=false;setSessionActive(!!draft);setSessionStartMs(draft?.startMs||null);setTimeCrunchMode(draft?.mode||'full');setSessionRows(draft?.rows||[]);setRestDeadline(draft?.restDeadline||0);setRestRemaining(draft?.restDeadline?remainingSeconds(draft.restDeadline):draft?.restPaused||0);setRestTotal(draft?.restTotal||90);
        showToast('Backup restored');
      } catch {
        showToast('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
  };

  // Progress exercise stats
  const selectedExHistory = useMemo(() => {
    const entries = [];
    state.history
      .slice()
      .reverse()
      .forEach((h) => {
        const found = (h.exercises || []).find((e) => e.exerciseId === selectedExId);
        if (!found) return;
        let maxEst = 0;
        let bestW = 0;
        let bestR = 0;
        found.sets.forEach((s) => {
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
  }, [state.history, selectedExId]);

  const plateCalcResult = useMemo(() => {
    const barDisplay = kgToDisplay(state.profile.barWeightKg || 20, state.profile.unit);
    return calcPlatesPerSide(plateWeightInput, barDisplay, state.profile.unit);
  }, [plateWeightInput, state.profile.barWeightKg, state.profile.unit]);

  const swapSourceRow = sessionRows.find((r) => r.rowId === swapTargetRowId);
  const swapCandidates = swapSourceRow ? getPackedSwaps(swapSourceRow.exerciseId, state.equipment) : [];

  const filteredExercises = useMemo(() => {
    const q = exerciseSearch.trim().toLowerCase();
    const available=EXERCISE_DB.filter(ex=>exerciseAvailable(ex,state.equipment));
    if (!q) return available;
    return available.filter(
      (ex) =>
        ex.name.toLowerCase().includes(q) ||
        ex.primary.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q)
    );
  }, [exerciseSearch,state.equipment]);

  const handleOnboardingComplete = ({ profile, equipment }) => {
    const rec=recommendTrainingSplit(Number(profile.trainingDaysPerWeek),profile.goal,profile.priority,profile.experienceLevel,'Flexible',profile.sessionMinutes,profile.preferredSplit,equipment);
    setState(prev => ({
      ...prev,
      onboardingCompleted: true, onboardingDraft:null,
      prism:{...DEFAULT_PRISM,...prev.prism,language:profile.designLanguage||'glass'},
      activeDayIndex:0,
      split:rec?.days?.length?rec:prev.split,
      profile: {
        ...prev.profile,
        ...profile
      },
      equipment
    }));
  };

  if(state.storageReadError)return <div className="rc-shell p-5"><section className="glass-panel p-5 rounded-2xl max-w-lg mx-auto"><h1 className="text-xl font-bold">Local data could not be read</h1><p className="text-sm mt-3">Your stored record has not been overwritten. Save a copy before resetting.</p><button className="btn-accent prism-wide" onClick={()=>{try{const raw=localStorage.getItem(STORAGE_KEY);if(raw===null){showToast('No readable record');return}const u=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const l=document.createElement('a');l.href=u;l.download='rep-culture-recovery.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}catch{showToast('Storage access failed')}}}>Export recovery copy</button><button className="glass-soft prism-wide" onClick={()=>location.reload()}>Retry reading data</button><button className="glass-soft prism-wide" onClick={()=>{if(confirm('Erase the unreadable local record? This cannot be undone.'))setState(getDefaultState())}}>Reset local data</button><Toast message={toast}/></section></div>;
  if (splash && state.prism?.motion!=='off' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) return <PrismSplash onSkip={()=>setSplash(false)}/>;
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
    <div className="rc-shell flex justify-center">
      <Toast message={toast} />
      {storageError&&<div className="rc-storage-warning" role="alert">Unable to save locally. Keep the app open and export a backup before closing.</div>}

      <div className="rc-app-frame w-full min-h-[100dvh] relative px-4 pt-3 pb-36">
        {/* Top Bar */}
        <header className="prism-header"><button className="prism-icon glass-soft" aria-label="Open menu" onClick={()=>setMenuOpen(true)}><Menu size={22}/></button><div className="prism-brand"><ChromeMark/><div><h1>REP CULTURE</h1><small>More than a workout.</small><small className="rc-build-id">{BUILD_LABEL}</small></div></div><button className="prism-icon glass-soft" aria-label="Edit athlete profile" onClick={()=>setTab('profile')}>{String(state.profile.name||'A').trim().slice(0,1).toUpperCase()}</button></header>
        <SideMenu open={menuOpen} onClose={()=>setMenuOpen(false)} onNavigate={id=>{setMenuOpen(false);if(id==='studio')setStudioOpen(true);else if(id==='calendar')setCalendarOpen(true);else if(id==='split'){setAiSubTab('split');setTab('ai')}else if(id==='crunch'){setTab('workout');setShowCrunchModal(true)}else if(id==='plates')setShowPlateModal(true);else if(id==='fuel'){setTab('home');setShowMealModal(true)}else if(id==='creator')setShowShareModal(true);else setTab(id)}}/>
        <BottomSheet open={studioOpen} title="Personalization studio" onClose={()=>setStudioOpen(false)}>{studioOpen&&<PrismStudio value={state.prism||DEFAULT_PRISM} onApply={prism=>{setState(p=>({...p,prism}));setStudioOpen(false);showToast('Design applied')}}/>}</BottomSheet>
        <BottomSheet open={calendarOpen} title="Training calendar" onClose={()=>setCalendarOpen(false)}><TrainingCalendar history={state.history} split={state.split} activeIndex={state.activeDayIndex} plan={state.calendarPlan||{}} onPlan={(d,entry)=>setState(p=>{let next={...p.calendarPlan};if(entry)next[d]=entry;else delete next[d];return {...p,calendarPlan:next}})} onSelectDay={id=>{if(sessionActive){showToast('Finish your active workout first');return}let idx=state.split.days.findIndex(d=>d.id===id);if(idx<0){showToast('That split day no longer exists');return}setState(p=>({...p,activeDayIndex:idx}));setCalendarOpen(false);setTab('workout')}}/></BottomSheet>
        <BottomSheet open={splitEditorOpen} title="Custom split editor" onClose={()=>setSplitEditorOpen(false)}>{splitEditorOpen&&<SplitEditor split={state.split} exercises={EXERCISE_DB.filter(ex=>exerciseAvailable(ex,state.equipment))} onSave={split=>{if(sessionActive){showToast('Finish the current workout first');return}setState(p=>({...p,split:adaptEquipment({...split,equipmentSource:split.days},p.equipment),activeDayIndex:0}));setSplitEditorOpen(false);showToast('Split saved')}}/>}</BottomSheet>


        {liveEnabled&&<div className="glass-panel rc-live-banner" role="status"><span><AudioLines size={18}/> REP Live · listening between turns</span><button className="btn-accent rc-mode" onClick={stopVoice}>Stop</button></div>}
        {/* ===================== TAB 1: HOME ===================== */}
        {tab === 'home' && (
          <main className="rc-page rc-home space-y-4 animate-enter">
            <div className="prism-greeting"><p className="prism-kicker">YOUR TRAINING SYSTEM <span className="rc-kicker-dot" aria-hidden="true"/></p><h2>Ready, {state.profile.name}?</h2><small>{new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</small></div>
            <section className="glass-panel rounded-[28px] p-5 prism-mission"><div className="prism-orbit" aria-hidden="true"><i/><i/><i/></div><p className="prism-kicker rc-mission-tag"><span className="rc-kicker-dot" aria-hidden="true"/> {sessionActive?'SESSION IN PROGRESS':'TODAY’S MISSION'}</p>
              <div className="flex items-center justify-between text-[11px] font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                <span className="uppercase tracking-[0.12em]">Up Next · {state.split.name}</span>
                <span className="tabular-nums">
                  Day {state.activeDayIndex + 1}/{state.split.days.length}
                </span>
              </div>

              {activeDay.missing?.length>0&&<p className="rc-equipment-help" role="status">{activeDay.missing.length} original exercises unavailable. Plan adjusted to your equipment.</p>}
              <h2 className="rc-mission-title text-[28px] font-bold tracking-tight leading-tight">
                {activeDay.name}
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                {activeDay.focus}
              </p>

              <div className="rc-mission-metrics grid grid-cols-3 gap-2 my-4">
                <div className="glass-soft rounded-2xl p-2.5 text-center">
                  <div className="text-sm font-semibold tabular-nums">{crunchMeta.items.length}</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Exercises</div>
                </div>
                <div className="glass-soft rounded-2xl p-2.5 text-center">
                  <div className="text-sm font-semibold tabular-nums">{crunchMeta.totalSets}</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Sets</div>
                </div>
                <div className="glass-soft rounded-2xl p-2.5 text-center">
                  <div className="text-sm font-semibold tabular-nums">~{crunchMeta.estMinutes}m</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Est. Time</div>
                </div>
              </div>

              <button
                onClick={handleStartWorkout}
                className="btn-accent rc-primary-action w-full h-12 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{sessionActive ? 'Resume Live Session' : `Start ${activeDay.name}`}</span><ChevronRight className="rc-action-arrow w-4 h-4" aria-hidden="true"/>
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

            <button className="glass-panel rc-ai-shortcut" onClick={()=>{setAiSubTab('coach');setTab('ai');window.scrollTo({top:0,behavior:'auto'})}}><div className="prism-ai-orb" aria-hidden="true"/><div><p className="prism-kicker">REP AI</p><strong>Ask your coach</strong><small>Training, nutrition and voice logging</small></div><ChevronRight size={19}/></button>
            {/* XP & Gamification Strip */}
            <section className="glass-panel rc-discipline rounded-[24px] p-4">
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
              <div className="rc-discipline-stats"><div><strong>{state.history.length}</strong><small>Sessions</small></div><div><strong>{totalPRs}</strong><small>Personal records</small></div><div><strong>{currentStreak}</strong><small>Day streak</small></div></div>
            </section>

            {/* Quick Nutrition Glass Card */}
            <section className="glass-panel rounded-[24px] p-4">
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

              <PremiumFuel totals={macroTotals} profile={state.profile}/>

              <div className="rc-chip-rail flex gap-2 overflow-x-auto no-scrollbar pb-1">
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

            <Hydration value={state.hydration?.[todayISO()]||0} onChange={ml=>setState(p=>({...p,hydration:{...p.hydration,[todayISO()]:ml}}))}/>
            <details className="glass-panel p-3 rounded-2xl rc-ai-config"><summary><span><Utensils size={16}/> REP Fuel planner</span><ChevronDown size={16}/></summary><FuelPlanner meals={eligibleMeals(state.profile.diet,state.profile.budget)} profile={state.profile} onAdd={quickAddMealPreset}/></details>
            {/* Weekly Fractional Volume Snapshot */}
            <section className="glass-panel rounded-[24px] p-4">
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

        {/* ===================== TAB 2: WORKOUT ===================== */}
        {tab === 'workout' && (
          <main className="rc-page rc-workout space-y-3.5 animate-enter">
            <PremiumHeading eyebrow="01 / TRAIN" title="Make every rep count." subtitle={state.split.name}/>
            {/* Day selector pills */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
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
            <section className="glass-panel rc-session-header rounded-[24px] p-4">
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
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{formatTimer(elapsedSec)}</span>
                  </div>
                )}
              </div>

              <PremiumSessionMeter rows={sessionRows} active={sessionActive}/>
              <div className="flex flex-wrap gap-2">
                {!sessionActive ? (
                  <button
                    onClick={handleStartWorkout}
                    className="btn-accent flex-1 h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start Timer</span>
                  </button>
                ) : (
                  <button
                    onClick={handleFinishWorkout}
                    className="btn-accent flex-1 h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Finish & Save</span>
                  </button>
                )}

                <button
                  onClick={() => setShowCrunchModal(true)}
                  className={`glass-soft h-10 px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                    timeCrunchMode !== 'full' ? 'ring-1 ring-amber-400/60' : ''
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>{timeCrunchMode === 'full' ? 'Crunch' : `${timeCrunchMode}m`}</span>
                </button>

                <button
                  onClick={() => setShowPlateModal(true)}
                  className="glass-soft h-10 px-3 rounded-xl text-xs font-medium flex items-center gap-1.5"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Plates</span>
                </button>
              </div>
            </section>

            {/* Exercise logging cards */}
            {sessionRows.map((row,exerciseIndex) => {
              const ex = EXERCISE_MAP[row.exerciseId];
              if (!ex) return null;
              return (
                <section key={row.rowId} className="glass-panel rc-exercise-card rounded-[24px] p-4" data-complete={row.sets.every(x=>x.done)}>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="rc-exercise-index">{String(exerciseIndex+1).padStart(2,'0')}</span><h3 className="text-[15px] font-semibold leading-snug">{ex.name}</h3>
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
                          s.done ? 'bg-emerald-500/15 ring-1 ring-emerald-400/35' : ''
                        }`}
                      >
                        <button
                          onClick={() => removeSetFromRow(row.rowId, s.id)}
                          className="text-[11px] font-semibold tabular-nums text-center opacity-75 hover:opacity-100"
                          title="Tap to remove set"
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
                            s.done ? 'bg-emerald-400 text-black' : 'glass-soft'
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
          <main className="rc-page rc-ai-page space-y-3.5 animate-enter">
            <div className="prism-coach-head rc-ai-hero"><div className="prism-ai-orb" style={voiceBusy?{animation:'repVoicePulse .8s ease-in-out infinite alternate'}:undefined} aria-hidden="true"/><div><p className="prism-kicker">REP INTELLIGENCE</p><h2>Train with intent.</h2><small>Your personal training intelligence.</small><PremiumVoiceWave active={voiceBusy||aiBusy}/></div></div><section className="glass-panel rc-device-actions"><p className="prism-kicker">DEVICE ACCESS · REP AI</p><div className="glass-soft p-3 rounded-xl"><div className="flex items-center justify-between gap-2"><strong className="text-sm">REP Live · beta</strong><button className="btn-accent rc-mode px-3" disabled={!liveEnabled&&(voiceBusy||aiBusy)} onClick={liveEnabled?stopVoice:startLive}>{liveEnabled?'Stop Live':'Start Live'}</button></div><p className="text-xs mt-2">Opt-in foreground voice loop. Recognized commands auto-send; replies are displayed silently to avoid microphone echo. Stops when the app is hidden or recognition fails.</p></div><div className="grid grid-cols-2 gap-2"><button className="btn-accent rc-mode" disabled={voiceBusy||aiBusy||permissionBusy} onClick={listenVoice}><Mic size={18}/> Speak to AI</button><button className="glass-soft rc-mode" disabled={photoBusy} onClick={()=>setShowMealModal(true)}><Camera size={18}/> Meal camera</button><button className="glass-soft rc-mode" onClick={()=>{setAiSubTab('intelligence');setTimeout(()=>document.getElementById('rep-form-camera')?.scrollIntoView({block:'start',behavior:'auto'}),100)}}><Scan size={18}/> REP Form</button><button className="glass-soft rc-mode" onClick={refreshPermissions}><ShieldCheck size={18}/> Check access</button></div>{Capacitor.isNativePlatform()&&<><div className="grid grid-cols-2 gap-2"><button className="glass-soft rc-mode" disabled={permissionBusy} onClick={()=>grantPermission('microphone')}>{permissionState?.microphone?'Mic allowed':'Allow microphone'}</button><button className="glass-soft rc-mode" disabled={permissionBusy} onClick={()=>grantPermission('camera')}>{permissionState?.camera?'Camera allowed':'Allow camera'}</button></div><p className="text-xs">Permissions are requested only when you choose a feature. If denied permanently, enable them in Android Settings → Apps → REP CULTURE → Permissions.</p></>}{permissionError&&<p className="rc-ai-error" role="alert">{permissionError}</p>}</section>
            {/* Segmented switch */}
            <div className="glass-panel rc-segment rounded-full p-1 grid grid-cols-3 gap-1">
              <button
                onClick={() => setAiSubTab('coach')}
                className={`h-9 rounded-full text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                  aiSubTab === 'coach' ? 'btn-accent' : ''
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Coach</span>
              </button>
              <button
                onClick={() => setAiSubTab('split')}
                className={`h-9 rounded-full text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                  aiSubTab === 'split' ? 'btn-accent' : ''
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Split Studio</span>
              </button><button onClick={()=>setAiSubTab('intelligence')} className={'h-9 rounded-full text-xs font-semibold '+(aiSubTab==='intelligence'?'btn-accent':'')}>Intelligence</button>
            </div>

            {aiSubTab==='intelligence'?<IntelligencePanel key={localDay} state={state} day={localDay} library={EXERCISE_MAP} exerciseId={selectedExId} sessionActive={sessionActive} onCheckin={v=>saveCoachState({recoveryLogs:{...state.recoveryLogs,[localDay]:{...state.recoveryLogs?.[localDay],...v}}})} onSchedule={calendarPlan=>saveCoachState({calendarPlan})} onSettings={coachSettings=>{try{saveCoachState({coachSettings,...(coachSettings.memory===false?{chat:[]}:{})})}catch(e){showToast(e.message)}}} onClearChat={()=>{try{saveCoachState({chat:[]});showToast('AI conversation cleared')}catch(e){showToast(e.message)}}}/> : aiSubTab === 'coach' ? (
              <section className="space-y-3">
                <div className="glass-soft p-3 rounded-2xl text-xs flex items-center gap-2"><ShieldCheck size={16}/><span>{connected&&cloudAvailable?'Online AI connected':cloudAvailable?'Ready to connect automatically':network?'Local coach available · online service not enabled':'Offline coach ready'}</span></div>
                <details className="glass-soft rc-ai-config p-3 rounded-2xl"><summary><span>AI privacy</span><ChevronDown size={16}/></summary><div className="space-y-3 pt-3"><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={aiMode!=='local'} disabled={aiBusy||photoBusy} onChange={e=>{const on=e.target.checked;setAiMode(on?'auto':'local');setState(p=>({...p,cloudAI:on,...(!on?{cloudConsent:false}:{})}));if(!on){setConnected(false);clearAISession()}}}/> Allow online coaching when available</label><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={shareContext} disabled={aiBusy} onChange={e=>setShareContext(e.target.checked)}/> Include optional training context in online chat</label><p className="text-xs">Workout commands stay on this device. Online requests use the service configured by the app owner. Live research sends only your current question, not your training history.</p></div></details>
                {aiError&&<p role="alert" className="rc-ai-error">{aiError}</p>}

                {/* Quick Chips */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {[
                    'Check my weekly volume',
                    'How is my protein today?',
                    'Gym is packed swaps',
                    '30 min crunch plan',
                    'When should I add weight?'
                  ].map((chip) => (
                    <button
                      key={chip}
                      onClick={() => sendCoachPrompt(chip)}
                      className="glass-soft shrink-0 rounded-full px-3 py-1.5 text-[11px] font-medium active:scale-95 transition"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {/* Messages */}
                <div className="rc-chat-stream space-y-2.5 max-h-[52dvh] overflow-y-auto no-scrollbar pr-0.5">
                  {state.chat.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rc-chat-row flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`} data-role={msg.role}
                    >
                      <div
                        className={`rc-chat-bubble max-w-[88%] rounded-[20px] px-4 py-3 text-xs leading-relaxed whitespace-pre-line ${
                          msg.role === 'user' ? 'btn-accent font-medium' : 'glass-panel'
                        }`}
                      >
                        {msg.title && (
                          <div className="font-semibold mb-1 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{msg.title}</span>
                          </div>
                        )}
                        {msg.body}{Array.isArray(msg.sources)&&msg.sources.length>0&&<div className="mt-3 space-y-2"><strong className="text-xs">Sources</strong>{msg.sources.map((source,i)=>typeof source.url==='string'&&source.url.startsWith('https://')?<a key={i} href={source.url} target="_blank" rel="noopener noreferrer" className="block underline text-xs">{i+1}. {source.title||source.url}</a>:null)}</div>}
                      </div>
                    </div>
                  ))}
                  {aiBusy&&connected&&<p role="status" className="text-xs p-3">REP AI is thinking…</p>}
                  <div ref={chatEndRef} />
                </div>

                <details className="glass-soft rc-ai-config rounded-2xl p-3"><summary><span><AudioLines size={16}/> Voice preferences</span><ChevronDown size={16}/></summary><div className="space-y-2 pt-3"><div className="flex gap-2 flex-wrap items-center"><button className="btn-accent px-3 py-2 rounded-xl text-xs" disabled={voiceBusy||aiBusy} onClick={listenVoice}>{voiceBusy?'Listening…':'🎙 Speak'}</button><button className="glass-soft px-3 py-2 rounded-xl text-xs" onClick={stopVoice}>Stop voice</button><select aria-label="Voice language" value={voiceLanguage} onChange={e=>{setVoiceLanguage(e.target.value);try{saveCoachState({coachSettings:{...DEFAULT_COACH,...state.coachSettings,language:e.target.value}})}catch(err){showToast(err.message)}}} className="glass-soft rounded-xl text-xs p-2"><option value="en-IN">English (India)</option><option value="hi-IN">Hindi</option><option value="te-IN">Telugu</option></select><label className="text-xs flex gap-1 items-center"><input type="checkbox" checked={voiceReply} onChange={e=>{setVoiceReply(e.target.checked);try{saveCoachState({coachSettings:{...DEFAULT_COACH,...state.coachSettings,spoken:e.target.checked}})}catch(err){showToast(err.message)}}}/> Speak replies</label><label className="text-xs flex gap-1 items-center"><input type="checkbox" checked={voiceAuto} onChange={e=>setVoiceAuto(e.target.checked)}/> Auto-send voice commands</label></div><p className="text-xs">Review the transcript and tap Send, or enable auto-send. English and selected Hindi, Telugu and Hinglish commands are supported; speech recognition languages depend on your device. Online speech may use your device provider.</p><p className="text-xs">{localInsights(state,localDay).join(' ')}</p></div></details>{pendingVoiceMeal&&<div className="glass-panel p-3 rounded-xl space-y-2"><p className="text-xs">Review {pendingVoiceMeal.name} · {pendingVoiceMeal.calories} kcal · {pendingVoiceMeal.protein} g protein</p><div className="flex gap-2"><button className="btn-accent px-3 py-2 rounded-xl text-xs" onClick={()=>sendCoachPrompt('confirm meal')}>Confirm meal</button><button className="glass-soft px-3 py-2 rounded-xl text-xs" onClick={()=>sendCoachPrompt('cancel meal')}>Discard</button></div></div>}
                <div className="flex flex-wrap gap-2"><button className="glass-soft rc-mode px-3" onClick={()=>setShowMealModal(true)}><Camera size={16}/> Scan meal</button><button className={researchMode?'btn-accent rc-mode px-3':'glass-soft rc-mode px-3'} aria-pressed={researchMode} disabled={aiBusy} onClick={()=>setResearchMode(v=>!v)}><Search size={16}/> {researchMode?'Web research on':'Web research'}</button></div>{researchMode&&<p className="text-xs">Use public research questions only; do not include private details.</p>}
                {/* Input bar */}
                <div className="glass-panel rc-composer rounded-full p-1.5 flex items-center gap-2">
                  <button className="glass-soft rc-voice-button" aria-label={voiceBusy?'Stop voice':'Speak to REP AI'} onClick={voiceBusy?stopVoice:listenVoice} disabled={aiBusy}><Mic size={20}/></button><input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendCoachPrompt()}
                    maxLength={3500} disabled={aiBusy||voiceBusy} placeholder="Ask or log anything…"
                    className="flex-1 min-w-0 bg-transparent text-sm outline-none"
                  />
                  <button
                    onClick={() => sendCoachPrompt()}
                    className="btn-accent h-9 w-9 rounded-full flex items-center justify-center shrink-0"
                    disabled={aiBusy||voiceBusy} aria-label="Send message"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            ) : (
              <section className="space-y-3.5">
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
                      <select value={recommendExperience} onChange={(e) => setRecommendExperience(e.target.value)} className="input w-full h-10 rounded-xl px-2 text-xs">
                        {['Beginner','Intermediate','Advanced'].map((v) => <option key={v}>{v}</option>)}
                      </select>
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
                      <select value={recommendPreferredSplit} onChange={(e) => setRecommendPreferredSplit(e.target.value)} className="input w-full h-10 rounded-xl px-2 text-xs">
                        {['Auto','Push / Pull / Legs','Upper / Lower','Arnold-style','Full Body'].map((v) => <option key={v}>{v}</option>)}
                      </select>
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

                {/* Split Presets */}
                <div className="glass-panel rounded-[24px] p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold">Split Templates</h3><button className="glass-soft px-3 py-2 rounded-xl text-xs" onClick={()=>setSplitEditorOpen(true)}>Customize</button>
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Active: {state.split.name}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {canonicalPresets.map(id=>SPLIT_PRESETS[id]).map((preset) => {
                      const active = state.split.id === preset.id;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => {
                            if(sessionActive){showToast('Finish the current workout first');return;}
                            if(preset.id==='custom'){setSplitEditorOpen(true);return;}
                            setState((prev) => ({
                              ...prev,
                              activeDayIndex: 0,
                              split: adaptEquipment(buildSplitFromPreset(preset.id),prev.equipment)
                            }));
                            showToast(`Applied ${preset.name}`);
                          }}
                          className={`w-full rounded-2xl p-3 text-left flex items-center justify-between transition ${
                            active ? 'btn-accent' : 'glass-soft'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-semibold">{preset.name}</div>
                            <div className="text-[10px] opacity-75 mt-0.5">{preset.subtitle}</div>
                          </div>
                          <span className="text-[11px] font-semibold tabular-nums">{preset.daysPerWeek}d/wk</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fractional Volume Cap Engine */}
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

        {tab==='body'&&<main className="animate-enter"><BodyLab profile={state.profile} logs={state.bodyLogs||[]} onSave={log=>setState(p=>({...p,bodyLogs:[log,...(p.bodyLogs||[])]}))}/><PhysiqueJournal adult={Number(state.profile.age)>=18}/></main>}
        {/* ===================== TAB 4: PROGRESS ===================== */}
        {tab === 'progress' && (
          <main className="rc-page rc-progress space-y-4 animate-enter">
            <PremiumHeading eyebrow="02 / EVOLUTION" title="Proof of progress." subtitle="Your work, measured over time."/>
            {/* KPI cards */}
            <section className="rc-progress-kpis grid grid-cols-2 gap-2.5">
              <div className="glass-panel rounded-[22px] p-4">
                <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Workouts</div>
                <div className="text-2xl font-bold tabular-nums mt-1">{state.history.length}</div>
              </div>
              <div className="glass-panel rounded-[22px] p-4">
                <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Total PRs</div>
                <div className="text-2xl font-bold tabular-nums mt-1">{totalPRs}</div>
              </div>
              <div className="glass-panel rounded-[22px] p-4">
                <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Total Volume</div>
                <div className="text-xl font-bold tabular-nums mt-1">
                  {Math.round(kgToDisplay(totalHistoryVolumeKg, state.profile.unit)).toLocaleString()} {state.profile.unit}
                </div>
              </div>
              <div className="glass-panel rounded-[22px] p-4 flex flex-col justify-between">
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

            <RewindPanel history={state.history}/>
            {/* Volume trend SVG */}
            <section className="glass-panel rounded-[24px] p-4">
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
            <section className="glass-panel rounded-[24px] p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-semibold">Estimated 1RM</h3>
                <select
                  value={selectedExId}
                  onChange={(e) => setSelectedExId(e.target.value)}
                  className="glass-soft rounded-xl px-2.5 py-1.5 text-[11px] max-w-[190px] bg-transparent outline-none"
                >
                  {EXERCISE_DB.map((ex) => (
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
            <section className="glass-panel rounded-[24px] p-4">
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
                      <div key={h.id} className="glass-soft rounded-2xl p-3">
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
          <main className="rc-page rc-profile space-y-4 animate-enter">
            <PremiumHeading eyebrow="03 / YOUR SPACE" title="Make it yours." subtitle={state.profile.name}/><section className="glass-panel p-4"><h3>Installed app version</h3><p className="text-sm mt-2">{BUILD_LABEL}</p><p className="text-xs mt-1">Compare this number with the APK build you downloaded.</p><button className="glass-soft rc-mode w-full mt-3" onClick={async()=>{try{const text=BUILD_LABEL+"\\nPlatform: "+Capacitor.getPlatform()+"\\nNetwork available: "+String(navigator.onLine)+"\\nNative voice bridge: "+String(Capacitor.isPluginAvailable("RepSpeech"));await navigator.clipboard.writeText(text);showToast("Copied basic diagnostics — no personal logs or credentials")}catch{showToast("Clipboard unavailable; share the version label instead")}}}>Copy bug-report diagnostics</button></section>
            <section className="glass-panel rounded-[24px] p-4"><h3 className="font-semibold">Personalization studio</h3><p className="text-xs mt-2">Seven design languages, accent, motion and flashlight mode.</p><button className="btn-accent w-full rounded-xl py-3 mt-3" onClick={()=>setStudioOpen(true)}>Open studio</button></section>
            <section className="glass-panel rounded-[24px] p-4 space-y-3"><h3>Workout experience</h3><label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={state.widgetTraining===true} onChange={e=>setState(p=>({...p,widgetTraining:e.target.checked}))}/> Show training status on home-screen widget</label><p className="text-xs">Long-press your Android home screen, choose Widgets, then REP CULTURE. Without this option, the widget shows a generic launcher.</p><label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={state.haptics!==false} onChange={e=>setState(p=>({...p,haptics:e.target.checked}))}/> Native haptic feedback</label>{Capacitor.isNativePlatform()&&<><button className="glass-soft rc-mode w-full" onClick={()=>{if(nativeAlerts){setNativeAlerts(false);setState(p=>({...p,nativeAlerts:false}))}else enableNativeAlerts()}}>{nativeAlerts?'Disable background rest alerts':'Enable background rest alerts'}</button><p className="text-xs">Android can deliver a local rest-complete notification while the app is backgrounded. Battery restrictions can delay it; the in-app countdown uses the actual deadline.</p>{nativeAlertError&&<p role="alert" className="rc-ai-error">{nativeAlertError}</p>}</>}</section>
            {/* Theme Studio */}
            <section className="glass-panel rounded-[24px] p-4">
              <div className="flex items-center gap-2 mb-3">
                <Palette className="w-4 h-4" />
                <h3 className="text-sm font-semibold">Theme Studio</h3>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {[
                  { id: 'obsidian', label: 'Obsidian', swatch: 'linear-gradient(135deg,#070709,#262830)' },
                  { id: 'graphite', label: 'Graphite', swatch: 'linear-gradient(135deg,#1d222c,#475569)' },
                  { id: 'ivory', label: 'Ivory', swatch: 'linear-gradient(135deg,#f5f2eb,#cbd5e1)' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setState((prev) => ({ ...prev, theme: t.id }))}
                    className={`rounded-2xl p-2 text-center transition ${
                      state.theme === t.id ? 'ring-2 ring-current' : 'glass-soft'
                    }`}
                  >
                    <div className="h-8 rounded-xl mb-1.5 border border-white/20" style={{ background: t.swatch }} />
                    <div className="text-[11px] font-medium">{t.label}</div>
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Glass Blur Intensity</span>
                <div className="flex gap-1">
                  {['deep', 'standard', 'eco'].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setState((prev) => ({ ...prev, blurLevel: lvl }))}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-semibold capitalize ${
                        state.blurLevel === lvl ? 'btn-accent' : 'glass-soft'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Athlete Settings */}
            <section className="glass-panel rounded-[24px] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Edit3 className="w-4 h-4" />
                  <h3 className="text-sm font-semibold">Athlete Profile</h3>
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
            <section className="glass-panel rounded-[24px] p-4">
              <h3 className="text-sm font-semibold mb-1">Equipment Access</h3>
              <p className="rc-equipment-help">
                Select available equipment. Your routine and exercise swaps adapt automatically. Select Bench, Pull-up bar or Dip bars separately if available. Some muscle groups may have no compatible exercise.
              </p>
              <div className="rc-equipment-grid" role="group" aria-label="Available equipment">
                {EQUIPMENT_LIST.map((eq) => {
                  const active = state.equipment.includes(eq);
                  return (
                    <button
                      key={eq}
                      aria-pressed={active}
                      disabled={sessionActive}
                      onClick={() => {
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
            <section className="glass-panel rounded-[24px] p-4">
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
                    <div key={m.id} className="glass-soft rounded-xl px-3 py-2 flex items-center justify-between gap-2">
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
            <section className="glass-panel rounded-[24px] p-4 space-y-2.5">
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
          <div className="rc-rest-float fixed bottom-24 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-32px)] max-w-[428px]">
            <div className="glass-dock rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 shrink-0" />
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

        {/* ===================== LIQUID GLASS 5-TAB DOCK ===================== */}
        <nav
          className="rc-bottom-nav fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-[436px]" aria-label="Main navigation"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="glass-dock rounded-[26px] p-1.5 grid grid-cols-5 gap-1 prism-dock" style={{"--dock-index":Math.max(0,["home","workout","ai","body","progress"].indexOf(tab))}}>{tab!=="profile"&&<span className="prism-dock-lens" aria-hidden="true"/>}
            {[
              { id: 'home', label: 'Today', Icon: Home },
              { id: 'workout', label: 'Train', Icon: Dumbbell },
              { id: 'ai', label: 'REP AI', Icon: Sparkles },
              { id: 'body', label: 'Body Lab', Icon: Scan },
              { id: 'progress', label: 'Progress', Icon: TrendingUp }
            ].map(({ id, label, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => {setTab(id);window.scrollTo({top:0,behavior:'auto'})}}
                  className={`h-12 rounded-[20px] flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
                    active ? 'prism-selected' : ''
                  }`}
                  aria-current={active?'page':undefined}
                  style={!active ? { color: 'var(--text-secondary)' } : undefined}
                >
                  <Icon className="w-[18px] h-[18px]" />
                  <span className="text-[10px] font-semibold tracking-tight">{label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* ===================== MODALS / SHEETS ===================== */}

      {/* Time Crunch Sheet */}
      <BottomSheet
        open={showCrunchModal}
        title="Time Crunch Compressor"
        subtitle="Dynamically trims low-priority isolations and pairs finishers into supersets."
        onClose={() => setShowCrunchModal(false)}
      >
        <div className="space-y-2.5">
          {['full', 60, 45, 30].map((mode) => {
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
            ? `Replacing ${EXERCISE_MAP[swapSourceRow.exerciseId]?.name} with same muscle stimulus`
            : ''
        }
        onClose={() => setSwapTargetRowId(null)}
      >
        <div className="space-y-2">
          {!swapCandidates.length&&<p className="text-sm">No compatible alternative for your equipment. You can skip this exercise or update your equipment after the session.</p>}{swapCandidates.map((cand) => (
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
                {cand.match}%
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

      {/* Add Exercise Sheet */}
      <BottomSheet
        open={showAddExerciseModal}
        title="Add Exercise"
        subtitle="Filter by name, muscle group, or equipment."
        onClose={() => setShowAddExerciseModal(false)}
      >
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
      </BottomSheet>

      {/* Nutrition Logger & Local Photo Estimator Sheet */}
      <BottomSheet
        open={showMealModal}
        title="Log Meal & Macro Estimate"
        subtitle="Take a meal photo for online AI estimates, or enter food manually offline."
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
              onClick={()=>{setPhotoResult(null);handleEstimateMeal()}} disabled={photoBusy}
              className="btn-accent h-10 px-3 rounded-xl text-xs font-semibold shrink-0"
            >
              Estimate
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2"><button disabled={photoBusy} className="glass-soft rc-mode" onClick={takeMealPhoto}><Camera className="w-4 h-4"/> Take photo</button><button disabled={photoBusy} className="glass-soft rc-mode" onClick={()=>photoInputRef.current?.click()}>Choose photo</button><input ref={photoInputRef} type="file" accept="image/*" onChange={handleMealPhotoPick} className="hidden"/><input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleMealPhotoPick} className="hidden"/></div>
          {mealPhotoUrl&&<div className="space-y-2"><img src={mealPhotoUrl} alt="Selected meal" className="w-full max-h-64 object-contain rounded-2xl"/><p className="text-xs">Optional: describe the quantity, ingredients or cooking oil above.</p><button className="btn-accent prism-wide" disabled={photoBusy||!cloudAvailable} onClick={analyzeMealPhoto}>{photoBusy?'Analyzing…':'Analyze meal with REP AI'}</button>{!cloudAvailable&&<p className="text-xs">Online analysis unavailable. Enter nutrition manually.</p>}<button className="glass-soft prism-wide" disabled={photoBusy} onClick={clearPhoto}>Remove photo / enter manually</button></div>}
          {photoError&&<p role="alert" className="rc-ai-error">{photoError}</p>}
          {photoResult?.isMeal&&<div className="glass-panel rounded-2xl p-3 space-y-2"><h3 className="font-semibold text-sm">Estimated foods & portions</h3>{photoResult.items.map((item,i)=><p key={i} className="text-xs">{item.name} — {item.portion}</p>)}<p className="text-xs">Photo-based estimates may be inaccurate, particularly for hidden ingredients and serving size. Adjust values below before saving.</p></div>}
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

          <button
            onClick={handleSaveCustomMeal} disabled={photoBusy||(photoResult&&!photoResult.isMeal)}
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
              <div className="rc-success-medal inline-flex h-14 w-14 rounded-full btn-accent items-center justify-center mb-2">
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
              <span>Generate Shareable Card</span>
            </button>
          </div>
        )}
      </BottomSheet>

      {/* Shareable Social Card Studio Sheet */}
      <BottomSheet
        open={showShareModal}
        title="Shareable Card Studio"
        subtitle="Rendered offline as a crisp Liquid Glass PNG card."
        onClose={() => setShowShareModal(false)}
      >
        <div className="space-y-3">
          <canvas
            ref={shareCanvasRef}
            className="w-full rounded-2xl border border-white/15"
            style={{ aspectRatio: '4 / 5' }}
          />
          <button
            onClick={downloadShareCard}
            className="btn-accent w-full h-11 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Save / Share PNG Card</span>
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}
