// Additive catalog from issue #6. Existing exercise IDs remain unchanged.
// Technique notes are provisional, not verified demonstrations.
export const EXPANDED_EXERCISES = [
  {
    "id": "repv_001",
    "name": "Incline barbell bench press",
    "primary": "Chest",
    "secondary": [
      "Shoulders",
      "Triceps"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell",
      "Bench"
    ],
    "tier": "compound",
    "swapGroup": "incline_press",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep shoulders supported and control the lowering phase.",
    "position": "Incline",
    "unilateral": false
  },
  {
    "id": "repv_002",
    "name": "Decline barbell bench press",
    "primary": "Chest",
    "secondary": [
      "Shoulders",
      "Triceps"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell",
      "Bench"
    ],
    "tier": "compound",
    "swapGroup": "flat_press",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a stable setup and controlled range; avoid bouncing.",
    "position": "Decline",
    "unilateral": false
  },
  {
    "id": "repv_003",
    "name": "Decline dumbbell press",
    "primary": "Chest",
    "secondary": [
      "Shoulders",
      "Triceps"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "compound",
    "swapGroup": "flat_press",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a stable setup and controlled range; avoid bouncing.",
    "position": "Decline",
    "unilateral": false
  },
  {
    "id": "repv_004",
    "name": "Flat dumbbell fly",
    "primary": "Chest",
    "secondary": [
      "Shoulders"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "chest_fly",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a gentle elbow bend and a comfortable shoulder range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_005",
    "name": "Incline dumbbell fly",
    "primary": "Chest",
    "secondary": [
      "Shoulders"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "chest_fly",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a gentle elbow bend and a comfortable shoulder range.",
    "position": "Incline",
    "unilateral": false
  },
  {
    "id": "repv_006",
    "name": "Decline dumbbell fly",
    "primary": "Chest",
    "secondary": [
      "Shoulders"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "chest_fly",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a gentle elbow bend and a comfortable shoulder range.",
    "position": "Decline",
    "unilateral": false
  },
  {
    "id": "repv_007",
    "name": "Low-to-high cable fly",
    "primary": "Chest",
    "secondary": [
      "Shoulders"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Pair of cable handles"
    ],
    "tier": "isolation",
    "swapGroup": "chest_fly",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a gentle elbow bend and a comfortable shoulder range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_008",
    "name": "High-to-low cable fly",
    "primary": "Chest",
    "secondary": [
      "Shoulders"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Pair of cable handles"
    ],
    "tier": "isolation",
    "swapGroup": "chest_fly",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a gentle elbow bend and a comfortable shoulder range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_009",
    "name": "Single-arm standing cable fly",
    "primary": "Chest",
    "secondary": [
      "Shoulders"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "chest_fly",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a gentle elbow bend and a comfortable shoulder range.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_010",
    "name": "Single-arm standing cable chest press",
    "primary": "Chest",
    "secondary": [
      "Shoulders",
      "Triceps"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "compound",
    "swapGroup": "flat_press",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a stable setup and controlled range; avoid bouncing.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_011",
    "name": "Dual-cable standing chest press",
    "primary": "Chest",
    "secondary": [
      "Shoulders",
      "Triceps"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Pair of cable handles"
    ],
    "tier": "compound",
    "swapGroup": "flat_press",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a stable setup and controlled range; avoid bouncing.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_012",
    "name": "Chest-biased leaning dip",
    "primary": "Chest",
    "secondary": [
      "Shoulders",
      "Triceps"
    ],
    "equipment": "Dip bars",
    "requiredEquipment": [
      "Dip bars"
    ],
    "tier": "compound",
    "swapGroup": "flat_press",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a stable setup and controlled range; avoid bouncing.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_013",
    "name": "Incline push-up",
    "primary": "Chest",
    "secondary": [
      "Shoulders",
      "Triceps"
    ],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight",
      "Bench"
    ],
    "tier": "compound",
    "swapGroup": "flat_press",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a stable setup and controlled range; avoid bouncing.",
    "position": "Incline",
    "unilateral": false
  },
  {
    "id": "repv_014",
    "name": "Decline push-up",
    "primary": "Chest",
    "secondary": [
      "Shoulders",
      "Triceps"
    ],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight",
      "Bench"
    ],
    "tier": "compound",
    "swapGroup": "flat_press",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a stable setup and controlled range; avoid bouncing.",
    "position": "Decline",
    "unilateral": false
  },
  {
    "id": "repv_015",
    "name": "Dumbbell squeeze press",
    "primary": "Chest",
    "secondary": [
      "Shoulders",
      "Triceps"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "compound",
    "swapGroup": "flat_press",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a stable setup and controlled range; avoid bouncing.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_016",
    "name": "Neutral-grip lat pulldown",
    "primary": "Back",
    "secondary": [
      "Biceps"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Neutral grip attachment"
    ],
    "tier": "compound",
    "swapGroup": "vert_pull",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Pull smoothly without swinging or forcing shoulder range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_017",
    "name": "Underhand lat pulldown",
    "primary": "Back",
    "secondary": [
      "Biceps"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Straight cable bar"
    ],
    "tier": "compound",
    "swapGroup": "vert_pull",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Pull smoothly without swinging or forcing shoulder range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_018",
    "name": "Wide-grip lat pulldown",
    "primary": "Back",
    "secondary": [
      "Biceps"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Lat pulldown bar"
    ],
    "tier": "compound",
    "swapGroup": "vert_pull",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Pull smoothly without swinging or forcing shoulder range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_019",
    "name": "Single-arm kneeling lat pulldown",
    "primary": "Back",
    "secondary": [
      "Biceps"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "compound",
    "swapGroup": "vert_pull",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Pull smoothly without swinging or forcing shoulder range.",
    "position": "Kneeling",
    "unilateral": true
  },
  {
    "id": "repv_020",
    "name": "Half-kneeling single-arm cable row",
    "primary": "Back",
    "secondary": [
      "Biceps",
      "Shoulders"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "compound",
    "swapGroup": "horiz_row",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk stable and draw the elbows back without jerking.",
    "position": "Kneeling",
    "unilateral": true
  },
  {
    "id": "repv_021",
    "name": "Single-arm bench-supported dumbbell row",
    "primary": "Back",
    "secondary": [
      "Biceps",
      "Shoulders"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "compound",
    "swapGroup": "horiz_row",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk stable and draw the elbows back without jerking.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_022",
    "name": "Wide-grip cable row",
    "primary": "Back",
    "secondary": [
      "Biceps",
      "Shoulders"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Lat pulldown bar"
    ],
    "tier": "compound",
    "swapGroup": "horiz_row",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk stable and draw the elbows back without jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_023",
    "name": "Reverse-grip barbell row",
    "primary": "Back",
    "secondary": [
      "Biceps",
      "Shoulders"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell"
    ],
    "tier": "compound",
    "swapGroup": "horiz_row",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk stable and draw the elbows back without jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_024",
    "name": "Pendlay row",
    "primary": "Back",
    "secondary": [
      "Biceps",
      "Shoulders"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell"
    ],
    "tier": "compound",
    "swapGroup": "horiz_row",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk stable and draw the elbows back without jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_025",
    "name": "Chest-supported T-bar row",
    "primary": "Back",
    "secondary": [
      "Biceps",
      "Shoulders"
    ],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines",
      "T-bar row machine"
    ],
    "tier": "compound",
    "swapGroup": "horiz_row",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk stable and draw the elbows back without jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_026",
    "name": "Landmine T-bar row",
    "primary": "Back",
    "secondary": [
      "Biceps",
      "Shoulders"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell",
      "Landmine attachment"
    ],
    "tier": "compound",
    "swapGroup": "horiz_row",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk stable and draw the elbows back without jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_027",
    "name": "Meadows row",
    "primary": "Back",
    "secondary": [
      "Biceps",
      "Shoulders"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell",
      "Landmine attachment"
    ],
    "tier": "compound",
    "swapGroup": "horiz_row",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk stable and draw the elbows back without jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_028",
    "name": "Dumbbell pullover",
    "primary": "Back",
    "secondary": [
      "Chest"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "lat_iso",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the elbow angle steady and control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_029",
    "name": "Cable pullover on bench",
    "primary": "Back",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Bench",
      "Straight cable bar"
    ],
    "tier": "isolation",
    "swapGroup": "lat_iso",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the elbow angle steady and control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_030",
    "name": "Chin-up",
    "primary": "Back",
    "secondary": [
      "Biceps"
    ],
    "equipment": "Pull-up bar",
    "requiredEquipment": [
      "Pull-up bar"
    ],
    "tier": "compound",
    "swapGroup": "vert_pull",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Pull smoothly without swinging or forcing shoulder range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_031",
    "name": "Neutral-grip pull-up",
    "primary": "Back",
    "secondary": [
      "Biceps"
    ],
    "equipment": "Pull-up bar",
    "requiredEquipment": [
      "Pull-up bar",
      "Neutral grip attachment"
    ],
    "tier": "compound",
    "swapGroup": "vert_pull",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Pull smoothly without swinging or forcing shoulder range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_032",
    "name": "Assisted pull-up machine",
    "primary": "Back",
    "secondary": [
      "Biceps"
    ],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines",
      "Assisted pull-up machine"
    ],
    "tier": "compound",
    "swapGroup": "vert_pull",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "assistance",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Pull smoothly without swinging or forcing shoulder range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_033",
    "name": "Inverted row",
    "primary": "Back",
    "secondary": [
      "Biceps",
      "Shoulders"
    ],
    "equipment": "Pull-up bar",
    "requiredEquipment": [
      "Pull-up bar"
    ],
    "tier": "compound",
    "swapGroup": "horiz_row",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk stable and draw the elbows back without jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_034",
    "name": "Single-arm machine row",
    "primary": "Back",
    "secondary": [
      "Biceps",
      "Shoulders"
    ],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "compound",
    "swapGroup": "horiz_row",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk stable and draw the elbows back without jerking.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_035",
    "name": "Seal row",
    "primary": "Back",
    "secondary": [
      "Biceps",
      "Shoulders"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell",
      "Bench"
    ],
    "tier": "compound",
    "swapGroup": "horiz_row",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk stable and draw the elbows back without jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_036",
    "name": "Standing barbell overhead press",
    "primary": "Shoulders",
    "secondary": [
      "Triceps"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell"
    ],
    "tier": "compound",
    "swapGroup": "ohp",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace the trunk and press within a comfortable range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_037",
    "name": "Standing dumbbell overhead press",
    "primary": "Shoulders",
    "secondary": [
      "Triceps"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "compound",
    "swapGroup": "ohp",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace the trunk and press within a comfortable range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_038",
    "name": "Arnold press",
    "primary": "Shoulders",
    "secondary": [
      "Triceps"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "compound",
    "swapGroup": "ohp",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace the trunk and press within a comfortable range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_039",
    "name": "Single-arm landmine press",
    "primary": "Shoulders",
    "secondary": [
      "Triceps"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell",
      "Landmine attachment"
    ],
    "tier": "compound",
    "swapGroup": "ohp",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace the trunk and press within a comfortable range.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_040",
    "name": "Machine lateral raise",
    "primary": "Shoulders",
    "secondary": [],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "isolation",
    "swapGroup": "lat_raise",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled lift without shrugging or swinging.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_041",
    "name": "Lean-away cable lateral raise",
    "primary": "Shoulders",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "lat_raise",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled lift without shrugging or swinging.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_042",
    "name": "Behind-body cable lateral raise",
    "primary": "Shoulders",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "lat_raise",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled lift without shrugging or swinging.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_043",
    "name": "Seated dumbbell lateral raise",
    "primary": "Shoulders",
    "secondary": [],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "lat_raise",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled lift without shrugging or swinging.",
    "position": "Seated",
    "unilateral": false
  },
  {
    "id": "repv_044",
    "name": "Side-lying dumbbell lateral raise",
    "primary": "Shoulders",
    "secondary": [],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "lat_raise",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled lift without shrugging or swinging.",
    "position": "Lying",
    "unilateral": false
  },
  {
    "id": "repv_045",
    "name": "Dumbbell front raise",
    "primary": "Shoulders",
    "secondary": [],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "isolation",
    "swapGroup": "front_raise",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk steady and avoid momentum.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_046",
    "name": "Cable front raise",
    "primary": "Shoulders",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "front_raise",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the trunk steady and avoid momentum.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_047",
    "name": "Reverse pec deck",
    "primary": "Shoulders",
    "secondary": [
      "Back"
    ],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "isolation",
    "swapGroup": "rear_delt",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Move the upper arms without shrugging.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_048",
    "name": "Cross-body cable rear-delt fly",
    "primary": "Shoulders",
    "secondary": [
      "Back"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "rear_delt",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Move the upper arms without shrugging.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_049",
    "name": "Chest-supported rear-delt raise",
    "primary": "Shoulders",
    "secondary": [
      "Back"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "rear_delt",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Move the upper arms without shrugging.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_050",
    "name": "Cable external rotation",
    "primary": "Shoulders",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "external_rotation",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use light resistance and a comfortable range.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_051",
    "name": "Supine high-pulley straight-bar cable curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Bench",
      "Straight cable bar"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "review",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Coach-suggested variation. Confirm pulley height, bench orientation, grip and movement with the coach before attempting or publishing a demo.",
    "position": "Lying",
    "unilateral": false
  },
  {
    "id": "repv_052",
    "name": "Bayesian cable curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_053",
    "name": "Single-arm low-pulley cable curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_054",
    "name": "Dual high-cable curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Pair of cable handles"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_055",
    "name": "Rope hammer curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Cable rope"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_056",
    "name": "Cross-body dumbbell hammer curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_057",
    "name": "Incline hammer curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Incline",
    "unilateral": false
  },
  {
    "id": "repv_058",
    "name": "Dumbbell preacher curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Preacher bench"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Seated",
    "unilateral": false
  },
  {
    "id": "repv_059",
    "name": "EZ-bar preacher curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell",
      "Preacher bench",
      "EZ bar"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Seated",
    "unilateral": false
  },
  {
    "id": "repv_060",
    "name": "Cable preacher curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Preacher bench",
      "Straight cable bar"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Seated",
    "unilateral": false
  },
  {
    "id": "repv_061",
    "name": "Machine preacher curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Seated",
    "unilateral": false
  },
  {
    "id": "repv_062",
    "name": "Dumbbell concentration curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_063",
    "name": "Dumbbell spider curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_064",
    "name": "EZ-bar spider curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell",
      "Bench",
      "EZ bar"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_065",
    "name": "Standing EZ-bar curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "EZ bar",
    "requiredEquipment": [
      "EZ bar"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_066",
    "name": "Barbell drag curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_067",
    "name": "Dumbbell drag curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_068",
    "name": "Zottman curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_069",
    "name": "Reverse EZ-bar curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "EZ bar",
    "requiredEquipment": [
      "EZ bar"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_070",
    "name": "Seated high-cable curl",
    "primary": "Biceps",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Bench",
      "Pair of cable handles"
    ],
    "tier": "isolation",
    "swapGroup": "curl",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Flex the elbows without swinging; control the return.",
    "position": "Seated",
    "unilateral": false
  },
  {
    "id": "repv_071",
    "name": "Rope pushdown",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Cable rope"
    ],
    "tier": "isolation",
    "swapGroup": "tri_push",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the elbows with controlled movement and stable wrists.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_072",
    "name": "V-bar pushdown",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "V-bar attachment"
    ],
    "tier": "isolation",
    "swapGroup": "tri_push",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the elbows with controlled movement and stable wrists.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_073",
    "name": "Reverse-grip straight-bar pushdown",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Straight cable bar"
    ],
    "tier": "isolation",
    "swapGroup": "tri_push",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the elbows with controlled movement and stable wrists.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_074",
    "name": "Single-arm cable pushdown",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "tri_push",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the elbows with controlled movement and stable wrists.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_075",
    "name": "Cross-body cable triceps extension",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "tri_push",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the elbows with controlled movement and stable wrists.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_076",
    "name": "Single-arm overhead cable extension",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "tri_oh",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the upper arms stable and use a comfortable elbow range.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_077",
    "name": "Lying cable triceps extension",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Bench",
      "Straight cable bar"
    ],
    "tier": "isolation",
    "swapGroup": "tri_oh",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the upper arms stable and use a comfortable elbow range.",
    "position": "Lying",
    "unilateral": false
  },
  {
    "id": "repv_078",
    "name": "EZ-bar skull crusher",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell",
      "Bench",
      "EZ bar"
    ],
    "tier": "isolation",
    "swapGroup": "tri_oh",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the upper arms stable and use a comfortable elbow range.",
    "position": "Lying",
    "unilateral": false
  },
  {
    "id": "repv_079",
    "name": "Dumbbell skull crusher",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "tri_oh",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the upper arms stable and use a comfortable elbow range.",
    "position": "Lying",
    "unilateral": false
  },
  {
    "id": "repv_080",
    "name": "Incline EZ-bar triceps extension",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell",
      "Bench",
      "EZ bar"
    ],
    "tier": "isolation",
    "swapGroup": "tri_oh",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Keep the upper arms stable and use a comfortable elbow range.",
    "position": "Incline",
    "unilateral": false
  },
  {
    "id": "repv_081",
    "name": "Close-grip barbell bench press",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "tri_push",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the elbows with controlled movement and stable wrists.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_082",
    "name": "Dumbbell triceps kickback",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "isolation",
    "swapGroup": "tri_push",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the elbows with controlled movement and stable wrists.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_083",
    "name": "Cable triceps kickback",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "tri_push",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the elbows with controlled movement and stable wrists.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_084",
    "name": "Machine triceps extension",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "isolation",
    "swapGroup": "tri_push",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the elbows with controlled movement and stable wrists.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_085",
    "name": "Tate press",
    "primary": "Triceps",
    "secondary": [],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "tri_push",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the elbows with controlled movement and stable wrists.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_086",
    "name": "Seated dumbbell wrist curl",
    "primary": "Forearms",
    "secondary": [],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "isolation",
    "swapGroup": "wrist_flex",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Support the forearm and move the wrist slowly.",
    "position": "Seated",
    "unilateral": false
  },
  {
    "id": "repv_087",
    "name": "Reverse dumbbell wrist curl",
    "primary": "Forearms",
    "secondary": [],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "isolation",
    "swapGroup": "wrist_extend",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Support the forearm and extend the wrist under light control.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_088",
    "name": "Behind-back barbell wrist curl",
    "primary": "Forearms",
    "secondary": [],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell"
    ],
    "tier": "isolation",
    "swapGroup": "wrist_flex",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Support the forearm and move the wrist slowly.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_089",
    "name": "Cable wrist curl",
    "primary": "Forearms",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Straight cable bar"
    ],
    "tier": "isolation",
    "swapGroup": "wrist_flex",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Support the forearm and move the wrist slowly.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_090",
    "name": "Cable reverse wrist curl",
    "primary": "Forearms",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Straight cable bar"
    ],
    "tier": "isolation",
    "swapGroup": "wrist_extend",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Support the forearm and extend the wrist under light control.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_091",
    "name": "Wrist roller",
    "primary": "Forearms",
    "secondary": [],
    "equipment": "Wrist roller",
    "requiredEquipment": [
      "Wrist roller",
      "Weight plates"
    ],
    "tier": "isolation",
    "swapGroup": "wrist_flex",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Support the forearm and move the wrist slowly.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_092",
    "name": "Plate pinch hold",
    "primary": "Forearms",
    "secondary": [],
    "equipment": "Weight plates",
    "requiredEquipment": [
      "Weight plates"
    ],
    "tier": "isolation",
    "swapGroup": "grip",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "duration",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a secure grip and controlled posture.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_093",
    "name": "Farmer carry",
    "primary": "Forearms",
    "secondary": [
      "Back",
      "Abs"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "isolation",
    "swapGroup": "grip",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "distance",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a secure grip and controlled posture.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_094",
    "name": "Towel dead hang",
    "primary": "Forearms",
    "secondary": [],
    "equipment": "Pull-up bar",
    "requiredEquipment": [
      "Pull-up bar",
      "Towel"
    ],
    "tier": "isolation",
    "swapGroup": "grip",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "duration",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a secure grip and controlled posture.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_095",
    "name": "Dumbbell forearm pronation and supination",
    "primary": "Forearms",
    "secondary": [],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "isolation",
    "swapGroup": "forearm_rotation",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use light resistance and rotate the forearm slowly.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_096",
    "name": "Barbell front squat",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell"
    ],
    "tier": "compound",
    "swapGroup": "squat",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace and keep the feet stable; use a comfortable depth.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_097",
    "name": "Hack squat machine",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines",
      "Hack squat machine"
    ],
    "tier": "compound",
    "swapGroup": "squat",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace and keep the feet stable; use a comfortable depth.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_098",
    "name": "Pendulum squat",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines",
      "Pendulum squat machine"
    ],
    "tier": "compound",
    "swapGroup": "squat",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace and keep the feet stable; use a comfortable depth.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_099",
    "name": "Belt squat",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines",
      "Belt squat machine"
    ],
    "tier": "compound",
    "swapGroup": "squat",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace and keep the feet stable; use a comfortable depth.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_100",
    "name": "Safety-bar squat",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell",
      "Safety squat bar"
    ],
    "tier": "compound",
    "swapGroup": "squat",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace and keep the feet stable; use a comfortable depth.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_101",
    "name": "Smith front squat",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Smith",
    "requiredEquipment": [
      "Smith"
    ],
    "tier": "compound",
    "swapGroup": "squat",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace and keep the feet stable; use a comfortable depth.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_102",
    "name": "Cyclist squat",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell"
    ],
    "tier": "compound",
    "swapGroup": "squat",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace and keep the feet stable; use a comfortable depth.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_103",
    "name": "Dumbbell walking lunge",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "compound",
    "swapGroup": "lunge",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control the step and keep the front foot stable.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_104",
    "name": "Dumbbell forward lunge",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "compound",
    "swapGroup": "lunge",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control the step and keep the front foot stable.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_105",
    "name": "Dumbbell reverse lunge",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "compound",
    "swapGroup": "lunge",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control the step and keep the front foot stable.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_106",
    "name": "Dumbbell lateral lunge",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "compound",
    "swapGroup": "lunge",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control the step and keep the front foot stable.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_107",
    "name": "Dumbbell step-up",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells",
      "Step platform"
    ],
    "tier": "compound",
    "swapGroup": "squat",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace and keep the feet stable; use a comfortable depth.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_108",
    "name": "Single-leg leg press",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "compound",
    "swapGroup": "squat",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace and keep the feet stable; use a comfortable depth.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_109",
    "name": "Single-leg leg extension",
    "primary": "Quads",
    "secondary": [],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "isolation",
    "swapGroup": "quad_iso",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control both phases without kicking or bouncing.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_110",
    "name": "Spanish squat",
    "primary": "Quads",
    "secondary": [
      "Glutes"
    ],
    "equipment": "Resistance bands",
    "requiredEquipment": [
      "Resistance bands"
    ],
    "tier": "compound",
    "swapGroup": "squat",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Brace and keep the feet stable; use a comfortable depth.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_111",
    "name": "Single-leg dumbbell Romanian deadlift",
    "primary": "Hamstrings",
    "secondary": [
      "Glutes",
      "Back"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "compound",
    "swapGroup": "hinge",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Hinge at the hips with a controlled trunk position.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_112",
    "name": "B-stance dumbbell Romanian deadlift",
    "primary": "Hamstrings",
    "secondary": [
      "Glutes",
      "Back"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "compound",
    "swapGroup": "hinge",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Hinge at the hips with a controlled trunk position.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_113",
    "name": "Barbell good morning",
    "primary": "Hamstrings",
    "secondary": [
      "Glutes",
      "Back"
    ],
    "equipment": "Barbell",
    "requiredEquipment": [
      "Barbell"
    ],
    "tier": "compound",
    "swapGroup": "hinge",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Hinge at the hips with a controlled trunk position.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_114",
    "name": "Nordic hamstring curl",
    "primary": "Hamstrings",
    "secondary": [],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight",
      "Nordic curl anchor"
    ],
    "tier": "isolation",
    "swapGroup": "ham_iso",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control knee flexion and avoid jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_115",
    "name": "Glute-ham raise",
    "primary": "Hamstrings",
    "secondary": [],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines",
      "Glute-ham developer"
    ],
    "tier": "isolation",
    "swapGroup": "ham_iso",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control knee flexion and avoid jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_116",
    "name": "Slider hamstring curl",
    "primary": "Hamstrings",
    "secondary": [],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight",
      "Sliders"
    ],
    "tier": "isolation",
    "swapGroup": "ham_iso",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control knee flexion and avoid jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_117",
    "name": "Stability-ball hamstring curl",
    "primary": "Hamstrings",
    "secondary": [],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight",
      "Stability ball"
    ],
    "tier": "isolation",
    "swapGroup": "ham_iso",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control knee flexion and avoid jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_118",
    "name": "Single-leg standing machine curl",
    "primary": "Hamstrings",
    "secondary": [],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "isolation",
    "swapGroup": "ham_iso",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control knee flexion and avoid jerking.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_119",
    "name": "Standing cable leg curl with ankle cuff",
    "primary": "Hamstrings",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Ankle cuff"
    ],
    "tier": "isolation",
    "swapGroup": "ham_iso",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control knee flexion and avoid jerking.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_120",
    "name": "Kettlebell Romanian deadlift",
    "primary": "Hamstrings",
    "secondary": [
      "Glutes",
      "Back"
    ],
    "equipment": "Kettlebell",
    "requiredEquipment": [
      "Kettlebell"
    ],
    "tier": "compound",
    "swapGroup": "hinge",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Hinge at the hips with a controlled trunk position.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_121",
    "name": "Smith hip thrust",
    "primary": "Glutes",
    "secondary": [
      "Hamstrings"
    ],
    "equipment": "Smith",
    "requiredEquipment": [
      "Smith",
      "Bench"
    ],
    "tier": "compound",
    "swapGroup": "glute",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the hips without excessive lower-back arching.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_122",
    "name": "Single-leg bodyweight hip thrust",
    "primary": "Glutes",
    "secondary": [
      "Hamstrings"
    ],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight",
      "Bench"
    ],
    "tier": "compound",
    "swapGroup": "glute",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the hips without excessive lower-back arching.",
    "position": "Varies",
    "unilateral": true
  },
  {
    "id": "repv_123",
    "name": "Cable glute kickback",
    "primary": "Glutes",
    "secondary": [
      "Hamstrings"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Ankle cuff"
    ],
    "tier": "compound",
    "swapGroup": "glute",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Extend the hips without excessive lower-back arching.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_124",
    "name": "Cable hip abduction",
    "primary": "Abductors",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Ankle cuff"
    ],
    "tier": "isolation",
    "swapGroup": "hip_abduct",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control hip movement without rocking the torso.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_125",
    "name": "Seated hip abduction machine",
    "primary": "Abductors",
    "secondary": [],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "isolation",
    "swapGroup": "hip_abduct",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control hip movement without rocking the torso.",
    "position": "Seated",
    "unilateral": false
  },
  {
    "id": "repv_126",
    "name": "Seated hip adduction machine",
    "primary": "Adductors",
    "secondary": [],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "isolation",
    "swapGroup": "hip_adduct",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a comfortable range and controlled hip movement.",
    "position": "Seated",
    "unilateral": false
  },
  {
    "id": "repv_127",
    "name": "Cable hip adduction",
    "primary": "Adductors",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Ankle cuff"
    ],
    "tier": "isolation",
    "swapGroup": "hip_adduct",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a comfortable range and controlled hip movement.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_128",
    "name": "Lateral band walk",
    "primary": "Abductors",
    "secondary": [],
    "equipment": "Resistance bands",
    "requiredEquipment": [
      "Resistance bands"
    ],
    "tier": "isolation",
    "swapGroup": "hip_abduct",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control hip movement without rocking the torso.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_129",
    "name": "Banded clamshell",
    "primary": "Abductors",
    "secondary": [],
    "equipment": "Resistance bands",
    "requiredEquipment": [
      "Resistance bands"
    ],
    "tier": "isolation",
    "swapGroup": "hip_abduct",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Control hip movement without rocking the torso.",
    "position": "Lying",
    "unilateral": false
  },
  {
    "id": "repv_130",
    "name": "Cable pull-through",
    "primary": "Glutes",
    "secondary": [
      "Hamstrings",
      "Back"
    ],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Cable rope"
    ],
    "tier": "compound",
    "swapGroup": "hinge",
    "defaultSets": 3,
    "repRange": "8–12",
    "restSec": 120,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Hinge at the hips with a controlled trunk position.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_131",
    "name": "Seated calf raise machine",
    "primary": "Calves",
    "secondary": [],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "isolation",
    "swapGroup": "calf",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Raise and lower the heels slowly without bouncing.",
    "position": "Seated",
    "unilateral": false
  },
  {
    "id": "repv_132",
    "name": "Leg press calf raise",
    "primary": "Calves",
    "secondary": [],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "isolation",
    "swapGroup": "calf",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Raise and lower the heels slowly without bouncing.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_133",
    "name": "Smith machine calf raise",
    "primary": "Calves",
    "secondary": [],
    "equipment": "Smith",
    "requiredEquipment": [
      "Smith"
    ],
    "tier": "isolation",
    "swapGroup": "calf",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Raise and lower the heels slowly without bouncing.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_134",
    "name": "Donkey calf raise",
    "primary": "Calves",
    "secondary": [],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines"
    ],
    "tier": "isolation",
    "swapGroup": "calf",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Raise and lower the heels slowly without bouncing.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_135",
    "name": "Tibialis raise",
    "primary": "Tibialis",
    "secondary": [],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight"
    ],
    "tier": "isolation",
    "swapGroup": "tibialis",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Lift the forefoot with control.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_136",
    "name": "Forearm plank",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight"
    ],
    "tier": "isolation",
    "swapGroup": "core_hold",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "duration",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a steady trunk and breathe normally.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_137",
    "name": "Side plank",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight"
    ],
    "tier": "isolation",
    "swapGroup": "core_hold",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "duration",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a steady trunk and breathe normally.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_138",
    "name": "Dead bug",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight"
    ],
    "tier": "isolation",
    "swapGroup": "core_stability",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain controlled trunk position and breathe steadily.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_139",
    "name": "Bird dog",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight"
    ],
    "tier": "isolation",
    "swapGroup": "core_stability",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain controlled trunk position and breathe steadily.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_140",
    "name": "Ab wheel rollout",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight",
      "Ab wheel"
    ],
    "tier": "isolation",
    "swapGroup": "abs",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled range and avoid pulling the neck.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_141",
    "name": "Stability-ball rollout",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight",
      "Stability ball"
    ],
    "tier": "isolation",
    "swapGroup": "abs",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled range and avoid pulling the neck.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_142",
    "name": "Pallof press",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "core_stability",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain controlled trunk position and breathe steadily.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_143",
    "name": "Cable woodchop high-to-low",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "abs",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled range and avoid pulling the neck.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_144",
    "name": "Cable woodchop low-to-high",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Cables",
    "requiredEquipment": [
      "Cables",
      "Single cable handle"
    ],
    "tier": "isolation",
    "swapGroup": "abs",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled range and avoid pulling the neck.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_145",
    "name": "Dumbbell side bend",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "isolation",
    "swapGroup": "abs",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled range and avoid pulling the neck.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_146",
    "name": "Suitcase carry",
    "primary": "Abs",
    "secondary": [
      "Forearms"
    ],
    "equipment": "Dumbbells",
    "requiredEquipment": [
      "Dumbbells"
    ],
    "tier": "isolation",
    "swapGroup": "core_hold",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "distance",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a steady trunk and breathe normally.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_147",
    "name": "Weighted sit-up",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Weight plates",
    "requiredEquipment": [
      "Weight plates"
    ],
    "tier": "isolation",
    "swapGroup": "abs",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled range and avoid pulling the neck.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_148",
    "name": "Decline bench sit-up",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight",
      "Bench"
    ],
    "tier": "isolation",
    "swapGroup": "abs",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled range and avoid pulling the neck.",
    "position": "Decline",
    "unilateral": false
  },
  {
    "id": "repv_149",
    "name": "Captain's chair knee raise",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Machines",
    "requiredEquipment": [
      "Machines",
      "Captain's chair"
    ],
    "tier": "isolation",
    "swapGroup": "abs",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "reps",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Use a controlled range and avoid pulling the neck.",
    "position": "Varies",
    "unilateral": false
  },
  {
    "id": "repv_150",
    "name": "Hollow body hold",
    "primary": "Abs",
    "secondary": [],
    "equipment": "Bodyweight",
    "requiredEquipment": [
      "Bodyweight"
    ],
    "tier": "isolation",
    "swapGroup": "core_hold",
    "defaultSets": 3,
    "repRange": "12–15",
    "restSec": 60,
    "tracking": "duration",
    "reviewRequired": true,
    "demoAvailable": false,
    "cue": "Maintain a steady trunk and breathe normally.",
    "position": "Varies",
    "unilateral": false
  }
];
export const EXTRA_EQUIPMENT = ["Pair of cable handles","Single cable handle","Neutral grip attachment","Straight cable bar","Lat pulldown bar","T-bar row machine","Landmine attachment","Assisted pull-up machine","Cable rope","Preacher bench","EZ bar","V-bar attachment","Wrist roller","Weight plates","Towel","Hack squat machine","Pendulum squat machine","Belt squat machine","Safety squat bar","Step platform","Nordic curl anchor","Glute-ham developer","Sliders","Stability ball","Ankle cuff","Kettlebell","Ab wheel","Captain's chair"];
export function expandedAvailable(ex, equipment) { return ex?.tracking !== 'review' && (!ex?.tracking || ex.tracking === 'reps') && (ex?.requiredEquipment || [ex?.equipment]).every(item=>equipment.includes(item)); }
export function exerciseSearchText(ex) { return [ex.name,ex.primary,ex.equipment, ...(ex.secondary||[]), ...(ex.requiredEquipment||[]),ex.position,ex.swapGroup].filter(Boolean).join(' ').toLowerCase(); }
