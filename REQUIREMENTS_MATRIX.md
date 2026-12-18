# REP CULTURE — Obsidian Prism
Initial implementation, not production-certified. MASTER_SPEC.md and AGENTS.md absent at baseline. Existing React/Capacitor architecture preserved.

| Area | Evidence | Status |
|---|---|---|
| Build repair | App.jsx duplicate removed, CI updated | Build pending |
| Branding, header, splash | App.jsx, prism.jsx | CSS/SVG; native launcher pending |
| Seven styles | obsidian-prism.css | Distinct shared CSS materials; real refraction and full screen-specific styles pending |
| Studio | PrismStudio | Language, accent, density, motion, performance, flashlight; other customization pending |
| Onboarding | OnboardingFlow | Five steps, persisted step, goal-based split |
| Dashboard, dock, menu | App.jsx, prism.jsx | Real next workout, sliding dock, working existing module routes |
| Split studio | SplitEditor | Edit days, exercises, sets, reps, rest, reorder; ten named selectable templates including Custom; legacy templates retained |
| Workout and local coach | Existing app | Preserved; online AI not configured |
| Body Lab | BodyLab | Manual measurements and 2D muscle map, not 3D or scans |
| Progress | Existing history | New installs empty; known seeded demo records removed on upgrade; actual records preserved |
| Nutrition, hydration | Existing meal log, Hydration | Local logging; budget planning pending |
| Calendar | TrainingCalendar | Actual history, next rotation, manual scheduling, rest, missed dates and reschedule; merge and automatic rotation calendar pending |
| Vision, Academy, Skill Trees, Events, Seasons, Rewind, community, athlete inspiration | — | Not implemented |
| Creator | Existing card export | Native sharing unverified |
| Motion | CSS | Hover, reveal, stagger, morph, spotlight, sliding dock; remaining animations pending |
| Sound/haptics | Existing timer | Native haptic expansion pending |
| Android | Workflow | Physical testing pending |

Never mark compilation as complete. Verify persistence, accessibility, offline operation and Android device behavior before release.
