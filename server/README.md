# REP AI private online preview
The Android app now supports general multi-turn text chat and photo-to-nutrition estimates using OpenAI Responses API via a Cloudflare Worker. The offline local coach and manual logging remain available. No provider secret is bundled into the app. The access code is a private preview credential entered at runtime and held only in memory. Do not publish it or share it with public APK users; public deployment requires per-user authentication, per-user quotas, abuse controls and a spending limit.
## Owner activation
1. Create a Cloudflare account/Workers subdomain and a scoped Workers deployment API token.
2. Create an OpenAI API project/key with billing and usage controls. ChatGPT subscription is separate.
3. In GitHub Settings > Environments create rep-ai-preview, restrict deployment access, add secrets CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, OPENAI_API_KEY, PREVIEW_ACCESS_CODE (random at least 24 characters).
4. Run Deploy REP AI backend (owner only) from Actions. Copy the actual HTTPS Worker URL from deploy output.
5. In app REP AI > Online enter URL and access code, connect, then ask a question. Connection health validates configuration, not actual model access. Test real chat and a meal photo.
The provider receives messages, optional minimized training context, and a resized photo only after user action. No full profile identity, raw photo metadata or full workout logs sent. Provider retention terms apply even with store:false. AI nutrition is an estimate; user may edit or discard. No current web search, no automatic data changes. Camera uses Capacitor Camera on Android, file capture fallback on browsers. Device camera and real provider calls not yet tested. Rate limit is per Cloudflare location, not a hard global spend cap; keep preview private. Public onboarding/identity and cloud sync are outside this update.

## Deployment verification
The deployment workflow now checks for the four required secrets, deploys on changes to backend files on main (or manual run), and performs live smoke tests of auth, Android CORS, text generation and vision using a synthetic nonfood test image. It publishes the verified URL in the job summary only after tests pass. The tests incur a small amount of provider usage. Set repository variable REP_AI_URL to the verified public HTTPS service URL, then rerun the APK build to prefill the endpoint. Do not set the preview access code as a VITE variable or commit it. This remains an owner-only preview, not a public multi-user AI service.

## Current product direction
The consumer APK now uses the local fitness coach only. The prior cloud service is retained as dormant owner-only experimental code, not connected to the app. Automatic deployment on push is disabled. No API credentials or live service are required.
