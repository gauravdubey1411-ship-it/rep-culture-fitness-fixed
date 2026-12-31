# OAuth resource-server integration (staging only)

The existing NEXOVATE OS Supabase project was inspected without reading user records or modifying it. It contains shared admin and REP account tables. Supabase Auth supports OAuth 2.1/PKCE but its documented standard OAuth flow does not support custom application scopes, and default access tokens can reach user-authorized data across the project. Do not enable external OAuth clients on that shared project until all policies and token isolation have been independently audited. Do not accept a Google sign-in ID token as authorization to access REP records.

## Implemented here
The default MCP entrypoint denies requests until configured, exposes RFC 9728 protected-resource discovery, and checks bearer tokens with a trusted OAuth introspection service (RFC 7662). Active status, issuer, single exact resource audience, approved OAuth client, user subject, expiry (maximum one hour remaining), token type and meal:draft permission are all mandatory. No token cache, redirect following, or record access. Read/write fitness records are not exposed. Scope and token checks are implemented at the resource server, not an OAuth authorization server.

## Required configuration
Set these only in staging environment variables/secrets, never in the app or GitHub:
- REP_MCP_RESOURCE: exact canonical HTTPS MCP URL ending /mcp.
- REP_OAUTH_ISSUER: trusted canonical HTTPS issuer URL.
- REP_OAUTH_INTROSPECTION_URL: RFC 7662 endpoint on the issuer's origin.
- REP_OAUTH_GOOGLE_CLIENT_ID: registered Google delegated OAuth client ID.
- REP_OAUTH_INTROSPECTION_CLIENT_ID / REP_OAUTH_INTROSPECTION_SECRET: separate confidential resource-server introspection credentials.

Choose an authorization server that supports resource-bound tokens, custom scopes, confidential introspection, authorization-code + S256 PKCE, refresh and revocation. Verify actual introspection response fields (iss, aud, active, client_id, sub, exp, token_type, scope). The current Supabase project is NOT an approved implementation of that contract. No identity service selected or registered yet; no paid resources provisioned. Add a dedicated isolated authorization environment or a vetted compatible provider after confirming costs and Google's eligibility. Google redirects must be registered exactly, not wildcarded. Consent and real account linking remain unimplemented.

Before exposing record reads/writes, implement user-specific storage, opt-in sync, account unlink/delete, permission consent, per-user ownership checks, idempotent writes, and actual user confirmation. Verify with two test users and revoked/expired tokens. Do not advertise or claim these capabilities until tested.

Sources: https://developers.google.com/connected-apps/mcp/oauth ; https://developers.google.com/connected-apps/mcp/server-optimization ; https://supabase.com/docs/guides/auth/oauth-server/oauth-flows ; https://www.rfc-editor.org/rfc/rfc7662 ; https://www.rfc-editor.org/rfc/rfc9728 .
