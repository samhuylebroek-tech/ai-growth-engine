# Interface components

- Module pages open with the shared `PageHeader` (`app/status.tsx`: title, purpose, optional eyebrow/meta/actions) so every module reads the same way.
- Creation and edit forms wrap each control in `app/field.tsx` `Field`, so field names stay visible after typing and never rely on placeholder text alone.

- Use semantic tokens and shared UI primitives from `src/styles.css`; surface-panel, shadow-panel/floating/control, icon-well, page-container, section-space and filter-bar standardize the Upnova foundation without changing screen logic.
- Preserve component className overrides; controls use visible focus, 44px default touch targets and aria-invalid styling, while overlays stay viewport-bounded and scroll internally.
