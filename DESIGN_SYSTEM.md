# REP PRISM — current design contract

This section supersedes the historical REP CULTURE 5.0 visual identity below.

- OLED: pure #000000 on the app canvas, screen backgrounds, and system theme color. No Obsidian gray, colored ambient wash, or gradient on empty OLED canvas. Glass reflections and photographic content may remain visible.
- Pearl: neutral light canvas with restrained static ambient illumination.
- Visual hierarchy: dominant page title, one clear primary action, supporting metrics, quiet secondary actions.
- Spacing: 8/16/24/32/40/48/64 CSS px; compact icon geometry, safe-area calculations, chart and anatomy dimensions, and calibrated optical control internals are exceptions.
- Typography: 12/16/24/32 CSS px equivalents in rem for labels/body/headings/display; preserve accessible font scaling and tabular numbers.
- Materials: retain the existing true optical renderer, neutral static fallback, no green interface accent, no heavy backdrop blur, no new animated background layer.
- Release gate: verify screenshots for both finishes across home, training, running, progress, body, exercise library, nutrition, profile, and dialogs; check text scaling, clipping, touch targets, contrast, scrolling, navigation, and fallback. No completion claim without device verification.

## Historical design reference (superseded)

# REP CULTURE 5.0 — locked visual identity

One design: matte #050506, off-white #f5f5f2, lime #c6ff2e / #a8e61d. Use semantic variables, editorial sans/italic serif headings, subtle ambient stream, thin borders, accessible input states. Existing user-selected styles and accent colors are overridden at render time; workout records and profile data are not erased. Motion and performance controls remain accessibility options, not alternative design themes.

The approved mockups guide the app layout. Actual data drives all charts and metrics. Instead of embedding mockup screenshots or athlete photos, the implementation uses original vector artwork and CSS lighting. The Coach uses a Three.js GPU particle renderer (9,000 balanced / 18,000 full), with orb, galaxy and neural morphs and touch interaction. Canvas fallback and static low-performance mode are retained. No guaranteed frame rate. Core React/Vite/Capacitor architecture retained. Offline deterministic REP coaching; no API keys. Meal photos are visual references only; text-based estimates remain editable.

Changes: onboarding, splash, logo, home mission, navigation, shared forms, workout rows and timer, coach, profile, charts, calendar, body and sheets via shared tokens. Existing functional modules preserved. Physical Android acceptance and visual comparison to concepts remain required. Future features should use this design system rather than adding new themes.

Home now includes data-driven nutrition rings, streak, weekly session count, activity and recorded lifts. Progress includes manually logged body-weight trends and record milestones; workout summary uses actual completed sets.
