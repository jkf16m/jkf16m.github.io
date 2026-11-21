# src/lib/AGENTS.md

Data and language layer. This module provides i18n (en/es translation maps,
`useI18n` context) in `i18n*.ts`, currency formatting and exchange rates in
`currency.ts`, and the OpenRouter-backed API client in `api.ts`.

## Rules

- All user-facing text must go through i18n keys defined in `i18n-en.ts` / `i18n-es.ts`; feature modules must not hardcode copy. Keep both locales in sync — a key present in one must exist in the other.
- API calls go through the Cloudflare Worker (`worker/`); never call OpenRouter directly from the browser. `api.ts` is the only network module.
- Currency format: USD 6 decimals, MXN 2 decimals.
