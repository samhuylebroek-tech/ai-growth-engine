# Brand transition: AI Growth Engine → Upnova (approved and implemented)

> Decision 9 Dec 2026: **Upnova / upnova.be** replaces the earlier Growthly choice. Nova stays the assistant name, Mona stays the legal provider; internal project name, GitHub repo and frozen identifiers are unchanged. The three addresses are desired only: mailboxes and sending are not verified.

Status: visible transition approved in the Upnova master execution prompt and implemented in code.
The shared values live in `src/lib/brand.ts`; no DNS, mailbox, authentication, Stripe, OAuth or
external provider configuration was changed. Historical reports keep their original product name.

## A. Visible brand name (safe to change after approval)
| Area | Location |
|---|---|
| Public site & SEO | `src/routes/__root.tsx` (title, og:title), `src/lib/page-head.ts` (title suffix), `src/lib/i18n/areas/head.ts` (en/nl/fr titles+descriptions), `src/components/public/experience.tsx` (4), `src/routes/pricing.tsx` |
| App & navigation | `src/components/app/brand.tsx`, `src/routes/_authenticated/app.tsx` (aria-label), `src/components/ui/command.tsx`, i18n `gx.ts`, `gj.ts`, `ob.ts`, `ge.ts`, `cos.ts` |
| Login & signup | `src/components/public/access-layout.tsx` (3), `head.signin.d` |
| E-mails | No custom templates exist yet; default auth mails. Sender name is set when templates are scaffolded on upnova.be |
| Nova / AI | Prompts in `ai.functions.ts` (5, incl. "AI Growth OS"), `content-review.ts`, `content-draft.ts`, `org/strategy.ts`, `specialist-review.ts`, `replan-analysis.ts`, `situation-narrative.ts` (2), `experiment-design-ai.ts` ("AI Growth OS"). Nova keeps its name |
| Metadata / browser | `public/manifest.webmanifest` (name, short_name), `public/offline.html` (title) |
| Billing | i18n `cost.cat.subscription` (3 locales). Stripe product names live in the Stripe sandbox, not in code |
| Legal & privacy | i18n `legal.ts` (18), `legal-document.tsx` (2), `head.privacy.d`, `head.terms.d`. Provider stays Mona |
| Public lead form | `src/components/leads/public-form.tsx` fallback name |
| Docs | `README.md`, several `docs/*.md` (historical reports: leave unchanged) |

## B. Internal project name (keep)
Lovable project name, GitHub repo `ai-growth-engine`, `scripts/ci/github-status.ts`.

## C. Technical identifiers (never change with the brand)
- `ai-growth:checkout:` Stripe idempotency prefix (`billing-request.ts`) — changing it lets retried checkouts create duplicates.
- `ai-growth-engine-personal-export-v1` export format — versioned contract. The download *filename* (`privacy-panel.tsx`) may change.
- Tests pinning these: `billing-request.test.ts`, `privacy-panel.test.tsx`, `page-titles.test.ts` (title suffix, update together with page-head).

## D. Existing database values
Read-only check on 9 Dec 2026: no plan names/descriptions contain the brand. Customer records are not affected; no migration needed.

## E. Integrations & callbacks
No brand name in OAuth callbacks or webhook URLs; they use the app host. When upnova.be goes live: update the Stripe return/webhook URLs (same-origin rule already applies), auth Site URL/redirect allowlist, Search Console property and OAuth consent screens. All require owner approval.

## F. E-mail preparation
- `info@upnova.be` — contact on legal pages (replaces info@mona.be after approval).
- `noreply@upnova.be` — sender for automatic and test mails once the domain is verified.
- `support@upnova.be` — support contact.
Not done: DNS, mailbox creation, sender-domain setup — all need owner action/approval.

## Execution order
1. Visible strings (A) and legal contact: implemented with regression tests in this round. 2. Email domain → auth templates with noreply@: blocked until owner-approved mail configuration. 3. Staging mail → confirmation, reset, QA accounts → sector journeys, Nova, integrations, E2E: blocked until safe staging mail/QA access.
