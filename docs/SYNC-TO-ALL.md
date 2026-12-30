# Bibipet History — SYNC TO ALL

## Source of truth
- Website source: GitHub `main` branch.
- Static production targets: Render and Vercel, linked to this repository's `main` branch.
- Backend source: `supabase/functions/bibipet-visitor-api/index.ts`.
- Supabase project ref: `aqvnqdziuojbsczthtnn`.

## Automatic behavior
1. A commit to `main` is the canonical website change.
2. Render auto-deploys commits from `main` (autoDeploy is enabled).
3. Vercel production is Git-connected to this repository; the release-history workflow waits for Vercel production success before recording a LIVE version.
4. The Sync To All health workflow checks Render, Vercel, and the Supabase version endpoint after pushes and every 30 minutes. Failed checks fail the GitHub Actions run and trigger normal repository workflow notifications.
5. Changes to the tracked Supabase function trigger the Supabase deployment workflow.

## One-time credential still required
GitHub Actions cannot read a Supabase personal access token from the connected Supabase account. Add a Supabase Access Token as a repository Actions secret named `SUPABASE_ACCESS_TOKEN` (Repository Settings → Secrets and variables → Actions). Never put the token in source files, chat, or commit history. Until this secret exists, the Edge Function workflow deliberately skips deployment and reports a warning; it does not overwrite the live function.

## Safety rules
- Never mirror provider-generated output over the canonical GitHub source.
- Do not mirror Supabase database records into Neon or vice versa; they are separate data domains and schemas.
- Do not publish an Android APK or store release from website changes.
- Health checks do not force visitors to reload, navigate, or lose scroll/session state.
- A deployment is complete only after provider success and a successful live endpoint check.
- Do not enable paid plans or paid services as part of this workflow.
