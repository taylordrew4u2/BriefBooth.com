# BriefBooth operations

This runbook describes the current Google Calendar/Google Meet release. Historical provider migrations and QA reports remain in the repository for audit history; they are not current setup instructions.

## Current services

- Static frontend and narrow request gateway: the existing Cloudflare Pages project.
- Accounts and legacy booking data: the existing Supabase project.
- Current 4u Digital bookings: the existing Cloudflare D1 recovery database.
- Online meeting creation and availability: Google Calendar with Google Meet, after the consultant authorizes their own Google account.
- Email: existing Brevo configuration.
- Payment processing is not used for 4u Digital consultation requests. No paid infrastructure or automatic paid fallback is configured. Free provider capacity is finite; do not describe it as unlimited.

Keep the existing Cloudflare Pages project, D1 binding, Supabase project, domains, and account credentials. Do not create replacement services or change billing settings for routine releases.

## Local build

Use Node.js 22 or later. Copy `.env.example` to `.env.local` and configure the existing public Supabase URL and publishable key. Private provider credentials must remain in their current server-side secret stores; never put them in `NEXT_PUBLIC_` variables or commit them.

```sh
npm ci
npm run lint
npm test
npm run build
```

`npm run build` writes the static site to `out/`, packages the Cloudflare Worker and writes route configuration. `wrangler.jsonc` binds the existing D1 database; preserve this binding during deployment.

## Database changes

The production database is already provisioned. Never replay `supabase/schema.sql` or historical migrations against it. Apply only the reviewed, new migration using the existing Supabase project. Before changing data, inspect the affected tables and preserve client booking records unless the requested change explicitly removes them.

The current release accepts only Google Meet or in-person service modes. The legacy-integration removal migrations revoke its RPC access, remove its credentials and meeting rows, stop its scheduled job, reject new writes in that mode, and deactivate service records that had no usable remaining meeting option. Booking history is retained.

## Deploy to the existing Pages project

This is a Direct Upload deployment to the already configured project:

```sh
npm run build
npx wrangler pages deploy out --project-name briefbooth --branch main
```

Do not create a new Pages project, database, account, or paid plan. Preserve `wrangler.jsonc`, `_redirects`, `_headers`, `_routes.json`, and the generated `_worker.js`.

After deployment, verify the real 4u Digital booking link, Google Meet-only service choice, appointment request screen, privacy page, support page, and a removed route. Check that arbitrary booking and management URLs still resolve through their static shells. Confirm that private routes retain their no-cache and no-index headers.

## Booking and email behavior

Clients request a consultation inside BriefBooth without needing an account or payment. The business owner reviews requests before confirmation. Google Calendar/Meet handling requires the consultant's own Google authorization. Email provider acceptance does not guarantee inbox placement; inspect actual delivery records when diagnosing mail.

The existing free provider plans have finite quotas. If a provider blocks service, diagnose the cause and report it clearly. Do not silently add another provider, paid plan, trial, or claim unlimited capacity.
