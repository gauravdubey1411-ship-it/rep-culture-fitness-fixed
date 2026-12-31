# REP GOOGLE CONNECT — preview foundation

Decision: Google AI Mode is the sole intended external inference provider. This branch adds an explicitly manual, adult-only preview import in the existing meal logger, but does not deploy any service. The legacy OpenAI owner-preview backend is untouched and must not be used for the new public experience.

## What works in this code
- Shared meal prompt, schema, strict validation, estimated nutrition draft.
- Stateless MCP draft_meal tool. It never reads or writes account records, receives no images directly, and does not call Google or an LLM.
- An adult user can manually copy the meal prompt to Google AI Mode, paste the returned JSON or MCP draft, review and edit the estimate, and save via the existing meal logger. This is not account linking or automatic photo transfer. The imported source is user-reported, not authenticated Google provenance.

## Official integration gates
1. Obtain Connected Apps preview access and verified domain in Google Connected Console. https://developers.google.com/connected-apps/gpc
2. Choose Search AI Mode availability if permitted. Google invokes REP tools; REP cannot programmatically invoke consumer AI Mode via existing Google login.
3. Build user-scoped OAuth 2.1 with PKCE and secure account linking. Current app state is local; implement opt-in authenticated sync or an explicitly supported handoff. Do not publish an unauthenticated record-writing endpoint.
4. Integrate confirmed meal drafts into the existing app, with corrections, source provenance, idempotency, clear consent, and age-appropriate handling.
5. Deploy staging HTTPS, test with Google Developer Mode, verify real account/device and nutritional uncertainty, submit for Google review.
6. Only after verification, add public UI and replace old external AI wiring. No unsupported session automation, cookie access, API keys for customers, or paid services without owner approval.

## Verification
Run npm test. Preview module is not a complete MCP production implementation or registered connected app. No all-device, free-unlimited, autonomous query or approval guarantees.

## Owner onboarding and policy (checked 2026-12-31)
- Owner: sign in to https://connected.google.com/ using the NEXOVATE developer account, review program agreement, confirm an eligible app category supports nutrition logging before creating an app (category cannot change). Do not invent a category.
- Obtain domain verification challenge, confirm HTTPS staging endpoint ownership, provide 512px brand icon, actual supported capabilities, terms and privacy URLs. Google requires at least three qualifying capabilities; don't claim unfinished ones.
- Configure user-delegated OAuth before any user-scoped record access; no shared credentials or unauthenticated write tools.
- Google explicitly prohibits agent-to-agent integrations. Keep REP's connected service deterministic: nutrition draft validation and confirmed fitness record actions. Do not attempt to call AI Mode from another autonomous agent. See https://developers.google.com/connected-apps/connected-apps-policy and https://developers.google.com/connected-apps/gpc/prerequisites.
- Interim import is optional, manual, and not the final user experience. No public launch without owner approval, Google eligibility and end-to-end testing.

## Security update
The MCP default entrypoint is now protected by an OAuth resource-server gateway; see [authorization design](GOOGLE_CONNECT_AUTH.md). The authorization provider, live consent flow and account record access are not configured. The local/manual handoff remains unchanged.

## Local review and save update
The adult-only manual preview now displays recognized food items and editable portions, requires explicit confirmation of all four nutrition totals, and uses a stable ID per review to prevent duplicate saves/XP awards. The existing meal log labels imported entries as reviewed AI estimates. The record stores only the reviewed name, nutrient totals, date, time and provenance, not the photo or raw AI output. Portion edits do not recalculate totals; users must correct them before saving. This is local app functionality, not an automatic Google handoff or account-scoped cloud write.
