# worker/AGENTS.md

Cloudflare Worker backend. This module is the only component allowed to talk to
OpenRouter; it reads usage data (wrangler.toml declares bindings: KV, D1, R2,
rate limiter) and serves it to the browser via the API client in `src/lib/api.ts`.

## Rules

- Never expose the OpenRouter API key to the client; secrets live in `.dev.vars` (gitignored) / CF secrets, never in source.
- API responses shape what `src/lib/api.ts` consumes — coordinate changes across both sides.
- Config in `wrangler.toml`; `.wrangler/` state is local-only.
