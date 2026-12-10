- Content versions/decisions are insert-only via role-checked RPCs; approval binds to one exact version and is never inherited.
- AI drafts are explicit metered single requests (kind `content`); results are suggestions placed in the working draft only, never saved as versions or approved automatically.
- Quality reviews are explicit metered single requests (kind `content`) over user-chosen dimensions; claims stay verified only when they cite real verified fact keys, and suggestions edit only the working draft.
- Repurposing is an explicit metered single request (kind `content`); each channel result becomes a new unapproved draft piece only on user action. The editorial calendar reads planned dates only and never schedules or publishes.
- Draft saves are serialized and revision-checked; unconfirmed drafts block new versions and warn before navigation, so stale requests cannot overwrite acknowledged edits.
- Campaign draft preparation refetches the scoped campaign/proposal, creates only on confirmation and recovers a stable insert ID through exact read-back; no upsert or inherited content approval.

- Preview adoption checks the generation-source revision and a returned row, preserving suggestions on conflicts; copies use frozen IDs and explicit field whitelists with no inherited approval or date.
- Library and calendar share pure filters in `src/lib/content/library.ts`; route-owned URL state keeps campaign and asset links valid.

- Pending feedback preserves its input and blocks dismissal until the request settles; editor fields keep visible names and icon-only controls have accessible labels.
