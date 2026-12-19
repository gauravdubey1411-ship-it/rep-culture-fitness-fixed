# REP AI — integration and verification
Working source integration on rep-ai-hybrid-agent, not a trained foundation model or a verified public release.

## App features
- Auto routes supported logging actions locally and uses the connected private provider for general questions. If a provider call fails, a visibly labeled local answer is returned; unsupported local questions receive a limitation notice.
- Voice recognition and TTS require device support; Android 12+ on-device recognition is conditional on installed language packs. Selected Hindi, Telugu and Hinglish commands map to the same validated actions; this is not full multilingual conversation offline. Voice auto-send is opt-in. Speech can be interrupted; spoken responses are optional.
- Workouts, explicit set counts, rest timers, hydration, weight, sleep and measurements use the existing data store. Rapid identical commands are blocked for 2.5 seconds. Review meal estimates before saving. Undo only covers the last voice-logged active-session set. Test storage failures and duplicate prevention on hardware.
- REP AI > Intelligence: actual logged workout totals, recovery check-ins, Epley estimates from comparable loaded sets, descriptive weight trends (adult only), and a seven-day calendar preview. Nothing predicts medical outcomes or guarantees future progress. Existing scheduled/completed sessions are preserved. User confirms the calendar plan.
- Coach tone is supplied to the online provider; chat retention is locally controlled. The app can clear AI conversations without clearing workout history. Cloud profile context remains opt-in.
- REP Form beta: the build downloads a pinned MediaPipe pose model and packages it with its runtime. The camera is opt-in; no frames saved or uploaded by REP CULTURE. MediaPipe may send usage metrics (see https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker). Counts/angles are approximate for curls, squats and push-ups. No form safety score, diagnosis or automatic workout save. Android camera compatibility, offline operation, rep counting accuracy and battery impact require physical-device testing.
- REP Research provides curated resource links, not live citation retrieval.

## Backend and admin activation
See server/README.md. Deploy the new Worker only after owner secrets and provider billing controls are configured. The Durable Object reserves requests globally per UTC day, with default cap 100; it is a request count, not a monetary spending guarantee. No prompts, images, athlete identifiers or local workout logs are stored in aggregate metrics. Set a distinct ADMIN_METRICS_TOKEN (32+ random characters) as a Worker secret and allow the exact authenticated admin website origin via ALLOWED_ORIGINS. Never embed either token in app or admin source. The separate private rep-culture-admin repo has the metrics panel; it needs the existing Supabase owner configuration and the deployed Worker. Preview credentials do not authorize admin metrics.

## Custom model
See training/README.md. The seed dataset is synthetic and only for smoke testing. No GPU training or proprietary inference deployment was performed. Do not ship smoke weights.

## Release gate
Run npm test and npm run build, then verify Android debug APK. The initial voice foundation build passed; the larger upgrade needs its own successful build. Test on physical Android devices with supported and unsupported speech/camera capabilities, airplane mode, reconnects, provider failure, permissions, rotation/backgrounding, storage, private admin access, and camera count accuracy. Public service requires per-user authentication, quotas, privacy review, and abuse safeguards; wearable/Health Connect integration, continuous conversation, live research retrieval, independent model serving and production release verification are outstanding.
