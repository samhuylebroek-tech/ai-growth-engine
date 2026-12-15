# Master execution mandate — checkpoint, 1 December 2026

## Release status

**Not commercially complete.** This is a saved implementation checkpoint, not acceptance of the full mandate. No production database change, migration, publication, payment, outbound customer message or advertising action was performed. No paid AI inference was started.

## Implemented this session

| Work | Files | Verification | Still required |
| --- | --- | --- | --- |
| First-time home → onboarding, returning users preserved | `src/lib/onboarding/entry.ts`, app shell | Unit tests for complete/error/role/deep-link cases | Authenticated new/returning staging accounts |
| Website/manual details → ambition → goal → plan preparation | onboarding route, `onboarding/goal.ts`, `plan-launch.tsx` | Exact scoped goal read-back, lost-response and duplicate tests | Real profile confirmation → goal read-back → paid strategy journey |
| 90-day default and 180-day option | strategy panel, strategy schema, existing AI function | 13/26-week coverage; out-of-horizon actions refused without deleting paid output | Real restaurant, fitness and B2B SaaS model results |
| Industry and online/offline channel planning | `marketing-framework.ts`, existing strategy instructions | Existing metered engine reused, no new inference path | Provider-backed output quality and industry journey tests; no market benchmark claims |
| Three interactive budget scenarios | `budget-scenarios.ts`, `budget-simulator.tsx` | Concrete calculations, missing inputs, zero division, overflow and UI interactions | Authenticated visual/accessibility verification |
| Real monthly CSV result entry | `performance-csv.ts`, `csv-entry.tsx`, metric detail | Parser, provenance/scope matching, explicit confirmation, partial failure and lost-response tests | Real staging persistence; these remain user-entered, never verified provider values |
| Four simple primary destinations | navigation, EN/NL/FR dictionaries | Existing route/navigation tests; all saved URLs retained | Signed-in desktop/mobile navigation |
| Help translation bug | dictionary registration, getting-started route | Registered-area coverage now checks every key; removed unchecked translation cast | Signed-in help-page visual review |
| Shared website-fetch hardening | `security/fetch-public.ts`, URL guard, AI/SEO fetch paths | Six tests: private/obfuscated IPs, cross-host redirects, HTTPS downgrade, byte cap, redirect loop, excessive size | Deployment network/DNS protection; arbitrary public website selection remains intentional for editors |
| Active-plan security regression expanded | `tests/sql/active_plan_required.sql` | 14/14 rollback assertions, including storage, unlimited allowance, expired invitation, past-due and null-ended trial | Production 0094 deployment requires separate authorization |

## Actual evidence

- Start: authorized feature branch; exact starting GitHub commit `def5ed78ce41e4241c3e8d30d483b60eac7939c8` synchronized, all five CI checks successful. This is not evidence for the new commit.
- Fresh baseline: **1,130 tests / 147 files passed**.
- Final complete regression: **1,163 tests / 154 files passed**. Formatting passed; ESLint reported **0 errors / 58 existing warnings**; the platform's latest check reported **build OK**, including the help reference correction.
- Staging identity marker confirmed, 109 public tables; public lead storage absent; active-plan gate present.
- All **58 existing staging SQL suites passed** and rolled back. Expanded active-plan and RLS suites rerun separately: **14/14** and **39/39** assertions; user/org/workspace counts unchanged.
- Browser: desktop 1280×1800, tablet 823×698 and phone 390×844; 15 private route gates and public/sign-in layouts checked, no page errors or horizontal page overflow. Screenshots inspected. **These were signed-out tests, not authenticated product-flow tests.**
- Initial workspace balance: **93.66 Lovable credits**; this is a snapshot, not the final request cost.
- Implementation commit: **5f93b19b8e97607aab10eee7b4d445f4f7f5c9ec**. Exact post-save GitHub check: **Not synchronized**, remote still at starting `def5ed7`; **no CI run for the implementation commit yet**. Saving is not publishing. This documentation update is a later checkpoint, not evidence that either new commit has already reached GitHub.

## Security findings — not silently closed

All six selected findings were reloaded. Three subscription findings have a staging-only 0094 fix and expanded tests; production is not changed or newly verified. Three outbound warnings remain open: website-first discovery intentionally accepts an editor-selected public website, and members can register competitor websites. Redirect/IP/response hardening reduces risk but does not remove the described capability. No finding was ignored or marked resolved merely because staging tests passed. URL validation is not a guarantee against DNS rebinding or a substitute for isolated outbound networking.

## Exact blockers

1. **Lead storage / 0093:** the working staging connection is not a supported migration target. The required migration tool targets the connected production backend; guarded shell scripts are not permission to bypass that restriction. Proposal reviewed, not applied, and its schema-dependent suite not run.
2. **Authenticated staging journeys:** existing QA credential file and QA environment credentials are absent. The auth-session facility targets the connected backend, not isolated staging. No password rotation, account minting, role promotion or auth bypass was used.
3. **Real integrations:** analytics/Search Console/Stripe read-only adapters already exist; Mailchimp, WordPress and advertising write providers remain simulated. Real authentication/retrieval/actions require approved provider accounts and credentials. No simulation was relabeled live.
4. **Payments:** Checkout, Portal and subscription webhooks are not implemented end-to-end. Existing role-checked billing/accounting must be extended with durable event idempotency in a safely targetable staging schema. Test-mode keys/account configuration and later explicit live activation are required.
5. **Legal/operations:** legal entity, professional wording review, provider retention/backups/recovery evidence and support ownership are not established. No GDPR certification or backup-recovery verification is claimed.

## Precise continuation

Resume the current checklist rather than restarting the audit. First obtain a supported staging migration/session facility. Then persist and test public intake → consent → CRM → qualification → sale, and new business → exact 90-day strategy → atomic approval → campaign/content/tasks. Complete transactional campaign-package/budget proposals, actual provider adapters and test-mode subscription lifecycle; then finish rights/export/deletion/support infrastructure, full signed-in page/accessibility review and all three industry journeys. These workstreams remain unfinished; some are externally blocked, while the remaining safe design/implementation work was not completed in this session.

## Staging-to-production release boundary

For any later approved production change: compare the current schema and migration ledger, review dependencies and every GRANT/RLS/immutable scope constraint, test on isolated staging including concurrent/idempotent failures, record evidence and recovery procedure, then request explicit approval for the exact change. Keep existing migration history intact. Database recovery must use the hosting provider's supported backup/restore facilities; no untested reverse migration, full dump, customer deletion or automatic external campaign launch is proposed.