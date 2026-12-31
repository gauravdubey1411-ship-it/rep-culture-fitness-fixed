# REP GOOGLE CONNECT — preview foundation

Decision: Google AI Mode is the sole intended external inference provider. This branch does not modify the existing application or deploy any service. The legacy OpenAI owner-preview backend is untouched and must not be used for the new public experience.

## What works in this code
- Shared meal prompt, schema, strict validation, estimated nutrition draft.
- Stateless MCP draft_meal tool. It never reads or writes account records, receives no images directly, and does not call Google or an LLM.
- Existing meal logger can consume the validated fields in a later integration; no direct save yet.

## Official integration gates
1. Obtain Connected Apps preview access and verified domain in Google Connected Console. https://developers.google.com/connected-apps/gpc
2. Choose Search AI Mode availability if permitted. Google invokes REP tools; REP cannot programmatically invoke consumer AI Mode via existing Google login.
3. Build user-scoped OAuth 2.1 with PKCE and secure account linking. Current app state is local; implement opt-in authenticated sync or an explicitly supported handoff. Do not publish an unauthenticated record-writing endpoint.
4. Integrate confirmed meal drafts into the existing app, with corrections, source provenance, idempotency, clear consent, and age-appropriate handling.
5. Deploy staging HTTPS, test with Google Developer Mode, verify real account/device and nutritional uncertainty, submit for Google review.
6. Only after verification, add public UI and replace old external AI wiring. No unsupported session automation, cookie access, API keys for customers, or paid services without owner approval.

## Verification
Run npm test. Preview module is not a complete MCP production implementation or registered connected app. No all-device, free-unlimited, autonomous query or approval guarantees.
