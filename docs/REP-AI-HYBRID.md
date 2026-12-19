# REP AI hybrid agent — integration branch
This is an initial working-code integration, not a trained foundation model or a public AI release. Existing Cloudflare/OpenAI private preview supplies cloud chat and meal image estimates; see server/README.md for credentials and deployment. Do not embed API secrets in the APK.

## User flows
- REP AI > Auto / Online: connect to an authorized preview service. Clear supported actions execute locally, even online. Open-ended questions use the configured service when available; otherwise the local rule-based coach handles them. The user can select Local Coach to avoid cloud chat.
- Speak: choose a recognition language, grant microphone access, review the transcript, then Send. Optional auto-send is off by default; enable it to execute recognized commands without typing. Spoken replies are optional.
- Android 12+ offline speech requires available on-device recognition and installed language support. Online recognition may use the device speech provider. Desktop browser speech is supported only where Web Speech is available. Offline command parsing is English only.
- Start workout; I completed flat barbell bench press, 60 kg, 12 reps for 3 sets; second set, same weight, 10 reps; undo last set; finish workout. Use the exact exercise name if ambiguous. Existing workout rows must contain enough uncompleted sets.
- My weight today is 55 kg; I drank 500 ml of water; I slept for seven hours; my arms are 12 inches; start a 90-second rest timer.
- I ate 6 eggs and 200 g cooked rice; confirm meal. Only explicitly portioned supported foods receive a local estimate; other meals open the editable review dialog. Estimates omit unreported oils and ingredients.
- Workouts, hydration, measurements and meals update existing local storage. Actions do not send the command to the online model. Undo is limited to the last voice-logged set during the active session. Sleep is self-reported, not sensor-derived.

## Verification and remaining scope
Run npm test, npm run build, and npm run cap:sync (after creating the Android project if necessary). CI builds an Android debug APK. Verify microphone permission, on-device speech, language availability, offline/online switching, spoken confirmation, duplicate prevention, storage failures, and actual cloud provider calls on physical Android hardware before public release.
Not included: custom model training, public multi-user authentication/quotas, cloud sync, general online model function calling, Hindi/Telugu command parsing, continuous wake-word listening, live exercise form tracking, predictive digital twin, wearables, or research retrieval. These require independent implementation and validation. No claim of medical accuracy.
