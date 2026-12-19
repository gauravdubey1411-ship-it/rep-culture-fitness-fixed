# Refinement pass 1

- Active workout snapshot stored with regular state, recovered on relaunch. Rest deadline uses wall clock; native background alarm not implemented. Storage write errors visible.
- Explicit set validation; no arbitrary first-session loads. Completed sets protected from edits, swaps and removal. Active plan/unit/reset changes guarded.
- Date-based streak; measured duration; backup validation.
- Automated reliability tests added to CI. Physical Android acceptance still required.

# Refinement pass 2

- Equipment availability now includes bench, pull-up bar, dip bars and resistance bands. Expanded floor/dumbbell/bodyweight options, explicit omitted-exercise messages, strict swap and search filtering, reversible plan adaptation. Missing muscle coverage is not fabricated.
- Fixed local coach streak scope and capped recommended sessions to available days; beginner volume reduced. Tests evaluate actual app planning code against 10,230 equipment/template combinations, plus reversibility, swaps and recommended days. CI result pending.

# Refinement pass 3

- Fixed duplicate quick-meal IDs, added diet-compatible suggestions and basic affordable-food presets (illustrative nutrition estimates, not verified prices), profile edits with explicit plan rebuild, validation and corrupt-storage recovery. Backup restore can resume a valid saved session. Plate calculator rejects impossible and extreme input; Time Crunch never increases set counts; auto-cap no longer claims guaranteed success. Ivory contrast and cross-theme styles tightened. No claim of real-device testing.

# Build verification

- Pass 1: run 50466512570 passed unit tests, Vite compilation and APK generation.
- Pass 2: run 50466672117 passed automated tests and Vite build; Android Gradle failed due to Maven Central HTTP 429 rate limiting, not a source compile error.
- Pass 3: run 50466917107 passed automated tests and Vite build as inspected; APK packaging pending at that check.
- Build workflow now serializes runs per branch, caches Gradle dependencies, and retries only transient download failures. Physical device testing, Android background notification guarantees, durable database migration and full visual acceptance remain open.

# NEXOVATE-inspired intelligence update
Local coaching replaces the consumer cloud connection UI. Website-inspired near-black hero, mint/violet mobile Canvas particles, daily tip and functional topic cards; original brand and seven styles retained. Recorded-set progression, recovery suggestions, local meal camera reference and editable text estimates; no automatic image recognition. Backend deployment is manual only; no provider dependency. Android testing pending.

## 5.1.0 / Website-to-app visual correction
Shared lime R mark, native launcher resource, generated athlete artwork from approved reference, animated onboarding hero and ambient light, dashboard art, scroll reveals and pointer lighting. Visible build label and monotonically increasing Android versionCode. CI compares every dist asset to the APK's bundled assets and runs a mobile Chromium onboarding/route smoke test on the extracted bundle. This is not physical Android verification. Existing app storage key and application ID are preserved. Do not uninstall without backup. Website's historical release is not the new APK.
