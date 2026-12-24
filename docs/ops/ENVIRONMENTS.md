# Environments (verified 2026-12-01)

| Environment | Database | How it is reached |
|---|---|---|
| Development (agent sandbox) | Lovable Cloud database | dev server on :8080 |
| Preview | Lovable Cloud database (same) | id-preview URL |
| Future production (published app) | Lovable Cloud database (same) | not published yet |
| Staging | separate isolated project, identity marker in `ops_staging.identity` | `scripts/staging/*` only, app on :8091 via `app.ts` |

Preview and production share one database, so any change to it counts as a production change.

## Missing on the Lovable Cloud database (owner approval required)
- 0093 public lead intake, 0094 active-plan gate, 0095 Stripe test subscriptions (all applied and tested on staging).

## Options for safe separation
1. **Keep staging as the test environment (current).** All schema work goes to `docs/proposals/` → `try-proposal.ts` → `apply-proposal.ts`; end-to-end checks run there (SQL suites, `payment-e2e.ts`, signed-in Playwright against :8091). Limit: Stripe cannot deliver webhooks to staging (no public URL, no service-role key in the staging app); `payment-e2e.ts` replays Stripe's real events locally instead.
2. **Lovable drafts with their own backend.** A draft can get an isolated database with example data; accepting it applies schema to the live database. Useful for previewing UI against isolated data; drafts still use live secrets.
3. **Separate Lovable project for production.** Publish production from a second project/backend and keep this one as development+preview. Strongest isolation; costs a second backend and a deliberate code-promotion step via Git. Recommended before real customers.
