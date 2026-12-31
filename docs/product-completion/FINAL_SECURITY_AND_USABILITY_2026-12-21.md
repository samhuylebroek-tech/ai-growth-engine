# Final test, break-in attempt, payments review and command center — 21 Dec 2026 (night)

## 1. Break-in attempt

Target: the connected live database and the app's public entry points. Method: direct calls with the public key (as a stranger) and with a real signed-in session of an organization owner without platform rights (as a customer), aimed at a third organization that session does not belong to. Write attacks between roles ran on staging in transactions that roll back.

| Attack | Result |
| --- | --- |
| Read all 120 tables without signing in | 118 refused; only the public plan list and its limits are readable (intended) |
| Write, change or delete plans without signing in | Refused |
| Call admin, credit and billing functions without signing in | Refused; only the enquiry form, the inbound webhook and a "false" staff check answer |
| Enquiry form and inbound webhook with forged proof or signature | Refused |
| Read or write stored files without signing in | Refused; no public storage |
| Forged payment notification, missing environment, 3 MB body | Refused (400 / 413) |
| Cross-site call to a server function | Refused (403) |
| Customer reads another organization, its subscription or businesses | Nothing returned |
| Customer joins another organization as owner, or makes itself platform owner | Refused |
| Customer activates a paid plan, extends its own trial or gives itself credits | Refused / no row changed |
| Customer changes a plan price, deletes credit use or audit lines | Refused |
| Customer calls credit settlement, refund or the payment function directly | Refused |
| Script injection through page addresses | Not reflected |
| Secrets in the shipped code | None found |
| Known vulnerable packages | One moderate (semver, build tooling) updated |
| Staging: 70 rollback suites on isolation, roles, credits, payments, webhooks | 69 passed; the one failure was a counting error in the test itself (fixed) |

Deep code scan: 5 warnings, all about what a member may do inside its own organization. Four closed by database change 0111 (approved and applied): only editors and higher record or finalize experiment results and set the main goal. The change log was already unreachable from the browser; a stricter rule added in 0111 broke the database functions that write their own log line and was reverted the same evening (0112) after the independent code review caught it. One marked as intended design (an editor confirming a business fact is the product's confirmation step). No findings remain open.

Not attacked: the published site behind its real host (browser protection headers are covered by unit tests, the local server refuses a foreign host name), denial-of-service, and Stripe live mode.

## 2. Bugs

- 78 public page loads (13 pages × NL/FR/EN × computer/phone) and 70 signed-in page loads (35 screens × computer/phone): no script errors, failed requests, overflow, empty pages or untranslated keys.
- Fixed: Business would have been charged €399 instead of €149; three plans could not be bought; retired plans could still be bought by a crafted request; "Manage subscription" had no portal behind it; retired plans listed on the Billing page for staff; a member's first goal became the main goal.
- Billing page verified in the browser: four plans at 19/39/79/149, checkout for Business opens at €149 (shown by the provider in the visitor's currency, tax included).

## 3. Can someone really work with it?

Verdict per part, from what was exercised in this and the earlier rounds of today. "Not proven" means nobody has seen it work end to end.

| Part | Verdict | Basis |
| --- | --- | --- |
| Public website, prices, ROI calculator, film | Works | Browser, three languages, two sizes |
| Sign-in for an existing account, all 35 app screens | Works | Browser as owner |
| Goals, tasks, competitors, content: create, change, reload, archive | Works | Write journeys earlier today |
| Enquiry forms incl. limit of 5 per hour | Works | Browser earlier today |
| Choosing a plan, test checkout opening at the right price | Works up to the payment form | Browser |
| Paying with a test card and the plan becoming active | Not proven in the preview | Logic passes on staging; left to your test because it changes a real organization |
| New customer: register, confirm e-mail, onboarding | Not proven | Confirmation e-mail delivery has never been seen; Google sign-in exists |
| Nova answers, document upload, invitations on an active plan | Not proven in the browser | The owner's trial ended, so these are refused there; covered by automated tests only |
| Member and viewer roles in the browser | Not proven | No second account available |
| Google data source | Blocked | Redirect address mismatch at Google |
| Command center with real figures | Not proven | No Platform Owner exists yet |

What stops a real customer today, in order: (1) nobody has seen a brand-new customer get from registration through a first Nova answer; (2) live payments are off; (3) confirmation and recovery e-mail delivery is unproven; (4) no data source can really be connected yet.

## 4. Command center

Built at `/admin`, for the Platform Owner with two-step verification only: overview with signals, customers with detail, plans and limits, credits with 50/80/100% marks and corrections with a mandatory reason, margin per plan and per customer against 80/75/65% with a what-if calculation, invoices from the payment provider, CSV reports, change log. Reading only, except the credit correction and the manual plan override that already existed.

Not built (needs a database change you approve first): editing prices, credits and limits with a reason, promotions, credit bundles, fixed credits per action, cost per function.
