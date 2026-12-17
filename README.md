# REP CULTURE FITNESS OS 4.2

Offline-first React + Vite + Tailwind + Capacitor 6 fitness app.

## What's included
- Home, Workout, REP AI, Progress and Profile sections.
- Offline workout logging with sets, reps, load, RIR, rest timer and PR tracking.
- Exercise database with equipment-aware substitutions.
- Fractional weekly volume audit and Auto-Cap.
- Time Crunch session compression.
- Offline nutrition logging and macro estimates.
- Progress charts, session history and share card.
- Theme studio, local persistence and JSON backup/import.
- REP AI local coaching engine.

## Version 4.2 update
The Build My Split recommender now considers:
- 3–6 available training days.
- Goal and priority muscle group.
- Beginner, intermediate or advanced experience.
- Fixed, flexible or unpredictable schedules.
- 30, 45, 60 or 75-minute session duration.
- Preferred structure: Auto, PPL, Upper/Lower, Arnold-style or Full Body.
- RIR guidance and scheduling notes.

The recommendation remains reviewable and is only applied after the user confirms. This is deterministic on-device coaching logic, not a cloud generative AI model. Body-type labels are not used as a substitute for actual training history, measurements, performance and recovery.

## Scope decision
Gym memberships, paid subscriptions, membership billing and paywalls are intentionally **not included** in this version. The current priority is the individual fitness experience and core coaching engine. Community and gym discovery can be developed later without requiring paid memberships.

## Run locally
Requires Node.js 20+ and internet access for the first dependency install.

```bash
npm install
npm run dev -- --host
```

## Build web app
```bash
npm run build
```

## Build Android APK
Install Android Studio / Android SDK and JDK 17, then run:

```bash
npm install
npm run build
npx cap add android   # only if android/ does not exist
npx cap sync android
npx cap open android
```

In Android Studio choose **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## GitHub Actions APK build
The repository includes `.github/workflows/build-apk.yml`. Push the project to a private GitHub repository, open **Actions → Build REP CULTURE APK → Run workflow**, then download the `rep-culture-debug-apk` artifact after the workflow succeeds.

## Data and AI notes
- User data is stored locally in browser/app storage in this build.
- JSON export/import is available for backup.
- The local REP AI uses deterministic rules and the user's locally logged data.
- Nutrition estimates and training suggestions are guidance, not medical advice. Users should adjust for injuries, pain, health conditions and qualified professional advice.
- This build does not provide cloud account sync, real AI photo recognition, native background step tracking or a hosted social backend.
