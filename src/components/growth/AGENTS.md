- Growth strategies are explicit metered single requests (kind `strategy`); saved strategies are insert-only per request key; project/task conversion is a separate user action.
- A selected Nova analysis travels as a message ID to goal strategy generation and its immutable request input; current knowledge is reread and paid recovery never automatically reruns inference or claims an old result used a newly selected analysis.
- Budget reallocation proposals are deterministic rules, never AI, within hard caps and keeping total planned budget unchanged.
- Each goal shows a read-only growth chain built by the pure `growth-chain` rules over caller-RLS reads; it flags possible duplicate work but never merges records or changes goal progress.
- Plan decisions (approve, reject with reason, request changes) are append-only rows written by a role-checked RPC on draft plans only; edits always become a new strategy and plan version, never an in-place change.

- Duplicate strategy recovery must compare parsed stored content with the requested body; mismatches remain unsaved, and paid recovery scopes the goal before applying its row limit.
- Research sector selection is an explicit, unsaved question lens using the existing industry manifest; it resets the editable question only, never classifies a business, confirms facts or dispatches AI.
- Growth-chain result counts describe historical recorded actuals, not current performance; pending or failed measurement reads never render a missing-results state.
