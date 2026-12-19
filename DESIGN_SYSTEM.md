# REP CULTURE 5.0 — locked visual identity

One design: matte #050506, off-white #f5f5f2, lime #c6ff2e / #a8e61d. Use semantic variables, editorial sans/italic serif headings, subtle ambient stream, thin borders, accessible input states. Existing user-selected styles and accent colors are overridden at render time; workout records and profile data are not erased. Motion and performance controls remain accessibility options, not alternative design themes.

The approved mockups guide the app layout. Actual data drives all charts and metrics. Instead of embedding mockup screenshots or athlete photos, the implementation uses original vector artwork and CSS lighting. The Coach uses a Three.js GPU particle renderer (9,000 balanced / 18,000 full), with orb, galaxy and neural morphs and touch interaction. Canvas fallback and static low-performance mode are retained. No guaranteed frame rate. Core React/Vite/Capacitor architecture retained. Offline deterministic REP coaching; no API keys. Meal photos are visual references only; text-based estimates remain editable.

Changes: onboarding, splash, logo, home mission, navigation, shared forms, workout rows and timer, coach, profile, charts, calendar, body and sheets via shared tokens. Existing functional modules preserved. Physical Android acceptance and visual comparison to concepts remain required. Future features should use this design system rather than adding new themes.

Home now includes data-driven nutrition rings, streak, weekly session count, activity and recorded lifts. Progress includes manually logged body-weight trends and record milestones; workout summary uses actual completed sets.
